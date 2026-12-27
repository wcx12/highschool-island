import {test} from 'node:test'
import assert from 'node:assert/strict'
import {entranceStop,toCampus,groundAt,high} from '../src/district.js'
import {laneBeds,groveView,leftBank,bankLift,rail,wall,wallX} from '../src/leaf-lane-plan.js'
import {canCross,free,route} from '../src/navigation.js'
import {leafStop,nearestPlace,places,placeById} from '../src/places.js'
import {normalize} from '../src/state.js'
import {caption} from '../src/prints.js'

const at=(x,d)=>toCampus(groveView.x+x,groveView.z-d)
test('The lane is a detour into the same autumn memory, reachable from every stamp',()=>{
  assert.equal(places.length,14)
  assert.equal(nearestPlace(leafStop,true),leafStop)
  assert.equal(leafStop.id,'avenue')
  assert.equal(leafStop.stamp,placeById.avenue.stamp)
  assert.match(caption(leafStop.photo).tag,/习作/)
  for(const p of places){
    assert.equal(nearestPlace(p,true),p)
    for(const [a,b] of [[p,leafStop],[leafStop,p]]){
      const path=route(a,b)
      assert.ok(path?.length,p.id)
      let previous=a
      for(const q of path){
        assert.ok(canCross(previous,q),p.id)
        previous=q
      }
      assert.ok(Math.hypot(previous.x-b.x,previous.z-b.z)<.001)
    }
  }
})
test('The curved rail and white wall have a continuous open walk between them',()=>{
  let previous=leafStop
  for(let i=280;i<=1990;i++){
    const d=i/50,q=at(leftBank(d)+(d<19?1:.86),d)
    assert.ok(canCross(previous,q),'blocked at '+d)
    const y=groundAt(q.x,q.z)
    assert.ok(Math.abs(y-high-bankLift(d))<.0001)
    const run=Math.hypot(q.x-previous.x,q.z-previous.z)
    assert.ok(Math.abs(y-groundAt(previous.x,previous.z))<run*.13+.000001)
    if(d<34.49)assert.equal(nearestPlace(q,true),leafStop)
    previous=q
  }
  const blocked=(x,d)=>{const p=at(x,d);assert.ok(!free(p.x,p.z),'miss at '+[x,d])}
  for(const [x,d]of laneBeds)blocked(x,d)
  for(const [d,x]of rail)blocked(x,d)
  for(let d=wall.near;d<wall.far;d+=.31)blocked(wallX(d),d)
})
test('A pre-lane viewpoint underneath the new bed moves to the same level looking the same way',()=>{
  const last=entranceStop(-28,-137,-.16)
  assert.equal(free(last.x,last.z),false)
  const data=normalize({last,stamps:['gate','avenue'],wishes:{avenue:'gold'}})
  const q=data.last
  assert.ok(q&&free(q.x,q.z))
  assert.ok(Math.hypot(last.x-q.x,last.z-q.z)<1.6)
  assert.equal(q.yaw,last.yaw)
  assert.deepEqual(data.stamps,['gate','avenue'])
  assert.deepEqual(data.wishes,{avenue:'gold'})
  assert.deepEqual(normalize(data),data)
})
