// Leaf coordinates use the game's sloping yard. Never tied to a saved location.
import {grade,high} from './district.js'
import {leafHeight,groveView,leftBank,wallX} from './leaf-lane-plan.js'
import {rng,clamp,TAU} from './math.js'

export function outdoorPatch(u,v){
  if(u> -22.3&&u< -9.7&&v> -101.4&&v< -39.1)return 'avenue'
  const d=groveView.z-v
  if(d> -3.89&&d<24.5&&u>groveView.x-2.9&&u<groveView.x+4.11)return 'leaves'
  return ''
}
function bounds(area,v){
  if(area==='row')return [-2.83,2.614]
  if(area==='avenue')return [-20.05,-11.67]
  const d=groveView.z-v,l=leftBank(d)
  return [groveView.x+l+.29,groveView.x+(d<8.3?1.78:wallX(d)-.29)]
}
export function seatHeight(u,v,area){
  if(area==='row')return high+.034
  return grade(v)+leafHeight(u,v)+(v<groveView.z?.043:.039)
}

export function leafField(area){
  const row=area==='row',main=area==='avenue'
  const r=rng(row?10644:main?773601:510432)
  const [bottom,top]=row?[-47.43,12.87]:main?[-97.2,-42.7]:[groveView.z-21.73,groveView.z-.2]
  const foliage=[]
  let time=0,taps=0
  const count=row?119:main?148:73
  function make(i,drop=false){
    const v=r(bottom+.5,top-.48)
    const [left,right]=bounds(area,v)
    let u=r(left,right)
    if(i<12){
      // A few curled leaves across the first part of the walk.
      u=(row?0:main?-14.8:groveView.x)+r(-.44,.44)
    }
    const a={u,v:i<12?(row?0:main?-69:groveView.z)-.92-i*.574:v,size:r(.093,.167),
      vu:0,vv:0,h:0,vy:0,pitch:0,roll:0,angle:r(0,TAU),spin:0,
      seed:r(0,TAU),cool:0,drop,air:false,life:0,growth:1,shade:i%5}
    if(drop)rise(a,i,true)
    foliage.push(a)
  }
  function rise(a,i,first=false){
    a.v=row||main?r(bottom+.8,top-.4):groveView.z-r(5.33,8.3)
    const [left,right]=bounds(area,a.v)
    a.u=row?r(left,left+1.5):main?(i%2===0?left+.28:right-.31):r(groveView.x-.73,groveView.x+1.22)
    a.h=(row?r(3.3,4.8):main?r(3.7,6.1):r(1.97,3.22))*(first?r(.19,1):1)
    a.vu=row?.416:main?(i%2===0?.49:-.49):r(-.26,.38)
    a.vv=r(-.26,.19);a.vy=-.27;a.spin=r(-2.8,3.2)
    a.pitch=r(-1.1,1.2);a.air=true;a.life=0;a.growth=first?1:0
  }
  for(let i=0;i<count;i++)make(i)
  for(let i=0;i<(row?11:main?17:6);i++)make(i+count,true)
  function tick(dt,foot,du,dv){
    time+=dt
    const speed=Math.hypot(du,dv)
    for(let i=0;i<foliage.length;i++){
      const a=foliage[i]
      a.cool=Math.max(0,a.cool-dt)
      if(!a.air){
        if(speed>.55&&a.cool===0){
          const x=a.u-foot.u,z=a.v-foot.v
          const d2=x*x+z*z
          if(d2<.282&&x*du+z*dv>-.11){
            const d=Math.max(.081,Math.sqrt(d2)),strength=.91+.17*Math.min(5.3,speed)
            a.vu=.31*du+x/d*strength
            a.vv=.31*dv+z/d*strength
            a.vy=strength*(1.08+.24*Math.sin(a.seed))
            a.spin=(Math.cos(a.seed)<0?-1:1)*strength*5.4
            a.air=true;a.cool=.92;a.life=0;taps++
          }
        }
        if(!a.air&&a.drop&&a.life>0){
          // Leave a kicked leaf by the player's foot. Recycle only at a distance.
          if(Math.hypot(a.u-foot.u,a.v-foot.v)>2.4||a.growth<1){
            a.life-=dt
            a.growth=clamp(a.life/.57)
            if(a.life<=0)rise(a,i)
          }
        }
        if(!a.air)continue
      }
      a.growth=clamp(a.growth+dt*2.56)
      const f=time*6.3+a.seed
      const flutter=Math.sin(f),breeze=Math.cos(time*2.18+.39*a.v)
      const terminal=(a.drop&&a.cool===0?.7:1.39)+.11*flutter
      a.vy=Math.max(-terminal,a.vy-dt*(a.vy>0?8.61:5.87))
      a.h+=dt*a.vy
      a.vu+=(.52*breeze+.58*flutter-a.vu)*dt*1.9
      a.vv+=(.29*Math.sin(f*.62)-a.vv)*dt*1.41
      a.u+=a.vu*dt;a.v+=a.vv*dt
      if(a.v<bottom||a.v>top){a.v=clamp(a.v,bottom,top);a.vv*=-.34}
      const [left,right]=bounds(area,a.v)
      if(a.u<left||a.u>right){a.u=clamp(a.u,left,right);a.vu*=-.39}
      a.angle+=a.spin*dt
      a.spin+=(1.23*flutter-a.spin)*dt*1.53
      const lift=clamp(a.h/(a.size*1.27))
      a.pitch=lift*(.92*flutter+.21*a.vy)
      a.roll=lift*(.52*Math.cos(f*1.19)+.52*breeze)
      if(a.h<=0){
        a.h=0;a.air=false;a.vu=a.vv=a.vy=a.pitch=a.roll=0
        a.life=3.89+2.16*Math.cos(a.seed)
      }
    }
  }
  let previous=null
  return {area,foliage,get taps(){return taps},step(delta,foot){
    // Limit simulation steps after a suspended tab. Never turn a teleport into a kick.
    const dt=clamp(delta,0,.09)
    if(previous&&dt>0){
      const dx=foot.u-previous.u,dz=foot.v-previous.v
      const moving=Math.hypot(dx,dz)<6.9*dt+.021
      const n=Math.ceil(dt*90)
      for(let i=0;i<n;i++){
        const part=(i+1)/n
        tick(dt/n,{u:previous.u+dx*part,v:previous.v+dz*part},moving?dx/dt:0,moving?dz/dt:0)
      }
    }
    previous={u:foot.u,v:foot.v}
  }}
}
