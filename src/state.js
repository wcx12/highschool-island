import {placeById} from './places.js'
import {leafWalls,laneTrunks} from './leaf-lane-plan.js'
import {newTrunks,shadeWalls,forecourtWalls,carWalls,smallBedWall,gatePotBounds} from './terrace-plants.js'
import {easelWall} from './jingyuan-plan.js'
import {albumStems} from './schoolrooms-plan.js'
import {gardenWalls} from './garden-plan.js'
import {toYard} from './district.js'
import {free,nearby,playerRadius} from './navigation.js'
import {currentLayout,restoreView} from './old-pose.js'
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
  // Preserve an old viewpoint that now falls within added planting.
  if(!valid.last&&pos&&Number.isFinite(pos.x)&&Number.isFinite(pos.z)&&Number.isFinite(pos.yaw)){
    const {u,v}=toYard(pos.x,pos.z)
    // The new porch garden and a pair of entrance trees can cover an old
    // stopping point. Find the closest edge on the same level, retaining yaw.
    const nearGarden=u>=-1.5&&u<=24.1&&v>=-131&&v<=-95.8
    const nearGate=(Math.hypot(u+12.5,v+5)<=.69||Math.hypot(u-12.79,v+6)<=.69)
    const nearPot=gatePotBounds.some(([x,z,r])=>Math.hypot(u-x,v-z)<r+playerRadius)
    const [l,r,lo,hi]=smallBedWall
    const nearTreeBed=pos.x>=l-.34&&pos.x<=r+.34&&pos.z>=lo-.34&&pos.z<=hi+.34
    const coversSpot=([a,b,c,d])=>u>=a-playerRadius&&u<=b+playerRadius&&v>=c-playerRadius&&v<=d+playerRadius
    const nearHedge=shadeWalls.some(([a,b,c,d])=>pos.x>=a-playerRadius&&pos.x<=b+playerRadius&&pos.z>=c-playerRadius&&pos.z<=d+playerRadius)
    const nearLane=leafWalls.some(coversSpot)
      ||laneTrunks.some(([x,z,r])=>Math.hypot(u-x,v-z)<r+playerRadius)
    const nearBasin=forecourtWalls.some(coversSpot)||(u<=14&&carWalls.some(coversSpot))
    // A previously valid pose can be on the lip of the new stone
    // balustrade. Repair only that pose, keeping the player's bearing.
    const nearPavilion=gardenWalls.some(coversSpot)
    const [x0,x1,z0,z1]=easelWall
    const nearArt=pos.x>=x0-playerRadius&&pos.x<=x1+playerRadius&&pos.z>=z0-playerRadius&&pos.z<=z1+playerRadius
    const nearAlbum=albumStems.some(([x,z,r])=>Math.hypot(u-x,v-z)<=r+playerRadius)
    if(nearAlbum||nearArt||nearGarden||nearGate||nearTreeBed||nearHedge||nearPot||nearLane||nearBasin||nearPavilion){
      const next=nearby(pos,nearAlbum?1.61:nearBasin?5.1:nearPot?1.6:nearGate?1.2:5.1)
      if(next)valid.last={...next,yaw:pos.yaw}
    }
    for(const [x,z,r] of newTrunks){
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
      if(old&&old.version===1&&(old.layout==null||old.layout===currentLayout)){
        state=normalize({...old,last:restoreView(old.last,old.layout)})
      }
      else status='protected'
    }
  }catch{status='temporary'}
  let lastRaw=''
  function save(){
    if(status!=='ok')return false
    try{
      // The optional layout tag is local to the walk. Postcards keep their own format.
      const json=JSON.stringify(state.last?{...state,layout:currentLayout}:state)
      if(json!==lastRaw){storage.setItem(SAVE_KEY,json);lastRaw=json}
      return true
    }catch{status='temporary';return false}
  }
  return {state,save,get status(){return status}}
}
