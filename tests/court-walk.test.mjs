import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {meshQuery} from '../scripts/geometry-rays.mjs'
import {courtAxis as A,archHalf,archDepth,courtBeds,courtSeats,underArch,archOccludes} from '../src/court-link.js'
import {standAt,boards,inks} from '../src/court-stands.js'
import {buildStoneArch} from '../src/stone-arch.js'
import {courtWalk} from '../src/court-walk.js'
import {SHOTS,setPlate} from '../src/plan.js'
import {fromPhoto} from '../src/after-photo.js'
import {mapStops,places,nearestPlace,archExit,squareStop,placeById} from '../src/places.js'
import {dist,rng} from '../src/math.js'
import {high,groundAt} from '../src/district.js'
import {free,indexSolids,route,moveBody,followDistance,barriers,rounds} from '../src/navigation.js'

const world=(x,z)=>({x:A.x+x,z:A.z+z})
const batch=(low=false)=>new Batch('test',new Group(),{low,isMetric:()=>false,label:()=> 'label',illustration:name=>name})
test('The two square landings share a map choice and do not add stamps or overlap the pavilion',()=>{
  assert.equal(places.length,14)
  assert.equal(mapStops.length,16)
  assert.equal(new Set(mapStops.map(p=>p.id)).size,mapStops.length)
  assert.equal(placeById.xuai,undefined)
  assert.notEqual(squareStop,placeById.pavilion)
  for(const a of [squareStop,archExit]){
    assert.equal(nearestPlace(a,true),a)
    assert.ok(free(a.x,a.z))
    for(const p of mapStops){
      assert.ok(route(a,p)?.length,p.id)
      assert.ok(route(p,a)?.length,p.id)
    }
  }
})
test('The arch is a full walk across one continuous terrace, with impassable piers, seats and beds',()=>{
  const {start,dest}=fromPhoto('xuai')
  assert.equal(dest,archExit)
  const p={...start},steps=route(start,dest)
  assert.ok(steps?.length)
  let sheltered=0
  for(const goal of steps){
    while(dist(p,goal)>.0001){
      const len=dist(p,goal),step=Math.min(len,.182)
      const d=moveBody(p,(goal.x-p.x)*step/len,(goal.z-p.z)*step/len)
      assert.ok(Math.abs(d-step)<.00001)
      assert.equal(groundAt(p.x,p.z),high)
      if(underArch(p.x,p.z))sheltered++
    }
  }
  assert.ok(sheltered>=17)
  assert.ok(dist(p,archExit)<.001)
  assert.equal(underArch(p.x,p.z),false)
  for(const {x,z} of courtBeds)assert.equal(free(x,z),false)
  for(const [x,z] of courtSeats)assert.equal(free(x,z),false)
  for(const sign of [-1,1]){
    const w=world(sign*(archHalf+1),3)
    moveBody(w,0,-10)
    assert.ok(w.z>A.z)
  }
})
test('The rendered opening, camera clearance and overhead cutaway agree',()=>{
  const b=batch()
  buildStoneArch(b)
  const rays=meshQuery(b)
  assert.ok(rays.count>3000)
  for(const x of [-1.5,-.45,0,.45,1.5]){
    for(const y of [.15,1.2,1.83]){
      assert.equal(rays.first([x,y,1.74],[x,y,-5.74]),null)
    }
  }
  for(const x of [-3,3])assert.ok(rays.first([x,1.4,1.74],[x,1.4,-5.74]))
  const start=world(0,-archDepth*.46)
  const ceil=rays.first([0,1.61,-archDepth*.46],[0,6,-archDepth*.46])
  assert.ok(ceil&&ceil.at[1]>3.1&&ceil.at[1]<3.71)
  const d=followDistance(start,high+1.61,0,1,0,5)
  assert.ok(d+1.61<ceil.at[1]&&d>1)
  assert.equal(followDistance(start,high+1.61,0,0,1,5),5)
  assert.equal(archOccludes(start,{...start,y:high+20},high),true)
  assert.equal(archOccludes(squareStop,{...squareStop,y:high+20},high),false)
})
test('Switching photo, ordinary walk and overhead views leaves no stale cutaway or event props',()=>{
  for(const low of [false,true]){
    const b=batch(low),court=courtWalk(b)
    const p=world(0,-1),cam={position:{...p,y:high+20}}
    assert.equal(court.show,false)
    assert.equal(court.frame(true,null,cam),false)
    assert.equal(court.show,true)
    assert.equal(court.frame(false,p,cam),true)
    assert.equal(court.show,false)
    assert.equal(court.cut,true)
    assert.equal(court.frame(false,p,cam),false)
    assert.equal(court.frame(false,null,cam),true)
    assert.equal(court.cut,false)
    assert.equal(court.show,false)
  }
})
test('The low camera projects two receding rows and a clear centre in the school album aspect ratio',()=>{
  const c=new PerspectiveCamera(55,1,.055,740),shot=SHOTS.xuai
  assert.equal(boards.length,4)
  assert.equal(inks.length,15)
  const {width,height}=shot.camera
  assert.deepEqual([width,height],[500,240])
  setPlate(c,shot,width,height)
  for(const s of [-1,1]){
    const rim=new Vector3(A.x+s*(archHalf+.69),high+1.4,A.z+.6).project(c)
    let y=-1,last=s*2
    for(let i=0;i<inks.length;i++){
      const {x,z,h,top}=standAt(s,i)
      const a=new Vector3(A.x+x,high+top,A.z+z).project(c)
      const b=new Vector3(A.x+x,high+top-h,A.z+z).project(c)
      assert.ok(Math.abs(a.x)<1&&Math.abs(a.y)<1&&a.z<1)
      assert.ok(s*(a.x-rim.x)>0&&s*a.x<s*last)
      assert.ok(a.y>b.y&&-a.y>y)
      last=a.x;y=-a.y
    }
  }
})
test('Collision buckets match the direct wall and planting tests at seams, heights and larger radii',()=>{
  const hit=indexSolids(barriers,rounds)
  const direct=(x,z,r,h)=>barriers.some(([a,b,c,d,t=5.1])=>x>=a-r&&x<=b+r&&z>=c-r&&z<=d+r&&h<t)
    ||rounds.some(([u,v,m,t=6.8])=>(x-u)**2+(z-v)**2<(r+m)**2&&h<t)
  const rand=rng(372)
  let count=0
  for(const r of [0,.16,.34,.404,.56,.561,1.2]){
    for(let i=0;i<980;i++){
      const x=i%7===0?Math.floor(rand(-15,16))*8:rand(-118,127)
      const z=i%5===0?Math.floor(rand(-30,-13))*8:rand(-238,-120)
      const h=i%2?rand(.17,7.61):-1
      const expected=direct(x,z,r,h)
      if(expected)count++
      assert.equal(hit(x,z,r,h),expected)
    }
  }
  assert.ok(count>200)
})
