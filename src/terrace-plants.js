import {rng} from './math.js'
import {HALL} from './plan.js'

// Generate placements once. Drawing and walking use the same centres.
// Entrance pots in courtyard coordinates. Use the same footprint for walking.
export const gatePlanters=[[-8.98,3.614,1.084],[8.528,4.371,1.051]]
export const gatePotBounds=gatePlanters.map(([x,z,s])=>[x,z,.781*s,2.54*s])
const r=rng(1872)
export const smallShrubs=Array.from({length:9},()=>[r(-2.18,2.12),r(-1.03,1.12)])
export const secondBed={x:-23.76,z:11.349,w:6.17,d:3.26}
const {x,z,w,d}=secondBed
export const smallBedWall=[x+HALL[0]-w/2,x+HALL[0]+w/2,z+HALL[2]-d/2,z+HALL[2]+d/2,1.46]
export const grove=[
  [-4.22,37.71,8.32,6.03,'banyan',7201],
  [-48.71,36.32,13.49,10.94,'banyan',7202],
  [-45.276,-9.264,20.737,10.77,'banyan',3385],
  ...Array.from({length:4},(_,i)=>[-53+r(-3,3),-11-i*6,r(9,17),r(8,14),'banyan',518+i]),
  ...Array.from({length:5},(_,i)=>[32.84+r(0,4.13),47+i*3.99,r(8,13),r(6.73,9.2),'fresh',351+i])
]
export const trunkCircles=[[x+HALL[0],z+HALL[2],.511,9.52],...grove.map(([x,z,h])=>[x+HALL[0],z+HALL[2],h*.021*1.33,h*.51])]
export const newTrunks=[...trunkCircles.slice(1,3),...trunkCircles.slice(-5)]
