// Intersect the occupied triangles of the actual arch against follow and
// overhead camera rays. This checks the building, not nearby trees or actors.
import {Group} from 'three'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {Batch} from '../src/mesh.js'
import {courtAxis as axis,archOccludes} from '../src/court-link.js'
import {buildStoneArch} from '../src/stone-arch.js'
import {followDistance,free} from '../src/navigation.js'
import {groundAt,high} from '../src/district.js'
import {meshQuery} from './geometry-rays.mjs'

const root=new Batch('arch',new Group(),{isMetric:()=>false})
buildStoneArch(root)
const query=meshQuery(root)
const more=process.env.DENSE==='yes'
const columns=more?Array.from({length:83},(_,i)=>-12.75+i*.348):[0,-.72,1.87,-1.944,2.371,3.99,-6.72,9.61]
const turns=more?24:10
const pitch=more?[-1.22,-.86,-.46,-.11,.094,.26,.48]:[-1.22,-.36,-.005,.32]
function scan(over){
  const angles=over?[-1.39,-1.02,-.58]:pitch
  const ranges=over?[20,38.8]:[4.99,4.99*1.94]
  const report={tests:0,obstructed:0,shortened:0,cutaways:0,extra:0,misses:0,examples:[]}
  for(const x of columns)for(let z=-9.48;z<9.67;z+=more?.37:.65){
    const p={x:axis.x+x,z:axis.z+z}
    if(!free(p.x,p.z))continue
    const height=groundAt(p.x,p.z)+(over?1.14:1.61)
    const start=[x,height-high,z]
    for(let turn=0;turn<turns;turn++)for(const tilt of angles)for(const range of ranges){
      const a=turn*Math.PI*2/turns
      const c=Math.cos(tilt),dy=-Math.sin(tilt),dx=Math.sin(a)*c,dz=Math.cos(a)*c
      const d=over?range:followDistance(p,height,dx,dy,dz,range)
      if(d<range)report.shortened++
      const end=[x+d*dx,height-high+dy*d,z+d*dz]
      // The overhead view must reveal the whole walking figure.
      const side=(sx,y,sz)=>query.first([x+sx,y,z+sz],end)
      const contact=query.first(start,end)||(over&&(
        side(0,1.68,0)||side(0,.21,0)||side(.19,1.31,.09)||
        side(-.19,1.31,-.09)||side(0,1.38,.21)||side(0,1.38,-.21)))
      const hide=over&&archOccludes(p,{x:axis.x+end[0],y:high+end[1],z:axis.z+end[2]},high)
      if(hide){
        report.cutaways++
        if(!contact)report.extra++
      }
      if(contact){
        report.obstructed++
        if(!hide){
          report.misses++
          if(report.examples.length<6)report.examples.push({start,end,at:contact.at,material:contact.id})
        }
      }
      report.tests++
    }
  }
  return report
}
const results={triangles:query.count,dense:more,follow:scan(false),above:scan(true)}
const run=process.env.RUN||'tmp'
assert.match(run,/^[a-zA-Z0-9_-]+$/)
await mkdir('work/'+run,{recursive:true})
await writeFile('work/'+run+'/arch.json',JSON.stringify(results,null,2)+'\n')
console.log(JSON.stringify(results))
assert.ok(results.above.obstructed>0)
assert.equal(results.follow.misses+results.above.misses,0)
