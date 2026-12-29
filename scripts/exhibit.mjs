import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {boards} from '../src/court-stands.js'

await exercise('exhibit',async({open,shot,tap,bounds,state,p,touch})=>{
  const panel=kind=>p.locator('#sheet[open][data-kind='+kind+']').waitFor()
  const click=name=>tap(p.locator('#paper').getByRole('button',{name,exact:true}))
  let letters=0
  await open('#read')
  await panel('journal')
  const before=await state()
  await tap(p.getByRole('button',{name:/勖艾广场/}))
  await panel('square')
  const read=async i=>{
    await panel('exhibit')
    const [name,text]=boards[i]
    assert.equal(await p.locator('.exhibit h3').innerText(),name)
    assert.equal(await p.locator('.exhibit p').innerText(),text)
    assert.equal(await p.locator('.exhibit-strip .chosen').count(),1)
    assert.equal(await bounds('#close,#heading,#chapter,.exhibit canvas,.exhibit figcaption,.exhibit-actions button'),8)
    const data=await p.locator('#sheet').evaluate(d=>{
      const art=d.querySelector('.exhibit canvas')
      // Read via an independent probe so normal drawing never requests readback.
      const sample=document.createElement('canvas')
      sample.width=sample.height=1
      const g=sample.getContext('2d',{willReadFrequently:true})
      g.drawImage(art,30,30,1,1,0,0,1,1)
      return {
        clipped:d.scrollWidth>d.clientWidth+1,
        scroll:d.scrollHeight-d.clientHeight,
        aria:art.getAttribute('aria-label').length>5,
        ink:Array.from(g.getImageData(0,0,1,1).data),
        height:Math.min(...Array.from(d.querySelectorAll('.exhibit-actions button'),e=>e.offsetHeight))
      }
    })
    assert.equal(data.clipped,false)
    assert.equal(data.aria,true)
    assert.ok(data.height>=44)
    assert.ok(data.ink[3]===255)
    letters+=text.length
    return data
  }
  await tap('[data-boards]')
  const views=[]
  for(let i=0;i<boards.length;i++){
    views.push(await read(i))
    await shot('page'+(i+1))
    if(touch)await click('下一张')
    else await p.keyboard.press('ArrowRight')
  }
  assert.equal(new Set(views.map(q=>q.ink.join())).size,boards.length)
  await read(0)
  if(touch)await click('上一张')
  else await p.keyboard.press('ArrowLeft')
  await read(3)
  if(touch)await click('合上')
  else await p.keyboard.press('Escape')
  await panel('square')
  assert.ok(await p.locator('[data-boards]:focus').count())
  await tap(p.getByRole('button',{name:/勖艾广场的取景出处/}))
  await panel('source')
  await tap('[data-boards]');await read(0)
  await tap('#close')
  await panel('source')
  await click('回到广场')
  await panel('square')
  await click('回到手记')
  await panel('journal')
  await open('#sources')
  await tap('[data-note=xuai]')
  await tap('[data-boards]')
  await read(0)
  await click('合上')
  await click('回到目录')
  await panel('sources')
  assert.equal(await p.locator('[data-note=xuai]:focus').count(),1)
  assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__===true),true)
  assert.deepEqual(await state(),before)
  return {views,letters,deferred:true}
},['tiny','touch','short','landscape','desktop'])
