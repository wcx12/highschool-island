import cfg from './pavilion.json' with {type:'json'}
export const pavilion=Object.freeze({x:-48,z:-125,lift:.72,...cfg})
const {x,z,lift,dim:d}=pavilion
const landing=d.R*.8660254+.346
const tread=.399
export const stoneRun=1.042
export const parapets=[
  {x:-1.333,z:2.695,dir:-1,h:.287,w:.462},
  {x:2.483,z:2.695,dir:1,h:.305,w:.517}
]
const [left,right]=parapets
export const stairEdges=[left.x+left.w/2,right.x-right.w/2]
export const stepAt=i=>landing+tread*i
export function gardenSurface(u,v){
  const X=u-x,Z=v-z
  if(Math.abs(X)>2.69||Z< -2.47||Z>=stepAt(5))return 0
  if(Z>=stepAt(-1)&&Z<=landing&&X>=stairEdges[0]&&X<=stairEdges[1])return lift
  if(Z<=landing)return Math.max(Math.abs(X)*.8660254+Math.abs(Z)*.5,Math.abs(Z))<=landing?lift:0
  if(X<stairEdges[0]||X>stairEdges[1])return 0
  return lift*(1-Math.ceil((Z-landing)/tread)/5)
}
export const gardenBeds=[
  [-4.943,4.67,6.554,3.24], [5.553,4.77,5.394,3.37],
  [-6.63,-.69,5.19,6.22], [6.48,-.69,4.9,6.26],
  [-.25,-7.43,18.54,8.04],
  [-5.22,10.09,6.56,2.6], [6.88,10.24,4.67,2.21]
]
export const gardenWalls=[
  ...gardenBeds.map(([X,Z,W,D])=>[X-W/2,X+W/2,Z-D/2,Z+D/2,3.78]),
  ...parapets.flatMap(({x,z,dir,w,h})=>{
    const a=x-dir*.173,b=x+dir*(3*stoneRun+.173)
    return [
      [Math.min(a,b),Math.max(a,b),z-.169,z+.169,lift+.68+h],
      [x-w/2,x+w/2,z-.08,stepAt(5)+.093,1.03]
    ]
  }),
  // The gap between the outer side of a bench and its surrounding
  // planting is isolated from every path. Keep walkable point recovery
  // out of that gap. A zero height leaves the follow camera free.
  [-4.46,4.46,-3.68,-1.55,0],
  [-4.46,-1.742,-1.65,2.526,0],[1.742,4.46,-1.65,2.526,0],
  // Keep the shoulder below the right bench solid at the landing.
  [1.32,2.68,1.804,2.357,1.025],
  [-7.07,-3.57,-3.5,-2.974,2.79],[2.015,6.34,-3.5,-2.974,2.79]
].map(([a,b,c,d,h])=>[x+a,x+b,z+c,z+d,h])
export function pavilionHit(u,v,r,h){
  const X=Math.abs(u-x),Z=v-z
  if(X>3.28+r||Math.abs(Z)>3+r)return false
  if(h>2.15&&h<5.05&&X*.866+Math.abs(Z)*.5<2.71+r&&Math.abs(Z)<2.73+r)return true
  if(h>1.15){
    for(const [px,pz] of [[d.R*.5,d.R*.866],[d.R,0],[d.R*.5,-d.R*.866]]){
      if((px-X)**2+(pz-Z)**2<(d.pillar+r+.02)**2)return true
    }
    return false
  }
  // Open at the stairs. The other five faces hold benches and balustrades.
  if(X<.91-r&&Z>=0)return false
  const max=Math.max(.8660254*X+.5*Math.abs(Z),Math.abs(Z))
  if(max>2.32+r)return false
  if(max>1.52-r)return true
  return false
}
