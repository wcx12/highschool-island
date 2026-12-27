import {test} from 'node:test'
import assert from 'node:assert/strict'
import {forecourtBeds,stationary} from '../src/terrace-plants.js'
import {free,canCross,obstructed,route} from '../src/navigation.js'
import {entranceStop} from '../src/district.js'
import {normalize} from '../src/state.js'

test('planters and parked cars have a footprint and the open crossing remains continuous',()=>{
  for(const [x,z] of [...forecourtBeds,...stationary]){
    const p=entranceStop(x,z)
    assert.ok(obstructed(p.x,p.z))
    assert.ok(!free(p.x,p.z))
    assert.equal(route(p,entranceStop(0,3)),null)
  }
  for(let u=-3;u<=3;u+=.5){
    assert.ok(canCross(entranceStop(u,30.51),entranceStop(u,-19.4)))
  }
})

test('a legacy stop covered by a new object moves just far enough to walk away',()=>{
  for(const [u,v] of [...forecourtBeds,...stationary.slice(0,2)]){
    const last=entranceStop(u,v,1.96)
    const fixed=normalize({last,stamps:['motto'],visited:['motto','gate'],sky:'rain'})
    const next=fixed.last
    assert.ok(next&&free(next.x,next.z))
    assert.ok(Math.hypot(next.x-last.x,next.z-last.z)<3.2)
    assert.equal(next.yaw,last.yaw)
    assert.equal(fixed.sky,'rain')
    assert.deepEqual(fixed.stamps,['motto'])
    assert.deepEqual(fixed.visited,['motto','gate'])
    assert.deepEqual(normalize(fixed),fixed)
    const path=route(next,entranceStop(0,3))
    assert.ok(path?.length)
    let prior=next
    for(const step of path){
      assert.ok(canCross(prior,step))
      prior=step
    }
  }
  for(const [u,v] of stationary.slice(2)){
    assert.equal(normalize({last:entranceStop(u,v)}).last,null)
  }
})

test('a detour around the near planter still works in both directions',()=>{
  const a=entranceStop(-11.42,-16.41),b=entranceStop(-11.42,-8.472)
  assert.ok(!canCross(a,b))
  for(const [start,end] of [[a,b],[b,a]]){
    const path=route(start,end)
    assert.ok(path?.length>1)
    let prev=start
    for(const p of path){
      assert.ok(canCross(prev,p))
      prev=p
    }
    assert.ok(Math.hypot(end.x-prev.x,end.z-prev.z)<.001)
  }
})
