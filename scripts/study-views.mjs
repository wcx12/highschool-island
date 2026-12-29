import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {downloadPlate} from './photo-download.mjs'
import {testTime} from './browser.mjs'
import {fromPhoto} from '../src/after-photo.js'
import {photoNotes} from '../src/photo-notes.js'
import {initialState,SAVE_KEY} from '../src/state.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {placeById} from '../src/places.js'
import {dist} from '../src/math.js'
import {free,canCross} from '../src/navigation.js'
import {launch} from '../src/glide.js'

await exercise('study-views',async({p,profile,dir,open,tap,shot,state,bounds})=>{
  const eco=profile==='tiny'||process.env.ECO==='yes'
  const reduced=profile==='short'||profile==='landscape'||process.env.REDUCED==='yes'
  const prior={...initialState(),sky:'gold',laps:2,fastest:50.42,visited:['clock','jingyuan'],
    stamps:['clock','jingyuan'],wishes:{jingyuan:'021'}}
  await p.emulateMedia({reducedMotion:reduced?'reduce':'no-preference'})
  await p.addInitScript(({prior,key,mode,eco})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(prior))
    if(eco){
      localStorage.setItem(mode,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },{prior,key:SAVE_KEY,mode:DISPLAY_KEY,eco})
  const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const plate=async key=>{
    await ready(key);await next()
    assert.equal(new URL(p.url()).hash,'#photo-'+key)
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.equal(await p.locator('#enterShot').innerText(),fromPhoto(key).label)
    assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource'),9)
  }
  const clean=async()=>{
    await tap('#hide')
    await p.locator('body[data-clean]').waitFor({state:'attached'})
    const image=await p.screenshot({animations:'disabled'})
    await tap('#campus')
    await p.locator('body[data-clean]').waitFor({state:'detached'})
    return image
  }
  const first=['touch','tiny'].includes(profile)?'zhixing':'zhengxin'
  await open('#photo-'+first)
  const captures={},prints=[]
  for(const key of [first,photoNotes[first].related]){
    await plate(key)
    assert.deepEqual(await state(),prior)
    await shot(key)
    captures[key]=await clean()
    const file=await downloadPlate(key,{p,tap,dir,profile,verify:plate})
    if(eco)assert.equal(file.tier,'low')
    prints.push(file)
    await tap('#readSource')
    await p.locator('#sheet[open][data-kind=source]').waitFor()
    const n=photoNotes[key]
    assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[n.href,n.source])
    assert.equal(await p.locator('.source-credit p').innerText(),n.when)
    assert.equal(await p.locator('.source-limit').innerText(),n.limit)
    assert.ok(await p.locator('#sheet').evaluate(el=>el.scrollWidth<=el.clientWidth+1))
    await shot(key+'-credit')
    await tap(p.getByRole('button',{name:'换个角度看'}))
  }
  for(const key of [first,photoNotes[first].related]){
    await plate(key);assert.ok(captures[key].equals(await clean()),'Model or lens leaked into '+key)
    if(key===first)await tap('#strip [data-key='+photoNotes[first].related+']')
  }
  if(first==='zhengxin')await tap('#strip [data-key=zhengxin]')
  await plate('zhengxin')
  await tap('#enterShot')
  await ready('walk')
  const atStand=await state()
  assert.deepEqual(atStand.stamps,prior.stamps)
  assert.equal(atStand.wishes.jingyuan,'021')
  assert.ok(dist(atStand.last,placeById.album)<.08)
  await shot('maquette')
  await tap('#prompt')
  await tap('#paper button:has-text("放大模型 · 正心楼旧影")')
  await plate('zhengxin')
  assert.ok(captures.zhengxin.equals(await clean()))
  await tap('#strip [data-key=zhixing]')
  await plate('zhixing')
  const {start,dest}=fromPhoto('zhixing')
  await tap('#enterShot');await ready('walk')
  const path=await p.evaluate(limit=>new Promise(resolve=>{
    const samples=[],deadline=performance.now()+limit
    function step(){
      const {player,route}=window.__ISLAND_TEST__
      samples.push({x:player.x,z:player.z,remaining:route.length})
      if(route.length&&performance.now()<deadline)requestAnimationFrame(step)
      else resolve(samples)
    }
    step()
  }),testTime(39000))
  let prev=start,maxStep=0
  for(const q of path){
    assert.ok(free(q.x,q.z)&&canCross(prev,q))
    maxStep=Math.max(maxStep,dist(prev,q))
    prev=q
  }
  assert.ok(path.length>4&&!path.at(-1).remaining&&dist(dest,prev)<.15)
  assert.deepEqual((await state()).stamps,prior.stamps)
  await p.locator('#prompt:has-text("知行楼")').waitFor()
  await shot('porch')
  await tap('#prompt')
  await tap('[data-fold=glider]');await tap('#toss')
  await p.locator('.glide[data-phase=bullseye]').waitFor({timeout:testTime(9000)})
  await shot('flight')
  const check=async()=>{
    const s=await state()
    for(const key of ['sky','fastest','laps'])assert.equal(s[key],prior[key])
    assert.deepEqual(s.stamps,[...prior.stamps,'zhixing'])
    assert.deepEqual(s.wishes,{...prior.wishes,zhixing:'glider'})
    assert.equal(s.longest,Math.round(launch('glider',9,65).distance*100)/100)
    assert.ok(dist(s.last,dest)<.15)
  }
  await check()
  await open('#walk')
  await p.reload({timeout:testTime(66000)})
  await ready('walk')
  await p.locator('#prompt:has-text("知行楼")').waitFor()
  await check()
  return {first,eco,reduced,prints,firstVisitMatchesReturn:true,frames:path.length,maxStep,restored:true}
})
