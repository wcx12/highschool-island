import {DISPLAY_KEY} from '../src/quality.js'
import {launch,collectReadback,testTime} from './browser.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {SAVE_KEY} from '../src/state.js'
import assert from 'node:assert/strict'
const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const browser=await launch()
const url=process.env.SMOKE_URL||pathToFileURL(resolve('高中岛.html')).href
const onWeb=/^https?:/.test(url)
const build=onWeb?await readFile(process.env.EXPECTED_HTML||'dist/index.html'):null
const summaries=[]
try{
 for(const profile of (process.argv.length>2?process.argv.slice(2):['desktop','touch'])){
  const tiny=profile==='tiny',touch=tiny||profile==='touch',opts=tiny?{viewport:{width:320,height:568},deviceScaleFactor:1,hasTouch:true,isMobile:true}:touch?{viewport:{width:390,height:844},deviceScaleFactor:1.5,hasTouch:true,isMobile:true}:{viewport:{width:1280,height:800}}
  const page=await browser.newPage({...opts,locale:'zh-CN'})
  const eco=process.env.ECO==='yes'
  page.setDefaultTimeout(testTime(30000))
  if(eco)await page.addInitScript(key=>{
    localStorage.setItem(key,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  const issues=[],report={readbacks:0}
  page.on('pageerror',e=>issues.push(String(e)))
  page.on('request',r=>{if(r.url()!==url&&!/^(file:|data:|blob:)/.test(r.url()))issues.push('Unexpected remote request')})
  page.on('console',m=>{if(!collectReadback(m,report)&&['error','warning'].includes(m.type()))issues.push(m.text().slice(0,200))})
  const tap=async locator=>touch?locator.tap({timeout:testTime(5000)}):locator.click({timeout:testTime(5000)})
  const press=async re=>tap(page.getByRole('button',{name:re}).first())
  const shot=async id=>page.screenshot({path:dir+'/'+profile+'-lap-'+id+'.png'})
  await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
  const response=await page.goto(url,{timeout:onWeb?80000:30000})
  if(onWeb){
    assert.equal(response.status(),200)
    assert.equal(page.url(),url)
    assert.ok((await response.body()).equals(build),'Stale running test entry')
  }
  await tap(page.locator('#start'));await tap(page.locator('#diary'))
  await press(/田径场/);await press(/站上起跑线/)
  await page.waitForFunction(()=>window.__ISLAND_TEST__.lap?.at>1)
  const start=performance.now()
  await shot('start')
  const cdp=await page.context().newCDPSession(page)
  const dash=await page.locator('#dash').boundingBox()
  const hold=()=>touch?cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:dash.x+dash.width*.5,y:dash.y+dash.height*.5}]}):page.keyboard.down('Space')
  const release=()=>touch?cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]}):page.keyboard.up('Space')
  await hold()
  await page.waitForFunction(()=>window.__ISLAND_TEST__.lap?.air<.65,null,{timeout:testTime(32000)})
  await shot('curve')
  await release()
  await tap(page.locator('#pauseLap'))
  const before=await page.evaluate(()=>window.__ISLAND_TEST__.lap.seconds)
  await shot('pause')
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
  assert.equal(await page.evaluate(()=>window.__ISLAND_TEST__.lap.seconds),before)
  await press(/接着跑/)
  if(!touch){
    await page.keyboard.down('a')
    await page.waitForFunction(()=>window.__ISLAND_TEST__.lap?.offset<-1.85)
    await page.keyboard.up('a')
  }
  await hold()
  for(let i=2;i<=4;i++){
    await page.waitForFunction(i=>window.__ISLAND_TEST__.lap?.region===i,i,{timeout:testTime(80000)})
    await shot('sector-'+i)
    console.log(profile,'region',i,Math.round((performance.now()-start)/1000))
  }
  await release()
  await page.locator('dialog[data-kind="lap-result"]').waitFor({timeout:testTime(80000)})
  await shot('finish')
  const elapsed=(performance.now()-start)/1000
  const result=await page.evaluate(k=>{const s=JSON.parse(localStorage.getItem(k));return {laps:s.laps,best:s.fastest,stamps:s.stamps,pos:s.last}},SAVE_KEY)
  assert.equal(result.laps,1);assert.ok(result.stamps.includes('track'));assert.ok(result.best>20&&result.best<60)
  await press(/再跑一圈/);await tap(page.locator('#pauseLap'));await press(/留在这里散步/)
  assert.ok(await page.locator('#lap').isHidden())
  const reloaded=await page.reload({timeout:onWeb?80000:30000})
  if(onWeb)assert.ok((await reloaded.body()).equals(build),'Release changed during running test')
  await tap(page.locator('#start'))
  assert.equal(await page.locator('#count').innerText(),'1')
  assert.deepEqual(issues,[])
  summaries.push({profile,onWeb,elapsed,result,issues,eco,...report})
  console.log(profile,elapsed,result)
  await page.context().close()
 }
}finally{
 await writeFile(dir+'/lap.json',JSON.stringify({browser:browser.version(),summaries},null,2)+'\n')
 await browser.close()
}
