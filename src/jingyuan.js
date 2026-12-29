import {courtName} from './jingyuan-script.js'
import {autumnGrove} from './jingyuan-trees.js'
import {jia} from './jingyuan-plan.js'
import {railingMat,backPlane} from './jingyuan-stone.js'
import {wingYi} from './jingyuan-yi.js'
import {PI} from './math.js'
import {shade,rectUV} from './mesh.js'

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

export function courtyard(root){
  const {shade,easel}=wingYi(root)
  wingJia(root)
  const tint=autumnGrove(root)
  function update(key,painting,refresh){
    tint(key==='bodhi'||key==='drizzle')
    easel.update(painting,refresh)
    return shade(key==='yi')
  }
  return {update,dispose:easel.dispose}
}
