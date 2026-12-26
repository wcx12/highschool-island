import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {buildPavilion} from '../src/pavilion.js'
import {pavilion,stepAt,gardenSurface} from '../src/garden-plan.js'
import {Batch} from '../src/mesh.js'
import {toCampus,groundAt,high} from '../src/district.js'
import {free,canCross,moveBody} from '../src/navigation.js'
import {benchExit} from '../src/quiet.js'
import {placeById} from '../src/places.js'
import {dist} from '../src/math.js'

test('Both detail levels produce finite eaves, roof normals and tile coordinates',()=>{
  for(const low of [true,false]){
    const palette={low,illustration:k=>k,isMetric:()=>false,get:()=>({map:{}}),label:()=> 'letter'}
    const root=new Batch('garden',new T.Scene(),palette)
    buildPavilion(root)
    const model=root.children[0]
    assert.ok(model.sheets.has('pavilion-shingle'))
    for(const [code,sheet] of model.sheets){
      assert.ok(sheet.p.every(Number.isFinite)&&sheet.n.every(Number.isFinite)&&sheet.uv.every(Number.isFinite),code)
      assert.equal(sheet.p.length,sheet.n.length)
    }
  }
})
test('The centre stair is open, individual rises are small and side benches are solid',()=>{
  const p=placeById.pavilion
  assert.ok(canCross(p,benchExit))
  const seat={...benchExit}
  assert.equal(gardenSurface(pavilion.x,pavilion.z),pavilion.lift)
  let prev=high+pavilion.lift
  for(let z=.08;z<=stepAt(5)+.6;z+=.03){
    const pos=toCampus(pavilion.x,pavilion.z+z)
    const height=groundAt(pos.x,pos.z)
    assert.ok(Math.abs(height-prev)<.15)
    prev=height
  }
  assert.equal(prev,high)
  for(const side of [-1,1]){
    const pt=toCampus(pavilion.x+side*2,pavilion.z)
    assert.ok(!free(pt.x,pt.z))
    const q={...seat}
    moveBody(q,pt.x-seat.x,pt.z-seat.z)
    assert.ok(dist(q,seat)<1.65)
  }
})
test('Every walkable edge near the pavilion changes height by at most one step',()=>{
  const probe=(x,z)=>{
    const p=toCampus(pavilion.x+x,pavilion.z+z)
    return free(p.x,p.z)?groundAt(p.x,p.z):null
  }
  let edges=0
  for(let i=-80;i<=80;i++)for(let j=-70;j<=95;j++){
    const x=i*.05,z=j*.05,h=probe(x,z)
    if(h===null)continue
    for(const [dx,dz] of [[.17,0],[.12,.12],[0,.17],[-.12,.12]]){
      const g=probe(x+dx,z+dz)
      if(g===null)continue
      assert.ok(Math.abs(h-g)<.15,[x,z,h,g])
      edges++
    }
  }
  assert.ok(edges>3000)
})
