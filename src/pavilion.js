import {bendingBranch} from './pavilion-branch.js'
import {gardenTrees} from './pavilion-garden.js'
import {stair} from './pavilion-stone.js'
import {backdrop} from './pavilion-court.js'
import {roof} from './pavilion-roof.js'
import {gildedName} from './pavilion-script.js'
import {seat,lacquer} from './pavilion-seat.js'
import {pavilion,gardenBeds} from './garden-plan.js'
import {high} from './district.js'
import {rng,PI,turn} from './math.js'
import {shade} from './mesh.js'
import {tree,shrub} from './trees.js'

const {x:pu,z:pv,lift,dim:d}=pavilion
const ap=d.R*Math.cos(PI/6)
const sideAt=i=>i*PI/3
function screenMap(b){
  return b.palette.illustration('wooden-lattice',1024,192,(g,w,h)=>{
    // A run of linked frames, with rounded ends and a short return
    // between the upper and lower rails. Negative space stays transparent.
    const layer=(thickness,ink,dy=0)=>{
      g.save();g.translate(0,dy)
      g.strokeStyle=ink;g.lineWidth=thickness;g.lineJoin='round'
      g.beginPath()
      const line=(x,y,u,v)=>{g.moveTo(x,y);g.lineTo(u,v)}
      for(let i=0;i<4;i++){
        const x=256*i
        for(const y of [39,79,115,154])line(x+29,y,x+227,y)
        for(const t of [75,171]){
          line(x+t,39,x+t,79)
          line(x+t,115,x+t,154)
        }
        line(x+129,0,x+129,39)
        line(x+129,79,x+129,115)
        line(x+129,154,x+129,192)
        for(const side of [-1,1]){
          const a=side===-1?x+29:x+227
          line(a,1,a,h-1)
          line(a,79,a+side*29,79)
          line(a,115,a+side*29,115)
          g.moveTo(a,41)
          g.quadraticCurveTo(a+side*29,44,a+side*29,79)
          g.moveTo(a,154)
          g.quadraticCurveTo(a+side*29,153,a+side*29,115)
          g.moveTo(a,35);g.quadraticCurveTo(a-side*23,35,a-side*28,1)
          g.moveTo(a,156);g.quadraticCurveTo(a-side*23,157,a-side*28,190)
        }
      }
      g.stroke();g.strokeRect(0,1,w,190)
      g.restore()
    }
    layer(9,'#371f1c')
    layer(6.5,'#895448',-1)
    layer(2.5,'#cc9180',-2)
  },{double:true,casts:true,cut:.43})
}
function frame(b){
  const screen=screenMap(b),finish=lacquer(b)
  for(const [y,h,r,c] of [[-lift,lift-.115,d.R+.217,'#8d8271'],[-.115,.116,d.R+.267,'#d1c5b2']]){
    b.post(0,0,y,h,r,c,'grain',6,r,{cap:true})
  }
  b.floor(0,.003,0,d.R*1.36,d.R*1.59,'#bcafa0','paver')
  for(let i=0;i<6;i++){
    const yaw=sideAt(i),P=(x,y,z)=>turn([x,y,z],yaw)
    const X=d.R/2
    const [cx,,z]=P(X,0,ap)
    const x=cx+[.012,-.001,-.016,0,0,-.001][i]
    b.contact(x,.012,z,.97,.91,.85)
    b.post(x,z,.004,.071,d.pillar*1.56,'#2d2427','ceramic',16,d.pillar*1.52,{smooth:true,cap:true})
    b.orb(x,.09,z,d.pillar*1.56,d.foot*.584,d.pillar*1.56,'#363643','ceramic',26,10)
    const ink=i===0?[1.136,1.269,1.345]:i===1?[1.024,.89,.916]:i===5?[.916,.46,.47]:[.292,.101,.078]
    const rings=i===2||i===3?Array.from({length:42},(_,k)=>shade(ink,Math.pow(1+.789*Math.cos((k+.5)*PI/21),1.633))):null
    const radius=d.pillar*(i===0?1.006:i===1?1.067:1)
    b.post(x,z,d.foot-.02,d.cap-d.foot+.018,radius,ink,finish,42,radius*.98,
      {smooth:true,cap:true,height:1,rings,shade:[1.066,1.066,.91,.91]})
    const beam=(h,y,col,depth=d.beamDepth*1.83)=>{
      b.beam(P(-X+.072,y+h/2,ap),P(X-.072,y+h/2,ap),depth,h,col,'grain')
    }
    const tie=d.tie+(i===0?.013:i===3?-.017:0)
    const yh=d.tie+d.bar+(i===0?.006:i===3?-.018:0),top=yh+d.carving
    beam(yh-tie,tie,i>1&&i<5?'#330f0c':i===0?'#d08a7c':'#ee7944')
    beam(.054,tie-.027,'#511a16',d.beamDepth*1.73)
    beam(d.cap-top-.021,top,i>1&&i<5?'#320f0c':'#92271b')
    const face=ap+d.beamDepth*.92
    const len=X-.069
    b.quad(P(-len,top,face),P(len,top,face),P(len,d.cap-.014,face),P(-len,d.cap-.014,face),
      i===0?'#c48776':'#e8a06a','plain',null,null,[.278,1.489,.053,.059])
    b.quad(P(-X+.08,yh,ap),P(X-.08,yh,ap),P(X-.08,top,ap),P(-X+.08,top,ap),i===3?'#3a3632':i===0?'#fbf1ff':'#eddfbe',screen)
    b.beam(P(0,d.cap-.14,ap),P(0,d.peak-.539,0),.134,.154,'#42231d')
    b.beam(P(X,d.cap-.09,ap),P(0,d.peak-.42,0),.133,.127,'#763326')
    if(i===0){
      const center=(yh+top)/2,z=ap+d.beamDepth*.71
      b.box(0,center,z,d.plaque,d.carving+.014,.076,'#81736b','grain')
      gildedName(b,center,z+.038)
      continue
    }
    seat(b,i,P)
  }
}
function grounds(b){
  const r=rng(31722)
  stair(b)
  backdrop(b)
  for(const [i,[x,z,w,h]] of gardenBeds.entries()){
    b.box(x,-lift+.232,z,w,.481,h,'#998974','base')
    b.box(x,-lift+.479,z,w+.08,.063,h+.08,'#d1c2a9','grain')
    b.floor(x,-lift+.514,z,w-.097,h-.087,'#555534','grain')
    for(let j=0;j<13;j++){
      const ax=x+r(-.397,.397)*w,az=z+r(-.391,.372)*h
      if(i===4&&Math.abs(ax)<2.25||az>3.07&&Math.abs(ax)<2.72||Math.abs(ax)<3.66&&az<2.54)continue
      shrub(b,ax,r(-.13,.225),az,r(.45,.965),r(.427,.982),r(.52,.911),j%3?'#4c7630':'#739831',i*65+j,15)
    }
  }
  for(const [x,z,h,w] of [[-6.14,-1.72,11.84,8.11],[7.779,-2.41,9.78,3.54],
    [-3.19,-8.77,10.92,8.12],[1.118,-10.494,13.19,4.81],[7.653,-8.731,8.174,3.57],
    [-4.5,4.76,8.78,6.22],[7.003,5.31,8.28,4.35],[-5.48,10.33,9.56,5.84]]){
    tree(b,x,-.23,z,h,w,x<0?'fresh':'early',Math.floor(x*100+z),1)
  }
  for(let i=0;i<22;i++){
    const x=r(-8.3,8.3),y=r(1.83,5.2)
    if(x>1.675&&y>2.73)continue
    shrub(b,x,y,-8.99+r(-1.8,1.83),r(1.4,2.2),1.6,1.65,i%2?'#82a533':'#658f39',817+i,25)
  }
  gardenTrees(b)
}
export function buildPavilion(arrival){
  const b=arrival.fork('勖艾亭',[pu,high+lift,pv])
  roof(b)
  frame(b)
  grounds(b)
  return bendingBranch(b)
}
