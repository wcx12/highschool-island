import {launch} from './browser.mjs'
import {preview} from './serve.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {SAVE_KEY} from '../src/state.js'
import {benchExit} from '../src/quiet.js'
import {pavilion} from '../src/garden-plan.js'
import {toYard} from '../src/district.js'
import {free} from '../src/navigation.js'
import {strict as assert} from 'node:assert'

const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const modes={desktop:[1366,768],touch:[390,844],tiny:[320,568],landscape:[844,390]}
const browser=await launch(),summaries=[]
try{
  const profiles=process.argv.length>2?process.argv.slice(2):Object.keys(modes)
  for(const name of profiles){
    const [width,height]=modes[name],touch=name!=='desktop'
    const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-CN'})
    const errors=[],requests=[]
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.name)})
    page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,160))})
    page.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==url)requests.push(r.resourceType())})
    page.setDefaultTimeout(12500)
    await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
    const tap=async sel=>{
      const a=typeof sel==='string'?page.locator(sel):sel
      if(touch)await a.tap()
      else await a.click()
    }
    const shot=async label=>{
      await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))))
      await page.screenshot({path:dir+'/'+name+'-pavilion-'+label+'.png',animations:'disabled'})
    }
    const response=await page.goto(url,{timeout:60000})
    assert.ok((await response.body()).equals(await readFile('dist/index.html')))
    await tap('#start');await tap('#map');await tap('[data-quick=true]')
    await tap('[data-stop=pavilion]');await shot('steps')
    await tap('#prompt');await tap('[data-choice=share]')
    await tap(page.getByRole('button',{name:'进亭里坐下'}))
    assert.equal(await page.locator('body').getAttribute('data-mode'),'rest')
    await shot('share')
    await tap('#quietAngle');await shot('out')
    await tap('#quietAngle');await shot('side')
    await tap('#quietChoice');await tap('#quietAngle');await shot('solo')
    await tap('#quietChoice')
    assert.match(await page.locator('#quietWords').textContent(),/细细/)
    if(touch)await tap('#stand')
    else await page.keyboard.press('Escape')
    const pos=()=>page.evaluate(()=>window.__ISLAND_TEST__.player)
    const seat=await pos()
    assert.ok(Math.hypot(seat.x-benchExit.x,seat.z-benchExit.z)<.1)
    await shot('inside')
    const ctrl=await page.context().newCDPSession(page)
    if(touch){
      const r=await page.locator('#stick').boundingBox()
      await ctrl.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:r.x+r.width/2,y:r.y+r.height/2}]})
      await ctrl.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:r.x+r.width/2,y:r.y+5}]})
    }else await page.keyboard.down('w')
    await page.waitForFunction(p=>{const q=window.__ISLAND_TEST__.player;return Math.hypot(p.x-q.x,p.z-q.z)>5.3},seat)
    if(touch)await ctrl.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    else await page.keyboard.up('w')
    const outside=await pos()
    assert.ok(toYard(outside.x,outside.z).v>pavilion.z+4.8&&free(outside.x,outside.z))
    const saved=await page.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY)
    assert.deepEqual(saved.stamps,['pavilion'])
    assert.equal(saved.wishes.pavilion,'breeze')
    await tap('#gallery');await tap(page.locator('#paper').getByRole('button',{name:/勖艾亭/}))
    await tap('#hide');await shot('shot')
    await tap('#campus');await tap('#return')
    assert.equal(await page.locator('body').getAttribute('data-mode'),'walk')
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    summaries.push({name,width,height,seat,outside,angles:3,kept:'breeze',errors,requests})
    console.log(name,'sit / turn / leave OK')
    await page.close()
  }
}finally{
  await writeFile(dir+'/pavilion-game.json',JSON.stringify(summaries,null,2)+'\n')
  await browser.close();await server?.close()
}
