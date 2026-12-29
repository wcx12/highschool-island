import {PI,rng} from './math.js'
import {shelves as d,porch} from './library-plan.js'
import {high} from './district.js'
import {shade,rectUV} from './mesh.js'
import {shrub} from './trees.js'
import {readingTree} from './library-garden.js'
import {windowBay,defineBookGlass,bayUV,definePorchShade,shadeBed} from './library-glass.js'
import {libraryName} from './library-script.js'
import {stoneTex} from './paint.js'
const cream='#d9cabc',dark='#796555',warm='#e3d2c1',iron='#2e271f',base='#483e38'
const pale='library-tile'
function openings(b){
  const z=-d.deep,w=d.axis,h=d.level,depth=11.7
  b.box(0,d.high/2,z-depth/2-.452,d.cheek*2,d.high,depth,'#a9866d',pale)
  b.box(0,1.119,z-depth/2-.43,d.cheek*2+.17,2.24,depth+.16,base,'base')
  // A stepped rim projects just beyond the attic. Its shadow is visible
  // above the repeated vertical fins in the oblique autumn photograph.
  b.box(0,d.high-.267,z-depth/2-.48,d.cheek*2+.35,.532,depth+.2,'#473930','metal')
  b.box(0,20.934,z-.049,d.cheek*2+.88,.291,1.726,'#44362c','metal')
  b.box(0,20.738,z-.062,d.cheek*2+.75,.109,1.61,'#ad9980','grain')
  b.box(0,20.591,z-.063,d.cheek*2+.59,.212,1.36,'#604d41','grain')
  b.box(0,19.577,z-.381,d.cheek*2.08,1.942,.412,'#423932','grain')
  for(const s of [-1,1]){
    // The outer bays step forward above a continuous dark stringcourse.
    // Behind it the unobserved flank is kept within the old walk boundary.
    b.box(s*12.29,11.678,z-depth/2+.641,2.416,14.734,depth+2.359,cream,pale)
    b.box(s*11.178,11.674,-1.785,.121,14.721,.085,'#96795f','grain')
    b.box(s*11.255,11.669,-1.785,.058,14.701,.076,'#c7a783','grain')
    b.box(s*12.275,2.174,z-depth/2-.01,2.52,4.379,depth+.063,base,'base')
    b.box(s*11.703,1.965,z-1.54,1.32,3.94,6.942,base,'grain')
    b.box(s*11.809,1.696,z+.528,1.118,3.402,3.82,'#43372f','base')
    for(let j=0;j<5;j++){
      b.box(s*(d.cheek-1.1-j*3.6),d.high*.54,z-depth-.45,2.01,d.high*.846,.129,'#a38d71','grain')
    }
    b.box(s*10.18,1.676,z+1.347,1.854,3.351,1.018,'#18191d','window')
    for(const dx of [9.13,9.58,10.788])b.box(s*dx,1.682,z+1.886,.081,3.368,.165,iron,'metal')
    b.box(s*10.139,2.46,z+1.932,2.016,.114,.112,iron,'metal')
    b.box(s*10.995,1.706,-1.557,1.63,3.43,1.931,'#493e34','base')
    b.box(s*10.995,.161,-1.561,1.701,.322,1.994,base,'grain')
    lamp(b,s*10.805,2.404,-.508)
    if(s>0){
      b.box(12.113,1.679,-.761,.54,3.37,2.061,'#493a2c','base')
      b.box(11.661,11.67,-.858,1.137,14.711,3.286,cream,pale)
      b.box(11.844,3.838,-.862,.962,.956,3.294,base,'grain')
      b.box(11.78,4.296,-.845,1.139,.106,3.428,'#927860','grain')
    }
    // Carry the stone band around the return and over the short pier.
    for(const [x,X,Z] of [[13.538,11.054,-1.697],[11.066,8.424,.071]]){
      const mid=s*(x+X)*.5
      for(const [y,h,r,col] of [[3.358,.105,.015,'#312720'],[3.463,.177,.061,'#77675c'],
          [3.64,.389,.002,'#4a4039'],[4.029,.168,.045,'#302822'],[4.197,.145,.078,'#716356']]){
        b.box(mid,y+h*.5,(Z+z-.45+r)/2,x-X+r*2,h,Z-z+.45+r,col,'grain')
      }
    }
  }
  for(let i=-3;i<=3;i++){
    const x=i*w,W=d.pier
    b.box(x,9.35,z-.137,W,18.7,.738,cream,pale)
    b.box(x,9.322,z+.274,W*.232,18.644,.184,warm,'grain')
    for(const s of [-1,1]){
      b.box(x+s*W*.396,9.315,z+.243,.126,18.63,.217,'#bcaa99','grain')
      b.box(x+s*W*.174,9.311,z+.253,.06,18.622,.124,'#9a8472','grain')
    }
  }
  for(let i=-3;i<3;i++){
    const x=(i+.5)*w,W=w-d.pier
    for(let j=0;j<4;j++){
      const top=d.floor1+j*h+d.ledge
      const span=h-d.mouth
      b.box(x,top-span*.5+.117,z-.11,W+.044,span-.234,.81,'#d6c3ac',pale,{shade:[.822,.829,1,1]})
      b.box(x,top-.103,z+.213,W,.206,.247,'#977e66','grain')
      b.box(x,top-.019,z+.251,W,.077,.388,warm,'grain')
      b.box(x,top-span+.385,z+.105,W,.271,.578,'#af8c68','grain')
      b.box(x,top-span+.241,z+.087,W,.148,.621,'#795b3f','grain')
      b.box(x,top-span+.107,z-.208,W,.194,.469,'#735438','grain')
      windowBay(b,x,top,z,W,d.mouth,i,j,iron)
    }
    b.panel(x,1.66,z+.046,W,3.41,'#e9d8c3','book-glass',0,bayUV(i,-1))
    b.box(x,.172,z+.061,W+.082,.371,.126,'#473727','metal')
    for(let k=-1;k<=1;k++)b.box(x+k*W*.48,1.71,z+.151,.104,3.43,.13,iron,'metal')
    b.box(x,2.609,z+.14,W,.127,.118,iron,'metal')
    b.box(x,3.237,z+.091,W,.167,.181,'#34271e','grain')
    b.box(x,.284,z+.121,W,.358,.127,base,'metal')
  }
  // The return of the balustrade is visible between the first two
  // shafts. Extend the stone from the window plane out to that return.
  const span=4*d.axis+1.632
  for(const [y,h,out,extra,col,tile]of [[3.931,1.011,0,0,cream,pale],
    [4.433,.211,.136,.077,warm,'grain'],[4.291,.07,.036,.024,'#ac8d71','grain'],
    [3.577,.172,.048,.043,'#e0c2a3','grain'],[3.449,.129,.086,.102,'#d9b892','grain'],
    [3.331,.107,.071,.051,'#866443','grain']]){
    const front=out-d.balcony,W=span+extra
    b.box(0,y,(front+z)/2,W,h,front-z,col,tile,{mask:62})
    // Soft occlusion where each horizontal course returns against the
    // shaft. Match the tile phase across all four bays and the two ends.
    const edge=y>3.875?1.482:1.391
    const cuts=[[-W/2,.66]]
    for(let i=-2;i<=1;i++){
      const a=i*d.axis
      cuts.push([a+.625,.382],[a+edge,.492],[a+edge+.217,.952],[a+d.axis-.635,1])
    }
    cuts.push([W/2,.86])
    for(let i=1;i<cuts.length;i++){
      const [a,A]=cuts[i-1],[c,C]=cuts[i]
      b.panel((a+c)/2,y,front,c-a,h,col,tile,0,rectUV(c-a,h,a+W/2),[A,C,C,A])
    }
  }
  b.box(0,18.464,z-.059,d.cheek*2,1.349,1.019,cream,pale)
  b.box(0,19.098,z-.015,d.cheek*2+.108,.244,1.173,warm,'grain')
  b.box(0,18.878,z-.085,d.cheek*2,.156,1.152,'#ba9f83','grain')
  for(let i=0;i<=14;i++)b.box(-11.29+i*1.615,19.776,z-.127,.136,1.565,.36,'#715848','plain')
  b.box(0,19.78,z-.17,22.83,1.563,.062,'#6f7676','window')
}
function lamp(b,x,y,z){
  const bronze='#60482f'
  b.box(x,y,z,.176,.784,.158,'#503926','metal')
  // Broad amber glass above and below the crossbar, framed on three sides.
  // The front of the glass shares the same evening light as the sides.
  b.box(x,y,z+.126,.234,.716,.213,'#ffe5ae','lantern',{mask:10})
  b.box(x,y,z+.126,.234,.716,.213,'#bdab98','lantern',{mask:1})
  b.box(x,y,z+.236,.023,.684,.024,'#a48b5e','metal')
  for(const s of [-1,1]){
    b.box(x+s*.058,y,z+.234,.008,.64,.019,'#c49b5e','metal')
    b.box(x+s*.119,y,z+.237,.023,.851,.036,'#604730','metal')
    b.box(x+s*.116,y,z+.073,.021,.843,.036,bronze,'metal')
  }
  for(const level of [-.419,-.379,0,.379,.419]){
    const end=Math.abs(level)>.4
    b.box(x,y+level,z+.121,end?.325:.277,end?.07:.044,.292,end?bronze:'#907759','metal')
  }
}
function pier(b,x){
  b.box(x,d.base/2,-.639,d.boot,d.base,1.43,base,'base',{shade:[.87,.94,.715,.825]})
  for(const [Y,W,H] of [[0,.056,.11],[.151,.017,.127],[d.base-.2,.016,.041],[d.base-.127,.031,.045],[d.base-.078,.05,.111]]){
    b.box(x,Y+H/2,-.639,d.boot+2*W,H,1.423+2*W,shade(base,H>.08?1.26:.66),'grain')
  }
  // A shallow inset between the pedestal mouldings, with a lit bottom lip.
  b.box(x,.921,.084,1.038,.611,.016,'#514238','grain')
  for(const side of [-1,1]){
    b.box(x+.516*side,.922,.103,.039,.675,.048,side<0?'#443329':'#9a7c63','grain')
    b.box(x,.923+.317*side,.103,1.057,.046,.052,side>0?'#382c25':'#8c6e54','grain')
  }
  const h=d.shaft-d.base
  b.box(x,d.base+h/2,-.634,d.width,h,1.268,cream,pale,{u:.094,v:.308,mask:53,shade:[.969,.982,.806,.843]})
  // The recessed sides under the balcony catch less reflected light than
  // the outer corners. Carry the stone courses around the return.
  for(const sign of [-1,1]){
    const X=x+sign*d.width*.5
    const layer=(a,c,r,s,t,u)=>{
      const v=.308+a-d.base
      const points=[[X,a,-1.268],[X,a,0],[X,c,0],[X,c,-1.268]]
      const brightness=[r,s,t,u]
      if(sign>0){points.reverse();brightness.reverse()}
      b.quad(...points,'#caa884',pale,rectUV(1.268,sign>0?a-c:c-a,.084,sign>0?v+c-a:v),[sign,0,0],brightness)
    }
    layer(d.base,3.344,.29,.652,.593,.195)
    layer(3.344,3.606,.195,.593,.456,.279)
    layer(3.606,4.667,.279,.456,1.034,.442)
    layer(4.667,d.shaft,.442,1.034,.657,.28)
  }
  const hw=d.width*.283,t=d.shaft-.501,l=d.base+.273
  for(const sign of [-1,1]){
    b.box(x+sign*hw,(t+l)/2-.038,.01,.056,t-l-.101,.026,sign<0?'#503a2a':'#d7c2a8')
    b.box(x+sign*(hw-.031),(t+l)/2-.047,.022,.02,t-l-.119,.032,'#e1caac')
    b.box(x+sign*(hw-.069),t-.05,.007,.173,.056,.026,dark)
    b.box(x+sign*(hw-.139),t+.007,.007,.052,.11,.026,dark)
    b.box(x+sign*(hw-.119),l-.083,.009,.063,.063,.031,'#715139')
  }
  b.box(x,t+.033,.007,hw*2-.23,.046,.034,dark)
  for(const [Y,h,w] of [[d.shaft,.117,.067],[d.shaft+.117,.151,.125],[d.shaft+.268,.348,.189]]){
    b.box(x,Y+h*.5,-.634,d.width+w*2,h,1.268+w*2,Y===d.shaft?'#ac8c73':warm,'grain')
  }
  lamp(b,x,d.lamp,.087)
  b.panel(x,d.lamp,.001,d.width-.016,3.12,'#ffbd6e','book-wash')
  b.floor(x,.026,2.209,5.63,4.408,'#99663a','book-wash')
}
function pergola(b){
  const width=4*d.axis+d.width+2*d.over,Y=d.canopy,h=d.plate,H=d.hang
  const back=-.671
  b.box(0,Y+h*.5,(H+back)/2,width,h,H-back,'#decfbe',pale,{u:.531,v:.023,shade:[1,1,.913,.913]})
  b.box(0,Y+.197,(back-d.deep)/2,width-.333,.391,back+d.deep+.013,'#ceb198',pale)
  for(const [y,rise,extension,col] of [[0,.157,.287,'#d3b89d'],[.157,.181,.174,'#d6b89b'],[.338,.071,.128,'#71533a'],[.409,.06,.087,'#b7936e'],
    [h-.58,.117,.101,'#8e725b'],[h-.463,.074,.16,'#76573f'],[h-.389,.085,.292,'#c79d75'],[h-.304,.305,.347,'#c5b49d']]){
    b.box(0,Y+y+rise/2,(H+back+extension*.65)/2,width+extension*2,rise,H-back+extension*1.35,col,rise>.2?pale:'grain')
  }
  for(let i=-2;i<=2;i++)pier(b,i*d.axis)
  return libraryName(b,H)
}
function pots(b){
  const r=rng(1994)
  for(const i of [-1,1]){
    for(let j=0;j<(i===1?1:2);j++){
      const x=(i===1?5.904:-2.193)+j*.828,z=-.112
      b.contact(x,.015,z,1.24,1.12)
      for(const [h,a,c,f,color]of [[.024,.083,.227,.218,'#b58052'],[.107,.136,.173,.254,'#ab754b'],
        [.243,.154,.254,.306,'#dfb88b'],[.397,.078,.309,.297,'#dfb795']]){
        b.post(x,z,h,a,c,color,'ceramic',14,f)
      }
      b.post(x,z,.467,.014,.246,'#342816','grain',12)
      const top=r(1.67,1.883)
      b.post(x,z,.465,top-.455,.052,'#805b33','bark',7,.027)
      for(let k=0;k<9;k++){
        const tx=x+r(-.268,.246),tz=z+r(-.155,.159),y=r(1.401,2.146)
        b.tube([x,1.003,z],[tx,y,tz],.023,.01,'#6e4c30','bark',4)
        shrub(b,tx,y,tz,.477,.472,.398,k%2?'#4a6233':'#758345',853+i*21+j*11+k,12)
      }
    }
  }
}
export function makeLibrary(arrival){
  const b=arrival.fork('图书馆',[porch.u,high,porch.v],PI/2)
  b.palette.tile(pale,stoneTex({cols:5,rows:7,seam:3.05,shift:11,noise:17,pore:.008}),4.614,4.586)
  defineBookGlass(b.palette)
  definePorchShade(b.palette,d.axis)
  return libraryExterior(b)
}
export function libraryExterior(b){
  openings(b)
  const letters=pergola(b)
  pots(b)
  readingTree(b)
  b.floor(0,.024,shadeBed.z,shadeBed.width,shadeBed.depth,'#ffffff',shadeBed.material)
  b.floor(0,.019,-1.312,24.36,4.55,'#726156','stone')
  b.floor(0,.023,1.051,24.36,.254,'#59473d','grain')
  b.quad([-12.18,.016,9.515],[12.18,.016,9.515],[12.18,.016,1.171],[-12.18,.016,1.171],
    '#b5a28d','paver',rectUV(39.4,9.525),[0,1,0],[1.227,.649,.481,1.168])
  for(const side of [-1,1])b.floor(8.823*side,.02,5.355,.263,8.38,'#68594b','grain')
  return letters
}
