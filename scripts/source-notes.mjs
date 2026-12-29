import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'

await exercise('source-notes',async({p,open,tap,shot,profile,state,bounds,touch})=>{
  const keys=Object.keys(SHOTS),read=[]
  const button=text=>p.locator('#paper').getByRole('button',{name:text})
  const sheet=kind=>p.locator('#sheet[open][data-kind="'+kind+'"]').waitFor()
  const expectView=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const note=async k=>{
    await sheet('source')
    const actual=await p.locator('#sheet').evaluate(s=>({
      title:s.querySelector('#heading').textContent,
      author:s.querySelector('.source-credit strong').textContent,
      seen:s.querySelector('.source-view').textContent,
      limit:s.querySelector('.source-limit').textContent,
      when:s.querySelector('.source-credit p').textContent,
      links:[...s.querySelectorAll('a')].map(a=>[a.href,a.target,a.rel,a.referrerPolicy,a.offsetHeight>=44]),
      overflow:s.scrollWidth>s.clientWidth+1
    }))
    const {author,seen,limit,when,href,source}=photoNotes[k]
    assert.deepEqual(actual,{title:SHOTS[k].label,author,seen,limit,when,
      links:[href,source].filter(Boolean).map(h=>[h,'_blank','noopener noreferrer','no-referrer',true]),overflow:false})
  }
  // The reading index must also work on machines that do not provide WebGL.
  await open('#sources')
  await expectView('reading');await sheet('sources')
  assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__===true),true)
  const before=await state()
  assert.equal(await p.locator('[data-note]').count(),keys.length)
  await shot('index')
  await tap('[data-note=leaves]');await note('leaves')
  assert.equal(await button('看这幅景').count(),0)
  await tap(button('读另一幅笔记'));await note('avenue')
  await tap(button('回到目录'));await sheet('sources')
  assert.equal(await p.evaluate(()=>document.activeElement.dataset.note),'avenue')
  await tap('#close');await sheet('journal')
  await tap(button('关于高中岛'));await tap(button('取景出处'))
  await sheet('sources')
  await tap('[data-note=zhengxin]');await note('zhengxin')
  await tap('#close');await sheet('journal')
  assert.deepEqual(await state(),before)
  await open('#photo-gate')
  const caption=async key=>{
    await expectView(key)
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    assert.equal(await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource'),9)
    const issues=await p.evaluate(()=>{
      const b=document.getElementById('readSource'),r=b.getBoundingClientRect()
      const words=[...b.querySelectorAll('#shotTitle,#lens,.study-name,.study-info')].map(x=>x.getBoundingClientRect())
      return r.height<44||words.some(q=>q.width&&(q.left<r.left-1||q.right>r.right+1))
    })
    assert.equal(issues,false,'Clipped caption '+key+' in '+profile)
    assert.equal(await p.locator('#readSource').getAttribute('aria-label'),'查看'+SHOTS[key].label+'的取景出处')
  }
  for(const k of keys){
    if(k!=='gate')await tap('#nextFrame')
    await caption(k)
    if(k==='bodhi'||k==='leaves')await shot(k+'-view')
    await tap('#readSource')
    await note(k)
    if(['gate','reverse','bodhi','overlook','festival','xuai','lantern'].includes(k))await shot(k)
    if(k==='bodhi')await tap(button('回到取景'))
    else if(touch)await tap('#close')
    else await p.keyboard.press('Escape')
    await p.locator('#sheet').waitFor({state:'hidden'})
    assert.equal(await p.evaluate(()=>document.activeElement.id),'readSource')
    assert.equal(new URL(p.url()).hash,'#photo-'+k)
    read.push(k)
  }
  await tap('#readSource')
  const link=photoNotes[keys.at(-1)].related
  await tap(button('换个角度看'));await caption(link)
  await tap('#readSource');await tap(button('全部出处'));await sheet('sources')
  await tap('[data-note=curve]');await note('curve')
  await tap(button('看这幅景'));await caption('curve')
  await tap('#hide')
  assert.equal(await p.locator('#readSource').isVisible(),false)
  await tap('#campus');await caption('curve')
  await tap('#return');await sheet('journal');await tap('#close')
  await expectView('welcome');await tap('#gallery');await tap(button('取景出处'))
  await tap('[data-note=bookSide]');await note('bookSide')
  await tap(button('看这幅景'));await caption('bookSide')
  assert.deepEqual(await state(),before)
  return {read,linked:['avenue',link,'curve','bookSide'],deferred:true}
})
