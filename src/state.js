import {placeById} from './places.js'
import {trunkCircles} from './terrace-plants.js'
import {free} from './navigation.js'
import {cleanFragments} from './memory.js'
export const SAVE_KEY='island.huanghuayuan.progress.v1'
export const SKIES_ALLOWED=['sun','gold','blue','rain','shower']
export function initialState(){
  return {version:1,visited:[],stamps:[],last:null,sky:'sun',wishes:{},ended:false,laps:0,fastest:null,longest:null}
}
function cleanList(raw){
  return Array.isArray(raw)?[...new Set(raw.filter(n=>typeof n==='string'&&Object.hasOwn(placeById,n)))]:[]
}
export function normalize(data) {
  const valid=initialState()
  if(!data||typeof data!=='object'||Array.isArray(data))return valid
  valid.stamps=cleanList(data.stamps)
  valid.visited=cleanList(data.visited)
  if(SKIES_ALLOWED.includes(data.sky))valid.sky=data.sky
  const pos=data.last
  if(pos&&free(pos.x,pos.z)&&Number.isFinite(pos.yaw))valid.last={x:pos.x,z:pos.z,yaw:pos.yaw}
  // A few old saves may have stopped inside the five newly solid tree trunks.
  // Preserve the viewpoint and move just outside that trunk instead of restarting.
  if(!valid.last&&pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)&&Number.isFinite(pos.yaw)){
    for(const [x,z,r] of trunkCircles.slice(-5)){
      if(Math.hypot(pos.x-x,pos.z-z)>r+.34)continue
      const a=Math.atan2(pos.z-z,pos.x-x)
      const px=x+Math.cos(a)*(r+.39),pz=z+Math.sin(a)*(r+.39)
      if(free(px,pz))valid.last={x:px,z:pz,yaw:pos.yaw}
    }
  }
  valid.ended=data.ended===true
  valid.wishes=cleanFragments(data.wishes)
  if(Number.isSafeInteger(data.laps)&&data.laps>0)valid.laps=data.laps
  if(valid.laps&&Number.isFinite(data.fastest)&&data.fastest>0&&data.fastest<=150)valid.fastest=data.fastest
  if(valid.wishes.zhixing&&Number.isFinite(data.longest)&&data.longest>0&&data.longest<=20)valid.longest=data.longest
  return valid
}
export function createSave(getStore=()=>localStorage) {
  let state=initialState(),storage
  let status='ok'
  try{
    storage=getStore()
    const json=storage.getItem(SAVE_KEY)
    if(json){
      const old=JSON.parse(json)
      if(old&&old.version===1)state=normalize(old)
      else status='protected'
    }
  }catch{status='temporary'}
  let lastRaw=''
  function save(){
    if(status!=='ok')return false
    try{
      const json=JSON.stringify(state)
      if(json!==lastRaw){storage.setItem(SAVE_KEY,json);lastRaw=json}
      return true
    }catch{status='temporary';return false}
  }
  return {state,save,get status(){return status}}
}
