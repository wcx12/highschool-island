import {trellis} from './study-garden.js'
import {porch,upperBeam} from './study-stone.js'
import {classroom,album} from './schoolrooms-plan.js'
import {PI,rng} from './math.js'
import {tree,shrub,card} from './trees.js'
import {shade} from './mesh.js'
import {stoneTex} from './paint.js'
import {grade} from './district.js'
const beige='#d6c8b6',light='#e0d4c4',inset='#756458',bronze='#3c312c',mid='#897463',iron='#37383c',coal='#312e2c'
const Y=-PI/2
function albumName(b,txt,x,y,z,size,pitch){
  const material=b.palette.label(txt,{weight:400,ink:'#fffdf7',edge:'#f1ede6',style:'kai',spacing:pitch/size-1,orientation:'vertical'})
  const w=1.22*size,h=pitch*3+.06*size
  for(let j=0;j<=4;j++){
    const q=j/4
    const color=j===4?'#625552':j===0?'#7b7165':'#857465'
    b.panel(x-.014*(1-q),y-.027*(1-q),z+.016+.059*q,w,h,color,material)
  }
}
function window(b,x,y,z,w,h,color){
  b.panel(x,y,z,w,h,color,'window')
  for(const i of [-2,-1,0,1,2]){
    b.box(x+i*w*.25,y,z+.025,.064,h,.061,iron,'metal')
  }
  for(const j of [-.5,.24,.5])b.box(x,y+h*j,z+.048,w,.057,.077,iron,'metal')
}
function teachingBlock(b){
  const d=classroom.dim,w=28.99,k=d.sign+d.h+d.upper,span=4.02,roof=k+span
  b.box(0,roof/2,-7.021,w,roof,9.89,'#ad9178','stone')
  b.box(0,.621,-6.97,w+.19,1.242,10.33,bronze,'base')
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
      if(!(j===4&&i))b.box(c,y+3.044,-1.62,w,.086,.914,inset,'grain')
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
  b.box(0,roof+.119,-5.901,w+1.416,.527,13.143,mid,'stone')
  b.box(0,roof+.462,-5.901,w+1.68,.254,13.48,coal,'grain')
  for(const dir of [-1,1]){
    b.box(13.598*dir,roof*.5,-6.473,1.81,roof,11.331,beige,'stone')
    for(let j=0;j<2;j++){
      const y=3.99+j*4.211
      b.box(13.261*dir,y,-6.144,2.601,.308,11.802,light,'grain')
    }
  }
  porch(b,d)
  upperBeam(b,d)
}
function teachingGarden(b){
  trellis(b)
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
  albumName(b,'正心楼',-d.inset,d.sign+.067,0,1.196,1.64)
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
