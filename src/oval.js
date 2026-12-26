import {clamp,PI,TAU} from './math.js'

// The near turn uses the projected bend in 9002-1. The length is a design choice.
// +X points towards the clock. Both photographs and the running activity share one surface.
export const TRACK=Object.freeze({
  east:-21.371298,west:-93.371298,z:-185.149068,y:6.1,r:15.083206,lane:1.085673,lanes:5,
  margin:.374,end:1.356
})
const {east,west,z,r,lane,lanes}=TRACK
export const straight=east-west
export const inner=r
export const outer=r+lanes*lane
export const runnerRadius=r+2.5*lane
export const lengthAt=(radius=runnerRadius)=>straight*2+TAU*radius
export const lapLength=lengthAt()
export const startLine=east-3.4

// One consistent parameterisation for painted marks, runners and progress checks.
// Begin near the straight's finishing line facing the clock. Positive distance is anticlockwise.
export function lanePoint(at,radius=runnerRadius){
  const len=lengthAt(radius)
  const s=((at-3.4)%len+len)%len
  const turn=PI*radius
  if(s<turn){
    const a=s/radius
    return {x:east+radius*Math.sin(a),z:z+radius*Math.cos(a),yaw:a-PI/2}
  }
  if(s<turn+straight)return {x:east-(s-turn),z:z-radius,yaw:PI/2}
  if(s<turn*2+straight){
    const a=(s-turn-straight)/radius
    return {x:west-radius*Math.sin(a),z:z-radius*Math.cos(a),yaw:PI/2+a}
  }
  return {x:west+(s-turn*2-straight),z:z+radius,yaw:-PI/2}
}
export function onLane(p){
  const x=clamp(p.x,west,east)
  const dz=p.z-z,dx=p.x-x
  const radius=Math.hypot(dx,dz)
  let at=0
  if(p.x>east)at=runnerRadius*Math.atan2(dx,dz)
  else if(p.x<west)at=PI*runnerRadius+straight+runnerRadius*Math.atan2(-dx,-dz)
  else if(dz>0)at=lapLength-(east-p.x)
  else at=PI*runnerRadius+(east-p.x)
  return {radius,across:radius-runnerRadius,at:(at+3.4)%lapLength,inside:radius>=inner&&radius<=outer}
}
export const trackPin=lanePoint(0)
export const goals=[
  {x:.81,z:-191.14,width:5.41,height:2.01,yaw:-1.146},
  {x:east+.64,z:z-3.9,width:5.86,height:2.12,yaw:-PI/2},
  {x:west-.64,z:z-3.9,width:5.86,height:2.12,yaw:PI/2}
]
export const goalPosts=goals.flatMap(g=>[-1,1].map(s=>[g.x+Math.cos(g.yaw)*s*g.width/2,g.z-Math.sin(g.yaw)*s*g.width/2,.09]))
