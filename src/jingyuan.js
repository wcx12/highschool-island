import {courtName} from './jingyuan-script.js'
import {autumnGrove} from './jingyuan-trees.js'
import {jia,yi,yiTrees} from './jingyuan-plan.js'
import {PI,rng,TAU} from './math.js'
import {shade,rectUV} from './mesh.js'
import {stoneTex} from './paint.js'
import {shrub} from './trees.js'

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
  courtName(b,'yi')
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
  const mat='base',clad='#d8d4d0',snow='#eee1d9',blue='#385584'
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
  for(const [rise,H,reach,color] of [[-.228,.219,.172,'#c7baaa'],[-.009,.121,.206,'#b3a192'],[.112,.215,.13,'#d6cdbf'],[.327,.342,.174,'#eee3d3']]){
    course(band+rise,H,reach,color,'grain')
  }
  course(cap-.923,.83,d.canopy,blue,'metal',true)
  course(cap-.093,.132,d.canopy+.072,'#9ba8b3','raised',true)
  b.box((end+w)/2,cap-.564,-back*.5,end-w,.83,back,blue,'metal')
  b.box(w-.095,band*.5,.127,.309,band,.261,'#ddd9d1','stone')
  b.box(w+.017,(cap+band)/2,.092,.081,cap-band,.178,'#506994','grain')
  b.box(w-.45,band*.5,.047,.059,band,.092,'#c1bcb4','grain')
  b.box(w-.536,band*.5,.031,.037,band,.058,'#e4dfd6','stone')
  b.box(w-.024,band*.5,.059,.143,band,.155,'#c1b4ab','grain')
  for(let i=-3;i<=6;i++){
    const y=lo+i*d.floor+.087-.007*i
    const x=-a-.019,z=-a-d.sideZ+.048,H=d.sideH,Y=y+d.sill+H/2-.07
    b.panel(x,Y,z,d.window,H,'#526478','window',-PI/2)
    b.box(x-.031,Y+H/2,z,.053,.065,d.window+.138,'#6c625b','grain')
    for(let j=0;j<=6;j++)b.box(x-.023,Y,z+d.window*(j/6-.5),.037,H,.036,'#949bac','raised')
    b.box(x-.027,Y+.052,z,.033,.064,d.window,'#ede5de','raised')
    const color=i>=6?blue:snow
    const L=w+.064,Z=.129
    b.box((L+end)*.5,y+d.rim*.5,-.94,end-L,d.rim,2.138,color,'stone',{mask:31,shade:[1.319,1.319,1.137,1.137]})
    b.quad([L,y,-2.009],[end,y,-2.009],[end,y,Z],[L,y,Z],i<6?'#817364':'#344463','grain',rectUV(end-L,2.138),[0,-1,0],[.53,.53,1.076,1.076])
    for(const [t,deep,height,c] of [[.65,.135,.041,'#644c41'],[.917,.154,.055,'#69544c'],[.598,.17,.044,color]]){
      b.box((w+end)*.5,y+d.rim*t,deep,end-w,height,.079,c,'grain')
    }
    for(let j=-1;j<=n;j++){
      const left=j<0?w:bay(j)+.399,right=j===n?end:bay(j+1)-.425
      const mid=(left+right)/2,width=right-left
      // A returned edge against a thin shadow beneath each projecting slab.
      b.panel(mid,y+d.rim+.452,.045,width,.948,'#a69b93',rail)
      b.box(mid,y+d.rim+.909,.059,width,.051,.076,'#352f37','metal')
      b.box(mid,y+d.rim+.069,.06,width,.061,.078,'#e0dad1','metal')
      b.box(mid,y+d.rim+.792,.06,width,.021,.026,'#7f6854')
      // Layered opaque panes and a muted patch of cloth on the outside.
      // All accents are invented. There is no view into a real room.
      const c=i<5?'#2f485b':'#324358'
      const tint=shade(c,.551+.176*((i*5+26+3*j)%4))
      const z=-1.088
      b.panel(mid,y+1.964,z,width-.127,2.175,tint,'window')
      b.panel(mid,y+1.526,z+.022,width-.173,1.179,
        j<0?'#435563':i>=5?'#506991':'#c3b195','grain',0,null,[1.13,1.26,.52,.624])
      b.panel(mid+.266,y+1.441,z+.041,Math.min(1.476,width*.65),.565,'#32526a','window')
      b.box(mid,y+2.448,z+.047,width-.083,.082,.25,'#514841','grain')
      b.box(mid,y+2.577,z+.05,width-.065,.055,.259,'#737b72','grain')
      b.box(mid+.32,y+1.466,z+.065,.055,1.13,.074,'#594f40','grain')
      b.box(mid,y+2.545,z+.717,width-.101,.025,.053,'#454249','metal')
      if(j<n){
        const swatches=['#20383b','#740c24','#141c29','#21465c','#aab2a8','#263f46','#2c1f1b']
        for(let k=0;k<3;k++){
          const u=(j*7+i*3+26+k*11)%19
          const lime=j<0&&i===2&&k===1
          if(!lime&&(u%4===3||j===-1&&k===0))continue
          const X=lime?4.565:mid+(.308+.271*k-.5)*width+.015*(u-9)
          const top=y+2.549-.001*u,base=y+2.27-.017*u
          const color=lime?'#a7eb11':swatches[u%7]
          const Z=z+.724
          const a=lime?.16:.12,c=lime?.11:.019*Math.sin(u)
          b.quad([X-a-c,base,Z+.034],[X+a-c,base-.035,Z-.025],
            [X+a,top,Z],[X-a,top,Z],color,'both',null,[0,0,1],[1.24,1.04,.394,.827])
          b.quad([X-c,base-.01,Z+.041],[X+a-c,base-.035,Z],
            [X+a,top,Z+.013],[X,top,Z+.019],shade(color,.44),'both',null,[0,0,1])
        }
      }
    }
  }
  for(let j=0;j<=n;j++){
    const x=bay(j)
    for(const [start,h,col] of [[0,band,snow],[band,cap-band,blue]]){
      b.box(x,start+h/2,-.824,1.026,h,2.09,col,j===n?'base':'stone',{mask:55})
      const left=x-.513
      b.quad([left,start,-1.869],[left,start,.221],[left,start+h,.221],[left,start+h,-1.869],
        col,'base',rectUV(2.09,h),[-1,0,0],[.261,1.138,1.089,.29])
      for(const s of [-1,1]){
        b.box(x+s*.162,start+h/2,.242,.042,h,.116,shade(col,.341),'grain')
        b.box(x+s*.365,start+h/2,.139,.326,h,.22,col,'base')
        b.box(x+s*.533,start+h/2,.16,.051,h,.202,shade(col,.857),'grain')
      }
    }
    b.box(x,band+.095,-.811,1.155,.794,2.317,'#d0c9bb','base')
  }
  b.box(end-.111,cap/2,-.99,.43,cap,2.164,'#ccc0ad','stone')
  b.box((w+end)*.5,1.364,-.173,end-w,2.724,.63,'#7a6c5e','base')
  courtName(b,'jia')
  b.contact((end-a)/2,.004,.72,end+a+3.32,6.422,.92,true)
  // Only the lip and a narrow patch of slate blue appear beyond the leaves.
  // Complete it as a shallow volume, without inventing a connecting corridor.
  b.box(-5.592,7.439,-1.352,4.894,14.878,5.72,'#4574b1','base')
  b.box(-5.532,15.198,-1.093,5.46,.302,6.186,'#283d61','metal')
  b.box(-5.578,14.909,-1.182,5.162,.191,5.853,'#3a5070','grain')
  b.box(-5.553,14.394,-1.135,5.166,.121,5.725,'#334667','metal')
  b.box(-5.568,15.367,-1.094,5.54,.058,6.247,'#5f7392','raised')
  for(let i=0;i<5;i++){
    const x=-3.187-i*1.114
    b.box(x,7.19,1.524,.025,14.276,.018,'#314e79','grain')
  }
  for(let i=0;i<18;i++)b.box(-5.587,.323+.791*i,1.522,4.894,.014,.023,'#395980','grain')
  b.box(-1.947,6.897,-.983,2.242,13.795,2.053,'#c1b9a6','stone')
  b.box(-1.98,13.827,-.927,2.44,.129,2.111,'#a8a39c','grain')
  b.box(-1.932,13.673,-.908,2.202,.115,2.123,'#797063','grain')
}

export function courtyard(root){wingYi(root);wingJia(root);return autumnGrove(root)}
