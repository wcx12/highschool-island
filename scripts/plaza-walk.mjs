import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {journey} from './path-steps.mjs'
import {initialState,SAVE_KEY} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {pairStop,placeById} from '../src/places.js'
import {free} from '../src/navigation.js'
import {entranceStop} from '../src/district.js'
import {dist} from '../src/math.js'

await exercise('plaza-walk',async({p,profile,open,touch,tap,shot,state,bounds})=>{
  const reduced=['tiny','landscape'].includes(profile)||process.env.REDUCED==='yes'
  const prior={...initialState(),layout:currentLayout,sky:'sun',last:entranceStop(5,-24.2),
    visited:['gate'],stamps:['gate'],wishes:{avenue:'gold'},laps:1,fastest:61.49}
  const front=placeById.motto
  await p.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
  await p.addInitScript(({prior,key})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(prior))
  },{prior,key:SAVE_KEY})
  const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const ready=async key=>{
    await p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
    await next()
  }
  const spot=()=>p.evaluate(()=>window.__ISLAND_TEST__.player)
  const check=async(stamped=false)=>{
    const s=await state()
    for(const k of ['layout','laps','fastest','sky','version'])assert.equal(s[k],prior[k])
    assert.deepEqual(s.visited,[...prior.visited,'motto'])
    assert.deepEqual(s.stamps,stamped?[...prior.stamps,'motto']:prior.stamps)
    assert.deepEqual(s.wishes,stamped?{...prior.wishes,motto:'朴'}:prior.wishes)
  }
  const walk=journey(p,state,next)
  const button=async side=>{
    if(touch)await tap('#prompt')
    else await p.keyboard.press('e')
    const b=p.locator('#walkPlaza')
    await b.waitFor()
    assert.equal(await b.innerText(),side?'回到校训墙前':'走到花台边看长颈鹿')
    await b.scrollIntoViewIfNeeded()
    assert.equal(await bounds('#walkPlaza'),1)
  }
  // A current-layout save from before the change in framing.
  await open('#walk')
  await ready('walk')
  const old=await spot()
  assert.ok(free(old.x,old.z)&&dist(old,prior.last)<.001)
  assert.equal(old.yaw,prior.last.yaw)
  await button(false)
  const photo=async()=>{
    await tap('#paper button:has-text("取景")')
    await ready('motto')
  }
  const wall=async()=>{
    await tap('#enterShot')
    await ready('walk')
    assert.ok(dist(await spot(),front)<.08)
    assert.equal(await p.locator('#view span').textContent(),'跟随')
  }
  await photo();await wall()
  await check()
  await shot('front')
  await button(false)
  let interrupted=null
  if(!reduced){
    await tap('#walkPlaza')
    await p.waitForFunction(({x,z})=>{
      const {player,route}=window.__ISLAND_TEST__
      return route.length>0&&Math.hypot(player.x-x,player.z-z)>.61
    },{x:front.x,z:front.z})
    if(touch)await tap('#stop')
    else await p.keyboard.press('Escape')
    const here=await spot()
    await next();await next()
    const now=await spot()
    assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__.route.length),0)
    assert.ok(dist(here,now)<.001)
    assert.ok(dist(here,front)>.55&&dist(here,pairStop)>pairStop.range)
    assert.equal(await p.locator('#view span').textContent(),'跟随')
    interrupted=dist(here,front)
    await check()
    await button(false)
  }
  await tap('#walkPlaza')
  const outbound=await walk(front,pairStop,reduced)
  assert.equal(await p.locator('#view span').textContent(),'第一人称')
  await check()
  await shot('side')
  await button(true)
  await shot('dialog')
  await photo()
  await shot('low')
  await tap('#return');await ready('walk')
  assert.ok(dist(await spot(),pairStop)<.08)
  assert.equal(await p.locator('#view span').textContent(),'第一人称')
  await check()
  await button(true)
  await tap('[data-choice="朴"]')
  await check(true)
  await tap('#walkPlaza')
  const inbound=await walk(pairStop,front,reduced)
  assert.equal(await p.locator('#view span').textContent(),'跟随')
  await check(true)
  await button(false)
  await tap('#walkPlaza')
  await walk(front,pairStop,reduced)
  await p.reload();await ready('walk')
  assert.ok(dist(await spot(),pairStop)<.08)
  await button(true)
  await photo();await wall()
  await check(true)
  await p.evaluate(()=>history.replaceState(null,'','#read'))
  await p.reload()
  await p.locator('#sheet[open][data-kind=journal]').waitFor()
  await tap('#paper button.option:has-text("鹿鸣广场")')
  await p.locator('#sheet[open][data-kind=place]').waitFor()
  assert.equal(await p.locator('#walkPlaza').innerText(),'读花台边的小事')
  await tap('#walkPlaza')
  assert.match(await p.locator('#paper').innerText(),/第二十四片/)
  await shot('read')
  await tap('#walkPlaza')
  assert.equal(await p.locator('#walkPlaza').innerText(),'读花台边的小事')
  await check(true)
  return {reduced,outbound,inbound,interrupted,reading:true,unchangedPosition:true,stamp:'motto'}
})
