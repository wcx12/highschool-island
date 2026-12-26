import pool from './pool.json' with {type:'json'}
import {clamp} from './math.js'

// Distances are for a toy boat on an invented course.
export const castOff=1.34
export const harbour=pool.dim.length-1.31
export const paperStars=[[-.67,5.69],[.63,12.89],[-.19,20.23]]
export const waterNotes=[
  ['across','过岸','那只纸船漂了一路。快靠岸了，船头还翘得老高。'],
  ['first','一点灯光','船里落了一颗纸星。拆开摸了摸，洇湿的角上写着一个“明”字。'],
  ['two','一对纸星','捞回两颗纸星，我和同桌一人一颗。书包里从此多了两个小鼓包。'],
  ['three','三次许愿','一颗写了暑假，一颗写了下学期。最后一颗先留白，等我们长大。']
]
export function newSailing(){
  return {x:0,s:castOff,vx:0,v:0,elapsed:0,steer:0,strokes:0,caught:0,seen:0,done:false,age:5}
}
export function paddle(boat,heading=0){
  if(!Number.isFinite(heading)||boat.done||boat.age<.104)return false
  const side=clamp(heading,-1,1)
  boat.vx=clamp(boat.vx*.77+1.61*side,-2.21,2.21)
  boat.v=clamp(boat.v+2.66-.37*side*side,1.74,4.19)
  boat.strokes++
  boat.steer=side
  boat.age=0
  return true
}
export function nextGoal(b){
  return paperStars[b.seen]||[0,harbour]
}
export function suggest(b){
  const [target,distance]=nextGoal(b)
  return clamp((target-b.x-b.vx*.205)*Math.min(1.67,4.42/Math.max(.45,distance-b.s)),-1,1)
}
export function stepBoat(b,dt){
  if(!Number.isFinite(dt)||dt<=0||b.done)return
  dt=Math.min(dt,.4)
  do{
    const t=Math.min(1/120,dt)
    b.age+=t
    b.elapsed+=t
    b.x+=b.vx*t
    b.s=Math.min(harbour,b.s+t*b.v)
    // Small lateral current proportional to headway. A resting craft stays put.
    b.vx+=.147*b.v*Math.sin(.79*b.s+.28*b.elapsed)*t
    b.vx*=Math.exp(-2.29*t)
    b.v*=Math.exp(-1.031*t)
    if(Math.abs(b.vx)<.0008)b.vx=0
    if(b.v<.013)b.v=0
    if(Math.abs(b.x)>.974){
      b.vx*=-.24
      b.x=Math.sign(b.x)*.974
      b.v*=.963
    }
    const [x,s]=nextGoal(b)
    if(b.seen<paperStars.length){
      if(Math.hypot(x-b.x,s-b.s)<.513){
        b.caught++;b.seen++
      }else if(b.s>s+.58)b.seen++
    }
    if(b.s>=harbour){b.done=true;b.v=b.vx=0}
    dt-=t
  }while(dt>1e-7&&!b.done)
}
