import study from './study.json' with {type:'json'}
import curve from './curve.json' with {type:'json'}
import straight from './field.json' with {type:'json'}
import {leafLens} from './leaf-lane-plan.js'
import {RAD} from './math.js'
import swimming from './pool.json' with {type:'json'}
import inside from './reading.json' with {type:'json'}
import night from './nocturne.json' with {type:'json'}
import {studyShots} from './schoolrooms-plan.js'
import {libraryShots} from './library-plan.js'
import {angle,high,yardFocus,yardVector} from './district.js'
import plaza from './plaza.json' with {type:'json'}
import {promenade,laneCamera} from './promenade.js'
import overlook from './overlook.json' with {type:'json'}
import {jia,yi,courtShot} from './jingyuan-plan.js'
import {courtAxis,courtCamera} from './court-link.js'
import {pavilion as pad} from './garden-plan.js'
import planes from './row.json' with {type:'json'}
// X increases to the right of the gate photograph, -Z is the inward game axis.
// Relative distances outside the photographed courtyards are artistic connections.
export const GATE=[0,0,0]
export const HALL=[59,high,-190]
export const TREE=[HALL[0]+study.zhishan.dim.plantX,HALL[1],HALL[2]+study.zhishan.dim.plantZ]
export const MURAL=[plaza.dim.x,0,plaza.dim.z]
export const SHOTS={
  gate:{title:'山门入画',label:'现代校门',camera:study.gate.cameras.front,base:GATE,arrival:true,focus:yardFocus(0,4,-14,45),sky:'gate',lens:'gate',depth:[22,960]},
  reverse:{title:'回望北区路',label:'校内回望',camera:study.gate.cameras.reverse,base:GATE,arrival:true,focus:yardFocus(0,4,-9,42),sky:'reverse'},
  bodhi:{title:'一树一楼',label:'菩提树与至善楼',camera:study.zhishan.cameras.bodhi,base:HALL,focus:[46,10,-198,55],sky:'bodhi',lens:'tree',tree:TREE,depth:[31,420]},
  other:{title:'钟楼下的斜阳',label:'至善楼侧面',camera:study.zhishan.cameras.other,base:HALL,focus:[50,11,-204,60],sky:'lateSun',lens:'lateSun',tree:TREE,glow:[331.768,119.935,-197.086]},
  anniversary:{title:'菩提树下',label:'至善楼正面',camera:study.zhishan.cameras.anniversary,base:HALL,focus:[55,8,-193,48],sky:'ceremony',lens:'front',tree:TREE},
  curve:{title:'最后的弯道',label:'跑道望钟楼',camera:curve,base:HALL,focus:[10,17,-186,83],sky:'curveDay'},
  straight:{title:'从白线出发',label:'运动场直道',camera:straight,base:[0,HALL[1],0],focus:[-49,11,-182,58],sky:'trackDay'},
  overlook:{title:'从高处看树',label:'楼前俯瞰',camera:overlook,base:HALL,focus:[54,13,-181,58],sky:'highGarden',lens:'elevated',tree:TREE},
  motto:{title:'鹿鸣广场',label:'校训墙',camera:plaza.camera,base:MURAL,arrival:true,focus:yardFocus(5,5,-36,34),sky:'plaza',lens:'plaza',depth:[13,16]},
  avenue:{title:'树影和石墙',label:'巴蜀长廊',camera:{...laneCamera,x:-laneCamera.z,z:laneCamera.x,yaw:laneCamera.yaw-90},base:[promenade.x,high+promenade.lift,promenade.z],focus:[promenade.x+18,high+4,promenade.z+4,46],sky:'autumn',
    lens:'gallery',depth:[16,11],glow:[promenade.x+1.7,high+6.2,promenade.z-1.46]},
  pavilion:{title:'午休的木靠背',label:'勖艾亭',camera:pad.camera,base:[pad.x,high+pad.lift,pad.z],arrival:true,focus:yardFocus(pad.x,high+3,pad.z,16.7),sky:'garden',lens:true,depth:[10.13,82],glow:yardVector(pad.x-1.49,high+pad.lift+7.19,pad.z-5.8)},
  jia:{...courtShot(jia,'静远楼甲','叶缝里的光','haze'),lens:'glare',
    glow:[jia.base[0]+21.352,high+21.313,jia.base[2]-17.575]},
  yi:courtShot(yi,'静远楼乙','一排圆树','square'),
  nocturne:{title:'自习课的灯',label:'钟楼夜色',camera:night,base:HALL,focus:[37,25,-191,38],sky:'noir',lens:'night'},
  ...libraryShots,...studyShots,
  pool:{title:'天花板下的水光',label:'游泳馆',camera:swimming.camera,base:[0,0,0],interior:true},
  readingHall:{title:'留到一百零三页',label:'阅览室',camera:inside.view,base:[0,0,0],interior:true},
  leaves:{title:'树荫深处 · 校景习作',label:'黄叶步道',camera:{...leafLens,y:leafLens.eye+high},base:GATE,arrival:true,focus:yardFocus(-28.25,high+2.8,-119,24),sky:'grove',lens:'leaves',glow:yardVector(-28.487,high+4.794,-111.35)},
  festival:{title:'九十周年 · 临时布景',label:'校庆留影',camera:study.zhishan.cameras.anniversary,base:HALL,focus:[57,7,-168,23],sky:'ceremony',lens:'front',tree:TREE},
  xuai:{title:'拱廊前的小展览',label:'勖艾广场',camera:courtCamera,base:[courtAxis.x,high,courtAxis.z],
    focus:[courtAxis.x,high+3.8,courtAxis.z+14,42],sky:'displayDay',lens:'square',depth:[32,22]},
  lantern:{title:'门楣下的四盏灯',label:'校门悬灯',camera:study.gate.cameras.lantern,base:GATE,arrival:true,
    focus:yardFocus(0,5,-10,42),sky:'lamps',lens:'lamps',depth:[24,37]},
  row:{title:'树干之间的钟楼',label:'梧桐大道',base:[0,0,0],camera:planes.camera,
    focus:[-68,10,-157,46],sky:'planeDay'},
  drizzle:{title:'伞边的一小片天',label:'至善楼雨后',base:HALL,tree:TREE,
    camera:{x:26.19826,y:.73236,z:32.96262,yaw:59.44101,pitch:7.05986,roll:-.76234,f:374.75965,cx:-5.55371,cy:70.32259,width:500,height:333},
    focus:[53,14,-181,49],sky:'drizzle',lens:'drizzle',depth:[25,37]}
}
export function setPlate(cam,shot,w,h){
  const {camera:c,base}=shot
  const v=[c.x+base[0],c.y+base[1],c.z+base[2]]
  cam.position.set(...(shot.arrival?yardVector(...v):v))
  cam.rotation.set(c.pitch*RAD,c.yaw*RAD+(shot.arrival?angle:0),c.roll*RAD,'YXZ')
  cam.clearViewOffset()
  const sx=w/c.width,sy=h/c.height
  // A wider screen reveals extra sky/streets. The photographed rectangle stays intact.
  const scale=Math.min(sx,sy)
  cam.aspect=w/h
  cam.fov=2*Math.atan(h/(2*scale*c.f))/RAD
  cam.setViewOffset(w,h,-c.cx*scale,-c.cy*scale,w,h)
  cam.updateProjectionMatrix()
  cam.updateMatrixWorld(true)
}
