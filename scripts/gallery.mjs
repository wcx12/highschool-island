import {testTime} from './browser.mjs'
import {exercise} from './experience.mjs'
import {strict as assert} from 'node:assert'
import {free} from '../src/navigation.js'
import {DISPLAY_KEY} from '../src/quality.js'

await exercise('gallery',async({open,p,tap,shot,state,bounds})=>{
  const still=()=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  const inspect=()=>p.evaluate(()=>{
    const {budget,tier,quality}=window.__ISLAND_TEST__.inspect()
    return {tier,quality,cap:budget.cap,focus:budget.softFocus}
  })
  const frame=async label=>{
    await p.locator('body[data-ready=avenue]').waitFor({state:'attached'})
    await still()
    await bounds('#priorFrame,#nextFrame,#strip,#return,#printPicture,#hide,#enterShot,.plate-heading')
    await shot(label)
    return inspect()
  }
  const walk=async()=>{
    await tap('#enterShot')
    await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
    await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length)
    await p.locator('#prompt').waitFor()
    const {x,z}=await p.evaluate(()=>window.__ISLAND_TEST__.player)
    assert.ok(free(x,z))
    assert.equal(await p.locator('#prompt small').textContent(),'巴蜀长廊')
    assert.match(await p.locator('#prompt').innerText(),/看一眼树影/)
  }
  const switchTo=async id=>{
    await tap('#more')
    await tap(p.getByRole('button',{name:/画面与耗电/}))
    await tap('[data-quality='+id+']')
    assert.equal((await inspect()).quality,id)
  }
  await open('#photo-avenue')
  const start=await frame('arrival')
  await walk()
  assert.deepEqual((await state()).stamps,[])
  await tap('#view')
  await still()
  await shot('slope')
  await tap('#prompt')
  await tap(p.getByRole('button',{name:'盖上「秋光」'}))
  assert.deepEqual((await state()).stamps,['gallery'])
  await tap(p.getByRole('button',{name:'已收入手记'}))
  await tap('[data-open=yearbook]')
  await p.locator('.yb[aria-busy=false] #yb-download[href]').waitFor()
  assert.equal(await p.locator('[data-memory=gallery]').getAttribute('aria-pressed'),'true')
  assert.match(await p.locator('#yb-print').getAttribute('alt'),/秋光/)
  await shot('yearbook')
  await tap('#close')
  await tap('#close')
  await switchTo('save')
  await open('#photo-gate')
  await p.locator('body[data-ready=gate]').waitFor({state:'attached'})
  await tap('#strip [data-key=avenue]')
  const saving=await frame('saving')
  assert.equal(saving.quality,'save')
  assert.equal(saving.focus,false)
  assert.equal(saving.cap,30)
  assert.equal(await p.evaluate(k=>localStorage.getItem(k),DISPLAY_KEY),'save')
  await walk()
  await switchTo('crisp')
  await open('#photo-avenue')
  await p.reload({timeout:testTime(63000)})
  const crisp=await frame('crisp')
  assert.equal(crisp.quality,'crisp')
  assert.equal(crisp.focus,crisp.tier!=='low')
  assert.deepEqual((await state()).stamps,['gallery'])
  return {start,saving,crisp,manualStamp:true,stampInPrint:true,persisted:true}
},['touch','desktop','tiny','landscape'])
