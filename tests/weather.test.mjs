import * as T from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {mirrorEye} from '../src/after-rain.js'
import {createStudentFactory} from '../src/student.js'
import {newTrunks,secondBed,trunkCircles} from '../src/terrace-plants.js'
import {free,canCross,moveBody} from '../src/navigation.js'
import {normalize} from '../src/state.js'

test('A puddle reflection remains registered to a level pavement plane across the two districts',()=>{
  const camera=new T.PerspectiveCamera(57,1,.067,820)
  const reflected=new T.PerspectiveCamera()
  for(const y of [0,6.1])for(const aspect of [.521,1,1.94])for(const yaw of [-2.9,-1,0,.97,2.37])
  for(const pitch of [-.64,-.32,-.081,.13]){
    camera.position.set(53,y+1.77,-58)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    camera.aspect=aspect;camera.updateProjectionMatrix();camera.updateMatrixWorld()
    assert.ok(mirrorEye(reflected,camera,y))
    assert.ok(Math.abs(reflected.position.y-y+1.77)<1e-8)
    const p=new T.Vector3(53+5*Math.sin(-yaw),y,-58-5*Math.cos(yaw))
    const a=p.clone().project(camera),b=p.clone().project(reflected)
    assert.ok(Math.abs(a.x*.76-b.x)<1e-7&&Math.abs(a.y*.82+b.y)<1e-7)
    assert.ok(b.z< -1)
    p.y+=.87
    assert.ok(p.project(reflected).z> -1)
  }
})
test('Canopy grip tracks the hand through strides and a wave, then hides when dry',()=>{
  const scene=new T.Scene(),surface=new T.MeshLambertMaterial()
  const factory=createStudentFactory(scene,{get:()=>surface,isMetric:()=>false})
  const actor=factory(0,1,true),model=actor.model
  const action={x:30.3,y:6.1,z:-114.03,delta:1/60,distance:.055}
  const hand=model.getObjectByName('forearm1')
  for(let i=0;i<146;i++){
    actor.pose({...action,yaw:i/16,time:i/60,rain:true,run:i>75,wave:i<28?.71:0})
    const canopy=model.getObjectByName('放学的伞')
    const handle=hand.localToWorld(new T.Vector3(0,-.256,-.007))
    assert.ok(handle.distanceTo(canopy.getWorldPosition(new T.Vector3()))<1e-6)
    assert.ok(canopy.visible)
  }
  actor.pose({...action,yaw:0,time:4})
  assert.ok(!model.getObjectByName('放学的伞').visible)
})
test('Each terrace tree blocks a crossing and a legacy stop is moved to the dry side',()=>{
  for(const [x,z,r] of trunkCircles.slice(-5)){
    assert.ok(!free(x,z))
    const a={x:x-1.16,z},b={x:x+1.16,z}
    assert.ok(free(a.x,a.z)&&free(b.x,b.z))
    assert.ok(!canCross(a,b))
    moveBody(a,3,0)
    assert.ok(a.x<x-r)
    const next=normalize({version:1,last:{x,z,yaw:.12},stamps:['gate','jingyuan'],sky:'rain'})
    assert.ok(free(next.last.x,next.last.z))
    assert.ok(Math.hypot(next.last.x-x,next.last.z-z)<.84)
    assert.equal(next.last.yaw,.12)
    assert.deepEqual(next.stamps,['gate','jingyuan'])
  }
  assert.equal(normalize({sky:'shower'}).sky,'shower')
})
test('The second planter is shared by both views, collision checks and save recovery',()=>{
  const pos={x:59+secondBed.x,z:-190+secondBed.z}
  assert.ok(free(36.31,-186.07))
  for(const [x,z] of [[pos.x,pos.z],[pos.x-2.5,pos.z+1.2],...newTrunks.slice(0,2)]){
    assert.equal(free(x,z),false)
    const data=normalize({version:1,last:{x,z,yaw:.22},sky:'gold',stamps:['bodhi','clock']})
    assert.ok(data.last&&free(data.last.x,data.last.z))
    assert.equal(data.last.yaw,.22)
    assert.deepEqual(data.stamps,['bodhi','clock'])
    assert.ok(Math.hypot(data.last.x-x,data.last.z-z)<2.43)
  }
})
