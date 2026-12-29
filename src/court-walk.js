import {PI,rng,TAU} from './math.js'
import {high} from './district.js'
import {rectUV,shade,blend} from './mesh.js'
import {shrub,tree,card} from './trees.js'
import {courtAxis,courtBeds,courtSeats,archDepth,archHalf,archOccludes} from './court-link.js'
import {buildStoneArch} from './stone-arch.js'
import {paperStands} from './court-stands.js'

const dark='#544c45',oldBrick='#ab855d',light='#e4d9bd'
const granite='#a89981',iron='#343934',rim='#c3b39b'
const {x:cx,z:cz}=courtAxis
function walkway(b){
  const pale='#c3bdb1',warm='#af9e87'
  b.floor(0,.023,20,24.44,47.12,pale,'paver',rectUV(22,51))
  b.floor(0,.027,-9.02,25.57,10.6,'#cdbdac','paver',rectUV(25.8,11.5))
  for(const s of [-1,1]){
    for(const [i,m] of [5.41,5.67,7.63,8.099].entries()){
      b.floor(s*m,.038,21.08,i===2?.334:.091,41.32,i===2?warm:'#8f836e','grain')
    }
    for(let j=0;j<17;j++){
      b.floor(s*6.62,.039,1.678+2.39*j,.307,.341,j%3===0?'#947e60':'#9e8c79','grain')
    }
  }
  for(let i=0;i<8;i++){
    const z=1.325+i*5.23
    b.floor(0,.036,z,10.86,.081,'#b2a187','grain')
    for(const k of [-1,1])b.floor(k*2.41,.037,z,1.197,.135,'#a28f71','grain')
  }
  b.contact(0,.042,-.71,20,4.3,.84,true)
}
function seat(b,x,z,s){
  for(const side of [-1,1]){
    const coord=z+side*.86
    b.box(x,.096,coord,.62,.171,.26,dark,'base')
    b.box(x,.331,coord,.44,.339,.196,rim,'stone')
    b.box(x+s*.259,.593,coord,.059,.892,.068,iron,'metal')
    b.box(x,.491,coord,.636,.085,.184,iron,'metal')
  }
  for(let i=-2;i<=2;i++)b.box(x+i*.11,.549,z,.102,.071,2.361,i%2?oldBrick:'#93633b','grain')
  for(let j=0;j<3;j++)b.box(x+s*.245,.727+j*.136,z,.082,.126,2.362,j!==1?'#a87248':'#96673d','grain')
  for(const side of [-1,1])for(let j=0;j<3;j++){
    b.box(x+s*.198,.727+j*.136,z+side*.858,.022,.031,.032,'#575551','metal')
  }
  b.contact(x,.029,z,.978,2.77,.71,true)
}
function planter(b,trees,r,i){
  const {w,h,d,sign:k}=r
  const x=r.x-cx,z=r.z-cz
  b.box(x,h*.5,z,w,h,d,'#8b7b64','base')
  b.box(x,.18,z,w+.084,.126,d+.072,granite,'grain')
  b.box(x,h-.077,z,w+.096,.153,d+.08,rim,'stone')
  b.floor(x,h+.009,z,w-.31,d-.354,'#544730','grain')
  const side=x-k*w*.5
  const rand=rng(860+i)
  for(let j=0;j<5;j++){
    b.box(side-k*.053,.399,z+(j-2)*d/5,.045,.285,d/5-.018,shade(granite,rand(.86,1.085)),'grain')
  }
  const foliage=['#5a7128','#3f6437','#607f49','#4b6b39']
  const n=b.palette.low?6:9
  for(let j=0;j<n;j++){
    const a=.31+rand(0,.55)
    const v=z+((j+.5)/n-.5)*(d-.63)
    shrub(b,side+k*a,rand(.786,.982),v,.48,rand(.396,.721),rand(.49,.76),foliage[(i+j)%4],77+i*18+j,9)
  }
  const height=[10.621,7.67,5.613,3.57,10.29,12.15,9.86,7.83][i]
  const canopy=[7.29,5.29,4.79,3.04,9.13,9.23,8.61,7.77][i]
  const kind=['banyan','fresh','cypress','fresh','deep','fresh','banyan','shade'][i]
  const lateral=i<4?(i===3?1.007:i===2?1.071:.688):.189
  tree(trees,x+k*lateral,.021,z+.089,height+.614,canopy,kind,4722+i,b.palette.low?1:2)
  if(k>0||i===0)tree(trees,x-k*.315,.019,z+rand(-2.61,-2.17),height*.795+.61,canopy*.65,'cypress',8441+i,1)
  // The flowers are a small invented detail on the walk in between exhibitions.
  const nFlowers=b.palette.low?12:26
  for(let j=0;j<nFlowers;j++){
    const tx=side+k*rand(.16,.449),tz=z+rand(.42-d/2,d/2-.44),y=h+rand(.37,.59)
    const ink=rand()>.47?'#d96f65':'#f1ab81'
    const theta=rand(0,TAU),size=rand(.032,.073)
    card(b,[tx,y,tz],[Math.cos(theta)*size,0,Math.sin(theta)*size],[0,size*.88,0],ink,'both',[-k,.45,0])
  }
}
function gardenWall(b){
  // Long right-hand shade and horizontal rails on the edge of the study.
  const x=14.43,z=17.52
  b.box(x,1.301,z,2.1,2.66,34.18,'#b7a788','stone')
  b.box(x,2.69,z,2.285,.182,34.22,light,'grain')
  b.box(x,.183,z,2.196,.383,34.282,dark,'base')
  for(let i=0;i<=10;i++){
    const dz=.54+3.36*i
    b.box(13.347,1.364,dz,.431,2.728,.422,'#d1bfa1','stone')
    b.box(13.347,2.767,dz,.537,.194,.526,light,'stone')
    if(i%2===1){
      b.box(13.317,3.15,dz,.318,.606,.318,iron,'metal')
      b.box(13.317,3.19,dz,.346,.386,.346,'#fbe4b9','lantern')
      b.box(13.317,3.541,dz,.443,.093,.447,iron,'metal')
    }
  }
}
function courtTrees(root){
  const b=root.fork('广场树梢',[cx,high,cz])
  const pick=rng(3449)
  for(let i=0;i<7;i++){
    const x=17.812+pick(-.766,3.66),z=i*5.218-.633
    tree(b,x,0,z,pick(13.18,16.8),pick(8.01,12.4),i%2?'deep':'banyan',42891+i,0)
  }
  for(let i=0;i<3;i++)tree(b,23.4+i*3.523,0,13.86+i*9.98,17.138-i,11.41,'cypress',8243+i,0)
}
function fallenLeaves(b){
  // Scattered flecks of terracotta in the inset ground.
  const rand=rng(3192)
  for(let j=0;j<94;j++){
    const angle=rand(0,PI),d=rand(.046,.12),side=j%2===0?1:-1
    const x=side*rand(6.57,8.17),z=rand(.52,38.81),brown=blend('#9a6329','#cda45b',rand(.1,.92))
    const a=Math.sin(angle)*d,c=Math.cos(angle)*d
    b.quad([x-a,.055,z-c],[x-c*.44,.063,z+a*.44],[x+a,.061,z+c],[x+c*.44,.067,z-a*.44],brown,'both')
  }
}
function cutaway(b){
  // A waist-high cut in the overhead view preserves the corridor edges.
  const center=(.389-archDepth)/2,span=.389+archDepth
  b.floor(0,.048,center,2*archHalf+.016,span+.257,'#9a907d','paver')
  for(const side of [-1,1]){
    const edge=side<0?12.5:15.9
    const x=side*(archHalf+edge)/2,w=edge-archHalf
    b.box(x,.277,center,w,.555,span,'#8c7d66','stone')
    b.box(x,.594,center,w+.056,.1,span+.094,'#e4cda2','grain')
    b.floor(x,.648,center,w-.198,span-.173,'#9c8d78','grain')
    for(const u of [4.21,8.82])for(const v of [.49,-archDepth-.12]){
      b.box(side*u,.328,v,1.141,.659,.639,'#d4c3a5','stone')
      b.box(side*u,.642,v,1.24,.108,.72,'#eeddbc','grain')
    }
    b.contact(x,.04,center,w+.73,span+1.139,.71,true)
  }
}
export function courtWalk(root){
  const arch=root.fork('勖艾广场 · 拱下',[cx,high,cz])
  buildStoneArch(arch)
  const section=root.fork('勖艾广场 · 俯视',[cx,high,cz])
  cutaway(section)
  section.group.visible=false
  const b=root.fork('勖艾广场 · 树下',[cx,high,cz])
  walkway(b)
  const park=b.fork('日常 · 花台与长椅')
  courtBeds.forEach((r,i)=>planter(park,b,r,i))
  for(const [x,z,s] of courtSeats)seat(park,x-cx,z-cz,s)
  gardenWall(b)
  courtTrees(root)
  const shortPark=park.fork('灌木 · 西侧')
  for(let i=0;i<5;i++)shrub(shortPark,-9.28,.897,29.24+i*1.92,.673,.394,.853,'#436a31',92486+i,18)
  fallenLeaves(b)
  const exhibits=paperStands(b)
  function frame(show,p,camera){
    exhibits.visible=show
    park.group.visible=!show
    const hide=!!p&&archOccludes(p,camera.position,high)
    const changed=section.group.visible!==hide
    section.group.visible=hide
    arch.group.visible=!hide
    return changed
  }
  return {frame,get show(){return exhibits.visible},get cut(){return section.group.visible}}
}
