import {launch,collectReadback,testTime} from './browser.mjs'
import {preview} from './serve.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {DISPLAY_KEY} from '../src/quality.js'
import {SAVE_KEY} from '../src/state.js'
const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const modes={desktop:[1366,768,1],touch:[390,844,3],tiny:[320,568,2],landscape:[844,390,3]}
const browser=await launch(),summaries=[]
try{
  for(const name of process.argv.length>2?process.argv.slice(2):Object.keys(modes)){
    const [width,height,deviceScaleFactor]=modes[name],touch=name!=='desktop'
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,isMobile:touch,hasTouch:touch,locale:'zh-CN'})
    const errors=[],requests=[],diagnostics={readbacks:0}
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.name)})
    page.on('console',m=>{if(collectReadback(m,diagnostics))return;if(['warning','error'].includes(m.type())){console.warn(m.text().slice(0,144));errors.push(m.text().slice(0,144))}})
    page.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==url)requests.push(r.resourceType())})
    page.setDefaultTimeout(testTime(19000))
    await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
    const tap=async sel=>{
      const target=typeof sel==='string'?page.locator(sel):sel
      if(touch)await target.tap()
      else await target.click()
    }
    const select=async id=>{
      await tap('#more');await tap(page.getByRole('button',{name:/画面与耗电/}))
      if(id==='save')await shot('options')
      await tap('[data-quality='+id+']')
    }
    const shot=async label=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      await page.screenshot({path:dir+'/'+name+'-display-'+label+'.png',animations:'disabled',scale:'css'})
    }
    const loss=async ()=>{
      assert.equal(await page.evaluate(()=>{
        const gl=document.querySelector('#campus').getContext('webgl2')
        window.lose=gl.getExtension('WEBGL_lose_context')
        window.lose?.loseContext()
        return !!window.lose
      }),true)
      await page.waitForFunction(()=>!document.querySelector('#restoring').hidden)
    }
    const resume=async ()=>{
      await page.evaluate(()=>window.lose.restoreContext())
      await page.waitForFunction(()=>document.querySelector('#restoring').hidden)
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
    }
    const inspect=()=>page.evaluate(()=>{
      const {canvas,tier,budget,quality}=window.__ISLAND_TEST__.inspect()
      return {canvas,tier,budget,quality}
    })
    const response=await page.goto(url,{timeout:testTime(60000)})
    assert.ok((await response.body()).equals(await readFile('dist/index.html')))
    await page.locator('body[data-ready]').waitFor({state:'attached'})
    const auto=await inspect()
    await tap('#start')
    await select('save')
    const saving=await inspect()
    assert.equal(saving.quality,'save')
    assert.equal(saving.budget.cap,30)
    assert.ok(saving.canvas[0]<=width&&saving.canvas[1]<=height)
    await page.reload({timeout:testTime(60000)})
    await page.locator('body[data-ready]').waitFor({state:'attached'})
    assert.equal((await inspect()).quality,'save')
    await tap('#start')
    await page.keyboard.down('w')
    await page.evaluate(()=>new Promise(done=>{
      const p=window.__ISLAND_TEST__.player
      const move=()=>{
        const q=window.__ISLAND_TEST__.player
        if(Math.hypot(p.x-q.x,p.z-q.z)>.5)done()
        else requestAnimationFrame(move)
      }
      requestAnimationFrame(move)
    }))
    await loss();await page.keyboard.up('w')
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)).last,SAVE_KEY)
    await shot('paused')
    await resume()
    const after=await page.evaluate(()=>window.__ISLAND_TEST__.player)
    assert.deepEqual(after,saved)
    await shot('restored')
    await select('crisp')
    const crisp=await inspect()
    assert.equal(crisp.quality,'crisp')
    assert.ok(crisp.canvas[0]>=saving.canvas[0])
    await tap('#gallery')
    await tap(page.locator('#paper').getByRole('button',{name:/勖艾亭/}))
    await shot('strip')
    const range=await page.evaluate(()=>{
      const {left,right}=document.querySelector('#strip [aria-current=true]').getBoundingClientRect()
      return [left,right,innerWidth,document.documentElement.scrollWidth]
    })
    assert.ok(range[0]>=0&&range[1]<=range[2]+1&&range[3]<=range[2]+1,JSON.stringify(range))
    await loss();await resume();await shot('refocused')
    await tap('#return')
    await select('auto')
    assert.equal(await page.evaluate(k=>localStorage.getItem(k),DISPLAY_KEY),'auto')
    await tap('#diary');await tap('.hy-occasion')
    await tap(page.getByRole('button',{name:/给以后写张明信片/}))
    const draft=page.locator('#hy-writing')
    await draft.fill('端午，等铃响。')
    await loss();await resume()
    assert.equal(await draft.inputValue(),'端午，等铃响。')
    await tap('#close')
    await loss();await tap('#restore-read')
    await page.waitForSelector('body[data-mode="reading"]')
    await resume()
    await tap('#close')
    await page.waitForSelector('body[data-mode="welcome"]')
    await tap('#start')
    assert.deepEqual(await page.evaluate(()=>window.__ISLAND_TEST__.player),saved)
    await page.evaluate(()=>{location.hash='classroom'})
    await page.waitForSelector('body[data-mode="classroom"]')
    await tap('#changeSeat')
    const byWindow=await page.evaluate(()=>window.__ISLAND_TEST__.lesson)
    assert.equal(byWindow.label,'看纸条')
    await loss();await resume()
    await shot('class')
    assert.deepEqual(await page.evaluate(()=>window.__ISLAND_TEST__.lesson),byWindow)
    await tap('#inspectBoard')
    await tap('#wipeRow')
    const pct=await page.locator('.chalkInfo progress').evaluate(el=>el.value)
    assert.ok(pct>0&&pct<100)
    await loss();await resume()
    assert.equal(await page.locator('.chalkInfo progress').evaluate(el=>el.value),pct)
    await tap('#close')
    await tap('#exitClass')
    await page.waitForSelector('body[data-mode="walk"]')
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    summaries.push({name,auto,saving,crisp,lostAndRestored:6,boardIntact:true,draftIntact:true,savedPosition:true,activeButton:range,errors,requests,diagnostics})
    console.log(name,'display / 6 recoveries / keep draft and position / album OK')
    await page.close()
  }
}finally{
  await writeFile(dir+'/display.json',JSON.stringify(summaries,null,2)+'\n')
  await browser.close();await server?.close()
}
