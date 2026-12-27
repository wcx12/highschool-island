import * as T from 'three'
import {PI,TAU,rng} from './math.js'
import {rectUV,shade} from './mesh.js'
import {TRACK,straight,outer,startLine,goals} from './oval.js'

const {east,west,r,z,y,lane,lanes}=TRACK
const red='#c94e41',pale='#fffbdd',turf='#227f63'
const cx=(east+west)/2
const mark='lane-paint'
function sportsPaint(palette){
  palette.define(mark,new T.MeshLambertMaterial({
    vertexColors:true,polygonOffset:true,polygonOffsetFactor:-1.1,polygonOffsetUnits:-2
  }),{casts:false})
  const id=palette.illustration('goal-net',256,256,(g,w,h)=>{
    g.strokeStyle='#d2d5bb'
    g.lineWidth=1.7
    g.beginPath()
    for(let i=0;i<=8;i++){
      g.moveTo(i*32,0);g.lineTo(i*32,h);g.moveTo(0,i*32);g.lineTo(w,i*32)
    }
    g.stroke()
  },{double:true,cut:.24})
  const net=palette.get(id)
  net.map.wrapS=net.map.wrapT=T.RepeatWrapping
  net.map.anisotropy=4
  const grass=palette.illustration('pitch-grass',512,512,(g,w,h)=>{
    const random=rng(46843)
    g.fillStyle='#f9f9ec';g.fillRect(0,0,w,h)
    for(let i=0;i<28000;i++){
      const x=random(0,w),y=random(0,h)
      g.fillStyle=i%3?'rgba(65,82,44,.18)':'rgba(158,140,52,.21)'
      g.fillRect(x,y,random(1,4),random(1,8))
    }
  })
  const grassTex=palette.get(grass).map
  grassTex.wrapS=grassTex.wrapT=T.RepeatWrapping
  grassTex.repeat.set(.4,.4)
  grassTex.anisotropy=6
  palette.metric.add(grass)
}

function sector(b,x0,z0,radIn,radOut,start,arc,h,col,material,n){
  const at=(a,r)=>[x0+Math.sin(a)*r,h,z0+Math.cos(a)*r]
  for(let i=0;i<n;i++){
    const a=start+arc*i/n,c=start+arc*(i+1)/n
    const pts=[at(a,radOut),at(c,radOut),at(c,radIn),at(a,radIn)]
    const uv=pts.flatMap(p=>[p[0],p[2]])
    b.quad(...pts,col,material,uv,[0,1,0])
  }
}
function curve(b,x0,R,start,h,col,mat,width=.059){
  sector(b,x0,z,R-width/2,R+width/2,start,PI,h,col,mat,96)
}
function trackSurface(b){
  // The base slab replaces the paving, avoiding distant Z-fighting when looking down the oval.
  b.floor(-58,y-.028,-184.5,136.01,51.01,turf,'grain')
  b.floor(cx,y-.008,z,straight,2*(outer+.23),red,'grain')
  for(const [x0,start] of [[east,0],[west,PI]]){
    sector(b,x0,z,0,outer+.23,start,PI,y-.008,red,'grain',96)
    for(let i=0;i<=lanes;i++)curve(b,x0,r+i*lane,start,y,pale,mark)
  }
  b.floor(cx,y-.012,z+outer-2.47,straight+24,5*lane+.52,red,'grain')
  for(let i=0;i<=lanes;i++){
    const a=r+i*lane
    for(const s of [-1,1])b.floor(cx,y,z+s*a,straight,.062,pale,mark)
    // The extra sprint lanes continue through the bend as broken lines.
    for(let j=0;j<11;j++){
      const x=east+1.64+j*.927
      b.floor(x,y,z+a,i===lanes?.931:.55,.041,'#f1dfc5',mark)
    }
    if(i===lanes)b.floor(east+1.02,y,z+a,2.04,.055,pale,mark)
  }
  for(let i=0;i<lanes;i++){
    const zz=z+r+(i+.5)*lane
    b.floor(startLine,y,zz,.09,lane,pale,mark)
    b.floor(east+1.73,y,zz,.066,lane,pale,mark)
    b.floor(east+8.06,y,zz,.07,lane,'#ecbe47',mark)
    b.floor(west-1.48,y,zz,.065,lane,pale,mark)
    for(let j=0;j<6;j++)b.floor(west+4+j*10,y,zz+.44,.07,.178,j%2?'#f9cc44':pale,mark)
  }
  const nums=b.palette.illustration('lane-digits',640,128,(g,w,h)=>{
    g.fillStyle='#fffae3';g.font='bold 102px Arial';g.textAlign='center';g.textBaseline='middle'
    for(let i=0;i<lanes;i++)g.fillText(String(i+1),i*128+64,67)
  })
  const numLayer=b.palette.get(nums)
  numLayer.polygonOffset=true;numLayer.polygonOffsetFactor=-1;numLayer.polygonOffsetUnits=-3
  b.quad([startLine-1.31,y,z+r],[startLine-1.31,y,z+outer],[startLine-.23,y,z+outer],[startLine-.23,y,z+r],'#ffffff',nums)
  // Sport turf extends beyond the tangent, as in the 2013 study.
  const len=straight+2*TRACK.end,w=(r-TRACK.margin)*2
  for(let i=0;i<16;i++)b.floor(cx+len*((i+.5)/16-.5),y-.001,z,len/16,w,i%2?'#788727':'#6d7721','pitch-grass')
  const line='#eeeac3'
  for(const side of [-1,1]){
    const zz=z+side*(w*.5-.93),x=cx+side*(len*.5-.83)
    b.floor(cx,y+.003,zz,len-1.66,.068,line,mark)
    b.floor(x,y+.003,z,.068,w-1.86,line,mark)
    b.floor(x-side*7.38,y+.003,z,.067,14,line,mark)
    for(let j of [-1,1])b.floor(x-side*3.69,y+.003,z+j*7,7.38,.067,line,mark)
    sector(b,x-side*5.19,z,0,.112,0,TAU,y+.003,line,mark,14)
  }
  b.floor(cx,y+.003,z,.065,w-1.86,line,mark)
  sector(b,cx,z,4.76,4.83,0,TAU,y+.003,line,mark,52)
  sector(b,cx,z,0,.11,0,TAU,y+.003,line,mark,16)
}
function addGoal(parent,g,i){
  const {width,height}=g
  const w=width/2,h=height,d=1.58,k=.49,col='#eff4e9'
  const b=parent.fork('球门 '+i,[g.x,y,g.z],g.yaw)
  const pipe=(a,c,r=.055)=>b.tube(a,c,r,r,col,'plain',8,{smooth:true})
  for(const x of [-w,w]){
    pipe([x,0,0],[x,h,0]);pipe([x,0,0],[x,.055,-d],.039)
    pipe([x,.055,-d],[x,h,-k],.027);pipe([x,h,-k],[x,h,0],.034)
    b.quad([x,0,0],[x,0,-d],[x,h,-k],[x,h,0],'#f4f1da','goal-net',[0,0,1.5,0,.55,2.15,0,2.15])
  }
  pipe([-w-.05,h,0],[w+.05,h,0],.064)
  pipe([-w,.055,-d],[w,.055,-d],.04)
  pipe([-w,h,-k],[w,h,-k],.027)
  b.quad([-w,0,-d],[w,0,-d],[w,h,-k],[-w,h,-k],'#f6f3ec','goal-net',rectUV(width*1.08,2.3))
  b.quad([-w,h,0],[w,h,0],[w,h,-k],[-w,h,-k],'#f6f3ec','goal-net',rectUV(width*1.08,.52))
  b.contact(0,0,-.71,width*1.56,2.6,.32,true)
}
function stands(b){
  for(let k=0;k<3;k++){
    const mat=k===2?'stone':'base'
    b.box(-58,y+.145+k*.31,-158.38+k*.87,64,.34,.89,'#b4a997',mat)
    b.box(-58,y+.34+k*.31,-158.38+k*.87,64.1,.082,.92,'#d5ccae','grain')
  }
  b.box(-58,y+.44,-155.81,64,.92,.88,'#716753','base')
  for(const x of [-86,-75,-64,-52,-41,-30]){
    b.box(x,y+.513,-156.9,1.39,1.036,2.21,'#c6bca1','stone')
  }
  b.box(-44,y+.43,-160.36,8.36,.85,2.71,'#677268','base')
  b.box(-44,y+.852,-160.36,8.49,.11,2.8,'#dfdfd0','grain')
  for(let i=0;i<4;i++)b.box(-39.44+i*.45,y+.408-i*.106,-160.36,.45,.824-i*.21,2.71,'#d2d4c7','grain')
  for(let k=0;k<3;k++){
    const x=-45.16+k*1.19,h=k===1?11.68:10.75
    b.post(x,-161.188,y+.88,h,.094,'#d9deda','metal',10,.05)
    b.orb(x,y+.88+h,-161.188,.115,.115,.115,'#ceb269','metal',7,5)
    for(let j=0;j<10;j++){
      const p=i=>[x+.065+i*.16,y+.63+h+Math.sin(i*.66)*.092-i*.036,-161.188+Math.sin(i*.72+k)*.117]
      const d=v=>[v[0],v[1]-1.02,v[2]]
      const a=p(j),c=p(j+1)
      b.quad(d(a),d(c),c,a,k===1?'#b53932':k===2?'#a68656':'#a73c32','both')
    }
  }
  // Edging and short bands of the low platform seen from the sprint lanes.
  for(let i=0;i<4;i++){
    b.box(-47.47+i*2.18,y+.514,-161.684,2.168,.52,.092,'#a2a397','base')
    b.box(-47.47+i*2.18,y+.823,-161.69,2.191,.058,.119,'#fff2d5')
  }
  // Portable low hurdles parked against the green apron.
  for(let j=0;j<5;j++){
    const x=2.94+j*.39,zz=-184.39
    for(const s of [-1,1]){
      b.box(x,y+.34,zz+s*.72,.046,.68,.051,'#c9d4d9','metal')
      b.box(x+.13,y+.052,zz+s*.72,.42,.073,.085,'#787c85','metal')
    }
    b.box(x,y+.69,zz,.069,.093,1.64,'#f4eecb')
    for(let i=0;i<5;i++)b.box(x,y+.69,zz-.64+i*.32,.073,.097,.14,'#394459')
  }
}
export function athletics(root){
  const b=root.fork('红跑道')
  sportsPaint(b.palette)
  trackSurface(b)
  goals.forEach((g,i)=>addGoal(b,g,i))
  stands(b)
}
