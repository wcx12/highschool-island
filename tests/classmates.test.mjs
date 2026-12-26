import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {createStudentFactory} from '../src/student.js'
import {bindClassmate} from '../src/classmates.js'
import {pupils,reply,targetAt} from '../src/school-life.js'
import {canCross,free} from '../src/navigation.js'
import {dist} from '../src/math.js'
import {groundAt} from '../src/district.js'
import {lengthAt,TRACK} from '../src/oval.js'

test('All fictional pupil routes remain on traversable surfaces, including turns and end pauses',()=>{
  assert.equal(new Set(pupils.map(a=>a.id)).size,pupils.length)
  for(const a of pupils){
    const start=targetAt(a,0)
    let prev=start
    const duration=a.runner?lengthAt(TRACK.r+a.lane*TRACK.lane)/a.speed:a.total
    const count=Math.ceil(duration*12)
    for(let i=1;i<=count;i++){
      const p=targetAt(a,duration*i/count)
      assert.ok(free(p.x,p.z),a.id)
      assert.ok(canCross(prev,p),a.id)
      assert.ok(dist(prev,p)<=a.speed/12+1e-5,a.id)
      assert.ok(Math.abs(groundAt(prev.x,prev.z)-groundAt(p.x,p.z))<.21)
      prev=p
    }
    assert.ok(dist(start,prev)<.0001)
  }
})
test('Conversations use local story flags, never the player’s postcard',()=>{
  for(const a of pupils){
    const state={sky:'rain',card:'private',wishes:{},laps:0}
    for(let i=0;i<6;i++){
      const line=reply(a.id,state,i)
      assert.ok(line.length>5)
      assert.ok(!line.includes('private'))
    }
  }
  assert.match(reply('hello',{wishes:{motto:'诚'}}),/「诚」/)
  assert.match(reply('hello',{sky:'rain'}),/伞/)
  assert.match(reply('coach',{laps:7}),/7 圈/)
  assert.match(reply('fly',{wishes:{zhixing:'glider'}}),/刚才/)
})
test('One skinned mesh preserves the original joint motion and shares the bind geometry',()=>{
  const scene=new T.Scene()
  const mat=new T.MeshLambertMaterial()
  const factory=createStudentFactory(scene,{get:()=>mat,isMetric:()=>false})
  const cache=new Map()
  const batch=factory(1,.95),original=factory(1,.95)
  const body=bindClassmate(batch,cache,1)
  const other=bindClassmate(factory(1,1.03),cache,1)
  assert.equal(body.geometry,other.geometry);assert.notEqual(body.skeleton,other.skeleton)
  const args={x:31,z:-9.23,y:3.16,yaw:1.75,time:6.78,wave:.83,distance:.07,delta:1/30}
  original.pose(args);batch.pose(args)
  scene.updateMatrixWorld(true)
  body.skeleton.update()
  let start=0
  const a=new T.Vector3(),b=new T.Vector3()
  original.model.traverse(o=>{
    if(!o.isMesh||o.parent===original.model)return
    const q=o.geometry.attributes.position
    for(let i=0;i<q.count;i+=23){
      o.getVertexPosition(i,a).applyMatrix4(o.matrixWorld)
      body.getVertexPosition(start+i,b).applyMatrix4(body.matrixWorld)
      assert.ok(a.distanceTo(b)<.00005,o.name)
    }
    start+=q.count
  })
  assert.equal(start,body.geometry.attributes.position.count)
})
