import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {downloadPlate} from './photo-download.mjs'
import {testTime} from './browser.mjs'
import {fromPhoto} from '../src/after-photo.js'
import {dist} from '../src/math.js'
import {free} from '../src/navigation.js'
import {photoNotes} from '../src/photo-notes.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {DISPLAY_KEY} from '../src/quality.js'

await exercise('book-views',async({p,profile,dir,open,tap,state,shot,bounds})=>{
  const eco=process.env.ECO==='yes',files=[],travel=[],views=[]
  const prior={...initialState(),sky:'blue',laps:7,fastest:42.58,visited:['clock'],stamps:['clock']}
  await p.addInitScript(({prior,key,mode,eco})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(prior))
    if(eco){
      localStorage.setItem(mode,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },{prior,key:SAVE_KEY,mode:DISPLAY_KEY,eco})
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const nextFrame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const details=()=>p.evaluate(()=>{
    const {bytes,pixels,groups,tier}=window.__ISLAND_TEST__.inspect()
    const signs=groups.filter(([name,n])=>name.startsWith('馆名 · ')&&n>0).map(([name])=>name)
    const wash=groups.filter(([name])=>name.endsWith(' / book-wash')).map(([,n])=>n)
    return {bytes,pixels,signs,tier,wash}
  })
  let baseline
  const verify=async key=>{
    await ready(key);await nextFrame()
    const side=key==='bookSide'
    const {signs,wash,...assets}=await details()
    assert.deepEqual(wash,[])
    assert.deepEqual(signs,['馆名 · '+(side?'图书馆':'圖書館')+' / plain'])
    if(baseline)assert.deepEqual(assets,baseline)
    else baseline=assets
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.match(await p.locator('#lens').innerText(),side?/2013/:/拍摄日待考/)
    assert.equal(await p.locator('#enterShot').innerText(),'去图书馆')
    await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource')
    views.push(key)
  }
  const saved=async()=>{
    const current=await state()
    for(const key of ['sky','laps','fastest','stamps','wishes'])assert.deepEqual(current[key],prior[key])
    return current
  }
  // Deep links reopen the photo on reload. The day, stamp and best time
  // must survive the return from the reading room and the second angle.
  for(const key of ['bookSide','bookFront']){
    const n=photoNotes[key]
    if(key==='bookFront'){
      await p.reload({timeout:testTime(66000)})
      await verify('bookSide')
      assert.ok((await saved()).visited.includes('library'))
    }
    await open('#photo-'+key)
    await verify(key)
    if(key==='bookSide')assert.deepEqual(await state(),prior)
    const before=await state()
    await shot(key)
    await tap('#readSource')
    await p.locator('#sheet[open][data-kind=source]').waitFor()
    assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[n.href,n.source].filter(Boolean))
    assert.equal(await p.locator('.source-credit p').innerText(),n.when)
    await shot(key+'-source')
    await tap(p.locator('#paper .option').filter({hasText:'换个角度看'}))
    await verify(n.related)
    for(const view of [key,n.related,key]){
      await tap('#strip [data-key="'+view+'"]')
      await verify(view)
    }
    if(process.env.SNAP!=='no')files.push(await downloadPlate(key,{p,tap,dir,profile,verify}))
    assert.deepEqual(await state(),before)
    await tap('#enterShot')
    await ready('walk')
    const {start,dest}=fromPhoto(key)
    const path=await p.evaluate(timeout=>new Promise(resolve=>{
      const samples=[],until=performance.now()+timeout
      function step(){
        const {player,route}=window.__ISLAND_TEST__
        samples.push([player.x,player.z,route.length])
        if(route.length&&performance.now()<until)requestAnimationFrame(step)
        else resolve(samples)
      }
      step()
    }),testTime(75000))
    let previous=start,largest=0
    for(const [x,z] of path){
      assert.ok(free(x,z))
      largest=Math.max(largest,dist(previous,{x,z}))
      previous={x,z}
    }
    assert.equal(path.at(-1)[2],0)
    assert.ok(path.length>10&&largest<3.2,key+' jumps '+largest)
    assert.ok(dist(previous,dest)<.12)
    await p.locator('#prompt:has-text("图书馆")').waitFor()
    await nextFrame()
    const {signs,wash}=await details()
    assert.deepEqual(wash,[20])
    assert.deepEqual(signs,['馆名 · 圖書館 / plain'])
    assert.ok(dist(previous,(await saved()).last)<.12)
    travel.push({key,steps:path.length,largest,remaining:dist(previous,dest)})
    await shot(key+'-daily')
    await tap('#prompt')
    await tap('#paper button:has-text("走进阅览室")')
    await ready('library')
    await shot(key+'-inside')
    await tap('#leaveLibrary')
    await ready('walk')
    assert.ok((await saved()).visited.includes('library'))
  }
  return {eco,files,views,travel,baseline,restored:true}
})
