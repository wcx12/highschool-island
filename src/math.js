export const PI=Math.PI, TAU=2*PI, RAD=PI/180
export const clamp=(n,a=0,b=1)=>Math.max(a,Math.min(b,n))
export const lerp=(a,b,t)=>a+(b-a)*t
export function smooth(a,b,v){
  const t=clamp((v-a)/(b-a))
  return t*t*(3-2*t)
}
export function rng(seed=42) {
  let s=seed|0
  return (a=0,b=1)=>{
    s=(Math.imul(1664525,s)+1013904223)>>>0
    return a+(b-a)*(s/4294967296)
  }
}
export const dist=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z)
export function turn(pos,theta,offset=[0,0,0]){
  const [x,y,z]=pos,c=Math.cos(theta),s=Math.sin(theta)
  return [offset[0]+x*c+z*s,offset[1]+y,offset[2]+z*c-x*s]
}
export function angleDelta(a,b){return Math.atan2(Math.sin(b-a),Math.cos(b-a))}
export function seedOf(x,z){return (Math.round(x*97)*713+Math.round(z*339)*877)|0}
export function cross(a,b){
  return [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
}
export const mul=(a,n)=>[a[0]*n,a[1]*n,a[2]*n]
export const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]]
export const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]]
export function unit(a){return mul(a,1/(Math.hypot(...a)||1))}
export function mix3(a,b,t){return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
