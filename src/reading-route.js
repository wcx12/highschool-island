// A fictional walk around the furniture. The scene has no geographic coordinates.
import data from './reading.json' with {type:'json'}
import {clamp,dist} from './math.js'
const d=data.dim
const longEdge=d.tableW/2+.754,rightChair=-d.tableX+longEdge
const leftChair=-d.tableX-longEdge,teaEdge=d.teaX-d.teaW/2-.192
export const middle=(rightChair+teaEdge)*.5
export const windowSide=d.right-.33
export const desks=[
  [leftChair,rightChair,-d.tableD-13.188,-d.tableD+.218],
  [teaEdge,d.right,-d.teaD-d.teaStep*6-1.642,-d.teaD+.205],
  [d.right-.617,d.right,-3.986,-1.943],
  [-4.024,-1.192,-17.081,-16.337]
]
export function aisleFree(x,z){
  return x>=-d.left+.456&&x<=windowSide&&z>=-d.end+.331&&z<=2.214&&
    !desks.some(([l,r,b,t])=>x>=l&&x<=r&&z>=b&&z<=t)
}
export function aisleStep(p,x,z){
  const parts=Math.max(1,Math.ceil(Math.hypot(x,z)/.041))
  for(let i=0;i<parts;i++){
    if(aisleFree(p.x+x/parts,p.z))p.x+=x/parts
    if(aisleFree(p.x,p.z+z/parts))p.z+=z/parts
  }
}
export const views=[
  {x:0,z:.405,yaw:.316,pitch:-.082,label:'走到书架'},
  {x:-3.637,z:-.651,yaw:1.066,pitch:-.061,label:'走到窗边'},
  {x:middle,z:-5.629,yaw:-1.022,pitch:-.284,label:'穿过长桌'},
  {x:-4.562,z:-7.662,yaw:.381,pitch:-.124,label:'回到前排'}
]
// A tap on open ground follows a direct segment and stops before a desk.
export function aisleTarget(p,goal){
  const n=Math.max(1,Math.ceil(dist(p,goal)/.051))
  const delta={x:(goal.x-p.x)/n,z:(goal.z-p.z)/n},target={x:p.x,z:p.z}
  for(let i=1;i<=n;i++){
    if(!aisleFree(p.x+delta.x*i,p.z+delta.z*i))break
    target.x+=delta.x;target.z+=delta.z
  }
  return dist(p,target)>.03?target:null
}
export function lookLimit(p){
  p.pitch=clamp(p.pitch,-1.14,1.21)
}
