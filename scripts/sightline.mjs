import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {SHOTS} from '../src/plan.js'

await exercise('sightline',async({p,open,tap,shot,bounds,state,width,height})=>{
  const frame=()=>p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
  const pictures=Object.keys(SHOTS)
  const active=key=>'#strip [data-key="'+key+'"]'
  const report=[]
  await open('#photo-gate')
  await p.locator('body[data-ready=gate]').waitFor({state:'attached'})
  assert.equal(await p.locator('#strip button').count(),pictures.length)
  for(const key of ['gate','reverse','bodhi','other','curve','overlook','zhixing','motto','yi']){
    if(key!=='gate')await tap(active(key))
    await p.locator('body[data-ready='+key+']').waitFor({state:'attached'})
    await frame()
    assert.equal(await p.locator('#shotTitle').textContent(),SHOTS[key].label)
    assert.equal(await p.locator(active(key)).getAttribute('aria-current'),'true')
    const visible=await p.locator(active(key)).evaluate(el=>{
      const b=el.getBoundingClientRect(),r=el.parentElement.getBoundingClientRect()
      return b.left>=r.left-1&&b.right<=r.right+1&&b.bottom<=innerHeight+1
    })
    assert.ok(visible,'Hidden selection '+key)
    await bounds('#hide,#return,#strip,#shotTitle')
    if(key==='gate'||key==='bodhi'||key==='other')await shot(key)
    if(key==='gate'||key==='bodhi'){
      await tap('#hide')
      await frame()
      assert.equal(await p.locator('#hide').isVisible(),false)
      await shot(key+'-view')
      await tap('#campus')
      await p.locator('#hide').waitFor()
    }
    const stats=await p.evaluate(()=>window.__ISLAND_TEST__.stats)
    report.push({key,visible,calls:stats.calls,triangles:stats.triangles})
    assert.ok(stats.calls>10&&stats.triangles>1000)
  }
  await tap('#return')
  await tap('#start')
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  await tap('#gallery')
  await tap(p.getByRole('button',{name:/菩提树与至善楼/}).first())
  await p.locator('body[data-ready=bodhi]').waitFor({state:'attached'})
  await tap('#return')
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  const progress=await state()
  assert.equal(progress.stamps.length,0)
  return {pictures:pictures.length,report,exited:true,stamps:progress.stamps}
})
