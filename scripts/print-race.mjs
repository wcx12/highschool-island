import {strict as assert} from 'node:assert'
import {exercise} from './experience.mjs'

// Hold the real browser's PNG callbacks. No fixed delay or assumptions about
// GPU speed. Release in and out of order, including after the sheet closes.
await exercise('print-race',async({p,open,tap,shot,center,touch,state,bounds})=>{
  await p.addInitScript(()=>{
    const real=HTMLCanvasElement.prototype.toBlob
    const jobs=new Map()
    let serial=0
    HTMLCanvasElement.prototype.toBlob=function(done,...args){
      if(!window.holdPrints)return real.call(this,done,...args)
      const i=++serial
      return real.call(this,file=>jobs.set(i,ok=>done(ok?file:null)),...args)
    }
    window.pendingPrint=i=>jobs.has(i)
    window.flushPrint=(i,ok)=>{
      const resume=jobs.get(i)
      jobs.delete(i)
      resume(ok)
    }
  })
  await open('#photo-yi')
  await p.locator('body[data-ready=yi]').waitFor({state:'attached'})
  const prior=await state()
  await p.evaluate(()=>{window.holdPrints=true})
  const next=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const wait=i=>p.waitForFunction(i=>window.pendingPrint(i),i)
  const release=async(i,ok=true)=>{
    await wait(i)
    await p.evaluate(([i,ok])=>window.flushPrint(i,ok),[i,ok])
    await next()
  }
  const clean='.printChoice:last-child',paper='.printChoice:first-child'
  const status=p.locator('.printTools [role=status]')
  const file=plain=>'huanghuayuan-yi'+(plain?'':'-print')+'.png'
  const ready=async plain=>{
    await p.locator('#savePrint[href][download="'+file(plain)+'"]').waitFor()
    assert.equal(await p.locator(plain?clean:paper).getAttribute('aria-pressed'),'true')
    assert.equal(await p.locator('#printPreview').isVisible(),true)
    assert.ok(await p.locator('#printPreview').evaluate(im=>im.src===document.getElementById('savePrint').href))
    await bounds('#sheet button,#savePrint,#printPreview')
  }
  const busy=async()=>{
    assert.equal(await p.locator('#savePrint[href]').count(),0)
    assert.equal(await p.locator('#printPreview').isVisible(),false)
    assert.equal(await p.locator('#savePrint').getAttribute('aria-disabled'),'true')
  }
  const close=async()=>{
    await tap('#close')
    await p.locator('#sheet').waitFor({state:'hidden'})
  }
  await tap('#printPicture')
  await wait(1)
  await next()
  await busy()
  const anchor=await center(clean),samples=[]
  const stable=async label=>{
    const pos=await center(clean)
    // Ignore only the button's intentional :active press (translateY 1.5px).
    const press=await p.locator(clean).evaluate(node=>{
      const t=getComputedStyle(node).transform
      return t==='none'?0:new DOMMatrixReadOnly(t).m42
    })
    assert.ok(Math.abs(press)<=1.501)
    const move=Math.hypot(pos.x-anchor.x,pos.y-press-anchor.y)
    samples.push({label,move})
    assert.ok(move<1,label+' shifted '+move+' px')
  }
  await release(1)
  await ready(false)
  await stable('first paper')
  const aim=()=>touch?p.touchscreen.tap(anchor.x,anchor.y):p.mouse.click(anchor.x,anchor.y)
  await aim()
  await wait(2)
  await busy()
  await stable('unframed pending')
  await tap(paper)
  await ready(false)
  await stable('cached paper')
  await aim()
  await wait(3)
  await release(3)
  await ready(true)
  await release(2)
  await ready(true)
  await stable('late previous result')
  const [download]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
  assert.equal(download.suggestedFilename(),file(true))
  await download.delete()
  await shot('still')
  await close()

  await tap('#printPicture')
  await wait(4)
  await tap(clean)
  await wait(5)
  await release(4)
  await busy()
  await release(5,false)
  await busy()
  assert.match(await status.textContent(),/没有生成/)
  await tap(clean)
  await release(6)
  await ready(true)
  await tap(paper)
  await wait(7)
  await close()
  await release(7)
  assert.equal(await p.locator('#printPreview,#savePrint').count(),0)
  assert.deepEqual(await state(),prior)
  return {samples,download:file(true),recovered:true,lateClose:true}
})
