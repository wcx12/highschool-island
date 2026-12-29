import fit from './jingyuan.json' with {type:'json'}
import {high} from './district.js'
// The two exteriors share an invented terrace. Their relative locations,
// depth and the spaces between the trees are not derived from site plans.
export const jia={...fit.jia,base:[-2.6,high,-112.8]}
// A modest plinth keeps the projected window layout while giving the
// raised beds a visible foot. A small horizontal camera shift, compensated
// at the facade, clears a foreground branch without moving the actual tree.
const {dim,camera}=fit.yi
export const yiLift=.498,yiStep=1.264
export const yi={...fit.yi,base:[46,high,-119.6],
  dim:{...dim,base:dim.base+yiLift},
  camera:{...camera,x:camera.x+yiStep,y:camera.y+yiLift,cx:camera.cx+yiStep*camera.f/camera.z}
}
export const artBoard=Object.freeze({x:-8.914,z:4.866,width:3.426,height:1.934,mid:1.643})
export const artView=Object.freeze({x:yi.base[0]-artBoard.x,z:yi.base[2]-artBoard.z-5.47,yaw:Math.PI})
export const yiTrees=[-3,-2,-1,0,1,2].map(i=>[3.56+i*8.31,6.33])
export function courtShot(wing,label,title,sky){
  const {camera:c,base}=wing
  return {label,title,sky,base,turn:Math.PI,
    camera:{...c,x:-c.x,z:-c.z,yaw:180+c.yaw},focus:[base[0]-4,base[1]+11,base[2]-4,43]}
}
export const courtWalls=yiTrees.map(([x,z])=>[yi.base[0]-x-2.08,yi.base[0]-x+2.08,yi.base[2]-z-1.13,yi.base[2]-z+1.13,.8])
// Easels lean across the planter at the end of the row. Include the
// narrow gap behind them so a player can never be guided into a pocket.
export const easels=Object.freeze({first:-19.992,step:1.367,count:5,z:7.762,lean:.231})
const left=easels.first-.964,right=easels.first+easels.step*(easels.count-1)+.729
export const easelWall=[yi.base[0]-right,yi.base[0]-left,yi.base[2]-easels.z-.652,yi.base[2]-5.27,2.58]
courtWalls.push(easelWall)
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
export const bentTrunk=[
  [-24.167,.333,43.562],[-24.227,1.867,43.576],[-24.27,3.222,43.542],
  [-24.294,4.063,43.474],[-23.867,5.167,43.09],[-23.656,6.234,42.961],[-22.812,7.467,42.56]
]
// The extra stem and the whitewashed trunks lie entirely in existing beds.
// The tops of the beds are low enough for the follow camera to see over.
const [,fork]=bentTrunk
export const courtStems=[
  ...courtTrees.map(([x,z])=>[jia.base[0]-x,jia.base[2]-z,.235,6.2]),
  [jia.base[0]-fork[0],jia.base[2]-fork[2],.209,4.27],
  ...yiTrees.map(([x,z])=>[yi.base[0]-x,yi.base[2]-z,.168,3.94])
]
