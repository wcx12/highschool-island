import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {photoNotes} from '../src/photo-notes.js'
import {SAVE_KEY,initialState} from '../src/state.js'

await exercise('field',async({p,open,tap,shot,state,drag,touch,profile})=>{
  const old={...initialState(),visited:['motto'],stamps:['motto'],wishes:{motto:'公'}}
  await p.addInitScript(({key,old})=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(old))
  },{key:SAVE_KEY,old})
  const named=name=>p.locator('#paper').getByRole('button',{name,exact:true})
  const option=text=>p.locator('#paper .option').filter({hasText:text})
  const kind=k=>p.locator('dialog[open][data-kind='+k+']').waitFor()
  const plate=p.locator('.field-plate')
  const picked=()=>p.locator('.field-picks [aria-pressed=true]').innerText()
  const fit=async()=>{
    const sizes=await p.locator('dialog[open]').evaluate(e=>[e.clientWidth,e.scrollWidth])
    assert.ok(sizes[1]<=sizes[0]+1,profile+' overflow')
  }
  await open('#read')
  await kind('journal')
  await tap(option('场边梧桐'))
  await kind('field');await fit()
  assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__===true),true)
  assert.equal(await picked(),'树皮')
  assert.equal(await p.locator('.field-picks button').count(),3)
  assert.equal(await named('看树间的钟楼').count(),0)
  if(['short','landscape'].includes(profile)){
    const box=await p.locator('.field-page').boundingBox()
    const dialog=await p.locator('dialog').boundingBox()
    assert.ok(box.y>=dialog.y&&box.y+box.height<=dialog.y+dialog.height+1,profile+' cropped illustration')
    for(const button of await p.locator('.field-picks button').all()){
      const b=await button.boundingBox()
      assert.ok(b.width>=44&&b.height>=44)
    }
  }
  await shot('bark')
  await tap(named('蕨叶'));assert.equal(await picked(),'蕨叶')
  await plate.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await shot('fern')
  await tap(named('小花'));assert.equal(await picked(),'小花')
  await plate.focus()
  await p.keyboard.press('ArrowRight');assert.equal(await picked(),'树皮')
  await p.keyboard.press('ArrowLeft');assert.equal(await picked(),'小花')
  await p.keyboard.press('Enter');assert.equal(await picked(),'树皮')
  await plate.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  const {x,y,width,height}=await plate.boundingBox()
  await drag([.17,.37,.5,.6,.77,.8].map(u=>({x:x+width*u,y:y+height*.46})))
  assert.equal(await picked(),'小花')
  await shot('flower')
  if(touch){
    const top=()=>p.locator('dialog').evaluate(e=>e.scrollTop)
    const start=await top()
    // On a fling a tap can merely stop momentum scrolling. Wait for the
    // actual end of this vertical gesture before activating the source link.
    await p.locator('dialog').evaluate((el,start)=>{
      el.addEventListener('scrollend',function done(){
        if(el.scrollTop<=start+8)return
        el.removeEventListener('scrollend',done)
        el.dataset.settled='yes'
      })
    },start)
    await drag([0,9,21,34,52,72].map(h=>({x:x+width*.78,y:y+height*.63-h})))
    await p.waitForFunction(a=>document.querySelector('dialog').scrollTop>a+8,start,{timeout:4000})
    await p.locator('dialog[data-settled=yes]').waitFor({timeout:8000})
  }
  await tap(option('看图笔记'))
  await kind('source');await fit()
  assert.equal(await p.locator('.source-credit a').first().getAttribute('href'),photoNotes.row.href)
  await tap(named('回到树下'));await kind('field')
  assert.deepEqual(await state(),old)
  await tap('[data-choice=green]');await tap('[data-choice=gold]');await tap('[data-choice=gold]')
  const fresh=await state()
  assert.equal(fresh.version,1)
  assert.deepEqual(fresh.stamps,['motto','avenue'])
  assert.deepEqual(fresh.wishes,{motto:'公',avenue:'gold'})
  await shot('leaf')
  await p.reload();await kind('journal')
  await tap(option('梧桐大道'));await kind('place')
  assert.equal(await p.locator('[data-choice=gold]').getAttribute('aria-pressed'),'true')
  await tap(option('场边梧桐'));await kind('field')
  assert.equal(await p.locator('[data-choice=gold]').getAttribute('aria-pressed'),'true')
  await tap(named('回到手记'));await kind('journal')
  assert.equal(await p.locator('.seal.inked').count(),2)
  assert.equal(await p.locator('.seal').count(),14)
  return {magnifier:true,vertical:touch,reload:true,originalProgress:true,stamps:fresh.stamps}
})
