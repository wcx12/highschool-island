import {trunkCircles,shadeWalls,forecourtWalls,carWalls,smallBedWall,gatePotBounds} from './terrace-plants.js'
import {makeGuide} from './guide-path.js'
import {line,interval,paved,crossesSolid,crossesBench,crossesVault} from './walk-line.js'
import {clamp,dist} from './math.js'
import {goalPosts} from './oval.js'
import {courtPath,archWalls,archCeiling} from './court-link.js'
import {groundAt,toYard} from './district.js'
import {studyWalls,studyLawn,studyStems} from './schoolrooms-plan.js'
import {libraryLawn,libraryWalls} from './library-plan.js'
import {promenadeWalls} from './promenade.js'
import {courtWalls,courtStems} from './jingyuan-plan.js'
import {pavilionHit,gardenWalls} from './garden-plan.js'
import {leafWalls,laneTrunks} from './leaf-lane-plan.js'
import {slopeWalls,slopeStems} from './slope-plan.js'
// The two game districts each have their own frame, sharing the same collision checks.
export const lawns=[
  ...courtPath,
  [-118,18,-207,-160],[-108,28,-170,-146],[-93,100,-187,-125],
  [17,95,-187.6,-135],[88,125,-182,-134]
]
export const arrivalLawns=[
  libraryLawn,studyLawn,
  [-43.16,-11,16.34,31.18],[-42.64,-23.57,30.45,41.9],
  [-13,14,-40,31],[-14,26,-31,-7],[-23,24,-42,-24],
  [-21,24,-99,-39],[-29,9,-146,-57],[-58,-22,-146,-86],
  [-58,-24,-166,-129],[-37.68,-24,-120,-82]
]
export const barriers=[
  ...promenadeWalls,...courtWalls,...archWalls,
  [54.72,60.42,-168.2,-160.64],[53.8,61.33,-167.03,-161.5],
  ...shadeWalls,smallBedWall,[49.4,68.6,-190,-187.84],
  [21.36,95,-211,-189.39],[37,48,-190,-189.3],
  [-90.15,-25.92,-158.91,-155.36],[-48.25,-37.83,-161.76,-158.94],
  [2.73,4.82,-185.28,-183.5],[7.98,14.54,-192.32,-188.54],
  [-103,-16,-211,-207.23],[-16,-10,-211,-205.86],[-10,5,-211,-202.71],[5,21,-211,-195.75]
]
const arrivalWalls=[
  ...forecourtWalls,...carWalls,...leafWalls,...slopeWalls,...gardenWalls,...libraryWalls,...studyWalls,
  [-41.55,-38.42,30.69,31.49,1.07],[-31.8,-28.69,30.66,31.56,1.07],[-43.3,-40.76,39.91,42.4,1.44],[-25.58,-23.18,39.92,42.42,1.44],
  [-13.9,-8.08,-2.74,2.1],[8.08,13.9,-2.74,2.1],[-36,-11,-.7,.5],[11,36,-.7,.5],
  [-2.96,17.18,-37.5,-28.69],[-15.51,-2.62,-43.74,-32.04],[16.1,22.52,-40.69,-32.14],
  [15.3,28,-33,-.76],[-28,-14.38,-23.82,-.76]
]
export const rounds=[...trunkCircles,...courtStems,[50,-188.1,1],[68,-188.1,1],...goalPosts]
const arrivalPosts=[[-12.03,-12.25,.55,5.85],[14.77,-6.69,.23,9.9],...laneTrunks,...slopeStems,...studyStems,...gatePotBounds,...[-1,1].flatMap(s=>[[s*5.47,-.43,.659],[s*6.065,-2.623,.668],[s<0?-12.76:12.88,s<0?-5.27:-6,.34]])]
export const playerRadius=.34
function contains(x,z,rects,r=0,ht=-1){
  for(const a of rects){
    if(x>=a[0]-r&&x<=a[1]+r&&z>=a[2]-r&&z<=a[3]+r&&ht<(a[4]??5.1))return true
  }
  return false
}
function hits(x,z,r,ht,circles){
  for(const a of circles){
    if((a[0]-x)**2+(a[1]-z)**2<(r+a[2])**2&&ht<(a[3]??6.8))return true
  }
  return false
}
// Walking, camera tests, and long routes all need the same collision rules.
// Bucket unchanged shapes once. For unusually large probes use a full scan.
const cellSize=8,padding=.56
const binKey=(x,z)=>Math.floor(x/cellSize)+Math.floor(z/cellSize)*1024
export function indexSolids(boxes,circles){
  const cells=new Map()
  function add(piece,k,l,r,a,b){
    const right=Math.floor((r+padding)/cellSize),bottom=Math.floor((b+padding)/cellSize)
    for(let i=Math.floor((l-padding)/cellSize);i<=right;i++){
      for(let j=Math.floor((a-padding)/cellSize);j<=bottom;j++){
        const id=i+1024*j
        let entry=cells.get(id)
        if(!entry){entry=[[],[]];cells.set(id,entry)}
        entry[k].push(piece)
      }
    }
  }
  for(const box of boxes)add(box,0,box[0],box[1],box[2],box[3])
  for(const circle of circles){
    const [x,z,r]=circle
    add(circle,1,x-r,x+r,z-r,z+r)
  }
  const all=[boxes,circles]
  const hit=(x,z,r,ht)=>{
    const near=r<=padding?cells.get(binKey(x,z)):all
    return !!near&&(contains(x,z,near[0],r,ht)||hits(x,z,r,ht,near[1]))
  }
  // A cell is convex. If both corners of a line's bounds are inside it,
  // the same padded candidate list covers every point along the line.
  hit.segment=(l,r)=>{
    const key=binKey(l.left,l.near)
    const near=r<=padding&&key===binKey(l.right,l.far)?cells.get(key):all
    return !!near&&crossesSolid(l,r,near[0],near[1])
  }
  return hit
}
const upperHit=indexSolids(barriers,rounds)
const gardenHit=indexSolids(arrivalWalls,arrivalPosts)
export function obstructed(x,z,r=playerRadius,ht=-1,{u,v}=toYard(x,z)){
  if(upperHit(x,z,r,ht)||archCeiling(x,z,r,ht))return true
  if(v< -167||v>44)return false
  return gardenHit(u,v,r,ht)||pavilionHit(u,v,r,ht)
}
export function free(x,z,r=playerRadius){
  if(!Number.isFinite(x)||!Number.isFinite(z))return false
  const q=toYard(x,z)
  if(!contains(x,z,lawns)&&!contains(q.u,q.v,arrivalLawns))return false
  return !obstructed(x,z,r,-1,q)
}
// Collide on a ray out from the player's eye, shortening the camera boom
// before an obstruction. Keep this test identical on the slopes and in the vault.
export function followDistance(p,y,dx,dy,dz,range){
  for(let i=.27;i<range;i+=.128){
    const x=p.x+dx*i,z=p.z+dz*i,ht=y+dy*i-groundAt(x,z)
    if(ht<.245||obstructed(x,z,.16,ht))return Math.max(.09,i-.112)
  }
  return range
}
export function canCross(a,b,r=playerRadius){
  if(!Number.isFinite(a.x+a.z+b.x+b.z+r)||r<0)return false
  const l=line(a.x,a.z,b.x,b.z)
  if(upperHit.segment(l,r)||crossesVault(l,r))return false
  const u=toYard(a.x,a.z),v=toYard(b.x,b.z)
  const q=line(u.u,u.v,v.u,v.v)
  if(!paved(l,lawns,q,arrivalLawns))return false
  // Clip to the same active garden strip as obstructed().
  if(q.far< -167||q.near>44)return true
  let section=q
  if(q.near< -167||q.far>44){
    const [first,last]=interval(q,-Infinity,Infinity,-167,44)
    section=line(q.x+q.dx*first,q.z+q.dz*first,q.x+q.dx*last,q.z+q.dz*last)
  }
  return !gardenHit.segment(section,r)&&!crossesBench(section,r)
}
export function moveBody(p,dx,dz) {
  const n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.18))
  let d=0
  for(let i=0;i<n;i++){
    const sx=dx/n,sz=dz/n,ox=p.x,oz=p.z
    if(canCross(p,{x:ox+sx,z:oz+sz})){p.x+=sx;p.z+=sz}
    else if(Math.abs(sx)>1e-6&&canCross(p,{x:ox+sx,z:oz}))p.x+=sx
    else if(canCross(p,{x:ox,z:oz+sz}))p.z+=sz
    d+=Math.hypot(p.x-ox,p.z-oz)
  }
  return d
}
export function nearby(p,radius=4){
  if(free(p.x,p.z))return {x:p.x,z:p.z}
  for(let r=.25;r<radius;r+=.25){
    const n=Math.ceil(r*12+6)
    for(let i=0;i<n;i++){
      const x=p.x+r*Math.cos(i*2*Math.PI/n),z=p.z+r*Math.sin(i*2*Math.PI/n)
      if(free(x,z))return{x,z}
    }
  }
  return null
}
class Queue{
  constructor(){this.items=[]}
  push(node){
    const a=this.items
    let k=a.length;a.push(node)
    while(k>0){
      const j=(k-1)>>1
      if(a[j].score<=node.score)break
      a[k]=a[j];k=j
    }
    a[k]=node
  }
  pop(){
    const a=this.items,head=a[0],last=a.pop()
    if(a.length){
      let i=0
      while(2*i+1<a.length){
        let k=2*i+1
        if(k+1<a.length&&a[k+1].score<a[k].score)k++
        if(a[k].score>=last.score)break
        a[i]=a[k];i=k
      }
      a[i]=last
    }
    return head
  }
}
// Grid routing serves both map buttons and a click on the pavement.
// The first and last segments are checked at sub-cell resolution, including diagonal corners.
const gridKey=(x,z)=>x+z*512
const steps=[[0,-1,1],[1,0,1],[0,1,1],[-1,0,1],[1,1,Math.SQRT2],[1,-1,Math.SQRT2],[-1,-1,Math.SQRT2],[-1,1,Math.SQRT2]]
const guidedPath=makeGuide(canCross,playerRadius)
export function route(a,b){
  if(!free(a.x,a.z)||!free(b.x,b.z))return null
  if(canCross(a,b))return [{x:b.x,z:b.z}]
  const via=guidedPath(a,b)
  if(via)return via
  const seen=new Map(),pending=new Queue()
  function offer(x,z,total,from){
    const k=gridKey(x,z)
    if(total>=(seen.get(k)??Infinity)-1e-6)return
    seen.set(k,total)
    pending.push({x,z,total,from,score:total+Math.hypot(x-b.x,z-b.z)*1.056})
  }
  for(let ix=-1;ix<=1;ix++)for(let iz=-1;iz<=1;iz++){
    const x=Math.round(a.x)+ix,z=Math.round(a.z)+iz
    if(canCross(a,{x,z}))offer(x,z,Math.hypot(x-a.x,z-a.z),null)
  }
  while(pending.items.length){
    let u=pending.pop()
    if(seen.get(gridKey(u.x,u.z))<u.total)continue
    if(dist(u,b)<=1.8&&canCross(u,b)){
      const back=[{x:b.x,z:b.z}]
      while(u){back.push({x:u.x,z:u.z});u=u.from}
      back.push({x:a.x,z:a.z})
      const out=[]
      let index=back.length-1
      while(index>0){
        let j=0
        while(j<index-1&&!canCross(back[index],back[j],playerRadius+.069))j++
        out.push(back[j]);index=j
      }
      return out
    }
    for(const [dx,dz,d] of steps){
      const x=u.x+dx,z=u.z+dz
      if((seen.get(gridKey(x,z))??Infinity)<=u.total+d+1e-6||!free(x,z))continue
      if(!canCross(u,{x,z}))continue
      offer(x,z,u.total+d,u)
    }
  }
  return null
}
