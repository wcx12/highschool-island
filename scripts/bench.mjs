import {launch,collectReadback,testTime} from './browser.mjs'
import {preview} from './serve.mjs'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {SAVE_KEY,initialState} from '../src/state.js'
import {mapStops} from '../src/places.js'
const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const modes={desktop:[1366,768,1],touch:[390,844,3],economy:[390,844,3],saving:[390,844,3],crisp:[390,844,3],tiny:[320,568,2],landscape:[844,390,3],wide:[1920,1080,2]}
const frames=Number(process.env.FRAMES||40)
assert.ok(Number.isSafeInteger(frames)&&frames>0)
const sites=mapStops.map(p=>p.id)
const points=process.env.STOPS?.trim().split(/\s+/)||sites
for(const key of points)if(key!=='leaves'&&!sites.includes(key))throw Error('Unknown location '+key)
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const browser=await launch(),summaries=[]
try{
  for(const name of process.argv.length>2?process.argv.slice(2):['touch','desktop']){
    const [width,height,deviceScaleFactor]=modes[name],touch=!['desktop','wide'].includes(name)
    const page=await browser.newPage({viewport:{width,height},deviceScaleFactor,isMobile:touch,hasTouch:touch,locale:'zh-CN'})
    const diagnostics={readbacks:0},errors=[],requests=[]
    page.on('pageerror',e=>{console.error(e.message);errors.push(e.name)})
    page.on('console',m=>{if(collectReadback(m,diagnostics))return;if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,160))})
    page.on('request',r=>{if(!r.url().startsWith('data:')&&r.url()!==url)requests.push(r.resourceType())})
    page.setDefaultTimeout(testTime(30000))
    await page.addInitScript(small=>{
      window.__ISLAND_TEST__=true
      if(small)Object.defineProperty(navigator,'deviceMemory',{value:2})
    },name==='economy')
    if(process.env.SKY)await page.addInitScript(({key,s})=>localStorage.setItem(key,JSON.stringify(s)),
      {key:SAVE_KEY,s:{...initialState(),sky:process.env.SKY}})
    const tap=async sel=>{
      const button=typeof sel==='string'?page.locator(sel):sel
      if(touch)await button.tap()
      else await button.click()
    }
    const response=await page.goto(url,{timeout:testTime(60000)})
    await page.locator('body[data-ready]').waitFor({state:'attached'})
    const first=await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r(Math.round(performance.now()))))))
    assert.ok((await response.body()).equals(await readFile('dist/index.html')))
    await tap('#start')
    const choice=name==='saving'?'save':name==='crisp'?'crisp':'auto'
    if(choice!=='auto'){
      await tap('#more')
      await tap(page.getByRole('button',{name:/画面与耗电/}))
      await tap('[data-quality='+choice+']')
      const selected=await page.evaluate(()=>window.__ISLAND_TEST__.inspect())
      assert.equal(selected.quality,choice)
      assert.equal(selected.budget.cap,choice==='save'?30:60)
    }
    const results=[]
    for(const key of points){
      const stop=key==='leaves'?'avenue':key
      await tap('#map');await tap('[data-quick=true]');await tap('[data-stop='+stop+']')
      if(key==='leaves'){
        await tap('#prompt')
        await tap('#sheet button:has-text("走上黄叶步道")')
      }
      await page.keyboard.down('l')
      const result=await page.evaluate(frames=>new Promise(resolve=>{
        const metric=window.__ISLAND_TEST__,delays=[],start=metric.inspect(),weather=metric.rain,heading=metric.angle
        let then=0,total=0,prev=-1,calls=0,tris=0,peak=0
        function tick(t){
          const c=metric.stats
          if(c.frame!==prev){
            if(then){
              const elapsed=t-then
              delays.push(elapsed)
              total+=elapsed;calls+=c.calls;tris+=c.triangles
              peak=Math.max(peak,c.triangles)
            }
            then=t;prev=c.frame
          }
          if(delays.length<frames){requestAnimationFrame(tick);return}
          const sorted=delays.sort((a,b)=>a-b)
          const pct=n=>Math.round(sorted[Math.floor(n*delays.length)]*10)/10
          const wet=metric.rain
          const reflection=wet&&{
            active:wet.reflected,passes:wet.updates-weather.updates,
            callsPerFrame:Math.round((wet.extraCalls-weather.extraCalls)/frames),
            trianglesPerFrame:Math.round((wet.extraFaces-weather.extraFaces)/frames)
          }
          const {level,canvas,budget}=metric.inspect()
          resolve({frames,leaves:metric.leaves,reflection,median:pct(.5),p95:pct(.95),
            max:Math.round(sorted.at(-1)*10)/10,long:delays.filter(t=>t>50.5).length,
            heading:[heading,metric.angle],meanFps:Math.round(1000*frames/total*10)/10,
            calls:Math.round(calls/frames),triangles:Math.round(tris/frames),peak,start,end:{level,canvas,budget}})
        }
        requestAnimationFrame(tick)
      }),frames)
      await page.keyboard.up('l')
      console.log(name,key,result.calls,result.triangles,'triangles',result.meanFps,'fps / p95',result.p95,'ms')
      assert.equal(result.start.quality,choice)
      assert.equal(result.frames,frames)
      results.push({key,...result})
    }
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    summaries.push({name,width,height,deviceScaleFactor,first,results,errors,requests,diagnostics})
    await page.close()
  }
}finally{
  const report=process.env.ISLAND_QUALITY_BENCH==='yes'?'quality-bench':'bench'
  await writeFile(dir+'/'+report+'.json',JSON.stringify({browser:browser.version(),summaries},null,2)+'\n')
  await browser.close();await server?.close()
}
