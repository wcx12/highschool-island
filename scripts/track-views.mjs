import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {fromPhoto} from '../src/after-photo.js'
import {dist} from '../src/math.js'
import {free} from '../src/navigation.js'
import {lapLength} from '../src/oval.js'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'
import {printSize} from '../src/prints.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {initialState,SAVE_KEY} from '../src/state.js'

await exercise('track-views',async({p,dir,profile,open,tap,shot,bounds,state})=>{
  const eco=process.env.ECO==='yes',files=[],travel=[],plates=[]
  const sample={...initialState(),sky:'gold',laps:7,fastest:42.58,visited:['clock'],stamps:['clock']}
  const now=()=>p.evaluate(()=>window.__ISLAND_TEST__.track)
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const normal={bend:false,stripe:false,dashes:true,frames:true,offset:0,backlight:0}
  await p.addInitScript(({score,k,eco,mode})=>{
    if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(score))
    if(eco){
      localStorage.setItem(mode,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },{score:sample,k:SAVE_KEY,eco,mode:DISPLAY_KEY})
  const verify=async key=>{
    await ready(key);await settle()
    const bend=key==='curve'
    const q=await now()
    assert.equal(q.bend,bend)
    assert.equal(q.stripe,!bend)
    assert.equal(q.dashes,!bend)
    assert.equal(q.frames,!bend)
    assert.equal(q.offset>1.3,!bend)
    assert.equal(q.backlight>0,bend)
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.match(await p.locator('#lens').innerText(),bend?/2018/:/2013/)
    assert.equal(await p.locator('#enterShot').innerText(),'去跑道')
    await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource')
    plates.push(key)
  }
  async function print(key){
    const {tier,bytes,pixels,canvas}=await p.evaluate(()=>{
      const {tier,bytes,pixels,canvas}=window.__ISLAND_TEST__.inspect()
      return {tier,bytes,pixels,canvas}
    })
    const cam=SHOTS[key].camera
    const [w,h]=printSize(cam.width,cam.height,tier)
    await tap('#printPicture')
    await p.locator('#sheet[open][data-kind=print]').waitFor()
    await tap('.printChoice:last-child')
    await p.locator('#savePrint[href]').waitFor()
    const [download]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
    const file='huanghuayuan-'+key+'.png'
    assert.equal(download.suggestedFilename(),file)
    const png=await readFile(await download.path())
    assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a')
    assert.ok(png.length>42000)
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h])
    files.push({key,file,w,h,bytes:png.length,tier})
    await download.saveAs(dir+'/'+profile+'-'+file)
    await download.delete()
    await tap('#close');await verify(key)
    const restored=await p.evaluate(()=>{
      const {bytes,pixels,canvas}=window.__ISLAND_TEST__.inspect()
      return {bytes,pixels,canvas}
    })
    assert.deepEqual(restored,{bytes,pixels,canvas})
  }
  const checkSave=async()=>{
    const current=await state()
    for(const f of ['sky','laps','fastest','stamps'])assert.deepEqual(current[f],sample[f])
    return current
  }
  for(const key of ['straight','curve']){
    const other=photoNotes[key].related
    if(key==='straight')await open('#photo-'+key)
    else{
      await tap('#prompt')
      await tap(p.locator('#paper').getByRole('button',{name:'取景',exact:true}))
    }
    await verify(key)
    await shot(key)
    if(key==='straight')assert.deepEqual(await state(),sample)
    const before=await state()
    await tap('#readSource')
    await p.locator('dialog[open][data-kind=source]').waitFor()
    const n=photoNotes[key]
    assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[n.href,n.source])
    await shot(key+'-source')
    await tap(p.locator('#paper .option').filter({hasText:'换个角度看'}))
    await verify(other)
    await tap('#strip [data-key="'+key+'"]')
    await verify(key)
    if(process.env.SNAP!=='no')await print(key)
    assert.deepEqual(await state(),before)
    await tap('#enterShot')
    await ready('walk')
    const samples=await p.evaluate(ms=>new Promise(resolve=>{
      const history=[],until=performance.now()+ms
      function tick(){
        const {player,route,track}=window.__ISLAND_TEST__
        history.push([player.x,player.z,route.length,track.bend||track.stripe||!track.frames||track.backlight>0||track.offset>0])
        if(!route.length||performance.now()>until)resolve(history)
        else requestAnimationFrame(tick)
      }
      tick()
    }),testTime(76000))
    const {start,dest}=fromPhoto(key)
    let prev=start,largest=0
    for(const [x,z,,prop] of samples){
      assert.equal(prop,false)
      assert.ok(free(x,z))
      largest=Math.max(largest,dist(prev,{x,z}))
      prev={x,z}
    }
    assert.equal(samples.at(-1)[2],0)
    if(key==='straight'){
      assert.ok(samples.length>10&&largest<3.2,'straight view should lead to a walk')
      assert.ok(dist(prev,dest)<.11)
    }else{
      // The bend is already inside the interactive radius. Stay there.
      assert.ok(dist(start,dest)<dest.range)
      assert.ok(dist(prev,start)<.11)
    }
    await p.locator('#prompt:has-text("田径场")').waitFor()
    const old=await checkSave()
    assert.ok(dist(old.last,prev)<.12)
    assert.deepEqual(await now(),normal)
    await shot(key+'-daily')
    travel.push({key,steps:samples.length,largest,remaining:dist(prev,dest)})
  }
  await tap('#prompt')
  await tap(p.locator('#paper').getByRole('button',{name:/站上起跑线/}))
  await p.waitForFunction(()=>window.__ISLAND_TEST__.lap?.at>1)
  assert.deepEqual(await now(),normal)
  await tap('#pauseLap')
  await tap(p.getByRole('button',{name:/留在这里散步/}))
  await ready('walk')
  await checkSave()
  await open()
  await tap('#start')
  await ready('walk')
  await checkSave()
  assert.deepEqual(await now(),normal)
  return {eco,plates,files,travel,lapLength,restored:true}
})
