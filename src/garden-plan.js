import cfg from './pavilion.json' with {type:'json'}
export const pavilion=Object.freeze({x:-48,z:-125,lift:.72,...cfg})
const {x,z,lift,dim:d}=pavilion
const landing=d.R*.8660254+.346
const tread=.399
export const stepAt=i=>landing+tread*i
export function gardenSurface(u,v){
  const X=u-x,Z=v-z
  if(Math.abs(X)>2.69||Z< -2.47||Z>=stepAt(5))return 0
  if(Z<=landing)return Math.max(Math.abs(X)*.8660254+Math.abs(Z)*.5,Math.abs(Z))<=landing?lift:0
  if(Math.abs(X)>1.476)return 0
  return lift*(1-Math.ceil((Z-landing)/tread)/5)
}
export const gardenBeds=[
  [-5.11,4.67,6.22,3.24], [5.1,4.77,6.3,3.37],
  [-6.63,-.69,5.19,6.22], [6.48,-.69,4.9,6.26],
  [-.25,-7.43,18.54,8.04],
  [-5.22,10.09,6.56,2.6], [6.88,10.24,4.67,2.21]
]
export const gardenWalls=[
  ...gardenBeds.map(([X,Z,W,D])=>[X-W/2,X+W/2,Z-D/2,Z+D/2,3.78]),
  [-2.23,-1.29,1.96,4.56,1.51],[1.29,2.23,1.96,4.56,1.51]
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
