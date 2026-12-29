import {build} from 'esbuild'
import {launch,collectReadback,testTime} from './browser.mjs'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const profiles={
  touch:[390,844,'mid','auto','shower'],tiny:[320,568,'low','save','blue'],
  landscape:[844,390,'mid','save','sun'],wide:[880,496,'high','auto','gold'],
  desktop:[1366,768,'high','crisp','rain']
}
const jobs=process.argv.length>2?process.argv.slice(2):['touch','tiny','wide']
const steps=Number(process.env.ANGLES||4)
assert.ok(Number.isSafeInteger(steps)&&steps>0)
for(const k of jobs)assert.ok(Object.hasOwn(profiles,k),k)
const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const source=(await build({entryPoints:['scripts/render-pair.mjs'],bundle:true,
  write:false,platform:'browser',target:'es2020',charset:'utf8'})).outputFiles[0].text
const browser=await launch(),summaries=[]
function summarize(pairs,mirror){
  const data=mirror?pairs.filter(p=>p.mirror):pairs
  const stats={pairs:data.length,pixels:0,changed:0,peak:0,large:0,affected:0,
    calls:[0,0],triangles:[0,0]}
  for(const p of data){
    const a=mirror?p.full.mirror:p.full,b=mirror?p.trim.mirror:p.trim
    const d=mirror?p.mirror:p.main
    assert.ok(b.calls<=a.calls&&b.triangles<=a.triangles,p.key+' grew')
    for(const k of ['calls','triangles']){
      stats[k][0]+=a[k];stats[k][1]+=b[k]
    }
    for(const k of ['pixels','changed','large'])stats[k]+=d[k]
    if(d.changed)stats.affected++
    stats.peak=Math.max(stats.peak,d.peak)
  }
  if(data.length)assert.ok(stats.triangles[1]<stats.triangles[0])
  return stats
}
try{
  for(const profile of jobs){
    const [width,height,tier,choice,sky]=profiles[profile]
    const p=await browser.newPage({viewport:{width,height},locale:'zh-CN'})
    p.setDefaultTimeout(testTime(45000))
    const errors=[],diagnostics={readbacks:0},pairs=[]
    p.on('pageerror',e=>errors.push(e.message))
    p.on('console',m=>{
      if(!collectReadback(m,diagnostics)&&['error','warning'].includes(m.type()))errors.push(m.text().slice(0,190))
    })
    p.on('request',r=>{if(!r.url().startsWith('data:'))errors.push('external request')})
    await p.setContent(await readFile('src/index.html','utf8'))
    await p.addScriptTag({content:source})
    const sites=await p.evaluate(cfg=>window.preparePairs(cfg),{tier,choice,sky})
    const record={profile,width,height,tier,choice,sky,sites,steps,diagnostics,errors,pairs}
    summaries.push(record)
    for(let index=0;index<sites.length;index++){
      for(const mode of ['follow','eyes','above'])for(let i=0;i<steps;i++){
        const angle=2*Math.PI*i/steps
        const q=await p.evaluate(pose=>window.capturePair(pose),{index,angle,mode})
        pairs.push(q)
        // Colour rounding can fluctuate slightly between consecutive
        // draws with identical data. Report even the smallest differences.
        for(const diff of [q.main,q.mirror].filter(Boolean)){
          assert.equal(diff.large,0,JSON.stringify(q))
        }
      }
    }
    record.main=summarize(pairs,false)
    record.mirror=summarize(pairs,true)
    console.log(profile,record.main,record.mirror)
    assert.equal(pairs.length,sites.length*steps*3)
    if(['shower','rain'].includes(sky))assert.ok(record.mirror.pairs>0)
    else assert.equal(record.mirror.pairs,0)
    assert.deepEqual(errors,[])
    await p.close()
  }
}finally{
  await writeFile(dir+'/culling.json',JSON.stringify({browser:browser.version(),summaries})+'\n')
  await browser.close()
}
