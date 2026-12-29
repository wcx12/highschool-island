import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {free} from '../src/navigation.js'
import {entranceStop} from '../src/district.js'
import {currentLayout} from '../src/old-pose.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {forecourtBeds,stationary} from '../src/terrace-plants.js'

await exercise('forecourt',async({p,open,tap,shot,state})=>{
  const plate=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const walk=()=>p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  await open('#photo-reverse')
  await plate('reverse')
  await shot('reverse')
  await tap('#enterShot')
  await walk()
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length,undefined,{timeout:32000})
  await p.locator('#prompt').waitFor()
  assert.match(await p.locator('#prompt').innerText(),/把校名/)
  assert.deepEqual((await state()).stamps,[])
  await shot('gate')
  const moves=[]
  for(const [name,[u,v]] of [['tree',forecourtBeds[0]],['kerb',stationary[0]]]){
    await open('#photo-gate')
    await plate('gate')
    const last=entranceStop(u,v,1.96)
    const save={...initialState(),stamps:['motto'],visited:['motto'],last,layout:currentLayout}
    await p.evaluate(({key,save})=>{
      history.replaceState(null,'','#walk')
      localStorage.setItem(key,JSON.stringify(save))
    },{key:SAVE_KEY,save})
    const response=await p.reload({timeout:66000})
    assert.equal(response.status(),200)
    await walk()
    const player=await p.evaluate(()=>window.__ISLAND_TEST__.player)
    const shift=Math.hypot(player.x-last.x,player.z-last.z)
    assert.ok(free(player.x,player.z))
    assert.ok(shift>0&&shift<3.2,'adjustment '+shift)
    assert.equal(player.yaw,last.yaw)
    assert.deepEqual((await state()).stamps,['motto'])
    await shot(name)
    moves.push({name,shift,headingRetained:true})
  }
  return {walked:true,moves}
},['touch','desktop'])
