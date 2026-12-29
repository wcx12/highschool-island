import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {downloadPlate} from './photo-download.mjs'
import {testTime} from './browser.mjs'
import {fromPhoto} from '../src/after-photo.js'
import {photoNotes} from '../src/photo-notes.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'
import {free,canCross} from '../src/navigation.js'

await exercise('court-views',async({p,profile,dir,open,tap,shot,state,bounds})=>{
  const eco=profile==='tiny'||process.env.ECO==='yes'
  const reduced=profile==='landscape'||process.env.REDUCED==='yes'
  const prior={...initialState(),sky:'blue',laps:5,fastest:41.05,visited:['clock'],stamps:['clock']}
  await p.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
  await p.addInitScript(({prior,key,mode,eco})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(prior))
    if(eco){
      localStorage.setItem(mode,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },{prior,key:SAVE_KEY,mode:DISPLAY_KEY,eco})
  const saved=async()=>{
    const s=await state()
    for(const k of ['sky','laps','fastest','stamps','wishes'])assert.deepEqual(s[k],prior[k])
    return s
  }
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const first=profile==='touch'||profile==='landscape'?'yi':'jia'
  const visit=async key=>{
    await ready(key);await next()
    assert.equal(new URL(p.url()).hash,'#photo-'+key)
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.equal(await p.locator('#enterShot').innerText(),'去庭院')
    assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource'),9)
    assert.deepEqual(await state(),prior)
  }
  const prints=[]
  await open('#photo-'+first)
  for(const key of [first,photoNotes[first].related]){
    await visit(key)
    await shot(key)
    const file=await downloadPlate(key,{p,tap,dir,profile,verify:visit})
    if(eco)assert.equal(file.tier,'low')
    prints.push(file)
    await tap('#readSource')
    await p.locator('#sheet[open][data-kind=source]').waitFor()
    const note=photoNotes[key]
    assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[note.href,note.source])
    assert.equal(await p.locator('.source-credit p').innerText(),note.when)
    assert.equal(await p.locator('.source-view').innerText(),note.seen)
    await shot(key+'-credit')
    await tap(p.getByRole('button',{name:'换个角度看'}))
  }
  await visit(first)
  // Verify the grove reverts after a second season. Ignore any toolbar animation.
  const clean=async()=>{
    await tap('#hide')
    await p.locator('body[data-clean]').waitFor({state:'attached'})
    const pixels=await p.screenshot({animations:'disabled'})
    await tap('#campus')
    await p.locator('body[data-clean]').waitFor({state:'detached'})
    return pixels
  }
  const before=await clean()
  for(const name of ['bodhi','drizzle',first]){
    await tap('#strip [data-key='+name+']')
    await ready(name);await next()
  }
  await visit(first)
  const after=await clean()
  assert.ok(before.equals(after),'Season leaked into a completed photograph')
  const {start,dest}=fromPhoto(first)
  await tap('#enterShot')
  await ready('walk')
  const path=await p.evaluate(limit=>new Promise(resolve=>{
    const samples=[],deadline=performance.now()+limit
    function step(){
      const {player,route}=window.__ISLAND_TEST__
      samples.push({x:player.x,z:player.z,remaining:route.length})
      if(route.length&&performance.now()<deadline)requestAnimationFrame(step)
      else resolve(samples)
    }
    step()
  }),testTime(39000))
  let maxStep=0,prev=start
  for(const s of path){
    assert.ok(free(s.x,s.z))
    assert.ok(canCross(prev,s))
    maxStep=Math.max(maxStep,dist(prev,s))
    prev=s
  }
  assert.ok(path.length>5&&path.at(-1).remaining===0)
  assert.ok(dist(prev,dest)<.14)
  assert.ok(dist((await saved()).last,dest)<.14)
  await p.locator('#prompt').waitFor()
  await shot('walk')
  await tap('#prompt')
  const paint=name=>'[data-paint='+name+']'
  for(const n of [2,0,1])await tap(paint('color'+n))
  assert.equal((await saved()).wishes.jingyuan,undefined)
  await tap(paint('finish'))
  const check=async()=>{
    const s=await state()
    assert.deepEqual(s.stamps,['clock','jingyuan'])
    assert.equal(s.wishes.jingyuan,'201')
    assert.equal(s.sky,prior.sky)
    assert.equal(s.fastest,prior.fastest)
    assert.equal(s.laps,prior.laps)
    assert.ok(s.visited.includes('jingyuan'))
  }
  await check()
  await shot('sketch')
  await open('#walk')
  await p.reload({timeout:testTime(68000)})
  await ready('walk');await check()
  const player=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(free(player.x,player.z)&&dist(player,dest)<.14)
  await tap('#prompt')
  await p.locator(paint('png')).waitFor()
  await shot('reopened')
  return {first,reduced,prints,frames:path.length,maxStep,restored:true,unchangedAfterSeason:true}
})
