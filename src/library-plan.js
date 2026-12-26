import refs from './library.json' with {type:'json'}
import {high,entranceStop,yardFocus} from './district.js'
import {PI} from './math.js'
export const shelves=refs.dim
export const porch=Object.freeze({u:-76.8,v:-146.6})
const {u,v}=porch,d=shelves
export const outsideLibrary=entranceStop(u+9.38,v-1.89,PI/2)
export const libraryWalls=[
  [u-17.54,u-d.deep+.51,v-13.63,v+13.63,23],
  [u+10.18,u+12.82,v+11.73,v+14.86,4.04],
  [u+3.97,u+5.31,v-16.41,v-14.92,4.36],
  [u+6.23,u+7.08,v-12.41,v-11.55,5.0],
  ...[-2,-1,0,1,2].map(i=>[u-1.47,u+.145,v-i*d.axis-.827,v-i*d.axis+.827,7.8]),
  ...[-1,1].map(i=>[u-d.deep,u+.31,v-i*d.axis*2.85-1.75,v-i*d.axis*2.85+1.75,4.96]),
  [u-.74,u+.436,v+1.01,v+2.873,1.87],[u-.68,u+.544,v-6.67,v-5.12,2.21]
]
export const libraryLawn=[u-2.48,-55.8,v-15.9,v+14.03]
export const libraryShots={}
for(const [key,label,title,sky] of [
  ['bookSide','图书馆侧影','树后面的红字','oldLibrary'],
  ['bookFront','图书馆正面','窗格里的蓝天','sunLibrary']
]){
  const c=refs[key]
  libraryShots[key]={label,title,sky,arrival:true,base:[u,high,v],turn:PI/2,
    camera:{...c,x:c.z,z:-c.x,yaw:c.yaw+90},focus:yardFocus(u,high+9,v,29)}
}
