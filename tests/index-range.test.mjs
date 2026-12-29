import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Batch} from '../src/mesh.js'
import {viewDetail} from '../src/detail.js'
import {blockSize,motionPadding,rangeBounds,visibleRange} from '../src/index-range.js'
import {rng} from '../src/math.js'

const cache={enabled:true,autoUpdate:false,needsUpdate:false}
const camera=new T.PerspectiveCamera(48,1,.05,600)
function aim(x,z=8){
  camera.position.set(x,0,z)
  camera.lookAt(x,0,0)
  camera.updateMatrixWorld()
  return camera
}
function strip(mobile=false){
  const b=new Batch('strip',new T.Scene(),{get:()=>new T.MeshBasicMaterial()})
  if(mobile)b.group.userData.dynamicBounds=true
  // Each part spans exactly one block of indices.
  for(const x of [-24,-12,0,12,24]){
    for(let i=0;i<blockSize/6;i++)b.panel(x,(i%3)*.011,0,1,1,'#c8c8c8')
  }
  const root=b.finish(),mesh=root.children[0],g=mesh.geometry
  const shadow={map:{},getFrustum:()=>({intersectsBox:()=>true})}
  const view=viewDetail(root,{shadow,blocked:()=>false})
  return {g,mesh,view,shadow,root}
}

test('equal-size ranges follow a turn, while still shots and shadow refreshes keep all casters',()=>{
  const {view,g,mesh,shadow}=strip()
  const draw=(x,state=cache,edge=.001)=>{
    view(aim(x),edge,null,state)
    assert.equal(mesh.visible,g.drawRange.count>0)
    return [g.drawRange.start,g.drawRange.count]
  }
  const all=[0,blockSize*5]
  const version=g.index.version,buffer=g.index.array
  assert.deepEqual(draw(0),[2*blockSize,blockSize])
  assert.deepEqual(draw(12),[3*blockSize,blockSize])
  assert.deepEqual(draw(-12),[blockSize,blockSize])
  assert.deepEqual(draw(6),[0,0])
  assert.deepEqual(draw(-24),[0,blockSize])
  assert.deepEqual(draw(24),[4*blockSize,blockSize])
  assert.deepEqual(draw(72),[0,0])
  for(const q of [null,{}, {...cache,enabled:false},{...cache,autoUpdate:true},{...cache,needsUpdate:true}]){
    assert.deepEqual(draw(72,q),all)
  }
  assert.deepEqual(draw(0,cache,0),all)
  shadow.map=null
  assert.deepEqual(draw(72),all)
  assert.equal(g.index.version,version)
  assert.equal(g.index.array,buffer)
})
test('moving display models and the separate water camera never inherit clipped stationary ranges',()=>{
  const {view,g,root}=strip(true)
  view(aim(0),.002,null,cache)
  assert.deepEqual(g.drawRange,{start:0,count:5*blockSize})
  root.position.x=90
  root.updateMatrixWorld()
  view(aim(0),.002,null,cache)
  assert.equal(g.drawRange.count,0)
  view(aim(90),.002,null,cache)
  assert.deepEqual(g.drawRange,{start:0,count:5*blockSize})
  const b=strip()
  b.view(aim(24),.001,null,cache)
  assert.equal(b.g.drawRange.start,4*blockSize)
  const mirror=aim(-24).clone()
  b.view(aim(72),.001,mirror,cache)
  assert.deepEqual(b.g.drawRange,{start:0,count:blockSize})
  b.view(aim(72),.001,mirror)
  assert.deepEqual(b.g.drawRange,{start:0,count:5*blockSize})
  b.view(aim(72),.001,null,cache)
  assert.equal(b.g.drawRange.count,0)
})

test('a detail cutoff inside the last block can only shorten the original draw range',()=>{
  const {g}=strip(),box=new T.Box3(),out={}
  const arr=rangeBounds(g,new T.Matrix4())
  assert.equal(arr.length,30)
  assert.equal(arr.byteLength,5*24)
  const q=(x,end)=>{
    const cam=aim(x),frame=new T.Frustum().setFromProjectionMatrix(
      new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    visibleRange(arr,end,frame,box,out)
    return [out.start,out.count]
  }
  assert.deepEqual(q(0,blockSize*2+3),[blockSize*2,3])
  assert.deepEqual(q(0,blockSize*2),[0,0])
  assert.deepEqual(q(0,0),[0,0])
  assert.deepEqual(q(24,g.index.count-6),[4*blockSize,blockSize-6])
  assert.deepEqual(q(24,blockSize-3),[0,0])
})

test('rotated padded blocks contain their original vertices, and every discarded triangle misses the view',()=>{
  const b=new Batch('branches',new T.Scene(),{get:()=>new T.MeshBasicMaterial()})
  const r=rng(4019)
  for(let i=0;i<2600;i++)b.panel(i/12-95,r(-1,5),r(-4,4),r(.13,2),r(.1,2.1),'#654932','plain',r(-3,3))
  const g=b.finish().children[0].geometry
  const m=new T.Matrix4().makeRotationY(2.86).setPosition(57,8,-124)
  const arr=rangeBounds(g,m),ix=g.index.array,pos=g.attributes.position
  const box=new T.Box3(),v=new T.Vector3(),p=new T.Vector3(),q=new T.Vector3(),out={}
  const blocks=[]
  for(let i=0;i<arr.length;i+=6){
    const a=new T.Box3(p.fromArray(arr,i).clone(),q.fromArray(arr,i+3).clone())
    blocks.push(a)
    const inner=a.clone().expandByScalar(-motionPadding+.0001)
    for(let j=i/6*blockSize;j<Math.min((i/6+1)*blockSize,ix.length);j++){
      assert.ok(inner.containsPoint(v.fromBufferAttribute(pos,ix[j]).applyMatrix4(m)))
    }
  }
  const cam=new T.PerspectiveCamera(58,.55,.06,740)
  const frame=new T.Frustum(),proj=new T.Matrix4()
  let rejected=0,retained=0
  for(let k=0;k<120;k++){
    cam.position.set(r(-60,168),r(4,18),r(-105,-62))
    cam.lookAt(r(-40,160),10,-124);cam.updateMatrixWorld()
    frame.setFromProjectionMatrix(proj.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse))
    const end=3*Math.floor(r(1,ix.length/3))
    visibleRange(arr,end,frame,box,out)
    assert.equal(out.start%3+out.count%3,0)
    assert.ok(out.start>=0&&out.count>=0&&out.start+out.count<=end)
    for(let i=0;i<end;i+=3){
      if(i>=out.start&&i<out.start+out.count){retained++;continue}
      const block=blocks[Math.floor(i/blockSize)]
      assert.ok(!frame.intersectsBox(block))
      rejected++
    }
  }
  assert.ok(rejected>80000&&retained>10000)
})
