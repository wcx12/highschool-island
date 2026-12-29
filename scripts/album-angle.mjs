import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {initialState,SAVE_KEY} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {modelStop,placeById} from '../src/places.js'
import {albumStems} from '../src/schoolrooms-plan.js'
import {free,canCross} from '../src/navigation.js'
import {entranceStop} from '../src/district.js'
import {dist,angleDelta} from '../src/math.js'

await exercise('album-angle',async({p,profile,open,touch,tap,shot,state,bounds})=>{
  const reduced=['tiny','landscape'].includes(profile)||process.env.REDUCED==='yes'
  const [u,v]=albumStems.at(-1)
  const prior={...initialState(),layout:currentLayout,sky:'sun',last:entranceStop(u,v,.203),
    laps:3,fastest:53.82,visited:['library','zhixing'],stamps:['library','zhixing']}
  const front=placeById.album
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
    assert.deepEqual(s.visited,[...prior.visited,'album'])
    assert.deepEqual(s.stamps,stamped?[...prior.stamps,'album']:prior.stamps)
    assert.deepEqual(s.wishes,prior.wishes)
    return s
  }
  const walk=async(from,to,snap=false)=>{
    const points=await p.evaluate(limit=>new Promise(done=>{
      const a=[],end=performance.now()+limit
      function tick(){
        const {player,route}=window.__ISLAND_TEST__
        a.push({...player,n:route.length})
        if(route.length&&performance.now()<end)requestAnimationFrame(tick)
        else done(a)
      }
      tick()
    }),testTime(40000))
    let prev=from
    for(const q of points){
      assert.ok(free(q.x,q.z))
      if(!snap)assert.ok(canCross(prev,q))
      prev=q
    }
    assert.equal(prev.n,0)
    if(snap)assert.equal(points.length,1)
    else assert.ok(points.length>3)
    assert.ok(dist(prev,to)<.08)
    assert.ok(Math.abs(angleDelta(to.yaw,prev.yaw))<.01)
    await next()
    await p.locator('#prompt:has-text("'+to.name+'")').waitFor()
    assert.ok(dist((await state()).last,to)<.08)
    return points.length
  }
  const button=async side=>{
    if(touch)await tap('#prompt')
    else await p.keyboard.press('e')
    const b=p.locator('#walkModel')
    await b.waitFor()
    assert.equal(await b.innerText(),side?'回到展台前':'走到模型侧面')
    await b.scrollIntoViewIfNeeded()
    assert.equal(await bounds('#walkModel'),1)
  }
  // Recover a real v1 position on what used to be a passable trunk.
  await open('#walk')
  await ready('walk')
  const old=await spot()
  assert.equal(free(prior.last.x,prior.last.z),false)
  assert.ok(free(old.x,old.z)&&dist(old,prior.last)<.81)
  assert.equal(old.yaw,prior.last.yaw)
  await tap('#map')
  await tap('[data-stop="album"]')
  const trek=await walk(old,front)
  await check()
  await shot('front')
  await button(false)
  let interrupted=null
  if(!reduced){
    await tap('#walkModel')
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
    assert.ok(dist(here,front)>.55&&dist(here,modelStop)>modelStop.range)
    assert.equal(await p.locator('#view span').textContent(),'跟随')
    interrupted=dist(here,front)
    await check()
    await button(false)
  }
  await tap('#walkModel')
  const outbound=await walk(front,modelStop,reduced)
  assert.equal(await p.locator('#view span').textContent(),'第一人称')
  await check()
  await shot('side')
  await button(true)
  await shot('choices')
  await tap('#paper button:has-text("放大模型 · 正心楼旧影")')
  await ready('zhengxin')
  await shot('plate')
  await tap('#return');await ready('walk')
  assert.ok(dist(await spot(),modelStop)<.08)
  assert.equal(await p.locator('#view span').textContent(),'第一人称')
  await check()
  await button(true)
  await tap('#walkModel')
  const inbound=await walk(modelStop,front,reduced)
  assert.equal(await p.locator('#view span').textContent(),'跟随')
  await check()
  await button(false)
  await tap('#walkModel')
  await walk(front,modelStop,reduced)
  await button(true)
  await tap('#paper button:has-text("盖上「旧影」")')
  await check(true)
  await p.reload();await ready('walk')
  assert.ok(dist(await spot(),modelStop)<.08)
  await button(true)
  await tap('#paper button:has-text("放大模型 · 正心楼旧影")')
  await ready('zhengxin')
  await tap('#enterShot')
  await ready('walk')
  assert.ok(dist(await spot(),front)<.08)
  assert.equal(await p.locator('#view span').textContent(),'跟随')
  await check(true)
  await p.evaluate(()=>history.replaceState(null,'','#read'))
  await p.reload()
  await p.locator('#sheet[open][data-kind=journal]').waitFor()
  await tap('#paper button.option:has-text("旧照展台")')
  await p.locator('#sheet[open][data-kind=place]').waitFor()
  assert.equal(await p.locator('#walkModel').count(),0)
  assert.equal(await p.locator('#paper button:has-text("放大模型")').count(),0)
  assert.ok((await p.locator('#paper').innerText()).includes('校区待考'))
  await check(true)
  return {reduced,trek,outbound,inbound,interrupted,reading:true,recovery:dist(old,prior.last),stamp:'album'}
})
