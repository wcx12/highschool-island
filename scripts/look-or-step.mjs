import {strict as assert} from 'node:assert'
import {exercise} from './experience.mjs'
import {initialState,SAVE_KEY} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {placeById} from '../src/places.js'
import {dist} from '../src/math.js'

// Keep a light drag from triggering a walk on release. Use a real mouse or
// a touch sequence at exactly the same patch of paving as the normal tap.
await exercise('look-or-step',async({p,open,tap,drag,shot,width,height,state,touch})=>{
  const {x,z,yaw}=placeById.motto
  const old={...initialState(),layout:currentLayout,last:{x,z,yaw}}
  await p.addInitScript(({key,old})=>localStorage.setItem(key,JSON.stringify(old)),{key:SAVE_KEY,old})
  await open('#walk')
  await tap('#view')
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const status=()=>p.evaluate(()=>{
    const g=window.__ISLAND_TEST__
    return {pos:g.player,angle:g.angle,steps:g.route.length}
  })
  await settle()
  const here=await status()
  assert.ok(dist(here.pos,old.last)<.01)
  const a={x:Math.round(width*.614),y:Math.round(height*.756)}
  const motion=[]
  for(const dx of [6,-6,45,-45]){
    const before=await status()
    await drag([a,{...a,x:a.x+dx}])
    await settle()
    const next=await status()
    assert.ok(Math.abs(before.angle-next.angle)>.001,'view stays still after a drag '+dx)
    assert.equal(next.steps,0,'turning started a route '+dx)
    assert.ok(dist(here.pos,next.pos)<.001,'turning moved the player '+dx)
    motion.push(Math.round((next.angle-before.angle)*1000)/1000)
  }
  await shot('still')
  if(touch)await p.touchscreen.tap(a.x,a.y)
  else await p.mouse.click(a.x,a.y)
  await p.waitForFunction(start=>{
    const {x,z}=window.__ISLAND_TEST__.player
    return Math.hypot(x-start.x,z-start.z)>.083
  },here.pos)
  const step=await status()
  await shot('went')
  assert.deepEqual((await state()).stamps,[])
  return {motion,tapDistance:dist(step.pos,here.pos),stamps:0}
},['touch','desktop','landscape','tiny'])
