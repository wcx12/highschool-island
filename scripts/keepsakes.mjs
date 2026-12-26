import {launch} from './browser.mjs'
import {preview} from './serve.mjs'
import {SAVE_KEY} from '../src/state.js'
import {placeById} from '../src/places.js'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const modes={touch:[390,844],tiny:[320,568],landscape:[844,390],desktop:[1366,768]}
const browser=await launch(),summaries=[]
try{
  const profiles=process.argv.length>2?process.argv.slice(2):Object.keys(modes)
  for(const mode of profiles){
    const [width,height]=modes[mode]
    const touch=mode!=='desktop'
    const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-CN'})
    const issues=[],requests=[]
    p.on('pageerror',e=>issues.push(e.message))
    p.on('console',m=>{if(['error','warning'].includes(m.type()))issues.push(m.text().slice(0,145))})
    p.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==url)requests.push(r.resourceType())})
    p.setDefaultTimeout(10000)
    const tap=async sel=>{
      const a=typeof sel==='string'?p.locator(sel):sel
      if(touch)await a.tap()
      else await a.click()
    }
    const check=async()=>{
      const dims=await p.locator('#sheet').evaluate(d=>[d.scrollWidth,d.clientWidth])
      assert.ok(dims[0]<=dims[1]+1,mode+' overflow '+dims)
    }
    const shot=async label=>p.screenshot({path:dir+'/'+mode+'-'+label+'.png',animations:'disabled'})
    await p.addInitScript(()=>{window.__ISLAND_TEST__=true})
    await p.goto(url,{timeout:65000})
    await tap('#start')
    let first=true
    async function travel(id){
      await tap('#map');await check()
      await tap('[data-quick=true]')
      if(first){await shot('map');first=false}
      await tap('[data-stop="'+id+'"]')
      await p.locator('#prompt').waitFor({state:'visible'})
      const pos=await p.evaluate(()=>window.__ISLAND_TEST__.player)
      const q=placeById[id]
      assert.ok(Math.hypot(pos.x-q.x,pos.z-q.z)<.01,id)
    }
    for(const [id,k] of [['motto','朴'],['avenue','gold'],['hall','book'],['bodhi','birds'],['clock','five']]){
      await travel(id);await tap('#prompt')
      if(id==='clock'){
        for(let j=0;j<3;j++)await tap('[data-delta="5"]')
        assert.equal(await p.locator('.clock-sheet output').innerText(),'05:00')
      }else await tap('[data-choice="'+k+'"]')
      await check()
      assert.ok(await p.locator('.fragment').isVisible())
      await shot(id)
      await tap('#close')
    }
    await travel('quay');await shot('quay')
    await p.reload({timeout:65000})
    await tap('#read')
    await check();await shot('journal')
    assert.equal(await p.locator('.seal.inked').count(),5)
    const saved=await p.evaluate(key=>JSON.parse(localStorage.getItem(key)),SAVE_KEY)
    assert.deepEqual(saved.wishes,{motto:'朴',avenue:'gold',hall:'book',bodhi:'birds',clock:'five'})
    await tap('#paper .option:has-text("梧桐大道")')
    assert.equal(await p.locator('[data-choice=gold]').getAttribute('aria-pressed'),'true')
    assert.deepEqual(issues,[]);assert.deepEqual(requests,[])
    summaries.push({mode,width,height,choices:Object.keys(saved.wishes).length,issues,requests})
    console.log(mode,'OK')
    await p.close()
  }
}finally{
  await writeFile(dir+'/keepsakes.json',JSON.stringify(summaries,null,2)+'\n')
  await browser.close();await server?.close()
}
