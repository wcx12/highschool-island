import assert from 'node:assert/strict'
import {test} from 'node:test'
import {Group,PerspectiveCamera,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {slopeRay,fieldBank} from '../src/bank.js'
import {firstFork} from '../src/bodhi-wood.js'
import {flowers,skirts} from '../src/bodhi-bloom.js'
import {secondTree} from '../src/second-tree.js'
import {roofGarden} from '../src/roof-garden.js'
import {SHOTS,setPlate} from '../src/plan.js'
import {TRACK,lanePoint,lengthAt} from '../src/oval.js'
import {secondBed,smallBedWall} from '../src/terrace-plants.js'
import {fromPhoto} from '../src/after-photo.js'
import {free,canCross} from '../src/navigation.js'
import {rng,unit,cross,add,sub,mul} from '../src/math.js'

test('The planted hillside changes its depth without changing any projected point in the straight view',()=>{
  const cam=new PerspectiveCamera(55,1,.055,740)
  setPlate(cam,SHOTS.straight,500,281)
  const r=rng(922)
  for(let i=0;i<350;i++){
    const p=[r(-71,18),TRACK.y+r(-.1,23),r(-230,-208)]
    const q=p.slice(),normal=[0,1,0]
    slopeRay(q,normal)
    if(p[0]>=-18)assert.deepEqual(q,p)
    assert.ok(q[2]<=p[2])
    const a=new Vector3(...p).project(cam),b=new Vector3(...q).project(cam)
    assert.ok(Math.hypot(a.x-b.x,a.y-b.y)<1e-10)
    assert.ok(Math.abs(Math.hypot(...normal)-1)<1e-10)
  }
})

test('Transformed hillside normals agree with the differential of its curved surface',()=>{
  const r=rng(5093)
  for(let k=0;k<420;k++){
    const p=[r(-48.99,-18.01),TRACK.y+r(0,18),r(-218,-208)]
    const n=unit([r(-1,1),r(-1,1),r(-1,1)])
    const u=unit(cross(n,[.379,.8,.171])),v=unit(cross(n,u))
    const apply=P=>{slopeRay(P,[0,1,0]);return P}
    const tangent=d=>unit(sub(apply(add(p,mul(d,.0002))),apply(sub(p,mul(d,.0002)))))
    const expected=unit(cross(tangent(u),tangent(v)))
    const test=[1,2,3,...n,4],point=[1,2,3,...p,4]
    slopeRay(point,test,3)
    assert.deepEqual(test.slice(0,3),[1,2,3]);assert.equal(test[6],4)
    assert.ok(Math.hypot(...sub(expected,test.slice(3,6)))<1e-6)
  }
})

function make(low){
  const palette={low,isMetric:()=>false,illustration:name=>name,get:()=>({map:{}})}
  return new Batch('tree',new Group(),palette)
}
function audit(root){
  let triangles=0,min=[Infinity,Infinity,Infinity],max=min.map(x=>-x)
  for(const s of root.sheets.values()){
    assert.ok(s.n.every(Number.isFinite)&&s.c.every(Number.isFinite))
    assert.equal(s.p.length,s.n.length)
    assert.equal(s.p.length,s.c.length)
    for(let i=0;i<s.p.length;i+=3)for(let j=0;j<3;j++){
      min[j]=Math.min(min[j],s.p[i+j]);max[j]=Math.max(max[j],s.p[i+j])
    }
    triangles+=s.quads*2-s.missing.length
  }
  return {triangles,min,max}
}
test('The two rendering budgets keep the flared fork, lighter shoots, pointed leaves and red bed',()=>{
  const counts=[]
  for(const low of [true,false]){
    const b=make(low),v=make(low),t=make(low)
    firstFork(b);skirts(v);flowers(t)
    assert.ok(b.sheets.get('crotch').quads>350)
    assert.ok(v.sheets.get('菩提 · 叶脉').quads>=180)
    const wood=audit(b),flowersAt=audit(t),leaf=audit(v)
    assert.ok(wood.min[1]>1&&wood.max[1]>8)
    assert.ok(flowersAt.min[1]>.657&&flowersAt.max[1]<1.6)
    assert.ok(flowersAt.min[0]<-1.61&&flowersAt.max[0]>1.61)
    assert.ok(leaf.min[0]<-3.7&&leaf.max[0]>3)
    counts.push([wood.triangles,leaf.triangles,flowersAt.triangles])
  }
  for(let i=0;i<3;i++)assert.ok(counts[0][i]<counts[1][i])
})

test('Both versions of the courtyard keep the long planter at its existing location',()=>{
  for(const low of [true,false]){
    const b=make(low)
    secondTree(b)
    const long=b.children[0],bed=secondBed
    assert.deepEqual(long.group.position.toArray(),[bed.x,0,bed.z])
    const crown=audit(long)
    assert.ok(crown.max[1]>10&&crown.max[1]<15.5)
    const [l,r,a,d]=smallBedWall
    assert.equal(free((l+r)/2,(a+d)/2),false)
    const t=make(low)
    roofGarden(t)
    assert.ok(audit(t).max[1]>10)
  }
})

test('The low curb and flowered slope leave all five running lanes and ground starts clear',()=>{
  for(const low of [true,false]){
    const b=make(low);fieldBank(b)
    const bank=b.children.find(t=>t.group.name==='场边绿坡')
    const range=audit(bank)
    assert.ok(range.triangles>10000)
    for(const sheet of bank.sheets.values()){
      // No portion of the shifted western return may creep over the lane.
      const p=sheet.p
      for(let i=0;i<p.length;i+=3){
        if(p[i]<-26&&p[i+1]<TRACK.y+2.03)assert.ok(p[i+2]<-206)
      }
    }
  }
  for(let i=0;i<TRACK.lanes;i++){
    const rad=TRACK.r+TRACK.lane*(i+.5)
    let last=lanePoint(0,rad)
    for(let s=.41;s<=lengthAt(rad)+.41;s+=.41){
      const p=lanePoint(s,rad)
      assert.ok(free(p.x,p.z)&&canCross(last,p))
      last=p
    }
  }
  for(const key of ['festival','anniversary','other','bodhi','straight','curve']){
    const {start}=fromPhoto(key)
    assert.ok(free(start.x,start.z))
  }
})
