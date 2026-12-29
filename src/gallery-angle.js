import {clamp,lerp} from './math.js'

// Local island coordinates. The joints in the photo constrain a slant in
// projection. The length, return depth and courses are modelling choices.
export const sill=Object.freeze({near:27.2,far:54,lip:5.01,heel:7.70,back:55,right:17.4})
const {near,far,lip,heel,back}=sill
export const wallT=w=>clamp((far-w)/(far-near))
export const wallEdge=w=>lerp(lip,heel,wallT(w))
export const wallTop=w=>lerp(9.904,4.162,wallT(w))
export function galleryCrown(i){
  return {x:5.6703+i*.3205+[.099,.008,.011,-.043,-.099,-.014,.111][Math.min(6,i)],w:54.10-i*4.2195,y:15.4248-i*.6289}
}
// The old rectangle extended to the outside edge of every step. Cut the
// inward bevel from that same rectangle so previous playable points stay clear.
// At most .068 game units of horizontal overreach plus the stone moulding.
export const wallCount=40
export const galleryBarrier=Array.from({length:wallCount},(_,i)=>{
  const a=lerp(near,far,i/wallCount)
  const b=lerp(near,far,(i+1)/wallCount)
  return [a,b,wallEdge(b)-.091,17.92,Math.max(9.97,wallTop(b)+.13)]
}).concat([[far,back,lip-.091,17.92,10.28]])
