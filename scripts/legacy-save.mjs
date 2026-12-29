import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {SAVE_KEY,initialState} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {placeById} from '../src/places.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'

// Synthetic v0.31 stopping points. Loading these requires no real save.
const stops={
  touch:['gate',205.3763985,-286.298466206,2.164208272],
  desktop:['library',117.486282186,-145.692620117,3.735004599],
  landscape:['bodhi',57.54,-157.8,0],
  tiny:['pavilion',130.50303809,-177.897285396,2.164208272]
}
await exercise('legacy-save',async({p,profile,open,tap,shot,state})=>{
  const [id,x,z,yaw]=stops[profile]||stops.touch
  const journal={...initialState(),visited:['gate','hall','avenue'],stamps:['gate','avenue'],
    wishes:{avenue:'gold',hall:'umbrella'},ended:true,laps:2,fastest:54.14,sky:'sun'}
  const fixture={...journal,last:{x,z,yaw}}
  const eco=process.env.ECO==='yes'
  await p.addInitScript(([key,seed,quality,eco])=>{
    if(localStorage.getItem(key)===null)localStorage.setItem(key,JSON.stringify(seed))
    if(eco){
      localStorage.setItem(quality,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },[SAVE_KEY,fixture,DISPLAY_KEY,eco])
  const wait=mode=>p.locator('body[data-ready='+mode+']').waitFor({state:'attached'})
  const actual=()=>p.evaluate(()=>window.__ISLAND_TEST__.player)
  await open()
  await wait('welcome')
  assert.equal(await p.locator('#start span').innerText(),'继续散步')
  assert.deepEqual(await state(),fixture)
  await tap('#start')
  await wait('walk')
  const pos=await actual(),target=placeById[id]
  assert.ok(dist(pos,target)<1e-6)
  assert.ok(Math.abs(pos.yaw-target.yaw)<1e-6)
  await shot(id)
  // Reload the real entry point. pagehide writes the new position once.
  await p.reload({timeout:testTime(60000)})
  await wait('welcome')
  const current=await state()
  assert.deepEqual(current,{...journal,last:pos,layout:currentLayout})
  await tap('#start')
  await wait('walk')
  assert.deepEqual(await actual(),pos)
  assert.deepEqual(await state(),current)
  return {eco,id,version:current.version,layout:current.layout,progressPreserved:true,reloaded:true}
},['touch','desktop','landscape','tiny'])
