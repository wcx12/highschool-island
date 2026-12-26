import {launch} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'
const models=JSON.parse(await readFile(new URL('../src/study.json',import.meta.url),'utf8'))
const plates={gate:models.gate.cameras.front,reverse:models.gate.cameras.reverse,...models.zhishan.cameras}
for(const [key,path] of Object.entries({curve:'curve',straight:'field',overlook:'overlook'})){
  plates[key]=JSON.parse(await readFile(new URL('../src/'+path+'.json',import.meta.url),'utf8'))
}
plates.motto=JSON.parse(await readFile(new URL('../src/plaza.json',import.meta.url),'utf8')).camera
plates.avenue=JSON.parse(await readFile(new URL('../src/avenue.json',import.meta.url),'utf8')).camera
const keys=process.argv.length>2?process.argv.slice(2):Object.keys(plates)
const run=process.env.RUN||'tmp'
if(!/^[a-zA-Z0-9_-]+$/.test(run))throw new Error('Invalid folder')
const dir='output/playwright/'+run
await mkdir(dir,{recursive:true})
const browser=await launch()
const reports=[]
try{
  const page=await browser.newPage({viewport:{width:1000,height:561},deviceScaleFactor:Number(process.env.DPR||1)})
  const errors=[]
  page.on('pageerror',e=>{errors.push(e.message);console.warn(e)})
  page.on('console',m=>{if(['warning','error'].includes(m.type()))console.log(m.text().slice(0,400))})
  await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
  const url=pathToFileURL(resolve('高中岛.html')).href
  for(const key of keys){
    const {width,height}=plates[key]
    await page.setViewportSize({width,height})
    const start=performance.now()
    await page.goto(url+'#photo-'+key,{waitUntil:'load'})
    await page.locator('body[data-ready="'+key+'"]').waitFor({state:'attached',timeout:9000})
    if(!(await page.locator('body[data-clean]').count()))await page.keyboard.press('h')
    await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done()))))
    const stats=await page.evaluate(()=>window.__ISLAND_TEST__.stats)
    const path=dir+'/'+key+'.png'
    await page.screenshot({path,animations:'disabled',timeout:15000})
    const record={key,width,height,elapsedMs:Math.round(performance.now()-start),stats}
    console.log(record);reports.push(record)
  }
  await writeFile(dir+'/capture.json',JSON.stringify({browser:browser.version(),reports,errors},null,2)+'\n')
  if(errors.length)throw new Error(errors.join('\n'))
}finally{await browser.close()}
