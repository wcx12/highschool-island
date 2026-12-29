import assert from 'node:assert/strict'
import test from 'node:test'
import {Group,Matrix3,Matrix4,MeshLambertMaterial,PerspectiveCamera,Vector3,Vector4} from 'three'
import {Batch} from '../src/mesh.js'
import {angle,entranceStop,groundAt,yardVector} from '../src/district.js'
import {MURAL,SHOTS,setPlate} from '../src/plan.js'
import {pavingFrame,pavingTransform,pooledLight} from '../src/plaza-light.js'
import {cornerCanopy} from '../src/plaza-canopy.js'
import {pair,giraffes} from '../src/plaza-sculpture.js'
import {pairStop,placeById,nearestPlace} from '../src/places.js'
import {canCross,free,followDistance,playerRadius} from '../src/navigation.js'
import {normalize} from '../src/state.js'

const sizes=[[999,666],[320,568],[390,844],[430,932],[844,390],[568,320],[810,1080],[1366,768]]
const wall=placeById.motto
const point=(x,y,z)=>new Vector3(...yardVector(MURAL[0]+x,y,MURAL[2]+z))
const up=new Vector3(0,1,0)
const local=(p,eye)=>p.clone().sub(eye).applyAxisAngle(up,-angle)

test('Low view reprojects the near paving and the reflected inscription over rotations',()=>{
  const plate=SHOTS.motto
  const camera=new PerspectiveCamera(46,1,.055,740)
  const {across,along,pivot}=pooledLight
  const n=new Vector3(across,1,along).normalize()
  const toMirror=new Matrix3(),toPaving=new Matrix4()
  for(const [w,h]of sizes){
    setPlate(camera,plate,w,h)
    const before=camera.matrixWorld.clone()
    pavingTransform(camera,plate,toMirror,pooledLight)
    pavingFrame(camera,toPaving)
    assert.ok(camera.matrixWorld.equals(before))
    for(const x of [-5.02,-2.68,.558,3.01,4.13]){
      const p=point(x,2.8,0)
      const mirror=new Vector3(x,2.8,-pivot).reflect(n)
      const sample=point(mirror.x,mirror.y,pivot+mirror.z).project(camera)
      const pos=new Vector3(sample.x,sample.y,1).applyMatrix3(toMirror)
      const actual=p.project(camera)
      assert.ok(Math.hypot((pos.x/pos.z-actual.x)*w,(pos.y/pos.z-actual.y)*h)<1e-4)
    }
    for(const p of [point(-.566,.006,10.672),point(.25,.012,11.365),point(.176,.006,11.42)]){
      const pixel=p.clone().project(camera)
      const q=new Vector4(...pixel.toArray(),1).applyMatrix4(toPaving)
      const expected=local(p,camera.position)
      assert.ok(new Vector3(q.x,q.y,q.z).multiplyScalar(1/q.w).distanceTo(expected)<1e-5)
    }
  }
})

test('Both figures stand on the raised bed with finite geometry and individually curved necks',()=>{
  const mat=new MeshLambertMaterial({vertexColors:true})
  const b=new Batch('sculptures',new Group(),{isMetric:()=>false,get:()=>mat})
  giraffes(b)
  const g=b.finish()
  assert.equal(g.children.length,2)
  g.updateMatrixWorld(true)
  const heights=[]
  for(const [i,figure]of g.children.entries()){
    let low=Infinity,high=-Infinity,faces=0
    figure.traverse(mesh=>{
      if(!mesh.isMesh||!mesh.name.endsWith('/ plain'))return
      const data=mesh.geometry
      const {position:v,normal:N}=data.attributes
      for(let j=0;j<v.count;j++){
        const p=new Vector3().fromBufferAttribute(v,j).applyMatrix4(mesh.matrixWorld)
        low=Math.min(low,p.y);high=Math.max(high,p.y)
        assert.ok(p.x>8.218&&p.x<14.817&&p.z>-.821&&p.z<2.34)
        assert.ok(Math.abs(new Vector3().fromBufferAttribute(N,j).length()-1)<.021)
      }
      faces+=data.index.count/3
    })
    heights.push(high)
    assert.ok(faces>1000)
    assert.ok(Math.abs(low-pair[i].origin[1])<.009)
    for(let j=1;j<pair[i].neck.length;j++){
      const row=pair[i].neck[j]
      assert.ok(row[1]>pair[i].neck[j-1][1]&&row[3]>0&&row[4]>0)
    }
  }
  assert.ok(heights[0]-heights[1]>.138)
  assert.ok(pair[0].neck.at(-1)[0]>0&&pair[1].neck.at(-1)[0]<0)
})

test('Low branches, joints and leaf tips stay clear of a walking player',()=>{
  for(const low of [false,true]){
    let checks=0
    const check=([x,y,z],radius)=>{
      assert.ok([x,y,z,radius].every(Number.isFinite))
      if(y>2.36)return
      const d=radius+playerRadius-.013
      for(let i=0;i<16;i++){
        const a=Math.PI*i/8
        const p=entranceStop(MURAL[0]+x+d*Math.cos(a),MURAL[2]+z+d*Math.sin(a))
        assert.ok(!free(p.x,p.z),'low branch at '+[x,y,z])
        checks++
      }
    }
    cornerCanopy({
      palette:{low},contact(){},
      quad(a,b,c,d){for(const p of [a,b,c,d])check(p,0)},
      orb(x,y,z,u,v,w){check([x,y-v,z],Math.max(u,w))},
      tube(a,b,r,q){
        const length=Math.hypot(...a.map((x,i)=>x-b[i]))
        const n=Math.max(1,Math.ceil(length/.097))
        for(let j=0;j<=n;j++){
          const t=j/n
          check(a.map((x,i)=>x+(b[i]-x)*t),r+(q-r)*t)
        }
      }
    })
    assert.ok(checks>1024)
  }
})

function cameraAt(p,width,height){
  const aspect=width/height,eyes=p===pairStop,pitch=eyes?p.pitch:-.005
  const camera=new PerspectiveCamera((eyes?68:55)+(aspect<.81?9:0),aspect,.06,740)
  const y=groundAt(p.x,p.z)+(eyes?1.56:1.61)
  const c=Math.cos(pitch),s=Math.sin(pitch)
  const dx=c*Math.sin(p.yaw),dz=c*Math.cos(p.yaw)
  const d=eyes?0:followDistance(p,y,dx,-s,dz,4.99)
  camera.position.set(p.x+d*dx,y-s*d,p.z+d*dz)
  camera.rotation.set(pitch,p.yaw,0,'YXZ')
  camera.updateProjectionMatrix()
  camera.updateMatrixWorld(true)
  return camera
}
test('The whole inscription and both sculptures fit at their walking stops on narrow screens',()=>{
  for(const [w,h]of sizes){
    const front=cameraAt(wall,w,h)
    for(const x of [-3.41,4.474])for(const y of [2.118,3.579]){
      const p=point(x,y,.116).project(front)
      assert.ok(Math.abs(p.x)<.939&&Math.abs(p.y)<.807)
    }
    const side=cameraAt(pairStop,w,h)
    for(const {origin:[x,y,z],size}of pair){
      for(const t of [-.225,.391])for(const v of [0,2.421]){
        const p=point(x+t*size,y+v*size,z+.31*size).project(side)
        assert.ok(Math.abs(p.x)<.962&&Math.abs(p.y)<.798)
      }
    }
  }
})

test('A detour around the bed shares one optional choice and leaves existing positions valid',()=>{
  assert.equal(pairStop.id,wall.id)
  assert.equal(pairStop.stamp,wall.stamp)
  const previous=entranceStop(5,-24.2)
  assert.equal(nearestPlace(previous,true),wall)
  for(const o of [previous,wall,pairStop]){
    const restored=normalize({last:o,stamps:['motto'],wishes:{motto:'正'}})
    assert.deepEqual(restored.last,{x:o.x,z:o.z,yaw:o.yaw})
    assert.deepEqual(restored.stamps,['motto'])
    assert.deepEqual(restored.wishes,{motto:'正'})
    assert.ok(free(o.x,o.z))
    assert.ok(canCross(o,pairStop)&&canCross(pairStop,o))
  }
  assert.equal(nearestPlace(pairStop,true),pairStop)
  const blocked=entranceStop(MURAL[0],MURAL[2]+6.12)
  assert.ok(!free(blocked.x,blocked.z)&&!canCross(wall,blocked))
})
