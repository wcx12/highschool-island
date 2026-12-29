import {strict as assert} from 'node:assert'
import {exercise} from './experience.mjs'
import {free} from '../src/navigation.js'
import {SAVE_KEY,initialState} from '../src/state.js'
import {DISPLAY_KEY} from '../src/quality.js'

await exercise('plaza',async({p,open,tap,shot,bounds,state,profile})=>{
  const old={...initialState(),stamps:['gate'],visited:['gate'],wishes:{avenue:'gold'}}
  await p.addInitScript(({old,key,display,save})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(old))
    if(save)localStorage.setItem(display,'save')
  },{old,key:SAVE_KEY,display:DISPLAY_KEY,save:profile==='tiny'})
  const ready=async key=>{
    await p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))))
  }
  const inspect=async()=>p.evaluate(()=>{
    const o=window.__ISLAND_TEST__.inspect(),names=o.groups.map(g=>g[0])
    return {blocks:names.filter(x=>x.includes('取景中的窗列')).length,
      metal:names.some(x=>x.includes('校训墙 / raised')),
      foreground:names.some(x=>x.includes('镜头前的枝梢')),
      budget:o.budget.softFocus,quality:o.quality,textures:window.__ISLAND_TEST__.stats.textures}
  })
  const wall=async()=>{
    await ready('motto')
    const info=await inspect()
    assert.ok(info.metal)
    assert.equal(info.foreground,false,'No leaf cutout in the common beauty pass')
    assert.ok(info.blocks>0)
    assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource'),9)
    if(profile==='tiny')assert.equal(info.budget,false)
    return info
  }
  await open('#photo-motto')
  const initial=await wall()
  await shot('low')
  await tap('#readSource')
  const source=await p.locator('.source-limit').innerText()
  assert.match(source,/两栋远楼只在这幅取景/)
  await tap(p.getByRole('button',{name:/换个角度看/}))
  await ready('gate')
  assert.equal((await inspect()).blocks,0)
  await shot('gate')
  const switching=[]
  for(let i=0;i<3;i++){
    await tap('#strip [data-key=motto]')
    switching.push((await wall()).textures)
    if(i!==2){
      await tap('#strip [data-key=reverse]')
      await ready('reverse')
      assert.equal((await inspect()).blocks,0)
    }
  }
  assert.ok(switching[2]<=switching[1]+1,'Textures accumulate after switching')
  assert.deepEqual((await state()).stamps,['gate'])
  await tap('#enterShot')
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length)
  await p.locator('#prompt').waitFor()
  const {x,z}=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(free(x,z))
  const walking=await inspect()
  assert.equal(walking.blocks,0)
  assert.ok(walking.metal)
  assert.equal(await p.locator('#prompt small').innerText(),'鹿鸣广场')
  await shot('walk')
  assert.deepEqual((await state()).stamps,['gate'])
  await tap('#prompt')
  await tap('[data-choice="诚"]')
  await shot('choice')
  const after=await state()
  assert.deepEqual(after.stamps,['gate','motto'])
  assert.deepEqual(after.wishes,{avenue:'gold',motto:'诚'})
  await p.reload()
  await p.locator('body[data-ready]').waitFor({state:'attached'})
  assert.deepEqual((await state()).stamps,after.stamps)
  assert.deepEqual((await state()).wishes,after.wishes)
  return {initial,walking,switching,differentSkylines:true,confirmedOneChoice:true,oldSave:true}
},['desktop','touch','tiny','landscape'])
