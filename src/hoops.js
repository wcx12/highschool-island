import {clamp,lerp} from './math.js'

// A practice half-court in a daydream. Local +z points from the hoop to the shooter.
// Distances are the scale of the game, and time is in seconds.
export const basket=Object.freeze({height:3.05,radius:.236,wire:.0105,ball:.119,
  glass:-.389,left:-.915,right:.915,bottom:2.91,top:3.97})
export const turns=Object.freeze([
  {x:0,y:1.729,z:4.22,title:'罚球线'},
  {x:-2.86,y:1.718,z:4.16,title:'左翼'},
  {x:2.97,y:1.753,z:4.62,title:'右翼'}
])
export const basketNotes=[
  ['again','再来一局','第三个球滚到树影里。上课铃响了，还约好了下一场。'],
  ['one','一球','总算进了一个。树下有人鼓掌，回头一看，原来是你。'],
  ['two','两球','你把球弹回来，叫我别急。第三次出手，手腕放松多了。'],
  ['three','三球','第三球落进网里，你张开手举得好高。我们跳起来击了一下掌。']
]
const gravity=9.81,substep=1/300
const {height:H,radius:R,wire:W,ball:B}=basket
export function launchVelocity(start,side=0,depth=0){
  const d=Math.hypot(start.x,start.z),ux=start.x/d,uz=start.z/d
  const time=Math.sqrt(2*(d*1.38-(H-start.y))/gravity)
  const forward=d+clamp(depth,-1.79,1.55),right=clamp(side,-1.47,1.47)
  return {x:(-ux*forward+uz*right)/time,y:(H-start.y)/time+.5*gravity*time,
    z:(-uz*forward-ux*right)/time,time}
}
export function ideal(start,side,depth,t){
  const v=launchVelocity(start,side,depth)
  return {x:start.x+v.x*t,y:start.y+v.y*t-.5*gravity*t*t,z:start.z+v.z*t}
}
function collide(p,v,x,y,z,r,elasticity,friction){
  const a=p.x-x,b=p.y-y,c=p.z-z,dist=Math.hypot(a,b,c)
  if(dist>=r||dist<1e-9)return false
  const nx=a/dist,ny=b/dist,nz=c/dist,dot=v.x*nx+v.y*ny+v.z*nz
  const correction=r-dist+.0001
  p.x+=nx*correction;p.y+=ny*correction;p.z+=nz*correction
  if(dot>=0)return false
  const impulse=(elasticity+friction)*dot
  v.x=friction*v.x-impulse*nx
  v.y=friction*v.y-impulse*ny
  v.z=friction*v.z-impulse*nz
  return true
}
export function pathFor(start,side=0,depth=0){
  const v=launchVelocity(start,side,depth)
  const p={x:start.x,y:start.y,z:start.z}
  let rim=null,board=null,score=null,bounce=null,rest=null
  const points=[{...p}]
  for(let i=1;i<=1080;i++){
    const t=i*substep,prev=p.y
    p.x+=v.x*substep
    p.y+=v.y*substep-.5*gravity*substep*substep
    p.z+=v.z*substep
    v.y-=gravity*substep
    // Test the nearest point on the backboard and on the circular rim.
    if(collide(p,v,clamp(p.x,basket.left,basket.right),clamp(p.y,basket.bottom,basket.top),basket.glass,B,.73,.927))board??=t
    const mag=Math.hypot(p.x,p.z)
    if(mag>.00001&&collide(p,v,R*p.x/mag,H,R*p.z/mag,B+W,.676,.933))rim??=t
    if(!score&&prev>=H&&p.y<H&&v.y<0&&Math.hypot(p.x,p.z)<=R-B-W+.0004){
      score=t
    }
    if(score&&p.y>H-.486&&p.y<H&&t-score<.43){
      const damp=Math.exp(-21*substep)
      v.x=(v.x-p.x*61*substep)*damp
      v.z=(v.z-p.z*61*substep)*damp
      v.y*=Math.exp(-3.3*substep)
    }
    if(p.y<=B&&v.y<0){
      p.y=B
      v.y=-v.y*.553;v.x*=.81;v.z*=.81
      if(bounce===null)bounce=t
      else rest??=t
    }
    points.push({...p})
    if(t>(bounce??20)+.346||rest!==null)break
  }
  const kind=score?(board?'bank':rim?'roll':'swish'):rim?'lip':board?'glass':
    Math.abs(side)>Math.abs(depth)*.6?(side>0?'right':'left'):depth<0?'short':'long'
  return {points,rim,board,score,bounce,kind,duration:(points.length-1)*substep,step:substep}
}
export function position(path,t){
  const s=clamp(t/path.step,0,path.points.length-1),j=Math.floor(s)
  const a=path.points[j],b=path.points[j+1]||a
  return {x:lerp(a.x,b.x,s-j),y:lerp(a.y,b.y,s-j),z:lerp(a.z,b.z,s-j)}
}
export const feedback={
  swish:'空心入网！',bank:'擦板，进了！',roll:'弹了一下，进了！',lip:'碰到篮圈了，再往中间一点。',
  glass:'打到篮板了，下一球放低点。',short:'短了一点，往上多推一些。',long:'过了，下一球收一点力。',
  left:'偏左了，往右一点。',right:'偏右了，往左一点。'
}
