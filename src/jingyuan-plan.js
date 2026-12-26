import fit from './jingyuan.json' with {type:'json'}
import {high} from './district.js'
// The two exteriors share an invented terrace. Their relative locations,
// depth and the spaces between the trees are not derived from site plans.
export const jia={...fit.jia,base:[-2.6,high,-112.8]}
export const yi={...fit.yi,base:[46,high,-119.6]}
export const yiTrees=[-3,-2,-1,0,1,2].map(i=>[3.56+i*8.31,6.33])
export function courtShot(wing,label,title,sky){
  const {camera:c,base}=wing
  return {label,title,sky,base,turn:Math.PI,
    camera:{...c,x:-c.x,z:-c.z,yaw:180+c.yaw},focus:[base[0]-4,base[1]+11,base[2]-4,43]}
}
export const courtWalls=yiTrees.map(([x,z])=>[yi.base[0]-x-2.08,yi.base[0]-x+2.08,yi.base[2]-z-1.13,yi.base[2]-z+1.13,.8])
export const courtTrees=[
  [-23.83,43.79,7.81,3.29],[-29.77,40.36,7.69,3.12],
  [-25.33,29.76,10.51,4.99],[-21.01,19.57,10.16,7.05],
  [-10.53,32.47,15.39,5.73],[-7.11,27.51,10.41,8.39]
]
for(const [i,[x,z]] of courtTrees.entries()){
  const X=jia.base[0]-x,Z=jia.base[2]-z
  const W=i<2?.73:.98,D=i<2?.71:.84
  courtWalls.push([X-W,X+W,Z-D,Z+D,.62])
}
export const courtStems=courtTrees.map(([x,z])=>[jia.base[0]-x,jia.base[2]-z,.235,6.2])
