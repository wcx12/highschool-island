import avenue from './avenue.json' with {type:'json'}
import {clamp} from './math.js'

export const laneD=avenue.dim
export const laneCamera=avenue.camera
export const promenade=Object.freeze({u:-33,v:-146,start:-165,end:-98,lift:1.454})
const {u,v,start,end,lift}=promenade
const bd=laneD.break*laneD.interval
export const leftAt=w=>Math.max(0,Math.min(w-v,42)-bd)*laneD.bend/laneD.interval
export function pathLift(w){
  if(w<=start||w>=end)return 0
  if(w<v-7.2)return lift*(w-start)/(v-7.2-start)
  const dx=clamp(w-v,0,42)
  const h=lift+laneD.rise*dx+Math.max(0,dx-bd)*laneD.drop/laneD.interval
  return Math.max(0,h)*clamp((end-w)/6)
}
export function promenadeHeight(a,w){
  if(a>u||a<u-10)return 0
  return pathLift(w)
}
export const promenadeWalls=[
  [u-.46,u+.21,v-2.1,v+bd,1.7],
  [u-1.94,u+.26,v+bd,v+42,1.7],
  [u-1.87,u+1.61,v+42,v+48,1.7],
  [u-10.54,u-9.66,start+1,v+27.1,1.52],
  [u-14,u-4.91,v+27.2,end+7,8.45],
  [u-.14,u+.21,v-15.4,v-1.83,1.65]
]
