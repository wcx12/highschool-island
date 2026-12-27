import assert from 'node:assert/strict'
import test from 'node:test'
import {shadeBeds,shadeWalls} from '../src/terrace-plants.js'
import {free,canCross,route} from '../src/navigation.js'
import {normalize} from '../src/state.js'
import {fromPhoto} from '../src/after-photo.js'
import {placeById} from '../src/places.js'

test('all new tree seats stop movement, and covered old positions recover with journal, weather and heading',()=>{
  for(const [i,{x,z,w,d}] of shadeBeds.entries()){
    const [l,r,lo,hi]=shadeWalls[i]
    assert.ok(l<x-w/2&&r>x+w/2&&lo<z-d/2&&hi>z+d/2)
    for(const u of [-.5,-.25,0,.25,.5])for(const v of [-.5,0,.5]){
      const a={x:x+u*w,z:z+v*d,yaw:.376}
      assert.equal(free(a.x,a.z,0),false)
      const {last,stamps,sky,laps}=normalize({version:1,last:a,sky:'gold',stamps:['clock','bodhi'],laps:3})
      assert.ok(last&&free(last.x,last.z))
      assert.ok(Math.hypot(last.x-a.x,last.z-a.z)<2.43)
      assert.equal(last.yaw,a.yaw)
      assert.deepEqual(stamps,['clock','bodhi'])
      assert.equal(sky,'gold')
      assert.equal(laps,3)
    }
    assert.equal(canCross({x:l-.41,z},{x:r+.41,z}),false)
    assert.ok(free(r+.76,z))
  }
})

test('the photograph exits on the terrace still reach their subjects, including the elevated view',()=>{
  for(const key of ['bodhi','other','overlook','festival','anniversary','jia','yi']){
    const {start,dest}=fromPhoto(key)
    assert.ok(free(start.x,start.z),key)
    const path=route(start,dest)
    assert.ok(path?.length,key)
    let prev=start
    for(const point of path){
      assert.ok(canCross(prev,point),key)
      prev=point
    }
    assert.ok(Math.hypot(prev.x-dest.x,prev.z-dest.z)<.11)
  }
  assert.ok(canCross({x:7,z:-160.66},{x:49,z:-160.66}))
  assert.ok(route(placeById.clock,placeById.bodhi)?.length)
})
