import assert from 'node:assert/strict'
import {testTime} from './browser.mjs'
import {free,canCross} from '../src/navigation.js'
import {dist,angleDelta} from '../src/math.js'

// Sample a real walk without touching the player. A reduced-motion stop
// makes a single jump, other profiles should follow a walkable path.
export function journey(p,state,next){
  return async(from,to,snap=false)=>{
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
}
