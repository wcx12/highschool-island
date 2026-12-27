import {clamp,lerp,rng} from './math.js'
import {leftAt,pathLift,laneD} from './promenade.js'
import {high} from './district.js'

// The first forks in the long-lens view alternate between pale narrow trunks.
// Only their screen positions are observed. Vary the growth of the branches by seed.
const nearRow=[[-1.9,2.38,4.4,.078],[-.96,1.73,4.92,.126],[-.61,3.93,3.66,.114],
  [-.76,5.93,5.72,.117],[-.79,7.25,3.98,.067],[-1,10.89,4.5,.125],
  [-.69,11.22,6.81,.105],[-.64,12.84,3.98,.095],[-1,15.38,4.98,.122]]

export const soil=.169
export const bedEdge=-4.34
export const bedMin=-1.23,bedMax=57.43

// Curve toward the existing protected strip before the elevated walk ends.
// This keeps the same flat shortcut open for players with old saved positions.
export function gardenEdge(w){
  if(w<=42)return leftAt(w)-.035
  return lerp(leftAt(42)-.035,-.209,clamp((w-42)/5.9))
}
export function galleryPlantings(pick=rng(7372)){
  const rows=[]
  for(let i=0;i<24;i++){
    const t=17.72+(i-9)*2.78
    const [start,w,split,r]=nearRow[i]??[leftAt(t)-pick(.68,1.32),t+pick(-.26,.31),pick(4.3,5.9),pick(.111,.141)]
    const x=Math.min(start,gardenEdge(w)-.562)
    const shrubs=[]
    for(let j=0;j<2;j++){
      const z=pick(-.2,1.1)-w,side=Math.max(bedEdge+.95,x-pick(1.67,2.19))
      shrubs.push([side,z])
    }
    const lamp=i%5===0&&i?{x:x-.144,w:w-.97,lift:pathLift(w)}:null
    rows.push({x,w,split,r,shrubs,lamp})
  }
  return rows
}

export function galleryBed(b){
  const cuts=[bedMin,0,laneD.interval*laneD.break,42,47.9,bedMax]
  const Y=high+soil
  for(let k=1;k<cuts.length;k++){
    const a=cuts[k-1],d=cuts[k],p=gardenEdge(a),q=gardenEdge(d)
    b.quad([bedEdge,Y,-a],[p,Y,-a],[q,Y,-d],[bedEdge,Y,-d],'#654e32','grain',
       [bedEdge,a,p,a,q,d,bedEdge,d])
    b.beam([p-.065,Y+.011,-a],[q-.065,Y+.011,-d],.127,.087,'#bb976c','grain')
    b.quad([p,Y,-a],[p,high-.015,-a],[q,high-.015,-d],[q,Y,-d],'#916845','both')
  }
  for(const w of [bedMin,bedMax]){
    const e=gardenEdge(w),u=(bedEdge+e)*.5
    b.box(u,Y-.068,-w,e-bedEdge,.298,.132,'#9f8261','base')
    b.box(u,Y+.087,-w,e-bedEdge,.07,.175,'#ddc397','grain')
  }
  const count=26,span=(bedMax-bedMin)/count
  for(let i=0;i<count;i++){
    const z=-bedMin-(i+.5)*span
    b.box(bedEdge,Y-.068,z,.197,.389,span-.014,'#9d7956','base')
    b.box(bedEdge,Y+.121,z,.232,.071,span-.01,'#d2b489','grain')
  }
}
