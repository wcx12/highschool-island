// Time application readiness and completion of the opening WebGL commands.
// Neither event guarantees that the monitor has displayed the first frame.
import {readFile,writeFile,mkdir} from 'node:fs/promises'
import {createHash} from 'node:crypto'
import {fileURLToPath} from 'node:url'
import {resolve} from 'node:path'
import {strict as assert} from 'node:assert'
import {launch,collectReadback,testTime} from './browser.mjs'
import {preview} from './serve.mjs'

const sizes={touch:[390,844,3],desktop:[1366,768,1],economy:[390,844,3],compat:[390,844,3],tiny:[320,568,2],landscape:[844,390,3]}
function observe(profile){
  window.__ISLAND_TEST__=true
  if(profile==='economy')Object.defineProperty(navigator,'deviceMemory',{value:2})
  if(profile==='compat'){
    const api=WebGL2RenderingContext.prototype,get=api.getExtension
    api.getExtension=function(name){
      return name==='KHR_parallel_shader_compile'?null:get.call(this,name)
    }
  }
  const watch=new MutationObserver(()=>{
    const mode=document.body?.dataset.ready
    if(!mode)return
    watch.disconnect()
    if(mode!=='welcome')throw Error('missing welcome screen')
    const ready=performance.now()
    const canvas=document.querySelector('#campus')
    const gl=canvas.getContext('webgl2')
    const marker=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
    gl.flush()
    if(!marker)throw Error('missing sync')
    let ticks=0
    const poll=()=>{
      ticks++
      const result=gl.clientWaitSync(marker,0,0)
      if(result===gl.TIMEOUT_EXPIRED){requestAnimationFrame(poll);return}
      if(result===gl.WAIT_FAILED||gl.isContextLost())throw Error('lost initial frame')
      const complete=performance.now()
      gl.deleteSync(marker)
      const {calls,triangles}=window.__ISLAND_TEST__.stats
      const {tier,quality}=window.__ISLAND_TEST__.inspect()
      const first=performance.getEntriesByName('first-paint')[0]
      window.__opening={ready,complete,ticks,calls,triangles,tier,quality,
        parallel:!!gl.getExtension('KHR_parallel_shader_compile'),
        firstPaint:first?.startTime??null,canvas:[canvas.width,canvas.height]}
    }
    requestAnimationFrame(poll)
  })
  watch.observe(document,{attributes:true,attributeFilter:['data-ready'],subtree:true})
}

export async function measureOpening(profile,url,expected,samples=2){
  assert.ok(Object.hasOwn(sizes,profile))
  assert.ok(Number.isSafeInteger(samples)&&samples>0)
  const [width,height,deviceScaleFactor]=sizes[profile],touch=profile!=='desktop'
  const browser=await launch()
  const summaries=[],diagnostics={readbacks:0},errors=[],requests=[]
  try{
    const p=await browser.newPage({viewport:{width,height},deviceScaleFactor,hasTouch:touch,isMobile:touch,locale:'zh-CN'})
    p.setDefaultTimeout(testTime(35000))
    p.on('pageerror',e=>{errors.push(e.name);console.error(e.message)})
    p.on('console',m=>{
      if(!collectReadback(m,diagnostics)&&['warning','error'].includes(m.type()))errors.push(m.text().slice(0,155))
    })
    p.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&r.url()!==url)requests.push(r.resourceType())})
    await p.addInitScript(observe,profile)
    for(let i=0;i<samples;i++){
      const response=i===0?await p.goto(url):await p.reload()
      await p.waitForFunction(()=>window.__opening)
      const row=await p.evaluate(()=>window.__opening)
      assert.ok(response?.ok()&&(await response.body()).equals(expected))
      assert.ok(row.calls>0&&row.triangles>0&&row.complete>=row.ready&&row.ready>0)
      if(profile==='compat')assert.equal(row.parallel,false)
      assert.ok(await p.locator('#start').isVisible())
      summaries.push({visit:i,...row})
      console.log(profile,i?'reload':'open',Math.round(row.ready),Math.round(row.complete),row.tier,row.triangles)
    }
    assert.deepEqual(errors,[])
    assert.deepEqual(requests,[])
    return {profile,browser:browser.version(),width,height,deviceScaleFactor,
      sha256:createHash('sha256').update(expected).digest('hex'),summaries,errors,requests,diagnostics}
  }finally{await browser.close()}
}

if(resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  const profiles=process.argv.length>2?process.argv.slice(2):['touch','desktop','economy','compat']
  const dir='output/playwright/'+(process.env.RUN||'tmp')
  await mkdir(dir,{recursive:true})
  const expected=await readFile('dist/index.html')
  const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
  const reports=[]
  try{
    for(const k of profiles){
      reports.push(await measureOpening(k,server?.url||process.env.SMOKE_URL,expected,Number(process.env.SAMPLES||2)))
    }
  }finally{
    await server?.close()
    await writeFile(dir+'/opening.json',JSON.stringify(reports,null,2)+'\n')
  }
}
