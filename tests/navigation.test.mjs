import {test} from 'node:test'
import assert from 'node:assert/strict'
import {free,route,canCross,moveBody} from '../src/navigation.js'
import {places,ORIGIN} from '../src/places.js'
import {dist} from '../src/math.js'
import {gatePlanters} from '../src/terrace-plants.js'
import {toCampus,toYard} from '../src/district.js'

test('Every advertised stop has a usable position and a traversable route from every other stop',()=>{
  const all=[{id:'start',...ORIGIN},...places]
  for(const a of all){
    assert.ok(free(a.x,a.z),a.id)
    for(const b of all){
      const points=route(a,b)
      assert.ok(points,a.id+' to '+b.id)
      let last=a
      for(const q of points){
        assert.ok(canCross(last,q),JSON.stringify({a,b,last,q}))
        last=q
      }
      assert.equal(dist(last,b),0)
    }
  }
})
test('A large move cannot cross a column or the tree bed',()=>{
  const p=toCampus(5.47,4),q2=toCampus(5.47,-8)
  assert.ok(!canCross(p,q2))
  assert.ok(!free(...Object.values(toCampus(5.47,-.43))))
  const check=toYard(p.x,p.z)
  assert.ok(Math.abs(check.u-5.47)<.00001&&Math.abs(check.v-4)<.00001)
  const q={x:57.54,z:-157}
  moveBody(q,0,-13)
  assert.ok(q.z>-161)
})
test('Both forecourt palms obstruct walking while the approach under the arch stays open',()=>{
  for(const [x,z,size] of gatePlanters){
    const edge=toCampus(x,z+.75*size),side=toCampus(x-Math.sign(x)*1.67,z)
    assert.ok(!free(edge.x,edge.z))
    assert.ok(free(side.x,side.z))
    assert.ok(!canCross(toCampus(x+1.69,z),toCampus(x-1.69,z)))
    assert.ok(canCross(toCampus(0,z+1.66),toCampus(0,z-6.24)))
  }
})
test('Invalid destinations and non-numeric values never leak into movement',()=>{
  for(const b of [{x:NaN,z:0},{x:999,z:0},{x:6,z:-35}]){
    assert.equal(route(ORIGIN,b),null)
  }
})
