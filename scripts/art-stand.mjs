import {strict as assert} from 'node:assert'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {initialState,SAVE_KEY} from '../src/state.js'
import {artStop,placeById} from '../src/places.js'
import {dist} from '../src/math.js'
import {free} from '../src/navigation.js'
import {DISPLAY_KEY} from '../src/quality.js'

await exercise('art-stand',async({p,profile,open,tap,shot,state,width,height})=>{
  const start=placeById.jingyuan,eco=profile==='tiny'
  const prior={...initialState(),last:{x:start.x,z:start.z,yaw:start.yaw},
    stamps:['clock'],visited:['clock'],sky:'sun',laps:4,fastest:48.25}
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.addInitScript(({prior,key,mode,eco})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(prior))
    if(eco){
      localStorage.setItem(mode,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },{prior,key:SAVE_KEY,mode:DISPLAY_KEY,eco})
  const ready=mode=>p.locator('body[data-ready="'+mode+'"]').waitFor({state:'attached'})
  const control=name=>'[data-paint='+name+']'
  const frame=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const waitPainting=async(on=true)=>{
    await p.waitForFunction(on=>window.__ISLAND_TEST__.paintOnStand===on,on)
    await frame()
  }
  async function check(pos,code){
    const s=await state()
    assert.equal(s.sky,prior.sky)
    assert.equal(s.laps,prior.laps)
    assert.equal(s.fastest,prior.fastest)
    assert.deepEqual(s.stamps,code?['clock','jingyuan']:['clock'])
    assert.deepEqual(s.wishes,code?{jingyuan:code}:{})
    assert.ok(free(s.last.x,s.last.z)&&dist(s.last,pos)<.01)
    assert.equal(new URL(p.url()).hash,'#walk')
  }
  const stand=async code=>{
    await tap('#seePainting')
    await p.locator('#sheet').waitFor({state:'hidden'})
    await waitPainting(!!code)
    assert.ok(await p.locator('#toast').isHidden(),'The arrival toast would cover the painting in landscape')
    assert.match(await p.locator('#prompt').innerText(),/看画和调色/)
    await check(artStop,code)
  }
  const save=async code=>{
    for(const i of code)await tap(control('color'+i))
    await tap(control('finish'))
    await p.locator(control('png')).waitFor()
    assert.ok((await p.locator('#seePainting').innerText()).includes('我的画'))
    const a=await p.locator('#seePainting').boundingBox()
    const b=await p.locator('#backToSketch').boundingBox()
    assert.ok(b.x>=a.x+a.width+5||b.y>=a.y+a.height+5)
    assert.ok(await p.locator('#sheet').evaluate(e=>e.scrollWidth<=e.clientWidth+1))
  }
  const crop=async()=>{
    const n=Math.floor(Math.min(width,height)*.17)
    return p.screenshot({clip:{x:Math.floor((width-n)/2),y:Math.floor((height-n)/2),width:n,height:n},animations:'disabled'})
  }
  // A normal photograph is the same public composition on both sides of a
  // repaint. Inspect the central patch so moving classmates cannot affect it.
  const publicPrint=async()=>{
    await tap('#more')
    await tap(p.getByRole('button',{name:/拍下此刻/}))
    await tap('.printChoice:last-child')
    await p.locator('#savePrint[href]').waitFor()
    const centre=await p.locator('#printPreview').evaluate(async img=>{
      await img.decode()
      const tile=document.createElement('canvas')
      tile.width=tile.height=80
      tile.getContext('2d').drawImage(img,Math.floor(img.naturalWidth/2)-40,Math.floor(img.naturalHeight/2)-40,80,80,0,0,80,80)
      return tile.toDataURL()
    })
    await tap('#close');await frame()
    return centre
  }
  await open('#walk')
  await ready('walk')
  if(eco)assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__.inspect().tier),'low')
  await tap('#prompt')
  await stand(null)
  await shot('before')
  const before=await crop()
  const plain=await publicPrint()
  await tap('#prompt')
  await save('201')
  await shot('choice')
  await stand('201')
  const first=await crop()
  assert.ok(!first.equals(before))
  await shot('hung')
  assert.equal(await publicPrint(),plain)
  await waitPainting()
  await check(artStop,'201')
  await tap('#prompt')
  await tap(control('edit'))
  await tap(control('color0'))
  await tap(control('undo'))
  await check(artStop,'201')
  await tap(control('edit'))
  await tap(control('part0'))
  await save('012')
  await stand('012')
  const second=await crop()
  assert.ok(!second.equals(first)&&!second.equals(before))
  await shot('repaint')
  await tap('#prompt')
  await tap(p.locator('#paper').getByRole('button',{name:'取景',exact:true}))
  await ready('yi')
  await waitPainting(false)
  await shot('plate')
  await tap('#return')
  await ready('walk');await waitPainting()
  await check(artStop,'012')
  await p.reload({timeout:testTime(68000)})
  await ready('walk');await waitPainting()
  await check(artStop,'012')
  await tap('#prompt')
  await tap('#seePainting')
  await waitPainting()
  await shot('reopened')
  await tap('#prompt')
  await tap('#backToSketch')
  await check(start,'012')
  await tap('#more')
  await tap(p.getByRole('button',{name:/打开阅读版/}))
  await tap(p.locator('#paper .option').filter({hasText:'静远庭院'}))
  await p.locator(control('png')).waitFor()
  assert.equal(await p.locator('#seePainting,#backToSketch').count(),0)
  await shot('reading')
  return {eco,repaint:true,restored:true,noExtraStamp:true,publicPrintUnchanged:true,reading:true}
})
