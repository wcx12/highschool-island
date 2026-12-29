import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {downloadPlate} from './photo-download.mjs'
import {testTime} from './browser.mjs'
import {fromPhoto} from '../src/after-photo.js'
import {angleFor} from '../src/pavilion-branch.js'
import {photoNotes} from '../src/photo-notes.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'
import {toCampus} from '../src/district.js'
import {pavilion} from '../src/garden-plan.js'
import {currentLayout} from '../src/old-pose.js'
import {free,route} from '../src/navigation.js'

await exercise('pavilion-views',async({p,profile,dir,open,tap,shot,state,bounds})=>{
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
  const key='pavilion',note=photoNotes[key]
  async function verify(){
    await ready(key);await next()
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.equal(await p.locator('#enterShot').innerText(),'走去亭子')
    assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__.bough),0)
    assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource'),9)
  }
  await open('#photo-pavilion')
  await verify()
  assert.deepEqual(await state(),prior)
  await shot('arrival')
  await tap('#readSource')
  await p.locator('#sheet[open][data-kind=source]').waitFor()
  assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[note.href,note.source])
  assert.equal(await p.locator('.source-credit p').innerText(),note.when)
  assert.match(await p.locator('.source-limit').innerText(),/尺寸/)
  await shot('source')
  await tap('#close')
  const file=await downloadPlate(key,{p,tap,dir,profile,verify})
  if(eco)assert.equal(file.tier,'low')
  assert.deepEqual(await state(),prior)
  await tap('#enterShot')
  await ready('walk')
  const {start,dest}=fromPhoto(key)
  const path=await p.evaluate(timeout=>new Promise(resolve=>{
    const samples=[],until=performance.now()+timeout
    function step(){
      const {player,route,bough}=window.__ISLAND_TEST__
      samples.push([player.x,player.z,route.length,bough])
      if(route.length&&performance.now()<until)requestAnimationFrame(step)
      else resolve(samples)
    }
    step()
  }),testTime(41000))
  let previous=start,largest=0
  const angles=new Set()
  for(const [x,z,,a] of path){
    assert.ok(free(x,z))
    largest=Math.max(largest,dist(previous,{x,z}))
    previous={x,z}
    angles.add(a)
  }
  assert.ok(path.length>=7&&largest<2.7,JSON.stringify({frames:path.length,largest}))
  assert.equal(path.at(-1)[2],0)
  assert.ok(dist(previous,dest)<.135)
  assert.ok(dist((await saved()).last,dest)<.135)
  const raised=angleFor(dest)
  assert.equal(path.at(-1)[3],raised)
  if(reduced)assert.deepEqual([...angles],[raised])
  else assert.ok(angles.size>=3)
  await shot('under')
  await tap('#prompt')
  await tap('#paper [data-choice=share]')
  await tap(p.getByRole('button',{name:'进亭里坐下'}))
  await ready('rest')
  await tap('#quietAngle');await next()
  await shot('outside')
  await tap('#stand')
  await ready('walk')
  await open('#walk')
  await p.reload({timeout:testTime(66000)})
  await ready('walk')
  const after=await state()
  assert.deepEqual(after.stamps,['clock','pavilion'])
  assert.equal(after.wishes.pavilion,'share')
  assert.equal(after.sky,prior.sky)
  assert.equal(after.fastest,prior.fastest)
  const at=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(free(at.x,at.z)&&dist(at,after.last)<.1)
  await shot('reloaded')
  await open('#photo-pavilion')
  await verify()
  assert.deepEqual((await state()).stamps,after.stamps)
  // Plant a synthetic v0.42 save exactly where the stone wall used
  // to be walkable. It must restart nearby, keep the journal and be
  // stable across another reload of the real entry point.
  const old={...prior,layout:currentLayout,last:{...toCampus(pavilion.x+2.91,pavilion.z+2.744),yaw:.71}}
  await p.evaluate(([key,data])=>localStorage.setItem(key,JSON.stringify(data)),[SAVE_KEY,old])
  await p.reload({timeout:testTime(66000)})
  await verify()
  await open('#walk');await ready('walk')
  const restored=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  const shift=dist(old.last,restored)
  assert.ok(shift>0&&shift<4&&free(restored.x,restored.z)&&route(restored,dest))
  assert.equal(restored.yaw,old.last.yaw)
  await p.reload({timeout:testTime(66000)})
  await ready('walk')
  assert.deepEqual(await p.evaluate(()=>window.__ISLAND_TEST__.player),restored)
  assert.deepEqual(await state(),{...old,last:restored})
  return {file,eco,reduced,frames:path.length,angles:angles.size,largest,reloaded:true,shift}
})
