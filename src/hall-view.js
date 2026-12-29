import study from './study.json' with {type:'json'}
import {HALL} from './plan.js'
import {grade,toYard} from './district.js'

// Clipping is derived from the opaque central box built by gallery() in hall.js.
// Do not use the tower, transparent windows, roof lip, or end pilasters as a mask.
export const hallBody=Object.freeze({w:study.zhishan.dim.bay*11+1.2,h:24.02,d:12.9,z:-9.3})
const [cx,y,cz]=HALL
const west=cx-hallBody.w/2+.15,east=cx+hallBody.w/2-.15
const bottom=y+.05,top=y+hallBody.h-.15
const front=cz+hallBody.z+hallBody.d/2-.13,back=cz+hallBody.z-hallBody.d/2+.13

// The projected interval at the blocker is monotonic on each edge. Test
// both extreme depths and include a margin for animated branches.
function covered(a,b,eye,lo,hi,t0,t1){
  return eye+(a-eye)*t0>lo&&eye+(b-eye)*t0<hi
    &&eye+(a-eye)*t1>lo&&eye+(b-eye)*t1<hi
}
export function behindHall(eye,{min,max},onRise=false){
  const fwd=eye.z>front
  const plane=fwd?front:back
  if(fwd?max.z>=plane-.35:min.z<=plane+.35||eye.z>=back)return false
  const t0=(plane-eye.z)/(min.z-eye.z),t1=(plane-eye.z)/(max.z-eye.z)
  if(!covered(min.x,max.x,eye.x,west,east,t0,t1))return false
  // The terrace between the camera and the opaque wall is continuous.
  // Rays projected below this wall hit the paving first. From the uphill
  // approach use this property only inside the tested, unbroken strip.
  const terrace=fwd?eye.y>y+.03&&eye.x>14&&eye.x<128&&eye.z< -125:onRise
  return covered(min.y,max.y,eye.y,terrace?-Infinity:bottom,top,t0,t1)
}

// This rectangle is entirely inside terrain.rim and clear of the grass
// cutout. The ground under it is continuous, including at grade changes.
// Require more clearance than the camera's near plane, even on a ramp.
export function onApproach(eye){
  return eye.x>18&&eye.x<124&&eye.z> -424&&eye.z< -126
    &&eye.y>grade(toYard(eye.x,eye.z).v)+.12
}
function below(eye,{min,max},plane,height){
  if(eye.y>=height&&max.y>=height)return false
  if(eye.z>plane?max.z>=plane-.32:min.z<=plane+.32)return false
  const t0=(plane-eye.z)/(min.z-eye.z),t1=(plane-eye.z)/(max.z-eye.z)
  return eye.y+(max.y-eye.y)*t0<height&&eye.y+(max.y-eye.y)*t1<height
    &&covered(min.x,max.x,eye.x,18,124,t0,t1)
}
export function blockedOnHill(eye,box,onRise){
  return behindHall(eye,box,onRise)||onRise&&(
    below(eye,box,-294,y-.045)||below(eye,box,-312,4.3)||below(eye,box,-338,1.58))
}
