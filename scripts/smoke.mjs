import {launch,collectReadback,testTime} from './browser.mjs'
import {ORIGIN} from '../src/places.js'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {preview} from './serve.mjs'
import {pathToFileURL} from 'node:url'
import assert from 'node:assert/strict'
const browser=await launch()
const run=process.env.RUN||'tmp'
const profiles={
  desktop:{viewport:{width:1440,height:900},deviceScaleFactor:1},
  touch:{viewport:{width:390,height:844},deviceScaleFactor:1.5,isMobile:true,hasTouch:true},
  landscape:{viewport:{width:844,height:390},deviceScaleFactor:1.5,isMobile:true,hasTouch:true}
}
const dir='output/playwright/'+run
await mkdir(dir,{recursive:true})
const server=process.env.PAGES_BASE?await preview(0,process.env.PAGES_BASE):null
const url=server?.url||process.env.SMOKE_URL||pathToFileURL(resolve(process.env.SMOKE_FILE||'高中岛.html')).href
const onWeb=/^https?:/.test(url)
const summaries=[]
try {
 for(const key of (process.argv.length>2?process.argv.slice(2):Object.keys(profiles))){
   const cfg=profiles[key],context=await browser.newContext({...cfg,locale:'zh-CN'})
   const page=await context.newPage()
   const diagnostics={readbacks:0},errors=[],requests=[]
   await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
   page.on('pageerror',e=>{errors.push(e.message);console.warn(e.stack)})
   page.on('console',m=>{if(collectReadback(m,diagnostics))return;if(['warning','error'].includes(m.type())){console.log(m.text().slice(0,260));errors.push(m.text().slice(0,250))}})
   page.on('request',req=>{if(req.url()!==url&&!req.url().startsWith('file:')&&!req.url().startsWith('data:'))requests.push(req.url())})
   const shot=async id=>page.screenshot({path:dir+'/'+key+'-'+id+'.png',animations:'disabled'})
   const tap=async locator=>cfg.hasTouch?locator.tap({timeout:testTime(4000)}):locator.click({timeout:testTime(4000)})
   const start=performance.now()
   const response=await page.goto(url,{timeout:onWeb?80000:31000})
   if(onWeb){
     assert.equal(response.status(),200)
     assert.equal(page.url(),url)
     assert.ok((await response.body()).equals(await readFile(process.env.EXPECTED_HTML||'dist/index.html')),'New entry has not reached this URL yet')
   }
   await page.locator('body[data-ready]').waitFor({state:'attached',timeout:testTime(30000)})
   console.log(key,await page.locator('body').getAttribute('data-ready'))
   await shot('open')
   const ready=await page.locator('body').getAttribute('data-mode')
   if(process.env.ALLOW_NO_GL==='yes'&&ready==='reading'){
     assert.ok(errors.some(s=>s.includes('WebGL2 unavailable')),'Unexpected fallback')
     assert.ok(!errors.some(s=>!s.includes('WebGL2 unavailable')&&!s.includes('WebGL2 context')))
     await tap(page.locator('#paper .option').filter({hasText:'黄花园校门'}))
     await tap(page.locator('#paper .solid').first())
     assert.equal(await page.locator('#count').innerText(),'1')
     await shot('read-stamp')
     assert.deepEqual(requests,[])
     summaries.push({key,...cfg,ready,errors,requests,diagnostics})
     await context.close()
     continue
   }
   assert.equal(ready,'welcome')
   const elapsed=Math.round(performance.now()-start)
   await tap(page.locator('#start'))
   await page.waitForFunction(()=>document.body.dataset.mode==='walk',null,{timeout:testTime(5000)})
   await shot('start')
   if(!cfg.hasTouch||browser.browserType().name()!=='chromium'){
     await page.keyboard.down('w')
     await page.waitForFunction(p=>{const q=window.__ISLAND_TEST__.player;return Math.hypot(q.x-p.x,q.z-p.z)>2},ORIGIN,{timeout:testTime(6000)})
     await page.keyboard.up('w')
     await page.keyboard.press('p')
     await page.waitForFunction(()=>document.querySelector('#view span').textContent==='第一人称')
     await page.keyboard.press('p')
     await page.keyboard.press('m')
   }else {
     const rect=await page.locator('#stick').boundingBox()
     assert.ok(rect)
     const cdp=await context.newCDPSession(page)
     await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height*.5}]})
     await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height*.1}]})
     await page.waitForFunction(p=>{const q=window.__ISLAND_TEST__.player;return Math.hypot(q.x-p.x,q.z-p.z)>2},ORIGIN,{timeout:testTime(6000)})
     await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
     await tap(page.locator('#map'))
   }
   await shot('map')
   await tap(page.getByRole('button',{name:/黄花园校门/}))
   await page.locator('#prompt').waitFor({state:'visible',timeout:testTime(13000)})
   await shot('gate')
   await tap(page.locator('#prompt'))
   await shot('action')
   await tap(page.locator('#paper .solid').first())
   assert.equal(await page.locator('#count').innerText(),'1')
   await tap(page.locator('#close'))
   await tap(page.locator('#gallery'))
   await tap(page.locator('#paper .option').nth(2))
   assert.equal(await page.locator('body').getAttribute('data-ready'),'bodhi')
   await shot('photo')
   await tap(page.locator('#return'))
   const data=await page.evaluate(()=>({pos:window.__ISLAND_TEST__.player,stats:window.__ISLAND_TEST__.stats}))
   assert.ok(Math.hypot(data.pos.x-ORIGIN.x,data.pos.z-ORIGIN.z)>11)
   summaries.push({key,...cfg,elapsed,...data,errors,requests,diagnostics})
   console.log(key,elapsed,'ms',data.pos,data.stats)
   assert.deepEqual(requests,[])
   assert.deepEqual(errors,[])
   await context.close()
 }
}finally{
 await writeFile(dir+'/smoke.json',JSON.stringify({browser:browser.version(),summaries},null,2)+'\n')
 await browser.close()
 await server?.close()
}
