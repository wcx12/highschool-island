import {grade,levels,high} from './district.js'
import {slopeBeds,slopeStems,slopeSeats,memoryPanels} from './slope-plan.js'
import {planeTree,lamp,leafScatter} from './avenue.js'
import {tree,shrub} from './trees.js'
import {bench,grassStrip,tinyFlowers} from './furniture.js'
import {shade,rectUV,blend} from './mesh.js'
import {rng,TAU,PI,lerp,clamp} from './math.js'

function strip(b,l,r,lo,hi,h,ink,mat='grain',dark){
  const at=(x,z)=>[x,grade(z)+h,z]
  b.quad(at(l,hi),at(r,hi),at(r,lo),at(l,lo),ink,mat,rectUV(r-l,hi-lo,l,-hi),null,dark)
}
// Mats along the inclined high school promenade. Split into sections at slope changes.
function paving(b){
  for(let i=1;i<levels.length-2;i++){
    const lo=levels[i][0],hi=levels[i+1][0]
    strip(b,-20.86,-10.98,lo,hi,.018,'#d4cdc0','paver',[.91,.95,.98,.94])
    for(const [x,s] of [[-20.89,1],[-11.07,-1]]){
      for(const [w,d,ink,h] of [[.27,.09,'#726262',.027],[.125,.332,'#a99c8c',.024],[.049,.49,'#827870',.023]]){
        strip(b,x+d*s-w/2,x+d*s+w/2,lo,hi,h,ink)
      }
      if(levels[i][1]!==levels[i+1][1]){
        const side=x===-20.89?-1:1
        const g=x+side*.64
        strip(b,g-.7,g+.7,lo,hi,.025,'#766b50','paver',side===1?[.85,.55,.55,.85]:[.55,.85,.85,.55])
      }
    }
    if(levels[i][1]===levels[i+1][1]){
      for(const z of [lo+.35,hi-.35])strip(b,-20.91,-11.06,z-.079,z+.079,.023,'#9d9385')
      for(let j=0;j<6;j++)b.floor(-19.97+j*1.61,grade(lo)+.026,(hi+lo)/2,.41,.41,'#a0907c','base')
    }
  }
  for(let i=0;i<7;i++){
    const x=-16.05-i*.87,z=-99.34-i*3.38
    b.beam([x-4.74,high+.01,z+1.11],[x+4.74,high+.01,z-1.11],.174,.023,'#aa9c8c')
  }
}
function plantedBed(b,item,index){
  const {lo,hi,x,w,side}=item
  const pick=rng(30183+index),d=hi-lo
  const n=Math.ceil(d/2.49)
  for(let j=0;j<n;j++){
    const a=lerp(lo,hi,j/n),c=lerp(lo,hi,(j+1)/n),z=(a+c)/2
    const y=grade(a)+.377
    b.box(x,y-.443,z,w,.874,c-a,'#817363','base',{shade:[.68,.68,.95,.98]})
    b.box(x,y-.03,z,w+.081,.109,c-a-.014,'#bdab91','grain')
    b.floor(x,y+.026,z,w-.336,c-a-.279,'#493f26','grain')
    grassStrip(b,x,y+.026,z,w-.35,c-a-.29,33)
    for(let k=0;k<3;k++){
      const h=pick(.25,.41),X=x+side*pick(-.47,.61),Z=z+(k-1)*.77
      shrub(b,X,y+h*.62,Z,.87,h,.64,k%2?'#618839':'#3c683e',1998+j*136+k,12)
    }
    if(j%2===1)tinyFlowers(b,x-.16*side,y+.49,z,.95,1.95,index%3?'#d35766':'#eebf5c',19)
  }
  // One oblique length of stone edging, slightly recessed into the planted run.
  const a=x-w/2*side
  b.beam([a,grade(lo)+.115,lo],[a,grade(hi)+.115,hi],.155,.191,'#74624d')
}

function murals(palette){
  // Four ink washes. They stand for class art on the long wall and contain no photographs.
  return palette.illustration('river-watercolours',1024,512,(g,w,h)=>{
    g.fillStyle='#e9e4d3';g.fillRect(0,0,w,h)
    const r=rng(6399)
    for(let n=0;n<4;n++){
      const u=n%2*512,v=Math.floor(n/2)*256
      g.save();g.translate(u,v);g.beginPath();g.rect(0,0,512,256);g.clip()
      g.fillStyle=n%2?'#f4dfb8':'#b2c9cf';g.fillRect(0,0,512,256)
      g.fillStyle=n%2?'#d37a53':'#eee1c7';g.beginPath();g.arc(r(147,382),49,23,0,TAU);g.fill()
      for(let i=0;i<5;i++){
        g.fillStyle=['#9bb0a8','#809499','#647f82','#4c666b','#304d53'][i]
        const start=r(0,8)
        g.beginPath();g.moveTo(0,250)
        for(let x=0;x<536;x+=13)g.lineTo(x,79+i*25+Math.sin(start+x*.013)*27+Math.cos(x*.04+i*1.51)*16+r(-7,7))
        g.lineTo(520,250);g.fill()
      }
      g.fillStyle='#c7d0c6';g.fillRect(0,192,512,65)
      for(let i=0;i<18;i++){
        const x=r(14,478),y=r(130,177)
        g.fillStyle=i%2?'#394f57':'#596366';g.fillRect(x,y,r(9,31),193-y)
      }
      g.strokeStyle='#a65c44';g.lineWidth=7
      g.beginPath();g.moveTo(41,203);g.bezierCurveTo(169,117,323,108,442,200);g.stroke()
      g.fillStyle='#9b5241';g.fillRect(0,172,512,6)
      for(let i=0;i<140;i++){
        g.fillStyle=i%2?'#798d8759':'#f8e7c5a0';g.fillRect(r(0,512),r(196,256),r(2,57),r(.5,4))
      }
      g.restore()
    }
  })
}
function memoryWall(b){
  const art=murals(b.palette)
  for(const [x,z,length] of memoryPanels){
    const n=Math.round(length/3.64),d=length/n
    for(let i=0;i<n;i++){
      const v=z+(i+.5)*d-length/2
      const h=grade(v)
      b.box(x,h+1.044,v,.425,3.31,d,'#dddac6','grain')
      b.box(x,h+.23,v,.52,1.03,d,'#6f6556','base')
      b.box(x,h+2.67,v,.67,.132,d+.035,'#736b59','grain')
      b.box(x,h+2.786,v,.56,.126,d+.07,'#4b524c','base')
      b.box(x,h+1.582,v,.506,1.51,d-.52,'#a8a393','grain')
      b.panel(x-.266,h+1.582,v,d-.615,1.411,'#f2ede7',art,-PI/2,rectUV(.492,.486,i%2*.5+.004,Math.floor(i%4/2)*.5+.007))
      b.box(x,h+1.247,v-d/2,.62,3.456,.214,'#c6bda8','stone')
      b.box(x,h+2.962,v-d/2,.71,.14,.31,'#5f625b','grain')
    }
  }
}
function escarpment(b){
  const r=rng(19676)
  for(const s of [-1,1]){
    const x=s<0?-26.97:-3.83
    for(const [a,d] of [[-98,14.7],[-78,21.7],[-51,8.2]]){
      const n=Math.ceil(d/3.77)
      for(let i=0;i<n;i++){
        const z=a+(i+.5)*d/n,head=grade(z-d/n*.5)+r(1.35,1.84)+(s<0?1.2:0)
        b.box(x,head-2.59,z,s<0?4.98:7.4,5.18,d/n,'#847b6e','base',{shade:[.61,.66,.96,1.03]})
        b.box(x,head,z,s<0?5.08:7.55,.168,d/n-.015,'#b4a389','grain')
        b.floor(x,head+.09,z,s<0?4.86:7.24,d/n-.2,'#546337','grain')
        const crownX=x+r(-.31,.57)*s
        if(i%2===0)tree(b,crownX,head,z,r(5.14,7.69)+(s>0?1:0),r(6.67,9.03),i%3?'banyan':'fresh',Math.round(900-z*5+s),0)
        for(let j=0;j<3;j++)shrub(b,x-s*r(.8,2.45),head+.37,z+(j-1)*1.14,r(.81,1.4),r(.6,1.14),1.1,r()>.45?'#3e6535':'#778533',Math.round(z*100+j),12)
      }
    }
  }
  // The street corner and the first shade trees bound the turn around the motto wall.
  for(let i=0;i<4;i++){
    const z=-27.87-3.8*i
    b.box(-24.36,.669,z,4.66,1.34,3.79,'#887a66','base')
    b.box(-24.36,1.378,z,4.85,.141,3.76,'#cbba9b','grain')
    for(let j=0;j<2;j++)shrub(b,-24.26+r(-.71,.87),1.97,z+j*1.53,1.85,1.3,1.59,'#476932',i*53+j,15)
    if(i%2<1)tree(b,-24.41,1.41,z,7.19,8.97,'banyan',672+i)
  }
}

export function buildSlope(arrival){
  const b=arrival.fork('梧桐大道')
  paving(b)
  memoryWall(b)
  escarpment(b)
  slopeBeds.forEach((item,i)=>plantedBed(b,item,i))
  const random=rng(18026)
  for(const [i,[x,z]] of slopeStems.entries()){
    const h=grade(z)+.5
    const rise=clamp((-z-48)/47)
    const tint=.044+.48*rise
    planeTree(b,x+random(-.211,.26),h,z,random(6.16,7.81)+3.02*rise,random(3.76,5.51),2608+i,random(.52,1.45)*tint)
    if(i%3===1)lamp(b,x+(x< -16?.92:-.93),h,z+1.23,x<-16?1:-1)
  }
  for(const [x,z,s] of slopeSeats)bench(b,x,grade(z),z,s*PI/2)
  for(let i=0;i<(b.palette.low?214:468);i++){
    const s=random()<.5?-1:1
    const x=-15.94+s*4.81*(1-Math.pow(random(),2)),z=random(-98.7,-41.9)
    leafScatter(b,x,grade(z)+.049,z,random(0,TAU),random(.052,.139),i%3===0?'#b67838':'#d9af65')
  }
}
