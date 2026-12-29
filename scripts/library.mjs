import {launch,collectReadback,testTime} from './browser.mjs'
import {preview} from './serve.mjs'
import {SAVE_KEY} from '../src/state.js'
import {mapStops} from '../src/places.js'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const modes={touch:[390,844],tiny:[320,568],landscape:[844,390],desktop:[1366,768]}
const browser=await launch(),summaries=[]
try{
  for(const profile of process.argv.length>2?process.argv.slice(2):Object.keys(modes)){
    const [width,height]=modes[profile],touch=profile!=='desktop'
    const page=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-CN',acceptDownloads:true})
    const errors=[],requests=[],diagnostics={readbacks:0}
    page.on('pageerror',e=>{errors.push(e.name);console.log(e.message)})
    page.on('console',m=>{if(collectReadback(m,diagnostics))return;if(['warning','error'].includes(m.type())){errors.push(m.text().slice(0,120));console.log(m.text().slice(0,120))}})
    page.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&r.url()!==url)requests.push(r.resourceType())})
    page.setDefaultTimeout(testTime(18000))
    const tap=async sel=>{
      const target=typeof sel==='string'?page.locator(sel):sel
      if(touch)await target.tap()
      else await target.click()
    }
    const hud=[]
    const shot=async label=>{
      if(label==='front'||label==='room'){
        const result=await page.locator('#hud button,#stick').evaluateAll(nodes=>{
          const points=[],issues=[]
          for(const node of nodes){
            const q=node.getBoundingClientRect()
            if(!q.width||!q.height)continue
            if(q.left<0||q.top<0||q.right>innerWidth+.01||q.bottom>innerHeight+.01)issues.push('outside '+node.id)
            for(const [name,r] of points){
              if(Math.min(q.right,r.right)-Math.max(q.left,r.left)>1&&Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>1)issues.push([node.id,name])
            }
            points.push([node.id,q])
          }
          return {buttons:points.map(([id])=>id),issues}
        })
        hud.push(result)
        assert.deepEqual(result.issues,[],profile+' '+label+' controls '+JSON.stringify(result.issues))
      }
      const dims=await page.locator('#sheet').evaluate(d=>[d.scrollWidth,d.clientWidth])
      assert.ok(dims[0]<=dims[1]+1,profile+' overflow '+dims)
      await page.screenshot({path:dir+'/'+profile+'-library-'+label+'.png',animations:'disabled'})
    }
    await page.addInitScript(()=>{window.__ISLAND_TEST__=true})
    const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY)
    const response=await page.goto(url,{timeout:testTime(68000)})
    assert.ok((await response.body()).equals(await readFile('dist/index.html')))
    await tap('#start');await tap('#map')
    await tap('[data-quick=true]');await shot('map')
    const coverage=await page.locator('[data-stop]').evaluateAll(nodes=>{
      const rects=nodes.map(b=>b.getBoundingClientRect()),overlap=[]
      for(let i=0;i<nodes.length;i++){
        const a=rects[i]
        for(let j=0;j<i;j++){
          const b=rects[j]
          const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left)
          const dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
          if(dx>1&&dy>1)overlap.push([nodes[i].dataset.stop,nodes[j].dataset.stop,dx,dy])
        }
      }
      return {count:nodes.length,overlap}
    })
    assert.equal(coverage.count,mapStops.length)
    assert.deepEqual(coverage.overlap,[])
    await tap('[data-stop=library]');await shot('front')
    await tap('#prompt');await shot('entry')
    await tap('#paper button:has-text("走进阅览室")')
    await page.locator('body[data-ready="library"]').waitFor({state:'attached'})
    const pose=()=>page.evaluate(()=>window.__ISLAND_TEST__.reader)
    const start=await pose()
    await shot('room')
    if(touch){
      const stick=await page.locator('#stick').boundingBox()
      const cdp=await page.context().newCDPSession(page)
      const control=(type,dy)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:dy?[{x:stick.x+stick.width*.5,y:stick.y+stick.height*dy}]:[]})
      await control('touchStart',.5);await control('touchMove',.1)
      await page.waitForFunction(z=>window.__ISLAND_TEST__.reader.z<z-1,start.z)
      await control('touchEnd')
    }else{
      await page.keyboard.down('w')
      await page.waitForFunction(z=>window.__ISLAND_TEST__.reader.z<z-1,start.z)
      await page.keyboard.up('w')
    }
    const moved=await pose()
    for(const label of ['shelf','window','aisle']){
      if(touch)await tap('#shelf')
      else await page.keyboard.press('c')
      await shot(label)
    }
    if(touch)await tap('#borrow')
    else await page.keyboard.press('e')
    await shot('pick')
    await tap('[data-choice=nest]')
    assert.equal((await state()).wishes.library,undefined)
    await tap('.loan-button')
    assert.equal((await state()).wishes.library,'nest')
    await shot('checked')
    await tap('#paper button:has-text("合上书")')
    if(touch)await tap('#leaveLibrary')
    else await page.keyboard.press('Escape')
    await page.locator('body[data-ready="walk"]').waitFor({state:'attached'})
    await tap('#prompt')
    await tap('#paper button:has-text("走进阅览室")')
    await tap('#shelf')
    if(touch)await page.touchscreen.tap(width/2,height/2)
    else await page.mouse.click(width/2,height/2)
    await page.locator('#sheet[data-kind=loan][open]').waitFor({state:'attached'})
    await tap('[data-choice=atlas]')
    await tap('.loan-button')
    await tap('#paper button:has-text("去至善楼")')
    await tap('#prompt')
    await tap('[data-choice=book]')
    await shot('pencil')
    assert.match(await page.locator('.page-note').innerText(),/橘子/)
    const save=await state()
    assert.equal(save.wishes.library,'atlas')
    assert.deepEqual(save.stamps,['library','hall'])
    await page.reload({timeout:testTime(58000)})
    await tap('#read')
    await tap('#paper .option:has-text("图书馆")')
    assert.equal(await page.locator('[data-choice=atlas]').getAttribute('aria-pressed'),'true')
    await tap('[data-choice=flood]')
    await tap('.loan-button')
    await tap('#paper button:has-text("已收入手记")')
    await tap('#paper .option:has-text("至善楼")')
    assert.match(await page.locator('.page-note').innerText(),/歪歪扭扭/)
    assert.deepEqual((await state()).stamps,['library','hall'])
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    summaries.push({profile,coverage,hud,diagnostics,moved:Math.hypot(start.x-moved.x,start.z-moved.z),choices:['nest','atlas','flood'],errors,requests})
    console.log(profile,'enter / walk / borrow / return / note / switch / reader OK')
    await page.close()
  }
}finally{
  await writeFile(dir+'/library.json',JSON.stringify(summaries,null,2)+'\n')
  await browser.close();await server?.close()
}
