import test from 'node:test'
import assert from 'node:assert/strict'
import {standGroves} from '../src/sideline.js'
import {canCross,free} from '../src/navigation.js'
import {SHOTS} from '../src/plan.js'
import {SKIES} from '../src/light.js'
import {initialState,normalize} from '../src/state.js'
import {fromPhoto} from '../src/after-photo.js'
import {TRACK,outer,inner,lanePoint,lengthAt} from '../src/oval.js'

test('trees for the field are inside the existing seat bounds and leave the lane open',()=>{
  for(const [x,,,z] of standGroves){
    for(const u of [-1.25,0,1.25])for(const d of [-.79,.79]){
      assert.equal(free(x+u,z+d,0),false,'planting at '+x)
    }
  }
  assert.ok(canCross({x:-86,z:-162.44},{x:-14,z:-162.44}))
  for(let i=0;i<TRACK.lanes;i++){
    const r=inner+(i+.5)*(outer-inner)/TRACK.lanes
    for(let s=0;s<lengthAt(r);s+=.34){
      const {x,z}=lanePoint(s,r)
      assert.ok(free(x,z),'lane '+i+' at '+s)
    }
  }
})

test('the two photo light settings cannot overwrite game weather',()=>{
  assert.notEqual(SHOTS.curve.sky,SHOTS.straight.sky)
  for(const key of ['curve','straight']){
    const photo=SHOTS[key]
    assert.ok(SKIES[photo.sky])
    assert.equal(normalize({sky:photo.sky}).sky,initialState().sky)
    const {start}=fromPhoto(key)
    assert.ok(free(start.x,start.z))
  }
})
