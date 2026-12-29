// Sweep the actual paper-map component and game styles without waiting
// for a GPU at each emulated width. The full walk has a separate UI test.
import {build} from 'esbuild'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {launch} from './browser.mjs'
import {mapStops} from '../src/places.js'

const dir='output/playwright/'+(process.env.RUN||'map-layout')
await mkdir(dir,{recursive:true})
const js=await build({stdin:{contents:`
  import {paperMap} from './src/paper-map.js'
  import {rowStop} from './src/row-plan.js'
  const d=document.getElementById('sheet')
  d.dataset.kind='map'
  document.body.dataset.ready='walk'
  document.getElementById('heading').textContent='想去哪里？'
  document.getElementById('chapter').textContent='高中岛　/　散步地图'
  paperMap(document.getElementById('paper'),{position:rowStop},{stamps:['avenue','gate']},
     (p,quick)=>d.dataset.last=String(quick)+' '+p.id)
  d.showModal()
`,resolveDir:process.cwd()},bundle:true,write:false})
const css=await build({entryPoints:['src/app.css'],bundle:true,write:false})
const html=(await readFile('src/index.html','utf8'))
  .replace('<!--STYLE-->',()=>'<style>'+css.outputFiles[0].text+'</style>')
  .replace('<!--CODE-->',()=>'<script>'+js.outputFiles[0].text+'</script>')
const browser=await launch()
const records=[],errors=[]
try{
  const page=await browser.newPage({locale:'zh-CN',hasTouch:true,isMobile:true})
  page.on('pageerror',error=>errors.push(error.message))
  page.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,194))})
  await page.setContent(html)
  await page.locator('dialog[open]').waitFor()
  for(const w of [280,300,320,347,350,351,359,360,375,390,412,430,490,559,560,561,620,690,768,844,1024,1366]){
    const h=w===844?390:w<320?560:w<350?568:w<500?844:800
    await page.setViewportSize({width:w,height:h})
    const map=page.locator('.postmark-map')
    await map.evaluate(m=>m.scrollIntoView({block:'center',behavior:'instant'}))
    const record=await map.evaluate(m=>{
      const nodes=Array.from(m.querySelectorAll('[data-stop]'))
      const outer=m.getBoundingClientRect()
      const boxes=nodes.map(n=>n.getBoundingClientRect())
      const issues=[]
      let gap=Infinity,min=Infinity
      for(const [i,a] of boxes.entries()){
        min=Math.min(min,a.width,a.height)
        if(a.top<outer.top-.1||a.left<outer.left-.1||a.right>outer.right+.1||a.bottom>outer.bottom+.1)issues.push(nodes[i].dataset.stop)
        for(const b of boxes.slice(0,i)){
          gap=Math.min(gap,Math.max(Math.max(a.left,b.left)-Math.min(a.right,b.right),Math.max(a.top,b.top)-Math.min(a.bottom,b.bottom)))
        }
      }
      const sheet=document.querySelector('dialog')
      return {width:innerWidth,map:[outer.width,outer.height],count:nodes.length,min,gap,issues,overflow:sheet.scrollWidth-sheet.clientWidth}
    })
    records.push(record)
    if([280,320,351,390,844,1366].includes(w))await map.screenshot({path:dir+'/map-'+w+'.png'})
  }
  const stops=page.locator('[data-stop]')
  assert.equal(await stops.count(),mapStops.length)
  for(const quick of [false,true]){
    await page.locator('[data-quick='+quick+']').tap()
    for(const p of mapStops){
      await page.locator('[data-stop='+p.id+']').tap()
      assert.equal(await page.locator('dialog').getAttribute('data-last'),String(quick)+' '+p.id)
    }
  }
  assert.equal(await page.locator('[data-stop=row]').getAttribute('aria-current'),'location')
  const problems=records.filter(r=>r.count!==mapStops.length||r.gap<-.05||r.min<43.95||r.issues.length||r.overflow>1)
  await writeFile(dir+'/layout.json',JSON.stringify({records,errors},null,2))
  console.log('tested',records.length,'sizes and',mapStops.length*2,'taps, smallest gap',Math.min(...records.map(r=>r.gap)),'failures',problems.slice(0,4))
  assert.deepEqual(problems,[])
  assert.deepEqual(errors,[])
}finally{await browser.close()}
