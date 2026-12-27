import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {SHOTS,setPlate} from '../src/plan.js'
import {fromPhoto,stepPhoto} from '../src/after-photo.js'
import {nearestPlace} from '../src/places.js'
import {canCross,free,route} from '../src/navigation.js'

test('Ground-level picture starts preserve the projected camera heading and have clear routes',()=>{
  const cam=new PerspectiveCamera()
  let walks=0
  for(const [key,study]of Object.entries(SHOTS)){
    const action=fromPhoto(key)
    assert.ok(action?.label&&action.icon)
    if(action.screen!=='walk')continue
    walks++
    setPlate(cam,study,study.camera.width,study.camera.height)
    const {start,dest}=action
    assert.ok(Math.hypot(cam.position.x-start.x,cam.position.z-start.z,cam.rotation.y-start.yaw)<.000001,key)
    assert.ok(free(start.x,start.z))
    assert.equal(nearestPlace(dest,true),dest)
    const path=route(start,dest)
    assert.ok(path?.length,key)
    let p=start
    for(const q of path){assert.ok(canCross(p,q),key);p=q}
    assert.ok(Math.hypot(dest.x-p.x,dest.z-p.z)<.0001)
  }
  assert.equal(walks,Object.keys(SHOTS).length-4)
})
test('Models, activities and commemorative props have distinct exits',()=>{
  assert.equal(fromPhoto('zhengxin').screen,'stand')
  assert.equal(fromPhoto('festival').dest.id,'bodhi')
  assert.equal(fromPhoto('festival').label,'回到平日')
  assert.equal(fromPhoto('nocturne').screen,'stars')
  assert.equal(fromPhoto('readingHall').screen,'library')
  assert.equal(fromPhoto('pool').screen,'boat')
  for(const bad of ['missing','constructor','__proto__'])assert.equal(fromPhoto(bad),null)
})
test('One-row film strip wraps and every frame can be reached using the arrow buttons',()=>{
  const names=Object.keys(SHOTS)
  assert.equal(stepPhoto(names.at(-1),1),names[0])
  assert.equal(stepPhoto(names[0],-1),names.at(-1))
  assert.deepEqual(names.map((_,i)=>stepPhoto(names[0],i)),names)
  for(const k of names)assert.equal(stepPhoto(stepPhoto(k,1),-1),k)
})
