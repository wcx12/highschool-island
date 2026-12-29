// Continuous-line check against the older point classifier. The path solver
// itself is never used as the reference for whether a point is traversable.
import {strict as assert} from 'node:assert'
import {mkdir,writeFile} from 'node:fs/promises'
import {rng,dist} from '../src/math.js'
import {toCampus} from '../src/district.js'
import {pavilion} from '../src/garden-plan.js'
import {courtAxis} from '../src/court-link.js'
import {free,canCross,barriers,rounds,moveBody,lawns,arrivalLawns} from '../src/navigation.js'

const random=rng(701357)
const at=(x,z)=>({x,z})
const loci=[[courtAxis.x,courtAxis.z-1.4,6.2,at],[pavilion.x,pavilion.z,4.89,toCampus],
  [-91.46,-142.236,2,at],[-20.79,-98.34,2,toCampus],[-16,-51,16,toCampus],
  [0,-1.1,11.38,toCampus],[0,-27.9,14,toCampus],[-27.33,-110,11.39,toCampus],
  [-41,30,12,toCampus],[10,-190,26,at],[106,-232,24,at]]
for(const [l,r,f,b] of barriers.slice(0,49))loci.push([l,f,3.12,at],[r,b,3.12,at])
for(const [x,z,r] of rounds)loci.push([x,z,1.12+r,at])
for(const [rects,convert] of [[lawns,at],[arrivalLawns,toCampus]]){
  for(const [l,r,f,b] of rects)loci.push([l,b,1.96,convert],[r,f,1.96,convert])
}
let accepted=0,blocked=0,exactOnly=0,asymmetric=0,tested=0,points=0,motion=0
const errors=[]
const stop=Number(process.env.LINES||24000)
for(let i=0;i<stop*9&&tested<stop;i++){
  const [x,z,h,convert]=loci[i%5===0?i%11:i%loci.length]
  const u=x+random(-h,h),v=z+random(-h,h),r=[.34,.404,.409,0,.56][Math.floor(random(0,5))]
  const a=convert(u,v),b=convert(u+random(-2,2),v+random(-2,2))
  if(!free(a.x,a.z,r)||!free(b.x,b.z,r))continue
  tested++
  const ok=canCross(a,b,r)
  if(ok!==canCross(b,a,r)){asymmetric++;errors.push({a,b,r,reason:'symmetry'})}
  if(ok)accepted++
  else blocked++
  const count=Math.ceil(dist(a,b)/.007)
  let wall=false
  for(let k=1;k<count;k++){
    points++
    const t=k/count
    if(!free(a.x+(b.x-a.x)*t,a.z+(b.z-a.z)*t,r)){wall=true;break}
  }
  if(ok&&wall)errors.push({a,b,r,reason:'hit'})
  if(!ok&&!wall)exactOnly++
  if(r===.34){
    const p={...a},d=moveBody(p,b.x-a.x,b.z-a.z)
    motion++
    if(!free(p.x,p.z)||ok&&dist(p,b)>1e-7||!Number.isFinite(d))errors.push({a,b,p,d,reason:'move'})
  }
}
const summary={requested:stop,tested,accepted,blocked,points,exactOnly,asymmetric,motion,failed:errors.length,examples:errors.slice(0,4)}
const dir=process.env.RUN||'rowlines'
assert.match(dir,/^[a-zA-Z0-9_-]+$/)
await mkdir('work/'+dir,{recursive:true})
await writeFile('work/'+dir+'/sweep.json',JSON.stringify({summary,errors},null,2))
console.log(summary)
assert.equal(tested,stop)
assert.equal(errors.length,0)
