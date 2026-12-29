import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {DISPLAY_KEY} from '../src/quality.js'
import {fromPhoto} from '../src/after-photo.js'
import {photoNotes} from '../src/photo-notes.js'
import {free} from '../src/navigation.js'
import {dist} from '../src/math.js'
import {testTime} from './browser.mjs'

await exercise('bodhi',async({p,profile,touch,open,shot,bounds,tap,state})=>{
  const eco=process.env.ECO==='yes'
  if(eco)await p.addInitScript(key=>{
    localStorage.setItem(key,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  const tree=()=>p.evaluate(()=>window.__ISLAND_TEST__.tree)
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const options=n=>p.locator('#paper .option').filter({hasText:n})
  const sequence=[]
  async function examine(key){
    await ready(key)
    const image=key!=='walk'
    if(image){
      await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource')
      assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
      assert.equal(new URL(p.url()).hash,'#photo-'+key)
      assert.equal(await p.locator('#enterShot').innerText(),fromPhoto(key).label)
    }
    const low=key==='anniversary'||key==='festival',party=key==='festival'
    const look=await tree()
    assert.deepEqual(look,{low,frame:!low,flowers:party,sign:party})
    sequence.push({key,...look})
  }
  async function alternate(key){
    await tap('#readSource')
    await p.locator('dialog[open][data-kind=source]').waitFor()
    assert.equal(await p.locator('.source-credit a').first().getAttribute('href'),photoNotes[key].href)
    await tap(options('换个角度看'))
    await examine(photoNotes[key].related)
  }
  await open('#photo-bodhi');await examine('bodhi')
  const started=await state()
  await shot('side')
  await alternate('bodhi')
  await shot('other')
  if(touch)await tap('#priorFrame')
  else await p.keyboard.press('ArrowLeft')
  await examine('bodhi')
  await tap('#strip [data-key=anniversary]');await examine('anniversary')
  await shot('front')
  await alternate('anniversary')
  await shot('festival')
  // Same camera and canvas, alternating the two exhibits without accumulation.
  const count=()=>p.evaluate(()=>{
    const t=window.__ISLAND_TEST__,{tier,quality,bytes,pixels}=t.inspect()
    return {tier,quality,bytes,pixels}
  })
  const built=await count()
  await alternate('festival');await alternate('anniversary')
  assert.deepEqual(await count(),built)
  assert.deepEqual(await state(),started)
  await p.reload({waitUntil:'load',timeout:testTime(38000)})
  await examine('festival')
  await tap('#enterShot');await examine('walk')
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length,null,{timeout:testTime(41000)})
  const result=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(free(result.x,result.z))
  const {dest}=fromPhoto('festival')
  assert.ok(dist(result,dest)<dest.range)
  await p.locator('#prompt:has-text("菩提树")').waitFor()
  const save=await state()
  assert.deepEqual(save.stamps,started?.stamps??[])
  await shot('daily')
  await tap('#prompt')
  await tap(p.locator('#paper').getByRole('button',{name:'回到 2023 · 校庆留影',exact:true}))
  await examine('festival')
  await tap('#return');await examine('walk')
  const exit=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(dist(result,exit)<.05)
  return {sequence,built,eco,returned:true,profile,unchanged:true}
})
