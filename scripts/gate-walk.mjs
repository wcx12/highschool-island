import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {entranceStop} from '../src/district.js'
import {gatePlanters} from '../src/terrace-plants.js'
import {free} from '../src/navigation.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {angleDelta,dist} from '../src/math.js'

// Synthetic saves on the public walking paths, seen through the player's eyes.
// This uses the same standalone game as a visitor and no custom scene camera.
await exercise('gate-walk',async({p,open,tap,shot,state,profile})=>{
  const views=[
    ['west',-8.34,6.09,gatePlanters[0]],
    ['east',7.79,6.94,gatePlanters[1]],
    ['side',-4.17,10.4,[-13.2,3.2]]
  ].map(([name,u,v,[x,z]])=>[name,entranceStop(u,v,Math.atan2(u-x,v-z))])
  const prior={...initialState(),layout:currentLayout,sky:'sun',visited:['gate'],stamps:['gate']}
  const frames=[]
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.addInitScript(({views,prior,key})=>{
    const idx=Number(sessionStorage.getItem('walkStep')||0)
    localStorage.setItem(key,JSON.stringify({...prior,last:views[idx][1]}))
    sessionStorage.setItem('walkStep',String(idx+1))
  },{views,prior,key:SAVE_KEY})
  for(const [name,last] of views){
    assert.ok(free(last.x,last.z))
    const response=await open('#walk')
    if(!response)await p.reload()
    await p.locator('body[data-ready="walk"]').waitFor({state:'attached'})
    await tap('#view')
    await p.waitForFunction(()=>document.querySelector('#view span').textContent==='第一人称'&&window.__ISLAND_TEST__.eyeView)
    const result=await p.evaluate(async()=>{
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r())))
      const game=window.__ISLAND_TEST__
      const {tier,budget,groups,bytes}=game.inspect()
      return {where:game.player,angle:game.angle,eyes:game.eyeView,...game.gateAlbum,tier,bytes,detail:budget.detail,
        palmsInFrame:groups.filter(([name])=>name.includes('日常盆栽')).map(([name,count])=>[name,count])}
    })
    assert.ok(dist(result.where,last)<.001,profile+' '+name+' pose')
    assert.ok(Math.abs(angleDelta(result.angle,last.yaw))<.001)
    assert.equal(result.palms,true)
    assert.equal(result.lamps,false)
    assert.ok(result.palmsInFrame.length)
    await shot(name)
    assert.deepEqual((await state()).stamps,prior.stamps)
    frames.push({name,...result})
  }
  return {frames}
},['touch','desktop'])
