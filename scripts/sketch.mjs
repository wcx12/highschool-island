import {launch} from './browser.mjs'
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
    const errors=[],requests=[]
    page.on('pageerror',e=>{errors.push(e.name);console.log(e.message)})
    page.on('console',m=>{if(['warning','error'].includes(m.type())){errors.push(m.text().slice(0,120));console.log(m.text().slice(0,120))}})
    page.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&r.url()!==url)requests.push(r.resourceType())})
    page.setDefaultTimeout(18000)
    const tap=async sel=>{
      const target=typeof sel==='string'?page.locator(sel):sel
      if(touch)await target.tap()
      else await target.click()
    }
    const shot=async label=>{
      const dims=await page.locator('#sheet').evaluate(d=>[d.scrollWidth,d.clientWidth])
      assert.ok(dims[0]<=dims[1]+1,profile+' overflow '+dims)
      await page.screenshot({path:dir+'/'+profile+'-sketch-'+label+'.png',animations:'disabled'})
    }
    const p=s=>'[data-paint="'+s+'"]'
    const state=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY)
    const response=await page.goto(url,{timeout:68000})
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
    await tap('[data-stop=jingyuan]');await shot('court')
    await tap('#prompt');await shot('blank')
    assert.ok(await page.locator(p('finish')).isDisabled())
    await tap(p('color0'));await tap(p('color1'))
    assert.ok(await page.locator(p('finish')).isDisabled())
    await tap(p('undo'))
    assert.ok(await page.locator(p('finish')).isDisabled())
    for(const n of [1,0,2])await tap(p('color'+n))
    assert.equal((await state()).wishes.jingyuan,undefined)
    await shot('filled')
    if(!touch){
      assert.equal(await page.evaluate(()=>document.activeElement.dataset.paint),'finish')
      await page.keyboard.press('Enter')
    }else await tap(p('finish'))
    await shot('kept')
    const saved=await state()
    assert.deepEqual(saved.stamps,['jingyuan'])
    assert.equal(saved.wishes.jingyuan,'102')
    const downloadPromise=page.waitForEvent('download')
    await tap(p('png'))
    const download=await downloadPromise
    assert.equal(download.suggestedFilename(),'huanghuayuan-sketch.png')
    const file=dir+'/'+profile+'-sketch-print.png'
    await download.saveAs(file)
    const bytes=await readFile(file)
    assert.equal(bytes.subarray(1,4).toString(),'PNG')
    assert.equal(bytes.readUInt32BE(16),1548);assert.equal(bytes.readUInt32BE(20),1086)
    await tap(p('edit'));await tap(p('color0'));await tap(p('undo'))
    assert.equal((await state()).wishes.jingyuan,'102')
    await page.reload({timeout:58000})
    await tap('#read')
    await tap(page.locator('#paper .option').filter({hasText:'静远庭院'}))
    assert.ok(await page.locator(p('png')).isVisible())
    await tap(p('edit'))
    await tap(p('part1'));await tap(p('color2'));await tap(p('finish'))
    assert.equal((await state()).wishes.jingyuan,'122')
    assert.deepEqual((await state()).stamps,['jingyuan'])
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    summaries.push({profile,coverage,choices:['102','122'],image:[1548,1086],bytes:bytes.length,errors,requests})
    console.log(profile,'paint / export / undo / re-open / change OK')
    await page.close()
  }
}finally{
  await writeFile(dir+'/sketch.json',JSON.stringify(summaries,null,2)+'\n')
  await browser.close();await server?.close()
}
