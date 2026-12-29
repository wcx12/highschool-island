import test from 'node:test'
import assert from 'node:assert/strict'
import {makeEasel} from '../src/easel.js'
import {artBoard,easels,easelWall,yi} from '../src/jingyuan-plan.js'
import {artStop,mapStops,nearestPlace,placeById,places} from '../src/places.js'
import {free,canCross,playerRadius} from '../src/navigation.js'
import {dist} from '../src/math.js'
import {normalize,createSave,initialState} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {landscapeKeys} from '../src/art-colors.js'

function harness(){
  const requests=[],painted=[],updates=[]
  let visible=false
  const decode=code=>new Promise((resolve,reject)=>requests.push({code,resolve,reject}))
  const easel=makeEasel(decode,image=>painted.push(image),on=>{visible=on})
  const set=code=>easel.update(code,failed=>updates.push(failed))
  return {easel,set,requests,painted,updates,get visible(){return visible}}
}

test('Only three existing palette choices reach the exhibition, never arbitrary material',async()=>{
  const h=harness()
  for(const bad of [null,undefined,'',true,120,'---','333','271',' 201','1222','<svg>',{},['110']])h.set(bad)
  assert.equal(h.visible,false)
  assert.equal(h.requests.length,0)
  for(const [key]of landscapeKeys){
    h.set(key);h.set(key)
    assert.equal(h.visible,false)
    const r=h.requests.at(-1)
    assert.equal(r.code,key)
    r.resolve(key)
    await Promise.resolve()
    assert.equal(h.visible,true)
    h.set(null)
    assert.equal(h.visible,false)
    h.set(key)
    assert.equal(h.visible,true)
  }
  assert.equal(h.requests.length,27)
  assert.deepEqual(h.painted,landscapeKeys.map(([key])=>key))
  assert.deepEqual(h.updates,Array(27).fill(false))
})

test('Old decodes, print mode, decode failures and disposal cannot expose a stale painting',async()=>{
  const h=harness()
  h.set('100');h.set('020')
  h.requests[1].resolve('second')
  await Promise.resolve()
  h.requests[0].resolve('first')
  await Promise.resolve()
  assert.deepEqual(h.painted,['second'])
  h.set('000');h.set(null)
  h.requests[2].resolve('hidden')
  await Promise.resolve()
  assert.equal(h.visible,false)
  assert.deepEqual(h.updates,[false])
  h.set('000')
  assert.equal(h.visible,true)
  h.set('111')
  h.requests[3].reject(new Error('decode'))
  await Promise.resolve()
  assert.equal(h.visible,false)
  assert.deepEqual(h.updates,[false,true])
  for(let i=0;i<90;i++)h.set('111')
  assert.equal(h.requests.length,4)
  h.set('021');h.set('000')
  h.requests[4].resolve('cancelled')
  await Promise.resolve()
  assert.equal(h.visible,true)
  h.set('222')
  h.easel.dispose()
  h.requests[5].resolve('disposed')
  await Promise.resolve()
  assert.equal(h.visible,false)
  assert.deepEqual(h.painted,['second','hidden'])
  h.set('122')
  assert.equal(h.requests.length,6)
})

test('The new viewpoint is a walkable detour with one shared journal entry',()=>{
  assert.equal(artStop.id,'jingyuan')
  assert.ok(!mapStops.includes(artStop)&&!places.includes(artStop))
  assert.equal(nearestPlace(artStop,true),artStop)
  assert.equal(nearestPlace(placeById.jingyuan,true),placeById.jingyuan)
  assert.ok(canCross(placeById.jingyuan,artStop))
  assert.ok(free(artStop.x,artStop.z))
  assert.equal(artStop.x,yi.base[0]-artBoard.x)
  const reach=yi.base[2]-artBoard.z-artStop.z
  assert.ok(Math.abs(1.56+Math.tan(.016)*reach-artBoard.mid)<.02)
  for(const [w,h] of [[320,568],[390,844],[844,390],[1366,768]]){
    const span=reach*2*Math.tan((w/h<.81?77:68)*Math.PI/360)
    assert.ok(artBoard.width+.16<span*w/h&&artBoard.height<span)
  }
  for(let i=0;i<easels.count;i++){
    const x=yi.base[0]-easels.first-i*easels.step
    for(const dx of [-.64,0,.64])assert.ok(!free(x+dx,yi.base[2]-easels.z))
  }
})

test('Old spots under an easel relocate locally, preserving bearing, progress and the palette',()=>{
  const [l,r,a,b]=easelWall
  let checks=0
  for(let x=l-playerRadius;x<=r+playerRadius;x+=.27)for(let z=a-playerRadius;z<=-125.34;z+=.21){
    const last={x,z,yaw:.717},prior={...initialState(),last,stamps:['clock','jingyuan'],
      visited:['clock','jingyuan'],laps:5,sky:'blue',wishes:{jingyuan:'201'}}
    for(const layout of [undefined,currentLayout]){
      const {state}=createSave(()=>({getItem:()=>JSON.stringify({...prior,layout})}))
      assert.ok(state.last&&free(state.last.x,state.last.z))
      assert.equal(state.last.yaw,last.yaw)
      assert.ok(dist(state.last,last)<=3.25)
      assert.deepEqual({...state,last},prior)
      assert.deepEqual(normalize(state),state)
      checks++
    }
  }
  assert.ok(checks>800)
})
