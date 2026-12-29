// Verify actual movement, including a frame that stops short of each turn.
import assert from 'node:assert/strict'
import {writeFile,mkdir} from 'node:fs/promises'
import {dist} from '../src/math.js'
import {free,route,moveBody} from '../src/navigation.js'
import {groundAt} from '../src/district.js'
import {SHOTS} from '../src/plan.js'
import {ORIGIN,leafStop,mapStops,archExit} from '../src/places.js'
import {fromPhoto} from '../src/after-photo.js'
const targets={...Object.fromEntries(mapStops.map(p=>[p.id,p])),origin:ORIGIN,leaves:leafStop,arch:archExit}
const pictures=Object.fromEntries(Object.keys(SHOTS).map(key=>['#'+key,fromPhoto(key)?.start]).filter(([,p])=>p))
const results=[],issues=[]
let probes=0,movements=0
const fps=[24,30,60,90]
for(const [i,a]of Object.entries({...targets,...pictures})){
  for(const [j,b]of Object.entries(targets)){
    const start=performance.now()
    const path=route(a,b)
    const ms=performance.now()-start
    assert.ok(path?.length,i+' → '+j)
    let length=0,maxRise=0
    let m=a,y=groundAt(m.x,m.z),invalid=0,slide=0,stop=false
    for(const q of path){
      const len=dist(m,q),count=Math.ceil(len/.036)
      for(let k=1;k<=count;k++){
        const x=m.x+(q.x-m.x)*k/count,z=m.z+(q.z-m.z)*k/count
        const h=groundAt(x,z)
        maxRise=Math.max(maxRise,Math.abs(h-y));y=h
        probes++
        if(!free(x,z)){
          if(!invalid)issues.push({i,j,at:[x,z],m,q,reason:'wall'})
          invalid++
        }
      }
      length+=len;m=q
    }
    for(const rate of fps){
      const p={...a}
      let walk=0,rest=length
      for(const q of path){
        let d
        while((d=dist(p,q))>=.06){
          const step=Math.min((rest>4.2?4.95:2.54)/rate,d)
          const actual=moveBody(p,(q.x-p.x)/d*step,(q.z-p.z)/d*step)
          movements++
          if(Math.abs(actual-step)>.00001)slide++
          if(actual<1e-8||(walk+=actual)>length+3||!free(p.x,p.z)){stop=true;break}
          rest-=actual
          if(d-actual<.026)break
        }
        if(stop)break
      }
      if(stop||dist(p,b)>.061){
        issues.push({i,j,rate,near:p,reason:'failed movement'})
        break
      }
    }
    if(maxRise>.16)issues.push({i,j,maxRise,reason:'step'})
    results.push({i,j,ms,invalid,slide,maxRise,length,turns:path.length-1})
  }
}
results.sort((a,b)=>b.ms-a.ms)
const stats={pairs:results.length,probes,movements,fps,maxRise:Math.max(...results.map(p=>p.maxRise)),
  p50:results[Math.floor(results.length*.5)].ms,p95:results[Math.floor(results.length*.05)].ms,
  hardest:results.slice(0,3),slips:results.filter(p=>p.slide).length,issues:issues.length,examples:issues.slice(0,4)}
const run=process.env.RUN||'test'
assert.match(run,/^[a-zA-Z0-9_-]+$/)
await mkdir('work/'+run,{recursive:true})
await writeFile('work/'+run+'/paths.json',JSON.stringify({stats,issues,results},null,2)+'\n')
console.log(stats)
assert.equal(issues.length,0)
assert.equal(stats.slips,0)
