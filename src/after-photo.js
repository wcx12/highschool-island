import {SHOTS} from './plan.js'
import {archExit,leafStop,placeById} from './places.js'
import {entranceStop} from './district.js'
import {RAD} from './math.js'
import {rowStop} from './row-plan.js'

// Ground-level starts preserve the plate's horizontal position and heading.
// Historic pictures and the interior scenes have their own explicit exits.
const paths={
  gate:['gate','走去校门'],reverse:['gate','走去校门'],bodhi:['bodhi','走到树下'],
  other:['clock','走去钟楼'],anniversary:['hall','去至善楼'],
  curve:['track','去跑道'],straight:['track','去跑道'],overlook:['bodhi','到树下去'],
  motto:['motto','看校训'],avenue:['gallery','走进长廊'],pavilion:['pavilion','走去亭子'],
  jia:['jingyuan','去庭院'],yi:['jingyuan','去庭院'],
  bookSide:['library','去图书馆'],bookFront:['library','去图书馆'],
  zhixing:['zhixing','去知行楼'],leaves:['leaves','走上步道'],
  festival:['bodhi','回到平日'],xuai:['xuai','穿过拱廊'],lantern:['gate','走回校门'],
  row:['row','沿梧桐树走'],drizzle:['hall','走到廊下']
}
const other={
  nocturne:{label:'画星图',icon:'moon',screen:'stars'},
  readingHall:{label:'去借书',icon:'book',screen:'library'},
  pool:{label:'放纸船',icon:'letter',screen:'boat'},
  zhengxin:{label:'看展台',icon:'point',screen:'stand'}
}
export function fromPhoto(key){
  if(Object.hasOwn(other,key))return other[key]
  if(!Object.hasOwn(paths,key))return null
  const [id,label]=paths[key],dest=detours[id]||placeById[id]
  const {base,camera:c,arrival}=SHOTS[key]
  const x=base[0]+c.x,z=base[2]+c.z,yaw=c.yaw*RAD
  const start=arrival?entranceStop(x,z,yaw):{x,z,yaw}
  return {label,icon:'walker',screen:'walk',start,dest}
}

const detours={leaves:leafStop,xuai:archExit,row:rowStop}
const order=Object.keys(SHOTS)
export function stepPhoto(key,delta){
  const i=order.indexOf(key)
  return order[((i+delta)%order.length+order.length)%order.length]
}
