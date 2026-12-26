import {clamp,dist} from './math.js'

// A fictional room. Numbers arrange an invented set of desks in game units.
export const roomSize={width:7.13,depth:9.5,ceiling:3.86}
export const pairs=[1.307,3.537,5.767]
export const rows=[-2.106,-.935,.236,1.407,2.578]
export const boardPlane=-4.652
export const aisles=[.36,2.422,4.652,6.719]
export const deskWidth=.659
export const chairOffset=.464
export const tableTop=.782
export const classViews=[
  {x:2.422,z:3.92,yaw:-.064,pitch:-.128,label:'到窗边'},
  {x:.396,z:.49,yaw:1.274,pitch:-.168,label:'看纸条'},
  {x:2.422,z:1.215,yaw:.692,pitch:-.596,label:'走上讲台'},
  {x:4.66,z:-3.553,yaw:2.895,pitch:-.137,label:'回后排'}
]
const blocks=[
  ...pairs.map(x=>[x-.895,x+.895,rows[0]-.451,rows[4]+.915]),
  [2.375,4.389,-4.097,-3.003],
  [5.597,7.13,4.038,4.75],
  [0,.79,3.791,4.75],
  [0,.931,-4.75,-3.936]
]
export function roomFree(x,z){
  return x>=.302&&x<=roomSize.width-.285&&z>=-4.34&&z<=4.37&&
    !blocks.some(([l,r,a,b])=>x>l&&x<r&&z>a&&z<b)
}

export function roomStep(p,x,z){
  const n=Math.max(1,Math.ceil(Math.hypot(x,z)/.04))
  for(let i=0;i<n;i++){
    if(roomFree(p.x+x/n,p.z))p.x+=x/n
    if(roomFree(p.x,p.z+z/n))p.z+=z/n
  }
}

export function roomGoal(p,goal){
  const n=Math.max(1,Math.ceil(dist(p,goal)/.038))
  const end={x:p.x,z:p.z}
  for(let i=1;i<=n;i++){
    const x=p.x+(goal.x-p.x)*i/n,z=p.z+(goal.z-p.z)*i/n
    if(!roomFree(x,z))break
    end.x=x;end.z=z
  }
  return dist(p,end)>.027?end:null
}
export function aimRoom(p){p.pitch=clamp(p.pitch,-1.36,1.144)}
