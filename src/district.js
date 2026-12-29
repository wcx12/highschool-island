import {RAD,clamp} from './math.js'
import {promenadeHeight} from './promenade.js'
import {leafHeight} from './leaf-lane-plan.js'
import {gardenSurface} from './garden-plan.js'

// Coordinates are internal to the island. There is no transform to map/GPS coordinates.
// The field is the upper reference frame. The arrival district curves around the end of the hall.
// The two courtyards were modelled independently. The visible corner of the
// shared tower, both dials and its silhouette constrain this approximate turn.
// Keep the tower fixed in the field district. No camera-specific replacement.
export const angle=178*RAD
const c=Math.cos(angle),s=Math.sin(angle)
const anchorU=29.75,anchorV=-205
export const foot=[26-(c*anchorU+s*anchorV),0,-191-(-s*anchorU+c*anchorV)]
export function toCampus(u,v){
  return {x:foot[0]+c*u+s*v,z:foot[2]-s*u+c*v}
}
export function toYard(x,z){
  const X=x-foot[0],Z=z-foot[2]
  return {u:c*X-s*Z,v:s*X+c*Z}
}
export function entranceStop(u,v,yaw=0){
  const pos=toCampus(u,v)
  return {...pos,yaw:yaw+angle}
}
export const high=6.1
export const levels=[[-500,high],[-98,high],[-83,4.35],[-78,4.35],[-56,1.63],[-51,1.63],[-41,0],[153,0]]
export function grade(v){
  if(v<=-98)return high
  if(v>=-41)return 0
  for(let i=1;i<levels.length;i++){
    const [a,ha]=levels[i-1],[b,hb]=levels[i]
    if(v<=b)return ha+(hb-ha)*clamp((v-a)/(b-a))
  }
  return 0
}
export function groundAt(x,z){
  const {u,v}=toYard(x,z)
  if(v>29.24&&v<42.74&&u>-43.38&&u< -22.82)return .154*clamp((v-29.24)/.25)
  if(v>22.27&&v<29.95&&u>=-37.35&&u<=39.35)return .052
  return grade(v)+promenadeHeight(x,z)+gardenSurface(u,v)+leafHeight(u,v)
}
export function yardVector(u,h,v){
  const {x,z}=toCampus(u,v)
  return [x,h,z]
}
export const yardFocus=(u,h,v,r)=>[...yardVector(u,h,v),r]
export const yardBase=Object.freeze({angle,foot})
export function blockToWorld(b){
  const a=toCampus(b[0],b[2]),d=toCampus(b[1],b[3])
  return {x:(a.x+d.x)/2,z:(a.z+d.z)/2,w:b[1]-b[0],d:b[3]-b[2],yaw:angle}
}
