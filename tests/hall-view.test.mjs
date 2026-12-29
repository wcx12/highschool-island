import test from 'node:test'
import assert from 'node:assert/strict'
import {Box3,Group,MeshBasicMaterial,PerspectiveCamera,Ray,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {viewDetail} from '../src/detail.js'
import {behindHall,hallBody} from '../src/hall-view.js'
import {HALL} from '../src/plan.js'
import {groundAt} from '../src/district.js'
import {rng} from '../src/math.js'

const vec=(...xyz)=>new Vector3(...xyz)
const [x,y,z]=HALL
const {w,h,d}=hallBody
const center=vec(x,y+h/2,z+hallBody.z)
const wall=new Box3().setFromCenterAndSize(center,vec(w,h,d))
const sample=(x,y,z,w=4,h=3,d=4)=>new Box3().setFromCenterAndSize(vec(x,y,z),vec(w,h,d))
test('A complete projection is required before hiding any mesh behind the opaque hall',()=>{
  const eye=vec(55,8,-152)
  assert.equal(behindHall(eye,sample(45,9,-242)),true)
  assert.equal(behindHall(eye,sample(45,9,-180)),false)
  assert.equal(behindHall(eye,sample(45,72,-242)),false)
  assert.equal(behindHall(eye,sample(45,9,-242,160)),false)
  assert.equal(behindHall(eye,sample(45,9,-211,8,8,45)),false)
  assert.equal(behindHall(eye,sample(45,2,-242)),true)
  assert.equal(behindHall(vec(55,2,-152),sample(45,2,-242)),false)
  assert.equal(behindHall(vec(55,10,-243),sample(51,8,-155)),true)
  assert.equal(behindHall(vec(55,10,-201),sample(51,8,-155)),false)
})
test('Hidden box corners all hit the wall or the unbroken upper paving before the geometry',()=>{
  const rnd=rng(557)
  const contact=vec()
  let count=0
  for(let i=0;i<2000;i++){
    const eye=vec(rnd(-85,139),rnd(2,36),rnd(-321,-112))
    const b=sample(rnd(-80,111),rnd(3,37),rnd(-415,-135),rnd(.1,30),rnd(.1,19),rnd(.3,20))
    if(!behindHall(eye,b))continue
    for(const u of [b.min.x,b.max.x])for(const v of [b.min.y,b.max.y])for(const t of [b.min.z,b.max.z]){
      const target=vec(u,v,t),span=target.distanceTo(eye)
      const ray=new Ray(eye,target.clone().sub(eye).normalize())
      if(ray.intersectBox(wall,contact))assert.ok(contact.distanceTo(eye)<span)
      else{
        assert.ok(ray.direction.y<0)
        const k=(y-eye.y)/ray.direction.y
        assert.ok(k>0&&k<span)
        ray.at(k,contact)
        assert.ok(groundAt(contact.x,contact.z)>=y-.00001)
        assert.ok(contact.x>10&&contact.z> -194)
      }
      count++
    }
  }
  assert.ok(count>350)
})
test('Shadow casters, alternate water views and enlarged album models do not use stale bounds',()=>{
  const b=new Batch('moving',new Group(),{isMetric:()=>false,get:()=>new MeshBasicMaterial()})
  b.group.userData.dynamicBounds=true
  b.box(0,0,0,3,3,3,'#e8d2b3')
  const root=b.finish()
  const mesh=root.children[0]
  const camera=new PerspectiveCamera(55,1.5,.1,750)
  camera.position.set(55,8,-152);camera.updateMatrixWorld(true)
  let casts=false
  const shadow={getFrustum:()=>({intersectsBox:()=>casts})}
  const view=viewDetail(root,{shadow,blocked:behindHall})
  root.position.set(45,9,-242);root.updateMatrixWorld(true)
  view(camera,0)
  assert.equal(mesh.visible,false)
  casts=true
  view(camera,0)
  assert.equal(mesh.visible,true)
  casts=false
  view(camera,0,true)
  assert.equal(mesh.visible,true)
  view(camera,0)
  assert.equal(mesh.visible,false)
  root.position.set(55,9,-178);root.updateMatrixWorld(true)
  view(camera,0)
  assert.equal(mesh.visible,true)
})
