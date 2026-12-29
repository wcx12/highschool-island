import study from './schoolrooms.json' with {type:'json'}
import {high,yardFocus,entranceStop,grade} from './district.js'
import {PI} from './math.js'
// The walk connects two independent photographic studies. The older facade belongs to
// a memory display. Its place within the campus is deliberately left unasserted.
// The camera study defines this facade in its own frame. Position its
// unobserved side clear of the clock-tower silhouette seen through the gate.
export const classroom={...study.zhixing,u:36.85,v:-115,h:high}
const U=classroom.u
export const album={...study.zhengxin,u:29,v:-64,h:3.67}
export const albumStand=entranceStop(3.27,-80.69,-PI/2)
// A small scale model and a corresponding spot on the slope. The game
// camera uses the original sight line as a starting point, but the eye
// remains at normal walking height. These are not surveyed dimensions.
export const modelStand=Object.freeze({u:8.55,v:-79.05,h:5.334,scale:.14})
export const modelView=Object.freeze({
  ...entranceStop(modelStand.u-album.camera.z*modelStand.scale,
    modelStand.v+album.camera.x*modelStand.scale,(album.camera.yaw-90)*PI/180),
  pitch:.239
})
export const classPorch=entranceStop(U-12.08,-114.45,-PI/2)
export const studyLawn=[-1.5,U+1.2,-131,-95.8]
// Beds and bench seats share one footprint with the painted scene.
export const crossBeds=[[4.03,-104.89,8.32,7.68],[15.89,-105.53,8.22,5.46],
  [5.62,-122.9,6.78,6.93],[15.48,-123.6,7.38,7.26]]
export const crossSeats=[[5.71,-109.38,-1],[16.53,-108.99,-1],[5.86,-118.7,1],[14.77,-119.35,1]]
export const studyWalls=[
  ...crossBeds.map(([x,z,w,d])=>[x-w/2,x+w/2,z-d/2,z+d/2,1.3]),
  ...crossSeats.map(([x,z])=>[x-1.24,x+1.24,z-.385,z+.385,1.016]),
  [U+.89,U+13.26,-129.58,-100.42,13.8],
  [U-7.73,U-5.54,-112.01,-108.83,4.68],
  [U-5.2,U-2.09,-126.84,-122.37,2.43],
  [7.79,10.91,-83.32,-78.54,3.91],
  [17.38,22.1,-72.81,-60.84,5.65],
  [16.33,17.49,-72.14,-61.15,1.33],[16.27,16.98,-67.66,-63.62,2.38],
  [17.87,20.19,-54.99,-50.33,5.02]
]
// The old album opens over a small garden. Tree coordinates here are in
// the garden frame. Only exposed trunks need their own solid circle.
export const albumOrchard=[
  [-2.54,10.89,5.694],[1.151,8.431,6.015],[2.476,7.283,5.639],
  [4.271,7.38,4.795,.245],[9.36,9.863,3.821],[12.66,10.77,3.392]
]
export const albumEdge=[
  [-14.78,8.47,7.86,5.217,1497,.32],
  [-17.78,7.21,7.94,4.33,1578,.36]
]
export const albumFrame=[15.21,11.88]
export const albumStems=[
  ...albumEdge.map(([x,z,h,w,id,r])=>[x,z,r,h]),
  [...albumFrame,.326,7.8],
  ...albumOrchard.filter(t=>t[3]).map(([x,z,h,r])=>[x,z,r,h+album.h-grade(album.v+x)])
].map(([x,z,r,h])=>[album.u-z,album.v+x,r,h])
export const studyStems=[...crossBeds.flatMap(([x,z],i)=>i?[[x,z,.493,8]]:[[x-2.15,z,.51,10],[x+2.15,z,.51,10]]),[U-12.78,-127.63,.43,8.3],[U-13.42,-102.68,.39,8.79],...albumStems]
function view(building,label,title,sky,extra){
  const {u,h,v,camera:c}=building
  return {base:[u,h,v],camera:{...c,x:-c.z,z:c.x,yaw:c.yaw-90},turn:-PI/2,arrival:true,
    label,title,sky,focus:yardFocus(u,h+9,v,27),...extra}
}
export const studyShots={
  zhixing:view(classroom,'知行楼','铃响以前','porch',{lens:'close',depth:[14.88,152]}),
  zhengxin:view(album,'正心楼旧影','绿叶翻过旧相册','album',{lens:'memory',depth:[29.8,46]})
}
