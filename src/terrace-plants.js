import {rng} from './math.js'
import {HALL} from './plan.js'

// Generate placements once. Drawing and walking use the same centres.
const r=rng(1872)
export const smallShrubs=Array.from({length:9},()=>[r(-2.18,2.12),r(-1.03,1.12)])
export const grove=[
  [-45.276,-9.264,20.737,10.77,'banyan',3385],
  ...Array.from({length:4},(_,i)=>[-53+r(-3,3),-11-i*6,r(9,17),r(8,14),'banyan',518+i]),
  ...Array.from({length:5},(_,i)=>[32.84+r(0,4.13),47+i*3.99,r(8,13),r(6.73,9.2),'fresh',351+i])
]
export const trunkCircles=grove.map(([x,z,h])=>[x+HALL[0],z+HALL[2],h*.021*1.33,h*.51])
