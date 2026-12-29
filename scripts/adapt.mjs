// Check the actual moving and photo back buffers. A fast machine may keep
// full detail. Set REQUIRE_DROP=yes only for a known slow test renderer.
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {preview} from './serve.mjs'
import {launch,collectReadback,testTime} from './browser.mjs'
import {DISPLAY_KEY} from '../src/quality.js'
import {SAVE_KEY} from '../src/state.js'
const run=process.env.RUN||'adaptive'
assert.match(run,/^[\w-]+$/)
const frames=Number(process.env.FRAMES||30)
assert.ok(Number.isInteger(frames)&&frames>0&&frames<=360)
const dir='output/playwright/'+run
await mkdir(dir,{recursive:true})
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const browser=await launch()
const tests={tiny:[320,568,2],touch:[390,844,3],landscape:[844,390,3],desktop:[1366,800,1]}
const reports=[]
try{
  for(const name of process.argv.length>2?process.argv.slice(2):['tiny','desktop']){
    const [width,height,deviceScaleFactor]=tests[name],touch=name!=='desktop'
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,isMobile:touch,hasTouch:touch,locale:'zh-CN'})
    const diagnostics={readbacks:0},errors=[],requests=[]
    page.on('pageerror',e=>errors.push(e.name))
    page.on('console',m=>{
      if(collectReadback(m,diagnostics))return
      if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,160))
    })
    page.on('request',r=>{if(r.url()!==url&&!r.url().startsWith('data:'))requests.push(r.resourceType())})
    page.setDefaultTimeout(testTime(30000))
    await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
    const tap=async selector=>{
      const q=page.locator(selector)
      if(touch)await q.tap()
      else await q.click()
    }
    const capture=async step=>page.screenshot({path:dir+'/'+name+'-'+step+'.png',scale:'css',animations:'disabled'})
    const inspect=()=>page.evaluate(()=>{
      const {tier,quality,level,budget,canvas}=window.__ISLAND_TEST__.inspect()
      return {tier,quality,level,budget,canvas}
    })
    const response=await page.goto(url,{timeout:testTime(60000)})
    assert.ok((await response.body()).equals(await readFile('dist/index.html')))
    await page.locator('body[data-ready="welcome"]').waitFor({state:'attached'})
    const start=await inspect()
    assert.equal(start.level,0);assert.equal(start.quality,'auto')
    await tap('#start')
    await page.keyboard.down('l')
    const turns=await page.evaluate(frames=>new Promise(resolve=>{
      const metric=window.__ISLAND_TEST__,samples=[]
      let first=metric.stats.frame,prev=first,then=performance.now()
      const tick=t=>{
        const stat=metric.stats
        if(stat.frame!==prev){
          const {level,canvas}=metric.inspect()
          samples.push({frame:stat.frame-first,ms:Math.round((t-then)*10)/10,level,canvas,triangles:stat.triangles,calls:stat.calls})
          prev=stat.frame;then=t
        }
        if(samples.length<frames)requestAnimationFrame(tick)
        else resolve(samples)
      }
      requestAnimationFrame(tick)
    }),frames)
    await page.keyboard.up('l')
    const walked=await inspect()
    for(const f of [...turns,walked]){
      assert.ok(f.level>=0&&f.level<=3)
      const ratio=start.budget.ratio*[1,.86,.735,.62][f.level]
      assert.deepEqual(f.canvas,[Math.floor(width*ratio),Math.floor(height*ratio)])
    }
    if(process.env.REQUIRE_DROP==='yes')assert.ok(walked.level>0)
    await capture('walk')
    await tap('#gallery');await tap('#paper button:has-text("现代校门")')
    await page.locator('body[data-ready="gate"]').waitFor({state:'attached'})
    const photo=await inspect()
    assert.equal(photo.level,walked.level)
    assert.deepEqual(photo.budget,start.budget)
    assert.deepEqual(photo.canvas,start.canvas)
    await capture('plate')
    await tap('#return')
    await page.locator('body[data-ready="walk"]').waitFor({state:'attached'})
    const back=await inspect()
    assert.deepEqual(back,walked)
    const save=await page.evaluate(([preference,story])=>({
      choice:localStorage.getItem(preference),
      stamps:JSON.parse(localStorage.getItem(story))?.stamps||[]
    }),[DISPLAY_KEY,SAVE_KEY])
    assert.deepEqual(save,{choice:null,stamps:[]})
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    reports.push({name,width,height,deviceScaleFactor,start,turns,walked,photo,back,errors,requests,diagnostics})
    console.log(name,'start',start.canvas,'walk',walked.canvas,'level',walked.level,'photo',photo.canvas,'restored',back.canvas)
    await page.close()
  }
}finally{
  await writeFile(dir+'/adaptive.json',JSON.stringify({browser:browser.version(),reports},null,2)+'\n')
  await browser.close()
  await server?.close()
}
