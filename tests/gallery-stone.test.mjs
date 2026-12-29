import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {promenade as lane,pathLift,leftAt,laneD,railSpan} from '../src/promenade.js'
import {sill,galleryCrown,galleryBarrier,wallCount,wallEdge,wallTop} from '../src/gallery-angle.js'
import {stemStrip} from '../src/gallery-autumn.js'
import {basin,turningTree} from '../src/gallery-turn.js'
import {galleryStone} from '../src/gallery-wall.js'
import {galleryTrunk} from '../src/avenue.js'
import {galleryPlantings} from '../src/gallery-bed.js'
import {free,canCross,obstructed} from '../src/navigation.js'
import {SHOTS,setPlate} from '../src/plan.js'
import {Batch} from '../src/mesh.js'
import {groundAt,high} from '../src/district.js'
import {initialState,normalize} from '../src/state.js'

test('The same 24 plane trees carry fewer leaf sprays in the lightest build',()=>{
  function growth(low){
    return galleryPlantings().map(({x,w,split,r},i)=>{
      const b=new Batch('test',new Group(),{low,isMetric:()=>false})
      const wood=[],tube=b.tube.bind(b)
      b.tube=(...args)=>{
        const [p,q,a,d,,,,opts]=args
        if(opts?.smooth)wood.push([p,q,a,d])
        tube(...args)
      }
      galleryTrunk(b,i,x,w,split,r)
      return {wood,sprays:b.sheet('spray-leaf').quads+b.sheet('spray-mass').quads}
    })
  }
  const light=growth(true),full=growth(false)
  assert.equal(light.length,24)
  for(const [i,t] of light.entries()){
    assert.ok(t.wood.length>=24)
    assert.deepEqual(t.wood,full[i].wood)
    assert.ok(t.sprays>=60&&t.sprays<=full[i].sprays-60)
  }
})

const point=(w,x)=>({x:lane.x+w,z:lane.z+x})
function project(){
  const camera=new PerspectiveCamera(),shot=SHOTS.avenue
  const {width,height}=shot.camera
  setPlate(camera,shot,width,height)
  return (w,x,y)=>{
    const v=new Vector3(lane.x+w,high+y,lane.z+x).project(camera)
    return [(v.x+1)*width/2,(1-v.y)*height/2]
  }
}
test('The top of the iron frame descends with the upper rim of the panels',()=>{
  const aim=project()
  const band=(w,k=1)=>aim(w,leftAt(w),pathLift(w)+laneD.lip+k*railSpan(w))
  const readings=[[52,244.4],[75,249.2],[96,254.2],[126,261.27],[159,269.89],[176,273.4],[196,279.1],[224,285.06],[256,292.44],[271,298.47],[283,302.58],[301,306.16],[308,308.17],[323,311.55],[336,316.31],[352,320.09],[364,323.33],[375,325.66],[384,327.5],[394,330.39],[406,331.94],[415,333.51],[427,333.61],[437,335.42],[446,336.41]]
  for(const [u,v]of readings){
    let a=0,b=28*laneD.interval
    for(let i=0;i<22;i++){
      const m=(a+b)/2
      if(band(m)[0]<u)a=m
      else b=m
    }
    assert.ok(Math.abs(band(a)[1]-v)<1.8,'upper rail '+u)
    assert.ok(band(a,.83)[1]>band(a)[1]+3)
  }
  for(let j=-11;j<=28;j++){
    const h=railSpan(j*laneD.interval)
    assert.ok(h>.9&&h<1.3)
    assert.ok(Math.abs(railSpan(j*laneD.interval)-railSpan((j+1)*laneD.interval))<.043)
  }
})

test('The gallery has a splayed stone face and seven separate cap rims',()=>{
  const photo=project()
  // Near and far corners, sampled in the 604 by 403 photograph.
  for(const [w,u,v] of [[sill.near,604,276],[sill.far,529,221]]){
    const [x,y]=photo(w,wallEdge(w),wallTop(w))
    assert.ok(Math.hypot(x-u,y-v)<1.1)
  }
  for(const [i,[u,v]] of [[539,144],[543,139],[550,133],[557,129],[565,120],[579,110],[596,98]].entries()){
    const crown=galleryCrown(i)
    const q=photo(crown.w,crown.x,crown.y)
    assert.ok(Math.hypot(q[0]-u,q[1]-v)<3.2)
    assert.ok(crown.y-wallTop(crown.w)>4)
  }
})
test('The sloping face reclaims the old corner without taking any part of the path',()=>{
  assert.equal(galleryBarrier.length,wallCount+1)
  for(const [a,b,x,r,h] of galleryBarrier){
    assert.ok(a>=27.2&&b<=55&&a<b&&r===17.92&&x>=4.91)
    assert.ok(x<=wallEdge(b)&&x>=wallEdge(a)-.17)
    assert.ok(h>=wallTop(b)+.1)
  }
  let previous
  for(let i=0;i<=800;i++){
    const w=sill.near+.27+(sill.far-sill.near-.54)*i/800,x=wallEdge(w)
    const safe=point(w,x-.664)
    const stop=point(w,x)
    assert.ok(free(safe.x,safe.z))
    assert.ok(!free(stop.x,stop.z,0))
    assert.ok(obstructed(stop.x,stop.z,.024,2.87))
    assert.ok(!canCross(safe,point(w,x+.36)))
    if(previous)assert.ok(canCross(previous,safe))
    assert.ok(Math.abs(groundAt(safe.x,safe.z)-high-pathLift(w))<1e-6)
    previous=safe
  }
  for(const [w,x] of [[29,4.3],[39,3.1],[51.04,.36]]){
    const last={...point(w,x),yaw:-1.349}
    assert.deepEqual(normalize({...initialState(),last}).last,last)
  }
})
test('Both ends of the wall and all stone below eye height are solid in the walking scene',()=>{
  for(const low of [true,false]){
    const b=new Batch('test',new Group(),{low,isMetric:()=>false,illustration:id=>id})
    const leaves=[]
    galleryStone(b,(_,x,y,z)=>leaves.push([x,y,z]))
    assert.equal(leaves.length,56)
    let count=0
    for(const {p} of b.sheets.values()){
      for(let i=0;i<p.length;i+=3){
        const [x,y,z]=p.slice(i,i+3)
        assert.ok(Number.isFinite(x+y+z))
        if(y>high+pathLift(-z)+2.34)continue
        const q=point(-z,x)
        assert.equal(free(q.x,q.z,.02),false,'exposed '+[x,y,z])
        count++
      }
    }
    assert.ok(count>=35)
  }
})

test('The peeling bark has no gaps at the four bends of each lower stem',()=>{
  for(const low of [false,true]){
    for(const [i,{r,split}]of galleryPlantings().entries()){
      const b=new Batch('test',new Group(),{low,isMetric:()=>false})
      const spine=Array.from({length:5},(_,k)=>[Math.cos(i+k)*.071,k*split/4,Math.sin(i+k)*.062])
      stemStrip(b,i,spine,r,'#f9e0c2')
      const {p,uv,quads}=b.sheet('plane-mottle')
      const n=low?6:9
      assert.equal(quads,n*4)
      const point=(level,j,corner)=>{
        const k=(level*n+j)*4+corner
        return p.slice(k*3,k*3+3)
      }
      for(let level=0;level<4;level++){
        for(let j=0;j<n;j++){
          assert.deepEqual(point(level,j,1),point(level,(j+1)%n,0))
          assert.deepEqual(point(level,j,2),point(level,(j+1)%n,3))
          if(level===3)continue
          assert.deepEqual(point(level,j,2),point(level+1,j,1))
          assert.deepEqual(point(level,j,3),point(level+1,j,0))
          const k=(level*n+j)*8,t=k+n*8
          assert.deepEqual(uv.slice(k+4,k+6),uv.slice(t+2,t+4))
          assert.deepEqual(uv.slice(k+6,k+8),uv.slice(t,t+2))
        }
      }
    }
  }
})
test('The last tree and its planter leave the old end of the bed passable on both sides',()=>{
  for(const low of [false,true]){
    const b=new Batch('test',new Group(),{low,isMetric:()=>false})
    turningTree(b)
    let count=0
    for(const [id,{p}] of b.sheets){
      if(id==='contactBox')continue
      for(let i=0;i<p.length;i+=3){
        const [x,y,z]=p.slice(i,i+3)
        assert.ok(Number.isFinite(x+y+z))
        if(y>high+2.36)continue
        const spot=point(-z,x)
        assert.equal(free(spot.x,spot.z,0),false,'exposed '+[x,y,z])
        count++
      }
    }
    assert.ok(count>40)
    for(const x of [.4,3.725]){
      assert.ok(canCross(point(55.62,x),point(64.53,x)))
    }
    const image=project()
    const [x,y]=image(basin.w,basin.x,2.5)
    assert.ok(x>=487&&x<=499&&y>=320&&y<=331)
  }
})
