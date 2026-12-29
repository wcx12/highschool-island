import {launch,collectReadback,testTime} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
import {SHOTS} from '../src/plan.js'
const plates=Object.fromEntries(Object.entries(SHOTS).map(([k,q])=>[k,q.camera]))
const keys=process.argv.length>2?process.argv.slice(2):Object.keys(plates)
for(const key of keys)if(!Object.hasOwn(plates,key))throw new Error('Unknown photo key '+key)
const run=process.env.RUN||'tmp'
if(!/^[a-zA-Z0-9_-]+$/.test(run))throw new Error('Invalid folder')
const dir='output/playwright/'+run
await mkdir(dir,{recursive:true})
const browser=await launch()
const reports=[]
try{
  const page=await browser.newPage({viewport:{width:1000,height:561},deviceScaleFactor:Number(process.env.DPR||1)})
  const diagnostics={readbacks:0},errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.warn(e)})
  page.on('console',m=>{if(collectReadback(m,diagnostics))return;if(['warning','error'].includes(m.type())){console.log(m.text().slice(0,400));errors.push(m.text().slice(0,160))}})
  await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
  const url=pathToFileURL(resolve('高中岛.html')).href
  for(const key of keys){
    const {width,height}=plates[key]
    await page.setViewportSize({width,height})
    const start=performance.now()
    await page.goto(url+'#photo-'+key,{waitUntil:'load'})
    await page.locator('body[data-ready="'+key+'"]').waitFor({state:'attached',timeout:testTime(32000)})
    if(!(await page.locator('body[data-clean]').count()))await page.keyboard.press('h')
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    // The first viewport determines the device class for this document.
    // Record the drawing buffer and shadow size so a subset launched on
    // a phone-size frame cannot be mistaken for a full desktop run.
    const {stats,render}=await page.evaluate(()=>{
      const g=window.__ISLAND_TEST__
      const {tier,quality,canvas,budget,bytes,pixels}=g.inspect()
      return {stats:g.stats,render:{tier,quality,canvas,shadow:budget.shadow,bytes,pixels}}
    })
    const path=dir+'/'+key+'.png'
    await page.screenshot({path,animations:'disabled',timeout:testTime(36000)})
    const record={key,width,height,elapsedMs:Math.round(performance.now()-start),stats,render}
    console.log(record);reports.push(record)
  }
  await writeFile(dir+'/capture.json',JSON.stringify({browser:browser.version(),reports,errors,diagnostics},null,2)+'\n')
  if(errors.length)throw new Error(errors.join('\n'))
}finally{await browser.close()}
