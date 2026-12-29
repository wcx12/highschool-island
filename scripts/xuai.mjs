import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {currentLayout} from '../src/old-pose.js'
import {courtAxis,archDepth} from '../src/court-link.js'
import {mapStops,squareStop,archExit} from '../src/places.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'

await exercise('xuai',async({profile,p,touch,open,tap,shot,state,bounds})=>{
  const eco=process.env.ECO==='yes'
  const walkAll=process.env.CROSS==='yes'||process.env.CROSS!=='no'&&['touch','desktop'].includes(profile)
  const shown=kind=>p.locator('#sheet[open][data-kind='+kind+']').waitFor()
  const wait=key=>p.locator('body[data-ready='+key+']').waitFor({state:'attached'})
  const click=name=>tap(p.locator('#paper').getByRole('button',{name,exact:true}))
  const read=()=>p.evaluate(()=>{
    const q=window.__ISLAND_TEST__
    return {p:q.player,route:q.route.length,...q.square}
  })
  const afterFrame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  if(eco)await p.addInitScript(k=>{
    localStorage.setItem(k,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  await open('#photo-xuai')
  await wait('xuai')
  await afterFrame()
  const first=await read(),empty=await state()
  assert.equal(first.posters,true)
  assert.equal(first.cut,false)
  assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource'),9)
  assert.equal(await p.locator('#enterShot').innerText(),'穿过拱廊')
  await shot('study')
  await tap('#readSource');await shown('source')
  await tap('[data-boards]');await shown('exhibit')
  await click('下一张')
  await shot('leaf')
  await click('合上')
  await shown('source')
  await click('回到取景')
  assert.deepEqual(await state(),empty)
  await tap('#hide')
  assert.equal(await p.locator('#enterShot').isVisible(),false)
  await tap('#campus')
  await tap('#enterShot')
  await wait('walk')
  const start=Date.now()
  await p.locator('#stop').waitFor({state:'visible'})
  assert.ok((await read()).route>0)
  assert.equal((await read()).posters,false)
  let crossing=null
  if(walkAll){
    crossing=await p.evaluate(({z,depth})=>new Promise((done,fail)=>{
      const limit=performance.now()+600000
      let count=0,inside=0,first=Infinity,last=Infinity,largest=0
      function sample(){
        const q=window.__ISLAND_TEST__
        if(performance.now()>limit){fail(Error('Route did not finish'));return}
        if(!count)first=q.player.z
        else largest=Math.max(largest,Math.abs(last-q.player.z))
        last=q.player.z
        if(last<z&&last>z-depth)inside++
        count++
        if(q.route.length)requestAnimationFrame(sample)
        else done({count,inside,first,last,largest})
      }
      sample()
    }),{z:courtAxis.z,depth:archDepth})
    console.log(profile,'crossed',JSON.stringify(crossing))
    assert.ok(crossing.inside>0&&crossing.first>courtAxis.z+12&&crossing.last<courtAxis.z-archDepth)
    assert.ok(crossing.largest<.46,'No teleport')
    assert.ok(dist((await read()).p,archExit)<.1)
    assert.ok(dist((await state()).last,archExit)<.1,'Saved immediately on arrival')
    await p.locator('#prompt').waitFor()
    assert.equal(await p.locator('#prompt small').innerText(),squareStop.name)
    await shot('through')
  }else{
    await tap('#stop')
    assert.equal((await read()).route,0)
  }
  const travelMs=Date.now()-start
  await tap('#map')
  await shown('map')
  assert.equal(await p.locator('[data-stop]').count(),mapStops.length)
  const map=await p.locator('.postmark-map').evaluate(e=>{
    const box=e.getBoundingClientRect()
    return [...e.querySelectorAll('[data-stop]')].map(b=>{
      const r=b.getBoundingClientRect()
      return {place:b.dataset.stop,x:r.x-box.x,y:r.y-box.y,w:r.width,h:r.height,sw:b.scrollWidth,cw:b.clientWidth}
    })
  })
  for(const a of map)for(const b of map){
    if(a===b)continue
    const dx=Math.min(a.x+a.w,b.x+b.w)-Math.max(a.x,b.x)
    const dy=Math.min(a.y+a.h,b.y+b.h)-Math.max(a.y,b.y)
    assert.ok(dx<=1||dy<=1,'Map overlap '+a.place+' and '+b.place)
  }
  await shot('map')
  await tap('[data-quick=true]')
  await tap('[data-stop=xuai]')
  await afterFrame()
  assert.ok(dist((await read()).p,squareStop)<.01)
  assert.equal((await state()).layout,currentLayout)
  await shot('trees')
  await tap('#prompt')
  await shown('square')
  await tap('[data-boards]')
  await shown('exhibit')
  if(touch)await tap('#close')
  else await p.keyboard.press('Escape')
  await shown('square')
  await click('看广场全景');await wait('xuai')
  await tap('#return');await wait('walk')
  await afterFrame()
  const back=await read(),saved=await state()
  assert.equal(back.posters,false)
  assert.ok(dist(back.p,squareStop)<.01)
  assert.deepEqual(saved.stamps,[])
  assert.deepEqual(saved.visited,[])
  assert.deepEqual(saved.wishes,{})
  await open('#walk')
  await p.reload({timeout:testTime(60000)});await wait('walk')
  const restored=await read()
  assert.ok(dist(restored.p,squareStop)<.01)
  assert.equal(restored.posters,false)
  return {eco,crossing,travelMs,restored,mapCount:map.length,albumReturn:true}
},['touch','desktop'])
