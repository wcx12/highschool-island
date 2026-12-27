import {autumnGrove} from './jingyuan-trees.js'
import {jia,yi,yiTrees} from './jingyuan-plan.js'
import {PI,rng,TAU} from './math.js'
import {shade,rectUV} from './mesh.js'
import {stoneTex} from './paint.js'
import {tree,shrub} from './trees.js'

const stone='#e3d8ca',cream='#f7e7d0',shadow='#957e67',plinth='#544b48',slate='#354254'
function railingMat(palette){
  return palette.illustration('terrace-rail',512,128,(g,w,h)=>{
    const line=(x,y,W,H)=>{
      g.fillStyle='#4c443d';g.fillRect(x,y,W,H)
      g.fillStyle='#f3eee0';g.fillRect(x+.33,y+.33,Math.max(1,W*.27),H*.46)
    }
    for(let j=0;j<=24;j++)line(Math.round(w*j/24)-1,0,j%6===0?6:3,h)
    for(const y of [0,16,121])line(0,y,w,7)
  },{double:true})
}
function finMat(pal){
  return pal.illustration('vertical-shade',198,640,(g,w,h)=>{
    const r=rng(1872)
    for(let i=0;i<14;i++){
      const t=i*h/14
      const grad=g.createLinearGradient(0,t,0,t+h/14)
      grad.addColorStop(0,'#514235')
      grad.addColorStop(.24,'#917456')
      grad.addColorStop(.9,r()<.5?'#dbc29b':'#c0a480')
      grad.addColorStop(1,'#ffe3a8')
      g.fillStyle=grad;g.fillRect(0,t,w,h/14+1)
    }
    for(let i=0;i<2;i++){
      g.fillStyle='#5c4330';g.fillRect(i*(w-6),0,6,h)
    }
  })
}
// Dark opaque panes hold painted sky reflections. No interior is modelled.
function backPlane(b,center,width,depth,height,z=-1.61){
  b.box(center,height/2-.14,z-depth/2,width,height-.29,depth,'#8f8372','stone')
  b.box(center,.56,z-.5,width+.09,1.21,depth+.49,plinth,'grain')
  for(let i=0;i<Math.floor(width/5);i++){
    const x=center-width/2+2.5+i*5
    b.box(x,height*.46,z-depth-.06,1.61,height*.86,.28,'#ac9b83','stone')
    b.panel(x,height*.46,z-depth-.211,.85,height*.77,'#52473f','grain',PI)
  }
}
function word(b,text,x,y,z,s,ink,span=s){
  const label=b.palette.label(text,{ink,shadow:true,style:'kai',weight:400})
  b.panel(x,y,z,span*1.19,s*1.22,'#ffffff',label)
}
function wingYi(root){
  const {dim:d,base}=yi
  const h=d.floor,y0=d.base,w=d.span,total=w*7,cap=y0+7*h+d.mantle
  const b=root.fork('静远楼乙 · 方框',base,PI)
  b.palette.tile('chalk-grid',stoneTex({cols:4,rows:5,seam:3.8,shift:8,noise:16}),3.94,3.99)
  const shadePanel=finMat(b.palette),rail=railingMat(b.palette)
  backPlane(b,0,total,11.54,cap+.68,-1.78)
  b.box(0,y0/2,-.479,total,y0,.91,plinth,'grain')
  b.box(0,y0-.08,-.18,total+.13,.22,.66,'#6d6056','metal')
  b.box(0,cap+d.canopy-.43,-6.14,total+.86,.86,12.86,slate,'metal')
  b.box(0,cap+d.canopy-.11,.226,total+1,.19,.25,'#788286','raised')
  b.box(0,cap-.7,-.52,total,1.18,1.36,stone,'chalk-grid')
  for(let i=0;i<8;i++){
    const y=y0+i*h
    b.box(0,y-.196,-1.318,total,.393,1.11,stone,'grain')
    b.box(0,y-.29,-.751,total,.11,.055,shadow,'plain')
  }
  for(let m=-3;m<=3;m++){
    const x=m*w
    for(let i=0;i<7;i++){
      const y=y0+i*h
      b.panel(x,y+1.46,-1.758,d.inner+.16,2.73,shade('#6c7980',i%2?.74:.88),'window')
      b.panel(x,y+.537,-.751,d.inner+.12,1.012,'#e3ddd2',rail)
      b.box(x,y+1.05,-.74,d.inner+.12,.075,.096,'#514236','metal')
      b.panel(x,y+h/2,-d.inset,d.slot,h,'#f2eddf',shadePanel)
      for(const sign of [-1,1]){
        b.box(x+sign*1.8,y+1.45,-1.702,.091,h,.134,'#61574b')
      }
    }
    const side=m%2===0
    for(const sign of [-1,1]){
      const X=x+sign*(d.slot*.5+.097)
      b.box(X,y0+3.5*h,-d.inset-.29,.199,7*h,.78,'#c79668','grain')
      b.box(X-.048,y0+3.5*h,-d.inset+.104,.048,7*h,.024,'#e6c69e','raised')
    }
    b.box(x,cap+.34,-.764,.28,d.canopy,.48,slate,'metal')
    if(!side){
      b.box(x,cap-2.36,-.147,1.79,1.049,.83,stone,'grain')
      b.box(x,cap-2.84,.07,1.97,.211,.64,shadow,'ceramic')
      continue
    }
    const clear=d.inner,wide=d.outer
    for(const s of [-1,1]){
      const X=x+s*(clear+wide)/4,pier=(wide-clear)/2
      b.box(X,(cap+y0)/2,-.856,pier,cap-y0,1.712,stone,'chalk-grid')
      b.box(X,y0+.18,-.857,pier+.28,.36,1.883,shadow,'base')
      for(const [offset,width,depth,color] of [[-.05,.233,.17,'#bca58f'],[-.285,.20,.239,'#88745e'],[-.603,.22,.18,'#f6e6cf']]){
        b.box(x+s*(wide/2+offset),cap*.49+.73,depth*.5,width,cap-y0-.06,depth,color,'grain')
      }
      for(const off of [.45,2.21])b.box(x+s*(clear/2+off),cap-4.98,.094,.32,1.62,.198,'#76634f','raised')
      b.box(x+s*(clear/2-.038),cap*.48-.16,.043,.216,cap-y0-2.94,.212,'#bbab92','grain')
      b.box(x+s*(clear/2-.14),cap*.48-.14,-.537,.13,cap-y0-3.23,1.32,'#806e61','grain')
    }
    b.box(x,cap-d.mantle/2,-.76,clear+.03,d.mantle,1.52,stone,'chalk-grid')
    for(const [offset,width,depth,color] of [[.043,.223,.173,'#c7b39a'],[.269,.21,.234,'#836953'],[.571,.243,.20,cream]]){
      b.box(x,cap-offset,depth/2,wide-2*offset,width,depth,color,'grain')
    }
    b.box(x,cap-d.mantle+.106,.135,clear+.34,.21,.18,'#b29b80','grain')
    for(const i of [2,5]){
      const y=y0+i*h
      b.box(x,y-d.head/2,-.59,clear+.02,d.head,1.471,cream,'stone')
      b.box(x,y-.147,.178,clear+.17,.18,.232,'#e4ceb0','grain')
      b.box(x,y-d.head+.135,.128,clear+.21,.19,.171,'#ad9678','grain')
    }
  }
  for(const [i,c] of [...'静远楼'].entries())word(b,c,-2.23+1.75*i,cap-2.15,.103,1.51,'#4b443e')
  word(b,'乙',2.69,cap-2.25,.108,1.03,'#4b443e')
  b.contact(0,.006,1.03,total+3.48,6.11,1,true)
  b.box(0,.98,2.38,total,.32,.131,'#383630','raised')
  for(let i=-6;i<=6;i++)b.panel(i*4.19,.613,2.38,4.18,1.153,'#564d48',rail)
  for(let i=-13;i<=13;i++)b.box(i*2.083,.63,2.38,.085,1.22,.119,'#382e29')
  for(const [i,[x,z]] of yiTrees.entries()){
    b.box(x,.272,z,4.08,.532,2.22,'#71685c','grain')
    b.box(x,.518,z,4.17,.113,2.28,'#aca08e','grain')
    b.floor(x,.589,z,3.85,2.05,'#5d6324','grain')
    b.contact(x,0,z,5.64,3.62,.92,true)
    const rand=rng(194+i)
    b.post(x,z,.51,3.56,.124,'#423631','bark',7,.08)
    b.post(x,z,.48,1.74,.131,'#d4d4c5','grain',7,.123)
    for(let j=0;j<7;j++){
      const a=j*TAU/7,X=x+1.46*Math.sin(a),Z=z+1.21*Math.cos(a)
      b.tube([x,2.27,z],[X,4.59,Z],.096,.026,'#4c3928','bark',5)
      shrub(b,X,5.33+rand(-.16,.16),Z,1.84,1.48,1.63,'#40594a',171+i*32+j,69)
      shrub(b,x+rand(-1.46,1.47),.789,z+rand(-.7,.7),.65,.379,.52,j%2?'#6d8d32':'#91a337',8311+i*21+j,11)
    }
    shrub(b,x,5.81,z,2.52,1.39,2.17,'#445c49',220+i,82)
  }
}

function wingJia(root){
  const {dim:d,base}=jia,lo=d.lower
  const b=root.fork('静远楼甲 · 转角',base,PI)
  const w=d.wall,a=d.cut,n=5
  const bay=i=>w+d.lead+i*d.span,end=bay(n)+1.78
  const cap=lo+d.capY,band=lo+d.bandY
  const back=10.29
  const rail=railingMat(b.palette)
  const mat='base',clad='#dbd9d5',snow='#ddd8d2',blue='#414f66'
  // Walk along the visible chamfer. The return and the roof depth are interpreted.
  function course(y,H,reach,col,material,full=false){
    const points=[[-a-reach,-back],[-a-reach,-a],[0,reach],[full?end+reach:w,reach]]
    const top=y+H
    for(let i=1;i<points.length;i++){
      const [ax,az]=points[i-1],[bx,bz]=points[i]
      const length=Math.hypot(ax-bx,az-bz)
      b.quad([ax,y,az],[bx,y,bz],[bx,top,bz],[ax,top,az],col,material,rectUV(length,H,0,y))
      if(reach>0)b.quad([ax,y,az],[ax+.37,y,az-.51],[bx+.37,y,bz-.51],[bx,y,bz],shade(col,.68),material)
    }
    const x=points.at(-1)[0]
    points.push([x,-back])
    const middle=[(x-a)*.5,top,-back*.46]
    for(let i=0;i<points.length;i++){
      const [ax,az]=points[i],[bx,bz]=points[(i+1)%points.length]
      b.quad(middle,[ax,top,az],[bx,top,bz],[bx,top,bz],shade(col,.92),material)
    }
  }
  backPlane(b,(w+end)*.5,end-w,back-1.83,cap-.22,-1.83)
  course(0,band,0,clad,mat)
  course(band,cap-band,0,blue,'base')
  b.box(-a+.349,cap*.49,-a-4.306,.68,cap*.98,8.6,'#ab9d8a','base')
  b.box(.033,cap*.49,-back+.09,6.198,cap*.98,.47,'#b8ae9f','base')
  b.box(w-.146,band/2,-2.915,.319,band,5.815,snow,'stone')
  b.box(w-.137,band+(cap-band)/2,-2.915,.303,cap-band,5.815,blue,'base')
  for(const [rise,H,reach,color] of [[-.18,.22,.172,'#c7baaa'],[.04,.121,.206,'#b3a192'],[.161,.213,.13,'#d6cdbf'],[.374,.342,.174,'#eee3d3']]){
    course(band+rise,H,reach,color,'grain')
  }
  course(cap-.923,.83,d.canopy,blue,'metal',true)
  course(cap-.093,.132,d.canopy+.072,'#9ba8b3','raised',true)
  b.box((end+w)/2,cap-.564,-back*.5,end-w,.83,back,blue,'metal')
  for(let i=-3;i<=6;i++){
    const y=lo+i*d.floor
    const col=i<5?clad:blue
    const x=-a-.019,z=-a-d.sideZ,H=d.sideH,Y=y+d.sill+H/2
    b.panel(x,Y,z,d.window,H,'#779097','window',-PI/2)
    for(let j=0;j<=6;j++)b.box(x-.023,Y,z+d.window*(j/6-.5),.037,H,.046,'#c2caca','raised')
    b.box(x-.027,Y+.052,z,.033,.064,d.window,'#ede5de','raised')
    const color=i>=6?blue:snow
    b.box((w+end)*.5,y+d.rim*.5,-.945,end-w,d.rim,2.105,color,'stone')
    for(const [t,deep,height,c] of [[.76,.138,.064,'#806e60'],[.93,.164,.08,'#9d938a'],[.64,.17,.062,color]]){
      b.box((w+end)*.5,y+d.rim*t,deep,end-w,height,.079,c,'grain')
    }
    for(let j=-1;j<=n;j++){
      const left=j<0?w:bay(j)+.24,right=j===n?end:bay(j+1)-.24
      const mid=(left+right)/2,width=right-left
      b.panel(mid,y+d.rim+.468,.037,width,.969,'#a7a7a7',rail)
      b.box(mid,y+d.rim+.933,.039,width,.05,.07,'#444247','metal')
      b.box(mid,y+d.rim+.075,.04,width,.089,.076,'#c3bca9','metal')
      b.panel(mid,y+d.rim+1.13,-1.81,width-.431,1.57,i<5?'#8a989c':'#47586c','window')
      if(j>=0&&j<n){
        b.box(mid,y+d.rim+1.13,-1.744,.093,1.695,.109,'#c5bdb2','grain')
        b.box(mid,y+2.861,-1.731,width-.37,.258,.196,'#99918a','plain')
      }
    }
  }
  for(let j=0;j<=n;j++){
    const x=bay(j)
    for(const [start,h,col] of [[0,band,snow],[band,cap-band,blue]]){
      b.box(x,start+h/2,-.824,.674,h,2.09,col,j===n?'base':'stone')
      for(const s of [-1,1])b.box(x+s*.269,start+h/2,.24,.084,h,.116,shade(col,.81),'grain')
    }
    b.box(x,band+.095,-.811,.875,.794,2.317,'#d0c9bb','base')
  }
  b.box(end-.111,cap/2,-.99,.43,cap,2.164,'#ccc0ad','stone')
  b.box((w+end)*.5,1.364,-.173,end-w,2.724,.63,'#7a6c5e','base')
  for(const [i,c] of [...'静远楼甲'].entries()){
    const y=d.letterY-d.spacing*(i===3?2.873:i)
    word(b,c,d.letterX,y,.053,i===3?.605:1.19,'#354267')
  }
  b.contact((end-a)/2,.004,.72,end+a+3.32,6.422,.92,true)
  // A low, cool-toned return partially visible at the left edge.
  b.box(-5.47,6.234,-4.422,4.91,12.47,5.7,'#657895','stone')
  b.box(-5.47,12.21,-4.41,5.42,.41,6.26,'#3e485a','metal')
  b.box(-5.47,11.316,-4.41,5.12,.16,5.86,'#3a4859','metal')
}

export function courtyard(root){wingYi(root);wingJia(root);return autumnGrove(root)}
