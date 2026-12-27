import avenue from './avenue.json' with {type:'json'}
import origin from './gallery.json' with {type:'json'}
import {clamp,PI} from './math.js'

export const laneD=avenue.dim
export const laneCamera=avenue.camera
// In the fitted orientation the walkway runs along the field. Local -Z points east.
// Use the same elevated walk and the same clock tower from every viewpoint.
export const promenade=Object.freeze({...origin,start:-19,end:48})
const {x,z,start,end,lift}=promenade
const bd=laneD.break*laneD.interval
// The first visible post is the crest. The preceding panel angles away
// and descends toward the near left corner of the photograph. Beyond it the
// accessible approach is an interpretation, joined smoothly to the same deck.
export const crestRun=laneD.interval
export const stairStart=-7.2
const backOffset=.393
export const leftAt=w=>w<0?
  -backOffset*clamp(-w/crestRun)*clamp((w-stairStart)/(-crestRun-stairStart)):
  Math.max(0,Math.min(w,42)-bd)*laneD.bend/laneD.interval
export function pathLift(w){
  if(w<=start||w>=end)return 0
  if(w<stairStart)return .718*(w-start)/(stairStart-start)
  if(w< -crestRun)return .718+(w-stairStart)*(lift-.247-.718)/(-crestRun-stairStart)
  if(w<0)return lift+.247*w/crestRun
  const dx=clamp(w,0,42)
  const h=lift+laneD.rise*dx+Math.max(0,dx-bd)*laneD.drop/laneD.interval
  return Math.max(0,h)*clamp((end-w)/6)
}
export function promenadeHeight(a,b){
  if(b<z||b>z+10)return 0
  return pathLift(a-x)
}
export const galleryPoint={x:x-5.63,z:z+4.6,yaw:-PI/2+.27}
export const promenadeWalls=[
  [-2.1,bd,-.21,.46,1.7],
  [59.27,60.73,1.28,2.72,7.16],
  [bd,42,-.26,1.94,1.7],
  [42,48,-1.61,1.87,1.7],
  [start+.21,27.1,9.66,10.54,1.52],
  [27.2,55,4.91,17.92,9.97],
  [-15.4,-1.83,-.21,.14,1.65],
  [start+.2,-15.4,-.127,.178,1.17],
  [-1.4,57.57,-4.46,-.17,1.78]
].map(([a,b,c,d,h])=>[x+a,x+b,z+c,z+d,h])
