import {trellis} from './study-garden.js'
import {porch,upperBeam} from './study-stone.js'
import {classroom,album,albumEdge,albumOrchard,albumFrame,modelStand} from './schoolrooms-plan.js'
import {PI,rng} from './math.js'
import {tree,shrub} from './trees.js'
import {frameTree,treePit} from './album-garden.js'
import {heritage,albumTile} from './album-stone.js'
import {stoneTex} from './paint.js'
import {grade} from './district.js'
const beige='#d6c8b6',light='#e0d4c4',inset='#756458',bronze='#3c312c',mid='#897463',iron='#37383c',coal='#312e2c'
const Y=-PI/2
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
function albumTrees(b){
  const r=rng(1575)
  for(let i=-2;i<=4;i++){
    const x=i*1.81-4.6,z=8.73+r(-.91,1.52)
    const dy=grade(album.v+x)-album.h
    tree(b,x,dy,z,r(4.916,5.253)-dy,r(2.31,3.79),'banyan',795+i,1)
  }
  for(const [x,z,h,w,id]of albumEdge)tree(b,x,grade(album.v+x)-album.h,z,h,w,'banyan',id,1)
  for(const [x,z,top]of albumOrchard){
    const bottom=grade(album.v+x)-album.h
    tree(b,x,bottom,z,top-bottom,2.479,'fresh',375+Math.floor(x*21),1)
  }
  // Tie the sunlit sprays back to the trunks on both sides of the grove.
  for(const [x,y,z,i,X,Z]of [[-5.657,5.678,8.73,108,-4.6,8.37],[-3.517,5.511,8.323,107,-4.6,8.37],
    [1.329,5.701,8.532,110,1.151,8.431],[2.352,5.123,7.364,149,2.476,7.283],
    [4.661,4.137,7.819,107,4.271,7.38]]){
    b.tube([X,3.165,Z],[x,y,z],.069,.018,'#62462a','bark',5)
    shrub(b,x,y,z,.627,.468,.601,i%3?'#7a8d1b':'#9da031',i,23)
  }
  const X=9.36,Y=3.566,Z=9.863
  b.tube([X,2.095,Z],[X+.509,Y+.71,Z-.171],.101,.043,'#463120','bark',7)
  for(let j=0;j<7;j++){
    const p=[X+.817+r(-.111,.336),Y+r(.136,.929),Z+r(-.414,.019)]
    b.tube([X+.509,Y+.71,Z-.171],p,.029,.008,'#504635','bark',4)
    shrub(b,...p,.479,.462,.348,j%3?'#768234':'#698927',1226+j,19)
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
  const [tx,tz]=albumFrame,dy=grade(album.v+tx)-album.h
  frameTree(b,tx,tz,dy)
  const terrain=x=>grade(album.v+x)-album.h
  for(const [x,z]of [...albumEdge,...albumOrchard,albumFrame])treePit(b,x,z,terrain)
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
  stand.box(0,.93,0,4.564,.112,3.011,'#98a06f','grain')
  stand.box(0,.886,0,4.685,.034,3.058,'#ac864b','grain')
  stand.box(0,.091,0,4.733,.154,3.089,'#51453b','base')
  stand.box(0,.49,1.504,3.168,.566,.062,'#ddc89c','grain')
  stand.panel(0,.49,1.544,2.76,.381,'#ffffff',stand.palette.label('正心楼旧影 · 模型',{ink:'#55352a',style:'kai'}))
  for(const [x,z]of [[-2.06,-1.286],[2.06,-1.286],[1.996,1.272],[-1.485,1.272]]){
    stand.post(x,z,.982,.212,.04,'#7c5333','bark',6)
    shrub(stand,x,1.224,z,.154,.172,.131,'#516934',Math.floor(648+x*z*157),8)
  }
  const mini=arrival.fork('旧相册里的正心楼',[modelStand.u,modelStand.h,modelStand.v],Y)
  mini.palette.tile(albumTile,stoneTex({rows:6,cols:5,seam:1.581,noise:10,shift:6}),5.473,3.498)
  heritage(mini,album.dim)
  mini.group.scale.setScalar(modelStand.scale)
  mini.group.userData.dynamicBounds=true
  let open=false
  return enlarged=>{
    if(enlarged===open)return
    open=enlarged
    if(open)mini.group.position.set(album.u,album.h,album.v)
    else mini.group.position.set(modelStand.u,modelStand.h,modelStand.v)
    mini.group.scale.setScalar(open?1:modelStand.scale)
    mini.group.updateMatrixWorld(true)
  }
}
