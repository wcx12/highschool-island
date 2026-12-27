// A free reconstruction of an unlocated school photograph. Coordinates are
// in the game's upper terrace frame. They are not directions in the real school.
import {clamp,lerp,rng} from './math.js'
export const groveView={x:-28.25,z:-101.4,eye:1.29}
export const leafLens={x:groveView.x,z:groveView.z,eye:groveView.eye,yaw:0,pitch:0,roll:0,
  f:2460,cx:0,cy:352,width:1620,height:1080}
export const wall={near:8.24,far:22.43,base:3.237,slope:.0372,height:3.63}
export const wallX=d=>wall.base-wall.slope*d
// Path, shared offsets of the railing, and a modest raised return beyond the bend.
export const rail=[
  [5.62,-1.89,.686],[9.25,-1.123,.681],[12.63,-.452,.779],
  [13.16,-.934,.766],[18.2,.055,.804],[22.62,.86,.738],
  [26.8,2.18,.848],[31.3,3.49,1.023],[35.6,4.53,1.065]
]
export function leftBank(d){
  for(let i=1;i<rail.length;i++){
    const a=rail[i-1],b=rail[i]
    if(d<=b[0])return lerp(a[1],b[1],clamp((d-a[0])/(b[0]-a[0])))
  }
  return rail[rail.length-1][1]
}
export const bankLift=d=>.64*clamp((d-18.2)/13.1)*clamp((39.8-d)/8.5)
export function leafHeight(u,v){
  const d=groveView.z-v
  if(d<=18.2||d>=39.8)return 0
  const x=u-groveView.x-leftBank(d)
  return bankLift(d)*clamp((x+3.7)/3.2)*clamp((7.3-x)/3.1)
}
const {x:U,z:V}=groveView
export const leafWalls=[]
function part(x0,x1,lo,hi,h){leafWalls.push([U+x0,U+x1,V-hi,V-lo,h])}
for(let i=1;i<rail.length;i++){
  const [a,x]=rail[i-1],[z,r]=rail[i]
  const n=Math.ceil((z-a)/.68)
  for(let j=0;j<n;j++){
    const p=lerp(x,r,j/n),q=lerp(x,r,(j+1)/n)
    part(Math.min(p,q)-.09,Math.max(p,q)+.09,lerp(a,z,j/n),lerp(a,z,(j+1)/n),1.32)
  }
}
for(let i=0;i<8;i++){
  const d=lerp(wall.near,wall.far,i/8),next=lerp(wall.near,wall.far,(i+1)/8)
  part(wallX(next)-.119,wallX(d)+.438,d-.076,next+.076,wall.height+.14)
}
export const laneBeds=[
  [-3.95,9.9,3.61,7.12,.35],[-3.42,17.37,3.64,6.98,.28],
  [-2.12,25.54,3.69,8.7,.31],[1.02,33.98,3.59,7.26,.34],
  [3.12,6.733,2.15,2.47,.34]
]
for(const [x,d,w,l]of laneBeds)part(x-w/2-.042,x+w/2+.042,d-l/2-.042,d+l/2+.042,1.36)
const depthRand=rng(37046)
export const fringe=Array.from({length:6},(_,i)=>[-6.3+depthRand(-.82,.8),14.5+i*4.3,depthRand(6.6,9.5),depthRand(5.6,8.3)])
export const laneTrunks=[
  ...fringe.map(([x,d,h])=>[x,d,.19,h]),
  [2.39,6.39,.173,5.89],[-4.55,10.6,.139,5.12],
  [-3.14,17.83,.167,6.64],[-.83,24.64,.179,5.9],[.54,29.42,.177,7.8]
].map(([x,d,r,h])=>[x+U,V-d,r,h])
