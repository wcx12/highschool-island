import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {SAVE_KEY,initialState} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {courtAxis as A,archDepth} from '../src/court-link.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {squareStop} from '../src/places.js'
import {dist} from '../src/math.js'

await exercise('arch-weather',async({p,open,tap,shot,state,touch})=>{
  const eco=process.env.ECO==='yes'
  const start={x:A.x,z:A.z-archDepth*.46,yaw:0}
  const old={...initialState(),sky:'shower',last:start,layout:currentLayout,stamps:['hall'],visited:['hall'],wishes:{hall:'umbrella'}}
  await p.addInitScript(([key,data,quality,eco])=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data))
    if(eco){
      localStorage.setItem(quality,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },[SAVE_KEY,old,DISPLAY_KEY,eco])
  const report=()=>p.evaluate(()=>{
    const q=window.__ISLAND_TEST__
    return {p:q.player,cut:q.square.cut,boards:q.square.posters,canopy:q.rain.canopy,drops:q.rain.drops,mode:document.querySelector('#view span').textContent}
  })
  const after=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  await p.emulateMedia({reducedMotion:'no-preference'})
  await open('#walk')
  await p.locator('body[data-ready=walk]').waitFor({state:'attached'})
  await p.waitForFunction(()=>window.__ISLAND_TEST__.rain.drops)
  await after()
  const shelter=await report()
  assert.ok(dist(shelter.p,start)<.01)
  assert.equal(shelter.canopy,false)
  assert.equal(shelter.boards,false)
  assert.equal(shelter.cut,false)
  await shot('under')
  if(touch)await tap('#view')
  else await p.keyboard.press('p')
  await after()
  await p.waitForFunction(()=>window.__ISLAND_TEST__.eyeView)
  const eyes=await report()
  assert.equal(eyes.mode,'第一人称')
  assert.equal(eyes.cut,false)
  await shot('eyes')
  if(touch)await tap('#view')
  else await p.keyboard.press('g')
  await after()
  await p.waitForFunction(()=>window.__ISLAND_TEST__.square.cut)
  const overhead=await report()
  assert.equal(overhead.mode,'俯视')
  assert.equal(overhead.cut,true)
  await shot('above')
  if(touch)await tap('#view')
  else await p.keyboard.press('g')
  await after()
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.square.cut)
  const following=await report()
  assert.equal(following.mode,'跟随')
  assert.equal(following.cut,false)
  await p.keyboard.down('w')
  try{
    await p.waitForFunction(z=>window.__ISLAND_TEST__.player.z<z,A.z-archDepth-.65)
  }finally{await p.keyboard.up('w')}
  await p.waitForFunction(()=>window.__ISLAND_TEST__.rain.canopy)
  const beyond=await report()
  assert.ok(beyond.drops&&beyond.canopy)
  assert.equal(beyond.cut,false)
  await shot('outside')
  await tap('#map');await tap('[data-quick=true]');await tap('[data-stop=xuai]')
  await after()
  const square=await report()
  assert.ok(dist(square.p,squareStop)<.01)
  assert.ok(square.drops&&square.canopy)
  await shot('square')
  await tap('#more')
  const option=name=>tap(p.locator('#paper .option').filter({hasText:name}).first())
  await option('时光与天气');await option('蓝天下课')
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.rain.on)
  assert.equal((await state()).sky,'sun')
  assert.deepEqual((await state()).stamps,['hall'])
  assert.deepEqual((await state()).visited,['hall'])
  assert.deepEqual((await state()).wishes,{hall:'umbrella'})
  return {eco,shelter,eyes,overhead,following,beyond,square}
},['touch','desktop'])
