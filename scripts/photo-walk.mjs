import assert from 'node:assert/strict'
import {testTime} from './browser.mjs'
import {exercise} from './experience.mjs'
import {SHOTS} from '../src/plan.js'
import {fromPhoto} from '../src/after-photo.js'
import {nearestPlace} from '../src/places.js'
import {free} from '../src/navigation.js'

await exercise('photo-walk',async({p,open,tap,shot,touch,profile,state,bounds})=>{
  const actions=[],names=Object.keys(SHOTS)
  const keys=process.env.ALL_PATHS==='yes'?names:['gate','bodhi','anniversary','zhengxin','leaves','pool','readingHall','nocturne','festival','xuai','lantern','row','drizzle']
  const frame=async key=>{
    await p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    assert.equal(await p.locator('#enterShot').innerText(),fromPhoto(key).label)
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,.plate-heading'),9)
    const layout=await p.locator('#strip [aria-current=true]').evaluate(n=>{
      const r=n.getBoundingClientRect(),nav=n.parentElement.getBoundingClientRect()
      const clipped=['shotTitle','enterShot','hide','lens'].filter(key=>{
        const t=document.getElementById(key)
        return t.scrollWidth>t.clientWidth+1
      })
      return {inside:r.left>=nav.left-1&&r.right<=nav.right+1,clipped}
    })
    assert.deepEqual(layout,{inside:true,clipped:[]},key+' '+JSON.stringify(layout))
  }
  const walk=()=>p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  const test=()=>p.evaluate(()=>({player:window.__ISLAND_TEST__.player,route:window.__ISLAND_TEST__.route.length}))
  await open('#photo-gate')
  await frame('gate')
  const empty=await state()
  if(touch)await tap('#priorFrame')
  else await p.keyboard.press('ArrowLeft')
  const last=names.at(-1)
  await frame(last)
  assert.equal(new URL(p.url()).hash,'#photo-'+last)
  await shot(last)
  if(touch)await tap('#nextFrame')
  else await p.keyboard.press('ArrowRight')
  await frame('gate')
  assert.equal(new URL(p.url()).hash,'#photo-gate')
  assert.deepEqual(await state(),empty)
  await tap('#enterShot')
  await walk()
  await p.locator('#stop').waitFor()
  await shot('route')
  await tap('#stop')
  assert.equal((await test()).route,0)
  assert.equal((await state()).stamps.length,0)
  await tap('#gallery')
  await tap(p.getByRole('button',{name:/现代校门/}).first())
  for(const key of keys){
    if(key!=='gate')await open('#photo-'+key)
    await frame(key)
    const action=fromPhoto(key)
    if(['leaves','readingHall','bodhi'].includes(key))await shot('plate-'+key)
    const started=Date.now()
    await tap('#enterShot')
    const target=action.screen
    let remaining=null
    if(target==='walk'||target==='stand'){
      await walk()
      await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length,undefined,{timeout:testTime(44000)})
      await p.locator('#prompt').waitFor()
      const {player}=await test()
      assert.ok(free(player.x,player.z))
      const current=nearestPlace(player,true)
      if(target==='stand')assert.equal(current?.id,'album')
      else{
        assert.equal(current?.name,action.dest.name,key+' ended at '+current?.name)
        remaining=Math.hypot(action.dest.x-player.x,action.dest.z-player.z)
        assert.ok(remaining<=action.dest.range,key)
        const progress=await state()
        if(key==='xuai')assert.ok(!progress.visited.includes('xuai'),'The square is a side trip')
        else assert.ok(progress.visited.includes(action.dest.id))
      }
      if(['gate','leaves','bookSide','festival','anniversary','xuai'].includes(key))await shot('landed-'+key)
    }else{
      await p.locator('body[data-mode='+target+']').waitFor({state:'attached'})
      const leave={boat:'#leavePool',stars:'#leaveStars',library:'#leaveLibrary'}[target]
      await p.locator(leave).waitFor()
      await shot('inside-'+target)
      await tap(leave)
      await walk()
      if(target!=='library'){
        await p.locator('#sheet[data-kind=place]').waitFor()
        await tap('#close')
      }
    }
    const progress=await state()
    assert.deepEqual(progress.stamps,[],key+' awarded an automatic stamp')
    assert.deepEqual(progress.wishes,{})
    assert.equal(progress.sky,'sun')
    actions.push({key,target,remaining,ms:Date.now()-started})
    console.log(profile,key,'OK',actions.at(-1).ms)
  }
  return {actions,roundTrip:true,stamps:(await state()).stamps}
},['touch','desktop'])
