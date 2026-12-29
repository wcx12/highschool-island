import assert from 'node:assert/strict'
import {test} from 'node:test'
import * as T from 'three'
import {buildPavilion} from '../src/pavilion.js'
import {bendingBranch} from '../src/pavilion-branch.js'
import {pavilionScript} from '../src/pavilion-script.js'
import {outline} from '../src/plaza-script.js'
import {roofHeight,fascia} from '../src/pavilion-roof.js'
import {baluster} from '../src/pavilion-seat.js'
import {pavilion,stepAt,gardenSurface,parapets,stoneRun} from '../src/garden-plan.js'
import {Batch} from '../src/mesh.js'
import {toCampus,groundAt,high} from '../src/district.js'
import {initialState,normalize} from '../src/state.js'
import {free,canCross,moveBody,route} from '../src/navigation.js'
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

test('Cut stone, seat heights and the two ends of a rising eave meet without a gap',()=>{
  for(let i=0;i<=100;i++){
    const t=i/100
    assert.equal(roofHeight(t,-1),roofHeight(t,1))
    assert.equal(fascia(t),fascia(-t))
    assert.ok(fascia(t)>.19&&fascia(t)<.32)
    assert.ok(roofHeight(1,t)-fascia(t)>pavilion.dim.tie+pavilion.dim.bar)
    const [height,radius]=baluster(t)
    assert.ok(height>pavilion.dim.seat&&height<pavilion.dim.back)
    if(!i)continue
    const [h,r]=baluster((i-1)/100)
    assert.ok(height>h&&radius>=r&&radius-r<.005)
  }
  const count=200
  for(const {x,z,dir,w} of parapets){
    for(let j=0;j<=count;j++){
      const u=x+dir*3*stoneRun*j/count
      for(const radius of [.02,.34]){
        const p=toCampus(pavilion.x+u,pavilion.z+z)
        assert.ok(!free(p.x,p.z,radius))
      }
    }
    const inside=x-dir*(w/2+.38)
    for(let i=2;i<=4;i++){
      const p=toCampus(pavilion.x+inside,pavilion.z+stepAt(i)-.1)
      assert.ok(free(p.x,p.z))
      assert.ok(Math.abs(groundAt(p.x,p.z)-high-pavilion.lift*(1-i/5))<1e-6)
    }
  }
  for(let i=-5;i<=5;i++){
    const at=z=>toCampus(pavilion.x+.1*i,pavilion.z+z)
    assert.ok(canCross(at(stepAt(5)+1),at(0)))
  }
})

test('All three gold inscriptions have closed strokes with no missing face',()=>{
  assert.deepEqual(pavilionScript.map(x=>[x.name,x.ink.length]),[['勖',11],['艾',5],['亭',9]])
  for(const {w,h,ink} of pavilionScript){
    for(const s of ink){
      const points=outline(s,w,h)
      const triangles=T.ShapeUtils.triangulateShape(points,[])
      assert.equal(triangles.length,points.length-2)
      const area=pts=>Math.abs(T.ShapeUtils.area(pts))
      const parts=triangles.map(ids=>area(ids.map(i=>points[i])))
      assert.ok(parts.every(a=>a>1e-12))
      assert.ok(Math.abs(area(points)-parts.reduce((a,b)=>a+b))<1e-10)
    }
  }
})

test('The branch clears a walking visitor and the follow camera at both detail levels',()=>{
  const at=z=>toCampus(pavilion.x,pavilion.z+z)
  const far=at(9.5),near=at(4.9)
  for(const low of [true,false]){
    const b=new Batch('tree',new T.Scene(),{low,isMetric:()=>false})
    const frame=bendingBranch(b)
    b.group.updateMatrixWorld(true)
    const limb=b.children[0]
    const height=()=>{
      let lowest=Infinity
      const v=new T.Vector3()
      for(const s of limb.sheets.values()){
        const p=s.p
        for(let j=0;j<p.length;j+=3){
          v.fromArray(p,j).applyMatrix4(limb.group.matrixWorld)
          if(Math.abs(v.x)<.96)lowest=Math.min(v.y,lowest)
        }
      }
      assert.ok(Number.isFinite(lowest))
      return lowest+pavilion.lift
    }
    const resting=height()
    assert.ok(resting<1.56)
    assert.ok(frame(near))
    const raised=height()
    assert.ok(raised>2)
    assert.ok(!frame(near))
    assert.ok(!frame(far,near))
    assert.equal(height(),raised)
    assert.ok(frame(null,near))
    assert.equal(height(),resting)
    assert.ok(frame(far,null,true))
    assert.equal(height(),raised)
    assert.ok(!frame(near,null,true))
    assert.ok(frame(far))
    let last=0
    for(let i=0;i<=90;i++){
      frame(at(9.4-.05*i))
      const angle=limb.group.rotation.z
      assert.ok(angle>=last&&angle-last<.04)
      last=angle
    }
    assert.equal(height(),raised)
  }
})


test('A stopping point by the old stone railing can still reach the pavilion',()=>{
  const current=placeById.pavilion
  for(const [x,z] of [[-1.55,5.82],[-3.68,-3.04],[2.91,2.744],[3.201,2.744],[3.22,-2.94],[-.43,2.89]]){
    const p={...toCampus(pavilion.x+x,pavilion.z+z),yaw:.627}
    const file={...initialState(),last:p,stamps:['clock'],visited:['clock'],sky:'rain',laps:3,fastest:51.7}
    const state=normalize(file)
    assert.ok(state.last&&free(state.last.x,state.last.z)&&route(state.last,current))
    assert.ok(dist(state.last,p)<4)
    assert.equal(state.last.yaw,p.yaw)
    assert.deepEqual({...state,last:p},file)
    assert.deepEqual(normalize(state),state)
    if(free(p.x,p.z))assert.deepEqual(state.last,p)
  }
})

test('The swept tip clears the first-person camera as it passes over the stairs',()=>{
  for(const low of [true,false]){
    const b=new Batch('branch',new T.Scene(),{low,isMetric:()=>false})
    const frame=bendingBranch(b),limb=b.children[0]
    const pts=[]
    for(const s of limb.sheets.values()){
      const p=s.p
      for(let i=0;i<p.length;i+=3)pts.push(new T.Vector3().fromArray(p,i))
    }
    b.group.updateMatrixWorld(true)
    const v=new T.Vector3()
    let tested=0
    for(let i=-20;i<=13;i++)for(let j=30;j<=70;j++){
      const x=i*.079,z=j*.097
      const p=toCampus(pavilion.x+x,pavilion.z+z)
      if(!free(p.x,p.z))continue
      frame(p)
      const eye=groundAt(p.x,p.z)-high-pavilion.lift+1.56
      for(const point of pts){
        v.copy(point).applyMatrix4(limb.group.matrixWorld)
        if((v.x-x)**2+(v.z-z)**2>.36**2)continue
        assert.ok(v.y-eye>.2)
        tested++
      }
    }
    assert.ok(tested>1000)
  }
})