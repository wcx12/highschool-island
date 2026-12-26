import study from './schoolrooms.json' with {type:'json'}
import {high,yardFocus,entranceStop} from './district.js'
import {PI} from './math.js'
// The walk connects two independent photographic studies. The older facade belongs to
// a memory display. Its place within the campus is deliberately left unasserted.
export const classroom={...study.zhixing,u:19,v:-115,h:high}
export const album={...study.zhengxin,u:29,v:-64,h:3.67}
export const albumStand=entranceStop(3.27,-80.69,-PI/2)
export const classPorch=entranceStop(6.92,-114.45,-PI/2)
export const studyLawn=[-1.5,20.2,-131,-95.8]
export const studyWalls=[
  [19.89,32.26,-129.58,-100.42,22],
  [11.27,13.46,-112.01,-108.83,4.68],
  [13.8,16.91,-126.84,-122.37,2.43],
  [7.79,10.91,-83.32,-78.54,3.91],
  [17.38,22.1,-72.81,-60.84,5.65],
  [16.33,17.49,-72.14,-61.15,1.33],[16.27,16.98,-67.66,-63.62,2.38],
  [17.87,20.19,-54.99,-50.33,5.02]
]
export const studyStems=[[6.22,-127.63,.43,8.3],[5.58,-102.68,.39,8.79],[17.12,-48.79,.326,7.8],[20.53,-78.78,.32,8.1],[21.79,-81.78,.36,7.6]]
function view(building,label,title,sky,extra){
  const {u,h,v,camera:c}=building
  return {base:[u,h,v],camera:{...c,x:-c.z,z:c.x,yaw:c.yaw-90},turn:-PI/2,arrival:true,
    label,title,sky,focus:yardFocus(u,h+9,v,27),...extra}
}
export const studyShots={
  zhixing:view(classroom,'知行楼','铃响以前','porch',{lens:'close',depth:[14.88,152]}),
  zhengxin:view(album,'正心楼旧影','绿叶翻过旧相册','album',{lens:'memory',depth:[29.8,46]})
}
