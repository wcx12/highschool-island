// Old saves and current saves can both contain valid points at the same numbers
// in different gardens. Only run this transform when loading an unmarked position.
import {angle,toCampus} from './district.js'
import {arrivalLawns,free,nearby} from './navigation.js'
import {RAD} from './math.js'
const previous=124*RAD,cs=Math.cos(previous),sn=Math.sin(previous)
const footX=26-(cs*21.3-sn*199),footZ=-191-(-sn*21.3-cs*199)
export const currentLayout=2
export function restoreView(pos,revision){
  if(revision!=null||!pos||![pos.x,pos.z,pos.yaw].every(Number.isFinite))return pos
  const X=pos.x-footX,Z=pos.z-footZ,u=cs*X-sn*Z,v=sn*X+cs*Z
  const inGarden=arrivalLawns.some(([a,b,c,d])=>u>=a-1e-8&&u<=b+1e-8&&v>=c-1e-8&&v<=d+1e-8)
  if(!inGarden)return pos
  // In the old, overlapping seam of the two districts, leave the east end
  // of the hall and the main court in place. The library keeps its own porch.
  const oldLibrary=u>=-79.28&&u<=-55.8&&v>=-162.5&&v<=-132.57
  const oldField=pos.z>=-187&&pos.z<=-125&&pos.x<=100
    ||pos.z>=-187.6&&pos.z<=-135&&pos.x>=17&&pos.x<=95
  if(!oldLibrary&&oldField&&free(pos.x,pos.z))return pos
  const point=toCampus(u,v)
  // A few old stopping points might lie in later planters. Leave the more
  // specific legacy recovery in state.js available where there is no safe snap.
  const spot=nearby(point,2.51)
  return {...(spot||point),yaw:pos.yaw+(angle-previous)}
}
