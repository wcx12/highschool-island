import {classroom,album} from './schoolrooms-plan.js'
import {PI,rng} from './math.js'
import {tree,shrub,card} from './trees.js'
import {shade} from './mesh.js'
import {stoneTex} from './paint.js'
import {grade} from './district.js'
const beige='#d6c8b6',rust='#955433',light='#e0d4c4',inset='#756458',bronze='#3c312c',mid='#897463',iron='#37383c',coal='#312e2c'
const Y=-PI/2
function letterSet(b,txt,x,y,z,size,pitch,vertical=false){
  const material=b.palette.label(txt,{weight:400,ink:'#fffdf7',edge:vertical?'#f1ede6':'',style:'kai',spacing:pitch/size-1,orientation:vertical?'vertical':'horizontal'})
  const w=1.22*size,h=pitch*3+.06*size
  // Recess shadow, bronze sides and a charcoal enamel front share the same generated glyphs.
  for(let j=0;j<=4;j++){
    const q=j/4
    const color=j===4?(vertical?'#625552':'#2f3042'):j===0?'#7b7165':vertical?'#857465':'#483e3a'
    const X=x-.014*(1-q),Y=y-.027*(1-q),Z=z+.016+.059*q
    if(vertical)b.panel(X,Y,Z,w,h,color,material)
    else{
      // Split a single glyph atlas so each cast character can sit on its own mounting.
      for(const [i,dx,dy] of [[0,.038,.001],[1,.012,.014],[2,-.046,-.071]]){
        const a=(i*pitch+.03*size)/h,c=a+pitch/h
        b.panel(X+(i-1)*pitch+dx,Y+dy,Z,pitch,w,color,material,0,[a,0,c,0,c,1,a,1])
      }
    }
  }
}
function window(b,x,y,z,w,h,color){
  b.panel(x,y,z,w,h,color,'window')
  for(const i of [-2,-1,0,1,2]){
    b.box(x+i*w*.25,y,z+.025,.064,h,.061,iron,'metal')
  }
  for(const j of [-.5,.24,.5])b.box(x,y+h*j,z+.048,w,.057,.077,iron,'metal')
}
function frontBeam(b,d){
  const w=29,l=d.sign-d.h,t=d.sign+d.h,H=l-d.lower,T=t+d.upper
  b.box(0,(H+T)*.5,-.946,w,T-H,1.887,'#726452','grain')
  const r=rng(1930)
  const lines=[H,H+.188,l-.049,l+.035,d.sign+d.joint,t,t+.096,T-.066,T]
  const step=1.031
  for(let j=1;j<lines.length;j++){
    const a=lines[j-1],m=lines[j],n=j===3||j===6
    const z=n?.036:j===7?.021:0
    for(let i=-14;i<14;i++){
      const x=(i+.5)*step-.223
      b.box(x,(a+m)/2,z-.021,step-.012,m-a-.011,.046,shade(n?'#a89684':j===7||j===1?'#cdbca7':'#e6ddd3',r(.975,1.021)),'grain')
    }
    if(j===5)b.box(0,a,.002,w,.011,.009,'#887359','grain')
    if(n){
      b.box(0,a+.005,z+.01,w,.014,.013,'#513b2c','grain')
      b.box(0,m,z+.008,w,.009,.012,'#755d48','grain')
    }
  }
  for(let i=-14;i<=14;i++){
    const x=(i+.5)*step-.223
    b.box(x,H+.004,-.806,step-.014,.028,1.571,'#d8c8b1','grain')
    b.box(x,H+.006,-1.855,step-.014,.028,.513,'#c6b094','grain')
  }
  letterSet(b,'知行楼',.026,d.sign+.164,0,1.013,1.6)
  for(const i of [-1,0,1]){
    const x=i*8.014
    b.box(x,T+.138,.129,.049,.276,.063,'#9e9692','metal')
    b.box(x,T+.057,.021,.148,.043,.33,light,'metal')
    b.box(x,T+d.lamp-.024,.168,.245,.18,.168,'#b8bab2','raised')
    b.box(x,T+d.lamp,d.fixture-.055,.34,.218,.08,'#dfd7c1','metal')
    b.panel(x,T+d.lamp,d.fixture,.292,.186,'#b5aea0','metal')
    for(let j=-3;j<=3;j++)b.box(x+.039*j,T+d.lamp,d.fixture+.003,.005,.18,.006,'#848281','metal')
  }
}
function teachingBlock(b){
  const d=classroom.dim,w=28.99,k=d.sign+d.h+d.upper,span=4.02,roof=k+span
  b.box(0,roof/2,-7.021,w,roof,9.89,'#ad9178','stone')
  b.box(0,.621,-6.97,w+.19,1.242,10.33,bronze,'base')
  const rhythm=d.col*2-.679
  const centers=[-11.92,-8.1,-4.27,-d.col,d.col,4.27,8.1,11.92]
  for(let j=0;j<centers.length;j++){
    const x=centers[j]
    const W=j===3||j===4?.731:.893
    b.box(x,roof/2,-1.674,W,roof,1.132,beige,'stone')
    b.box(x,.663,-1.593,W+.156,1.326,1.141,'#554237','base')
    b.box(x,1.375,-1.593,W+.259,.115,1.217,'#817267','grain')
    b.box(x,roof/2,-d.wall-.113,W-.16,roof,.228,light,'stone')
    for(const side of [-1,1])b.box(x+(W-.161)*.5*side,roof/2,-d.wall-.027,.043,roof,.098,'#a09080','grain')
    if(!j)continue
    const c=(centers[j-1]+x)/2,w=x-centers[j-1]-W+.09
    for(let i=0;i<2;i++){
      const y=.22+i*3.89
      window(b,c,y+1.484,-1.946,w,3.08,i?'#334c5a':'#29383f')
      b.box(c,y+3.544,-1.71,w,.91,.796,beige,'stone')
      b.box(c,y+3.044,-1.62,w,.086,.914,inset,'grain')
    }
    {
      const y=k
      window(b,c,y+2.21,-1.911,w,2.26,'#476981')
      b.box(c,y+.729,-1.313,w,1.443,1.368,light,'stone')
      b.box(c,y+1.514,-1.271,w,.458,1.221,beige,'stone')
      b.box(c,y+3.651,-1.383,w,.728,1.272,beige,'grain')
      b.box(c,y+d.level-.047,-d.rail-.232,w,.091,.523,'#877768','grain')
      for(let t=0;t<5;t++){
        b.box(c,y+d.level+.041+t*.108,-d.rail,w,.019,.036,'#5e636d','metal')
      }
      for(const f of [-.48,-.17,.17,.48])b.box(c+f*w,y+d.level+.302,-d.rail+.013,.034,.564,.051,'#39424b','metal')
    }
  }
  // A narrow grille is visible over the middle of the beam.
  const Y=k+d.level
  b.box(0,Y-.436,-1.043,rhythm,.88,.909,light,'stone')
  for(const s of [-1,1])b.box(s*.83,Y+.341,-1.022,.182,1.28,.873,beige,'stone')
  b.box(0,roof+.119,-5.901,w+1.416,.527,13.143,mid,'stone')
  b.box(0,roof+.462,-5.901,w+1.68,.254,13.48,coal,'grain')
  for(const dir of [-1,1]){
    b.box(13.598*dir,roof*.5,-6.473,1.81,roof,11.331,beige,'stone')
    for(let j=0;j<2;j++){
      const y=3.99+j*4.211
      b.box(13.261*dir,y,-6.144,2.601,.308,11.802,light,'grain')
    }
  }
  frontBeam(b,d)
}
function trellis(b){
  const x=5.956,z=5.706
  const r=rng(9961)
  for(const off of [0,2.621]){
    for(const k of [0,1.86]){
      b.box(x-off,2.267,z+k,.128,4.537,.124,rust,'grain')
      b.box(x-off,.42,z+k,.37,.841,.36,bronze,'grain')
    }
  }
  const bright='#ffac63'
  for(let j=0;j<3;j++){
    b.box(x-1.305,3.701+j*.274,z+.052,2.791,.156,.108,'#9c5434','grain')
    b.box(x+.037,3.701+j*.274,z+.877,.096,.158,2.07,bright,'grain')
  }
  for(let j=0;j<7;j++)b.box(x-.198-j*.396,4.487,z+.874,.107,.181,2.13,rust,'grain')
  b.box(x-1.324,.27,z+.91,2.999,.55,2.027,'#84765d','base')
  b.box(x-1.324,.521,z+.91,3.071,.134,2.105,light,'grain')
  b.box(x-1.324,.595,z+.91,2.828,.036,1.868,'#543728','base')
  for(let j=0;j<7;j++)shrub(b,x-r(0,2.65),r(.88,1.1),z+r(.213,1.521),.52,.49,.61,'#485933')
  // Twining stems climb the garden shade; a few strands break the frame in close-up.
  for(let i=0;i<3;i++){
    const p=[x-.59-i*.54,.73,z+.07],m=[x-.784-i*.51,2.42,z-.085],q=[x-.518-i*.57,4.56,z-.173]
    b.tube(p,m,.052,.031,'#624631','bark',5)
    b.tube(m,q,.031,.017,'#615239','bark',5)
    for(let j=0;j<12;j++)shrub(b,m[0]+r(-.21,.25),1.4+j*.29,z-.18+r(-.19,.076),.242,.284,.276,j%3?'#456632':'#678a36',3854+j+i*482,10)
  }
  for(let j=0;j<16;j++){
    const q=[x-r(.04,2.4),r(4.44,4.79),z+r(-.29,1.89)]
    card(b,q,[r(.25,.58),.1,-.31],[.18,.315,-.12],j%2?'#92a834':'#346524','spray-leaf')
  }
  for(const [p,q] of [[[5.49,4.63,5.54],[6.35,4.27,5.247]],[[5.41,3.52,5.39],[6.01,3.42,5.188]]]){
    b.tube(p,q,.014,.003,'#557221','bark',4)
    for(let j=0;j<5;j++){
      const a=p.map((n,i)=>n*(1-j/4)+q[i]*j/4)
      card(b,a,[.093,r(-.064,.071),-.121],[.024,.162,-.043],j%2?'#b4d563':'#c3d953','spray-leaf')
    }
  }
}
function teachingGarden(b){
  trellis(b)
  b.tube([4.21,2.68,5.73],[4.052,4.748,4.517],.041,.011,'#65522e','bark',6)
  for(let i=0;i<6;i++)shrub(b,4.014,4.059+i*.129,4.871-i*.041,.207,.263,.248,i%2?'#658a29':'#39572c',352+i,16)
  b.tube([4.054,4.593,4.793],[4.43,4.13,3.31],.013,.003,'#5c6e23','bark',4)
  for(const [x,y,z] of [[4.031,4.43,4.521],[4.262,4.269,3.817],[4.39,4.18,3.488],[4.216,4.17,3.266]]){
    card(b,[x,y,z],[.098,.049,-.08],[.01,.114,.1],'#b1c65a','spray-leaf')
  }
  tree(b,-12.63,0,12.78,9.38,6.26,'fresh',1183,1)
  tree(b,12.32,0,13.42,8.671,5.713,'fresh',7789,1)
  b.box(-9.61,.262,3.644,4.467,.525,3.051,'#918270','base')
  b.box(-9.61,.543,3.644,4.551,.169,3.11,beige,'stone')
  b.box(-9.61,.651,3.644,4.191,.075,2.83,'#6b4734','grain')
  tree(b,-9.61,.673,3.644,7.27,5.16,'banyan',838,1)
  for(let n=0;n<12;n++)shrub(b,-11.33+n%6*.667,.981,2.6+Math.floor(n/6)*2.11,.41,.43,.426,n%3?'#577039':'#93413a')
  for(let i=0;i<8;i++){
    b.floor(-7.239+i*2.013,.026,7.064,1.977,4.05,'#d6cebf','paver')
    b.floor(-7.239+i*2.013,.026,9.36,1.977,.461,'#a59b8e','grain')
    b.floor(-7.239+i*2.013,.026,4.752,1.977,.461,'#a59b8e','grain')
  }
}
function heritage(b){
  const d=album.dim,w=d.width,t=d.roof,o=d.spread,u=t-d.open,l=d.lip,m=-w/2,W=d.right-d.left
  const stone='album-tile'
  b.palette.tile(stone,stoneTex({rows:6,cols:5,seam:1.38,noise:8,shift:5}),5.71,4.22)
  b.box(m,(u-4)/2,-6.108,w,u+4,12.216,'#e0d4bc',stone)
  b.box(m,.414,-6.127,w+.237,4.62,12.34,'#b9a790','base')
  for(let i=0;i<4;i++){
    const y=d.upper-i*d.floor,c=(d.left+d.right)/2
    b.box(c,y-d.drop*.5,.55*d.bay,W,d.drop,.90*d.bay,'#dbcdb5',stone)
    b.box(c,y-.098,.55*d.bay,W+.219,.18,1.047*d.bay,'#f2e5ce','grain')
    b.box(c,y-.234,.55*d.bay,W+.161,.067,1.005*d.bay,inset,'grain')
    b.box(c,y-d.drop+.067,.55*d.bay,W+.137,.183,d.bay,'#b6a487','grain')
    for(let j=0;j<3;j++)b.box(c+(j-1)*W*.405,y-d.drop-.146,d.bay*.452,.241,.257,d.bay*.94,'#ac9977','grain')
    window(b,c,y+.639,.059,W-2.19,1.24,'#987957')
    b.box(c,y+1.361,.069,W-1.87,.125,.197,inset,'grain')
  }
  b.box(m,u-d.sill/2,-6.05,w+2*l,d.sill,12.1+2*l,beige,'grain')
  for(const [y,a,h,color] of [[u-.041,.123,.084,light],[u-.238,.092,.103,'#a68c76'],[u-d.sill+.042,.135,.14,light]]){
    b.box(m,y,-6.05,w+2*l+a,h,12.1+2*l+a,color,'grain')
  }
  b.box(m,(t+u)/2,-6.11,w-3.06,t-u,8.06,'#403c37','grain')
  for(let i=0;i<=5;i++){
    const x=i===5?-.635:i===0?-w+.622:-w+i*w/6
    if(i===0||i===5)b.box(x,(t+u)/2,-.551,1.269,t-u,1.118,beige,stone)
    else for(const sign of [-1,1])b.box(x+.266*sign,(t+u)/2,-.24,.194,t-u,.491,light,'grain')
  }
  b.box(m,u+.793,-.364,w,1.618,.687,'#c8bda7',stone)
  b.box(m,u+1.612,-.364,w,.083,.729,light,'grain')
  b.box(m,t-.442,-6.1,w+.116,.258,12.211,'#dbcdb7','grain')
  b.box(m,t-.21,-6.1,w+2*o,.36,12.2+2*o,'#a99b82','grain')
  b.box(m,t-.015,-6.1,w+2*o+.029,.067,12.2+2*o+.029,'#eee0ce','grain')
  b.box(.038,8.3,-3.33,.118,15.41,3.94,'#474238','window')
  for(let i=0;i<3;i++)b.box(.119,8.095,-1.344-1.97*i,.187,15.37,.146,'#cfb996','grain')
  for(let i=0;i<14;i++)b.box(.1,1.06+i*1.096,-3.273,.217,.113,3.972,'#c6ae90','grain')
  b.box(.568,7.65,-9.548,1.137,16.48,8.352,'#dacbad',stone)
  b.box(-w-3.955,6.181,-3.83,7.921,15.329,12.58,'#ddd6c6',stone)
  b.box(-w-3.955,13.88,-3.83,8.1,.18,12.87,'#a28a76','grain')
  for(let j=1;j<4;j++){
    b.box(-w-.93,j*3.06+1.82,2.49,.621,1.789,.079,'#4f5043','window')
  }
  letterSet(b,'正心楼',-d.inset,d.sign+.067,0,1.196,1.64,true)
}
function albumTrees(b){
  const r=rng(1575)
  for(let i=-2;i<=4;i++){
    const x=i*1.81-4.6,z=8.73+r(-.91,1.52)
    const dy=grade(album.v+x)-album.h
    tree(b,x,dy,z,r(4.61,5.217)-dy,r(2.31,3.79),'banyan',795+i,1)
  }
  tree(b,-14.78,grade(album.v-14.78)-album.h,8.47,10.39,6.02,'banyan',1497,1)
  tree(b,-17.78,grade(album.v-17.78)-album.h,7.21,9.36,4.33,'banyan',1578,1)
  for(const [x,z,top] of [[-2.54,10.89,5.816],[.624,8.516,5.592],[2.476,7.283,5.059],[4.271,7.38,5.237],[9.36,9.863,4.351],[12.66,10.77,3.881]]){
    const bottom=grade(album.v+x)-album.h
    tree(b,x,bottom,z,top-bottom,2.479,'fresh',375+Math.floor(x*21),1)
  }
  // Garden edge and the small outdoor album stand are part of the island story.
  const v=album.v
  for(let j=0;j<11;j++){
    const x=-7.62+j,y=grade(v+x)-album.h
    b.box(x,y+.081,12.13,.99,.576,1.109,'#8c7565','base')
    b.box(x,y+.391,12.13,.998,.093,1.157,light,'grain')
    shrub(b,x,y+.668,12.09,.529,.381,.534,j%3?'#5c7335':'#984234')
  }
  const h=grade(v-1.641)-album.h
  for(const x of [-3.41,.109])b.box(x,h+.818,12.379,.142,1.893,.131,bronze,'grain')
  b.box(-1.643,h+1.831,12.34,3.995,1.217,.193,'#50392f','grain')
  b.box(-1.643,h+1.831,12.467,3.822,1.039,.095,'#e1d1a9','grain')
  b.panel(-1.643,h+2.014,12.521,3.023,.568,'#fffefe',b.palette.label('山城旧相册',{ink:'#52402f',style:'kai'}))
  b.panel(-1.643,h+1.573,12.522,2.783,.283,'#fffefe',b.palette.label('沿着小路走到半坡展台',{ink:'#7c4530',style:'song'}))
  const tx=15.21,tz=11.88,dy=grade(album.v+tx)-album.h
  tree(b,tx,dy,tz,7.54-dy,3.09,'fresh',1561,1)
  for(let i=0;i<47;i++){
    const p=[r(12.56,14.94),r(2.35,6.422),r(11.73,12.85)]
    card(b,p,[.313,.038,-.351],[.11,.591,.03],p[1]>4.72?'#d4d85b':i%3?'#689021':'#324318','spray-leaf')
  }
}
export function makeSchoolrooms(arrival){
  const b=arrival.fork('知行楼',[classroom.u,classroom.h,classroom.v],Y)
  teachingBlock(b);teachingGarden(b)
  albumTrees(arrival.fork('半坡小园',[album.u,album.h,album.v],Y))
  // The historical elevation is shown as a tabletop maquette during normal play.
  // It only occupies its independent photographic frame while viewing that one plate.
  const stand=arrival.fork('旧影展台',[9.34,4.35,-80.93],Y)
  stand.box(0,.322,0,4.642,.938,2.981,'#635447','base')
  stand.box(0,.829,0,4.723,.102,3.083,'#ddc9a4','grain')
  stand.box(0,.93,0,4.534,.112,2.94,'#9ba46b','grain')
  stand.box(0,.49,1.504,3.168,.566,.062,'#ddc89c','grain')
  stand.panel(0,.49,1.544,2.76,.381,'#ffffff',stand.palette.label('正心楼旧影 · 模型',{ink:'#55352a',style:'kai'}))
  for(const x of [-2.06,2.06])for(const z of [-1.243,1.262]){
    stand.post(x,z,.982,.303,.056,'#7c5333','bark',6)
    shrub(stand,x,1.339,z,.179,.213,.152,'#516934',Math.floor(648+x*z*157),8)
  }
  const mini=arrival.fork('旧相册里的正心楼',[8.55,5.334,-79.05],Y)
  heritage(mini)
  mini.group.scale.setScalar(.14)
  mini.group.userData.dynamicBounds=true
  let open=false
  return enlarged=>{
    if(enlarged===open)return
    open=enlarged
    if(open)mini.group.position.set(album.u,album.h,album.v)
    else mini.group.position.set(8.55,5.334,-79.05)
    mini.group.scale.setScalar(open?1:.14)
    mini.group.updateMatrixWorld(true)
  }
}
