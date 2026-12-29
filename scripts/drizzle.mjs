import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'
import {printSize,paperSize} from '../src/prints.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {fromPhoto} from '../src/after-photo.js'
import {free} from '../src/navigation.js'

await exercise('drizzle',async({p,dir,profile,touch,open,tap,shot,bounds,state})=>{
  const eco=process.env.ECO==='yes'
  if(eco)await p.addInitScript(key=>{
    localStorage.setItem(key,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const option=text=>p.locator('#paper .option').filter({hasText:text})
  const action=name=>p.locator('#paper').getByRole('button',{name,exact:true})
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const sample={...initialState(),sky:'gold',stamps:['clock'],visited:['clock'],laps:2,fastest:49}
  await p.addInitScript(({k,d})=>{if(!localStorage.getItem(k))localStorage.setItem(k,JSON.stringify(d))},{k:SAVE_KEY,d:sample})
  const check=()=>p.evaluate(()=>{
    const t=window.__ISLAND_TEST__,{tier,bytes,pixels,budget,canvas}=t.inspect()
    return {tier,bytes,pixels,post:budget.softFocus,canvas,board:t.drizzle,slate:t.slate,tree:t.tree,rain:t.rain.on||false}
  })
  const records=[]
  async function frame(key){
    await ready(key);await settle()
    const data=await check()
    assert.equal(data.board,key==='drizzle')
    assert.equal(data.slate,key==='drizzle'&&!data.post)
    assert.equal(data.rain,false)
    assert.equal(data.tree.sign,key==='festival')
    assert.equal(data.tree.flowers,key==='festival')
    assert.equal(data.tree.frame,!['drizzle','festival','anniversary'].includes(key))
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.equal(new URL(p.url()).hash,'#photo-'+key)
    await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource')
    records.push(key)
    return data
  }
  await open('#photo-drizzle')
  const size=await frame('drizzle')
  assert.equal(await p.locator('#enterShot').innerText(),'走到廊下')
  const start=await state()
  assert.deepEqual(start,sample)
  await shot('scene')
  await tap('#readSource')
  await p.locator('dialog[open][data-kind=source]').waitFor()
  const n=photoNotes.drizzle
  assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[n.href,n.source])
  await shot('source')
  await tap(option('换个角度看'));await frame(n.related)
  await tap('#strip [data-key=festival]');await frame('festival')
  await tap('#strip [data-key=drizzle]');await frame('drizzle')
  const now=await check()
  if(touch)await tap('#nextFrame')
  else await p.keyboard.press('ArrowRight')
  await frame('gate')
  await tap('#priorFrame')
  const back=await frame('drizzle')
  assert.equal(back.bytes,now.bytes)
  assert.equal(back.pixels,now.pixels)
  const files=[]
  if(process.env.SNAP!=='no'){
    await tap('#printPicture')
    await p.locator('#sheet[open][data-kind=print]').waitFor()
    const cam=SHOTS.drizzle.camera,[w,h]=printSize(cam.width,cam.height,size.tier)
    const {inset,foot}=paperSize(w)
    for(const plain of [false,true]){
      if(plain)await tap('.printChoice:last-child')
      await p.locator('#savePrint[href]').waitFor()
      const [d]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
      const name='huanghuayuan-drizzle'+(plain?'':'-print')+'.png'
      assert.equal(d.suggestedFilename(),name)
      const data=await readFile(await d.path())
      assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
      assert.ok(data.length>27000)
      assert.equal(data.readUInt32BE(16),plain?w:w+2*inset)
      assert.equal(data.readUInt32BE(20),plain?h:h+inset+foot)
      files.push({name,width:data.readUInt32BE(16),height:data.readUInt32BE(20),bytes:data.length})
      await d.saveAs(dir+'/'+profile+'-'+name)
      await d.delete()
      if(!plain)await shot('print')
    }
    await tap('#close');await frame('drizzle')
  }

  assert.deepEqual(await state(),start)
  assert.deepEqual(await p.evaluate(()=>window.__ISLAND_TEST__.inspect().canvas),size.canvas)
  await tap('#enterShot')
  await ready('walk')
  // Collect the real motion path. Checking only the destination would also
  // pass with an accidental direct jump instead of a walk.
  const samples=await p.evaluate(deadline=>new Promise(resolve=>{
    const a=[],until=performance.now()+deadline
    function tick(){
      const g=window.__ISLAND_TEST__
      const p=g.player
      a.push([p.x,p.z,g.route.length,g.drizzle||g.slate,g.rain.on])
      if(!g.route.length||performance.now()>until)resolve(a)
      else requestAnimationFrame(tick)
    }
    tick()
  }),Math.max(240000,testTime(112500)))
  assert.ok(samples.length>10,'expected a continuous walk')
  let previous=fromPhoto('drizzle').start,largest=0
  for(const [x,z,,temporary]of samples){
    assert.equal(temporary,false)
    assert.ok(free(x,z))
    largest=Math.max(largest,dist(previous,{x,z}))
    previous={x,z}
  }
  const {dest}=fromPhoto('drizzle')
  assert.ok(dist(dest,previous)<.09)
  assert.ok(largest<2.55)
  await p.locator('#prompt:has-text("至善楼")').waitFor()
  await shot('daily')
  const progress=await state()
  assert.deepEqual(progress.stamps,sample.stamps)
  assert.equal(progress.sky,sample.sky)
  assert.equal(progress.laps,2)
  assert.equal(progress.fastest,49)
  assert.ok(dist(progress.last,dest)<.1)
  assert.ok((await check()).tree.frame)
  await tap('#prompt')
  await tap(action('回到 2020 · 雨后树影'));await frame('drizzle')
  await tap('#return');await ready('walk')
  assert.equal((await check()).board,false)
  assert.ok(dist(previous,await p.evaluate(()=>window.__ISLAND_TEST__.player))<.1)
  await tap('#prompt');await tap('[data-choice=umbrella]');await tap('#takeUmbrella')
  await p.waitForFunction(()=>window.__ISLAND_TEST__.rain.canopy)
  assert.equal((await state()).sky,'shower')
  await shot('umbrella')
  await tap('#prompt');await tap(action('回到 2020 · 雨后树影'));await frame('drizzle')
  await tap('#return');await ready('walk')
  await p.waitForFunction(()=>window.__ISLAND_TEST__.rain.canopy)
  await p.reload({timeout:testTime(66000)})
  const mode=await p.locator('body[data-ready]').getAttribute('data-ready')
  if(mode==='welcome')await tap('#start')
  else if(mode==='drizzle'){await tap('#return');await tap('#start')}
  await p.waitForFunction(()=>window.__ISLAND_TEST__.rain.canopy)
  const end=await state()
  assert.equal(end.sky,'shower')
  assert.equal(end.wishes.hall,'umbrella')
  assert.equal(end.fastest,49)
  return {records,size,files,eco,steps:samples.length,largest,keptSky:progress.sky,restored:true}
})
