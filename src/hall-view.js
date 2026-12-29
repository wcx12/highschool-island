import study from './study.json' with {type:'json'}
import {HALL} from './plan.js'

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
export function behindHall(eye,{min,max}){
  const fwd=eye.z>front
  const plane=fwd?front:back
  if(fwd?max.z>=plane-.35:min.z<=plane+.35||eye.z>=back)return false
  const t0=(plane-eye.z)/(min.z-eye.z),t1=(plane-eye.z)/(max.z-eye.z)
  if(!covered(min.x,max.x,eye.x,west,east,t0,t1))return false
  // The terrace between the camera and the opaque wall is continuous.
  // Rays projected below this wall hit the paving first. Never use this
  // extension for a view across the grass cutout or behind the building.
  const terrace=fwd&&eye.y>y+.03&&eye.x>14&&eye.x<128&&eye.z< -125
  return covered(min.y,max.y,eye.y,terrace?-Infinity:bottom,top,t0,t1)
}
