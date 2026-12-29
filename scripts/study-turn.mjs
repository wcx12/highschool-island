import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {DISPLAY_KEY} from '../src/quality.js'
import {strict as assert} from 'node:assert'
import {currentLayout} from '../src/old-pose.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {shadeBeds} from '../src/terrace-plants.js'
import {free} from '../src/navigation.js'

// Use only the normal gallery controls and the real entry. No save is touched
// until a separate synthetic legacy position is tested after the journey.
await exercise('study-turn',async({open,p,shot,tap,state})=>{
  if(process.env.ECO==='yes')await p.addInitScript(key=>{
    localStorage.setItem(key,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  await open('#photo-bodhi')
  const plate=async key=>{
    await p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    assert.equal(new URL(p.url()).hash,'#photo-'+key)
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
  }
  await plate('bodhi')
  const empty=await state()
  const seen={},frames=[]
  // Include the temporary flower display, both clock faces and the patterned
  // avenue glass. Compare repeat visits at the screen's own aspect ratio.
  const sequence=['bodhi','jia','nocturne','other','overlook','anniversary','festival',
    'avenue','bookSide','drizzle','jia','curve','straight','jia','drizzle','festival','other',
    'straight','curve','avenue','bookSide',
    'anniversary','nocturne','overlook','bodhi']
  for(const key of sequence){
    if(frames.length){
      await tap('#strip [data-key="'+key+'"]')
      await plate(key)
    }
    await tap('#hide')
    await p.locator('body[data-clean]').waitFor({state:'attached'})
    const bytes=await p.screenshot({animations:'disabled'})
    if(seen[key]){
      if(!bytes.equals(seen[key]))await shot(key+'-changed')
      assert.ok(bytes.equals(seen[key]),'Frame changed during second visit to '+key)
    }else{
      seen[key]=bytes
      await shot(key)
    }
    await tap('#campus')
    await p.locator('body[data-clean]').waitFor({state:'detached'})
    frames.push(key)
  }
  assert.deepEqual(await state(),empty)
  await tap('#enterShot')
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length,undefined,{timeout:process.env.ISLAND_SOFTWARE==='yes'?testTime(112500):36000})
  await p.locator('#prompt').waitFor()
  const landed=await state()
  assert.ok(landed.visited.includes('bodhi'))
  assert.deepEqual(landed.stamps,[])
  await shot('walk')
  // Leave walk mode before writing the fixture. The autosave on pagehide
  // would otherwise (correctly) replace it with the position at the tree.
  await open('#photo-gate')
  await plate('gate')
  const {x,z}=shadeBeds[3]
  const last={x,z,yaw:1.396}
  const demo={...initialState(),sky:'gold',last,layout:currentLayout,visited:['clock'],stamps:['clock'],laps:2,fastest:49}
  await p.evaluate(({k,d})=>{
    localStorage.setItem(k,JSON.stringify(d))
    history.replaceState(null,'','#walk')
  },{k:SAVE_KEY,d:demo})
  assert.equal((await p.reload({timeout:testTime(68000)})).status(),200)
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  const player=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(free(player.x,player.z))
  assert.equal(player.yaw,last.yaw)
  const progress=await state()
  assert.deepEqual(progress.stamps,['clock'])
  assert.equal(progress.sky,demo.sky)
  assert.equal(progress.laps,demo.laps)
  assert.equal(progress.fastest,demo.fastest)
  const shift=Math.hypot(player.x-x,player.z-z)
  assert.ok(shift>0&&shift<2.43)
  await shot('legacy')
  return {frames,returns:frames.length-Object.keys(seen).length,walk:'bodhi',shift}
},['touch','desktop'])
