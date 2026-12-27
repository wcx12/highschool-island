import {rng} from './math.js'
import {HALL} from './plan.js'

// Generate placements once. Drawing and walking use the same centres.
// Entrance pots in courtyard coordinates. Use the same footprint for walking.
export const gatePlanters=[[-8.98,3.614,1.084],[8.528,4.371,1.051]]
export const gatePotBounds=gatePlanters.map(([x,z,s])=>[x,z,.781*s,2.54*s])
export const forecourtBeds=[
  [-11.951,-12.48,3.43,3.23,.551],[-12.65,-5.14,3.59,3.36,.479],[14.12,-7.023,3.821,2.923,.518]
]
export const forecourtWalls=forecourtBeds.map(([x,z,w,d,h])=>[x-w/2-.07,x+w/2+.07,z-d/2-.07,z+d/2+.07,h+1.1])
// The cars are a background detail on the fictional road. Keep the zebra crossing free.
export const stationary=[[6.64,28.43,-1],[12.616,28.43,-1],[18.095,28.43,-1],[23.79,28.43,-1]]
export const carWalls=stationary.map(([x,z])=>[x-2.21,x+2.21,z-.98,z+.98,1.67])
const r=rng(1872)
export const smallShrubs=Array.from({length:9},()=>[r(-2.18,2.12),r(-1.03,1.12)])
export const secondBed={x:-23.76,z:11.349,w:6.17,d:3.26}
const {x,z,w,d}=secondBed
export const smallBedWall=[x+HALL[0]-w/2,x+HALL[0]+w/2,z+HALL[2]-d/2,z+HALL[2]+d/2,1.46]
export const grove=[
  [-4.22,37.71,8.32,6.29,'shade',7201],
  [-48.71,36.32,13.49,11.12,'shade',7202],
  [-45.276,-9.264,20.737,10.77,'banyan',3385],
  ...Array.from({length:4},(_,i)=>[-53+r(-3,3),-11-i*6,r(9,17),r(8,14),'banyan',518+i]),
  ...Array.from({length:5},(_,i)=>[32.84+r(0,4.13),47+i*3.99,r(8,13),r(6.73,9.2),'fresh',351+i])
]
export const trunkCircles=[[x+HALL[0],z+HALL[2],.511,9.52],...grove.map(([x,z,h])=>[x+HALL[0],z+HALL[2],h*.021*1.33,h*.51])]
// The two existing trunks and a smaller intervening tree share low beds.
export const shadeBeds=[
  {x:grove[0][0]+HALL[0],z:grove[0][1]+HALL[2],w:2.86,d:4.96,h:.68},
  {x:grove[1][0]+HALL[0],z:grove[1][1]+HALL[2],w:3.16,d:7.53,h:.57},
  {x:15.93,z:-156.84,w:3.034,d:6.28,h:.58},
  {x:35.59,z:-153.524,w:2.53,d:4.691,h:.59}
]
export const shadeWalls=shadeBeds.map(({x,z,w,d})=>[x-w/2-.07,x+w/2+.07,z-d/2-.07,z+d/2+.07,1.77])
export const newTrunks=[...trunkCircles.slice(1,3),...trunkCircles.slice(-5)]
