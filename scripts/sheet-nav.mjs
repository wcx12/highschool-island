import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'

// Only open the lightweight entries. Real clicks, keys, rotation and flings
// should reach the same places without building a renderer or following links.
await exercise('sheet-nav',async({p,touch,open,shot,tap,width,height,drag,state,profile})=>{
  const panel=k=>p.locator('dialog[open][data-kind="'+k+'"]').waitFor()
  const sheet=p.locator('dialog[open]')
  const anchor=key=>p.locator('[data-bookmark="'+key+'"]')
  const title=()=>p.locator('#close').getAttribute('aria-label')
  const frames=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const scroll=f=>sheet.evaluate((s,f)=>{s.scrollTop=(s.scrollHeight-s.clientHeight)*f},f)
  const top=()=>sheet.evaluate(s=>s.scrollTop)
  const results=[]
  const check=async(key,range=[0,0,0,0])=>{
    await frames()
    const result=await sheet.evaluate((s,range)=>{
      const [l,t,r,b]=range,q=s.getBoundingClientRect(),close=s.querySelector('#close'),a=close.getBoundingClientRect()
      const points=[[.5,.5],[.5,.18],[.5,.82],[.18,.5],[.82,.5]]
      const hit=points.every(([u,v])=>close.contains(document.elementFromPoint(a.x+a.width*u,a.y+a.height*v)))
      const inside=(box,parent)=>box.left>=parent.left-1&&box.top>=parent.top-1&&box.right<=parent.right+1&&box.bottom<=parent.bottom+1
      const viewport={left:l,top:t,right:innerWidth-r,bottom:innerHeight-b}
      return {kind:s.dataset.kind,hit,inside:inside(a,q)&&inside(q,viewport),control:[a.width,a.height],
        scroll:s.scrollTop,overflow:s.scrollWidth-s.clientWidth,available:s.clientHeight-Math.max(
          s.querySelector('header').offsetHeight,s.querySelector('.sheet-rail').offsetHeight)}
    },range)
    assert.ok(result.hit&&result.inside&&result.overflow<=1&&Math.min(...result.control)>=44&&result.available>=110,
      key+' '+JSON.stringify(result))
    results.push({key,...result})
  }
  const fits=async(selector,focus=true)=>{
    await frames()
    const locator=typeof selector==='string'?p.locator(selector):selector
    const sample=await locator.evaluate(el=>{
      const q=el.getBoundingClientRect()
      const hit=[.08,.5,.92].every(t=>el.contains(document.elementFromPoint(q.left+q.width*.5,q.top+q.height*t)))
      return {active:document.activeElement===el,hit,name:el.id||el.dataset.bookmark||el.dataset.note||el.tagName}
    })
    assert.ok(sample.hit&&(!focus||sample.active),profile+' '+JSON.stringify(sample))
  }
  const turn=async(sel,k,escape=false)=>{
    const link=anchor(sel)
    await link.evaluate(node=>node.scrollIntoView({block:'center',behavior:'instant'}))
    await fits(link,false)
    const offset=(await link.boundingBox()).y
    await tap(link);await panel(k)
    assert.equal(await title(),'返回放学手记')
    await scroll(.52);await check(sel+'-middle')
    await scroll(1);await check(sel+'-end')
    if(escape)await p.keyboard.press('Escape')
    else await tap('#close')
    await panel('journal')
    await fits(link)
    const delta=Math.abs((await link.boundingBox()).y-offset)
    assert.ok(delta<2,sel+' return shifted '+delta)
    return delta
  }

  await open('#read')
  await panel('journal')
  assert.equal(await title(),'翻到手记开头')
  await check('start')
  await scroll(1);await check('end')
  await tap('#close')
  assert.equal(await top(),0)
  assert.equal(await p.evaluate(()=>document.activeElement.id),'heading')
  const delta=[]
  delta.push(await turn('place-quay','place'))
  await shot('returned')
  delta.push(await turn('seal-quay','place',true))
  delta.push(await turn('trees','field'))
  delta.push(await turn('yearbook','yearbook',true))
  delta.push(await turn('about','about'))
  await tap('#close')
  const engine=p.context().browser().browserType().name()
  const swipe=touch&&engine==='chromium'
  if(swipe){
    await sheet.evaluate(s=>{
      s.addEventListener('scrollend',function finish(){
        if(s.scrollTop<12)return
        s.removeEventListener('scrollend',finish)
        s.dataset.still='yes'
      })
    })
    const b=await sheet.boundingBox()
    await drag([0,12,23,41,74,108,118].map(d=>({x:b.x+b.width*.73,y:b.y+b.height*.82-d})))
    await p.locator('dialog[data-still=yes]').waitFor({timeout:9000})
  }else if(touch){
    // Playwright does not provide native touch flings on mobile WebKit.
    await scroll(.48)
  }else{
    await p.mouse.move(width/2,height/2);await p.mouse.wheel(0,490)
    await p.waitForFunction(()=>document.querySelector('dialog').scrollTop>40)
  }
  await check('fling')
  assert.ok(await top()>10)
  await tap('#close')
  assert.equal(await top(),0)
  const keys=await p.locator('#paper button').count()
  for(let i=0;i<keys;i++){
    await p.keyboard.press('Tab')
    await fits('#paper button:focus')
  }
  for(let i=0;i<keys;i++){
    await p.keyboard.press('Shift+Tab')
    await fits(i===keys-1?'#close':'#paper button:focus')
  }
  await check('keyboard')
  await tap('#close')
  await tap(anchor('place-motto'))
  await tap('#walkPlaza')
  await tap('[data-choice=诚]')
  await tap('#close')
  await fits(anchor('place-motto'))
  assert.deepEqual((await state()).stamps,['motto'])
  const afterStamp=await state()
  await open('#sources');await panel('sources')
  await tap('[data-note=leaves]');await panel('source')
  await scroll(1);await check('note')
  await shot('note')
  await tap(p.locator('#paper').getByRole('button',{name:'回到目录'}))
  await panel('sources')
  const note='[data-note=leaves]'
  await fits(note)
  await p.setViewportSize({width:height,height:width})
  await check('turned');await fits(note)
  await p.setViewportSize({width,height})
  await check('straight');await fits(note)
  const safe=swipe
  if(safe){
    const cdp=await p.context().newCDPSession(p)
    const [left,up,right,bottom]=width>height?[44,0,28,21]:[0,53,0,32]
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top:up,right,bottom,left}})
    await check('insets',[left,up,right,bottom]);await fits(note)
    await shot('insets')
    await cdp.detach()
  }
  await tap('#close');await panel('journal')
  assert.deepEqual(await state(),afterStamp)
  // An OS close can bypass keyboard and cancel handlers. Reopen the
  // existing form in memory. None of the text may become a stored draft.
  await tap(anchor('graduation'))
  await tap(p.locator('#paper button.option').filter({hasText:'给以后写张明信片'}))
  await panel('writer')
  const field=p.locator('#hy-writing')
  const snapshot=()=>p.evaluate(()=>Object.entries(localStorage).sort())
  const initial=await snapshot()
  const sample='EXAMPLE-ERASE-ON-RELOAD'
  await field.fill(sample)
  await sheet.evaluate(d=>d.close())
  await p.locator('#resumeBook').waitFor()
  await fits('#resumeBook')
  await shot('cover')
  await tap('#resumeBook')
  await panel('writer')
  await check('resumed')
  assert.equal(await field.inputValue(),sample)
  await p.keyboard.press('Escape')
  await panel('journal')
  await fits(anchor('graduation'))
  assert.deepEqual(await snapshot(),initial)
  assert.ok(!p.url().includes(sample))
  await p.reload()
  await panel('sources')
  await tap('#close')
  await tap(anchor('graduation'))
  await tap(p.locator('#paper button.option').filter({hasText:'给以后写张明信片'}))
  await panel('writer')
  assert.equal(await field.inputValue(),'')
  assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__===true),true)
  return {results,delta,keys:keys*2,safe,engine,swipe,reopened:true,draftPersisted:false,webgl:false}
},['tiny','touch','desktop','landscape','short','tablet'])
