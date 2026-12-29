import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'
import {printSize,paperSize} from '../src/prints.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'
import {rowStop} from '../src/row-plan.js'
import {fromPhoto} from '../src/after-photo.js'
import {free} from '../src/navigation.js'

await exercise('row',async({p,dir,profile,touch,open,tap,shot,bounds,state})=>{
  const eco=process.env.ECO==='yes'
  if(eco)await p.addInitScript(key=>{
    localStorage.setItem(key,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const option=text=>p.locator('#paper .option').filter({hasText:text})
  const action=name=>p.locator('#paper').getByRole('button',{name,exact:true})
  const settle=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const panel=()=>p.evaluate(()=>window.__ISLAND_TEST__.planes.panels)
  async function frame(key){
    await ready(key);await settle()
    assert.equal(await panel(),key==='row')
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    assert.equal(new URL(p.url()).hash,'#photo-'+key)
    const a=await p.locator('#strip [aria-current=true]').evaluate(b=>{
      const r=b.getBoundingClientRect(),s=b.parentElement.getBoundingClientRect()
      return r.left>=s.left-1&&r.right<=s.right+1
    })
    assert.ok(a)
    await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource')
  }
  const kind=k=>p.locator('dialog[open][data-kind='+k+']').waitFor()
  await open('#photo-row');await frame('row')
  const start=await state()
  assert.equal(await p.locator('#enterShot').innerText(),'沿梧桐树走')
  await shot('scene')
  await tap('#readSource');await kind('source')
  const n=photoNotes.row
  assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(a=>a.href)),[n.href,n.source])
  await shot('source')
  await tap(option('换个角度看'));await frame('curve')
  await tap('#strip [data-key=row]');await frame('row')
  const size=await p.evaluate(()=>{
    const {tier,bytes,pixels,canvas}=window.__ISLAND_TEST__.inspect()
    return {tier,bytes,pixels,canvas}
  })
  const files=[]
  if(process.env.SNAP!=='no'){
    await tap('#printPicture')
    await p.locator('#sheet[open][data-kind=print]').waitFor()
    const cam=SHOTS.row.camera,[w,h]=printSize(cam.width,cam.height,size.tier)
    const {inset,foot}=paperSize(w)
    for(const plain of [false,true]){
      if(plain)await tap('.printChoice:last-child')
      await p.locator('#savePrint[href]').waitFor()
      const [d]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
      const name='huanghuayuan-row'+(plain?'':'-print')+'.png'
      assert.equal(d.suggestedFilename(),name)
      const data=await readFile(await d.path())
      assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
      assert.ok(data.length>27000)
      assert.equal(data.readUInt32BE(16),plain?w:w+2*inset)
      assert.equal(data.readUInt32BE(20),plain?h:h+inset+foot)
      files.push({name,width:data.readUInt32BE(16),height:data.readUInt32BE(20),bytes:data.length})
      await d.saveAs(dir+'/'+profile+'-'+name)
      await d.delete()
      if(!plain)await shot('print')
    }
    await tap('#close');await frame('row')
  }

  assert.deepEqual(await state(),start)
  assert.deepEqual(await p.evaluate(()=>window.__ISLAND_TEST__.inspect().canvas),size.canvas)
  await tap('#enterShot')
  await ready('walk')
  // Collect the real motion path. Checking only the destination would also
  // pass with an accidental direct jump instead of a walk.
  const samples=await p.evaluate(deadline=>new Promise(resolve=>{
    const a=[],until=performance.now()+deadline
    function tick(){
      const g=window.__ISLAND_TEST__
      const p=g.player
      a.push([p.x,p.z,g.route.length,g.planes.panels,g.leaves.taps||0])
      if(!g.route.length||performance.now()>until)resolve(a)
      else requestAnimationFrame(tick)
    }
    tick()
  }),Math.max(240000,testTime(112500)))
  assert.ok(samples.length>10,'expected a continuous walk')
  let previous=fromPhoto('row').start,largest=0
  for(const [x,z,,temporary]of samples){
    assert.equal(temporary,false)
    assert.ok(free(x,z))
    largest=Math.max(largest,dist(previous,{x,z}))
    previous={x,z}
  }
  assert.ok(dist(rowStop,previous)<.09)
  assert.ok(largest<2.55)
  await p.locator('#prompt:has-text("场边梧桐")').waitFor()
  await shot('daily')
  const progress=await state()
  assert.deepEqual(progress.stamps,[])
  assert.ok(!progress.visited.includes('row')&&!progress.visited.includes('avenue'))
  assert.ok(dist(progress.last,rowStop)<.1)
  if(touch)await tap('#prompt')
  else await p.keyboard.press('e')
  await kind('field')
  await tap(action('蕨叶'))
  await shot('book')
  await tap('[data-choice=umber]')
  assert.deepEqual((await state()).stamps,['avenue'])
  await tap(action('看树间的钟楼'));await frame('row')
  await tap('#return');await ready('walk');await settle()
  assert.equal(await panel(),false)
  await tap('#map')
  const map=p.locator('[data-stop=row]')
  assert.equal(await map.getAttribute('aria-current'),'location')
  await p.locator('.postmark-map').evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}))
  await shot('map')
  assert.equal(await p.locator('[data-stop]').count(),16)
  await tap('[data-quick=true]');await tap('[data-stop=gallery]')
  await p.locator('#prompt:has-text("巴蜀长廊")').waitFor()
  await tap('#prompt');await tap(option('场边梧桐'))
  await p.locator('#stop').waitFor()
  await shot('around')
  await tap('#stop')
  await tap('#map');await tap('[data-quick=true]');await tap(map)
  await p.locator('#prompt:has-text("场边梧桐")').waitFor()
  await tap('#prompt');await kind('field')
  assert.equal(await p.locator('[data-choice=umber]').getAttribute('aria-pressed'),'true')
  assert.deepEqual((await state()).stamps,['avenue'])
  assert.ok(dist(rowStop,(await state()).last)<.1)
  return {eco,size,files,walk:{frames:samples.length,largest,end:previous},stamps:['avenue'],returnFromMap:true}
})
