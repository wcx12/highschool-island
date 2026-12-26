import {PI,TAU,rng,lerp} from './math.js'
import {shelves as d,porch} from './library-plan.js'
import {high} from './district.js'
import {shade} from './mesh.js'
import {tree,shrub,card} from './trees.js'
import {stoneTex} from './paint.js'
const cream='#d9cabc',dark='#796555',warm='#e3d2c1',iron='#2e271f',base='#483e38'
const pale='library-tile'
function openings(b){
  const z=-d.deep,w=d.axis,h=d.level,depth=11.7
  b.box(0,d.high/2,z-depth/2-.452,d.cheek*2,d.high,depth,'#a9866d',pale)
  b.box(0,1.119,z-depth/2-.43,d.cheek*2+.17,2.24,depth+.16,base,'base')
  b.box(0,d.high-.29,z-depth/2+.47,d.cheek*2+.82,.574,depth+3.16,'#473930','metal')
  b.box(0,d.high-.67,z-depth/2+.13,d.cheek*2+.45,.202,depth+2.14,'#856d54','grain')
  b.box(0,d.high-1.44,z-.203,d.cheek*2.08,1.84,.56,'#423932','grain')
  for(const s of [-1,1]){
    b.box(s*12.74,d.high*.43,z-depth/2-.04,1.72,d.high*.86,depth+.25,cream,pale)
    b.box(s*12.194,d.high*.47,z-1.54,1.442,d.high*.94,5.006,cream,pale)
    b.box(s*12.194,2.112,z-1.543,1.487,4.226,5.077,base,'grain')
    b.box(s*12.194,4.321,z-1.54,1.552,.218,5.241,cream,pale)
    b.box(s*12.194,4.011,z-1.54,1.532,.154,5.236,dark,'grain')
    b.box(s*12.74,1.87,z-depth/2+.136,1.77,3.74,depth+.44,base,'grain')
    b.box(s*(d.cheek-1.22),d.high*.451,z-depth/2-1.87,4.94,d.high*.902,depth+.13,cream,pale)
    b.box(s*(d.cheek-.46),d.high*.46,z-depth/2+.27,1.14,d.high*.92,depth,cream,pale)
    for(let j=0;j<5;j++){
      b.box(s*(d.cheek-1.1-j*3.6),d.high*.54,z-depth-.45,2.01,d.high*.846,.129,'#a38d71','grain')
    }
    b.box(s*(d.cheek-1.28),1.65,z-.33,2.91,3.3,1.81,base,'grain')
    b.box(s*(d.cheek-.58),d.floor1-.098,z-3.44,2.41,.86,8.08,'#746051','base')
    b.box(s*(d.cheek-.58),d.floor1+.359,z-3.44,2.54,.178,8.16,base,'grain')
  }
  for(let i=-3;i<=3;i++){
    const x=i*w,W=d.pier
    b.box(x,d.high*.46,z-.137,W,d.high*.92,.738,cream,pale)
    b.box(x,d.high*.448,z+.274,W*.232,d.high*.896,.184,warm,'grain')
    for(const s of [-1,1]){
      b.box(x+s*W*.396,d.high*.474,z+.243,.126,d.high*.948,.217,'#bcaa99','grain')
      b.box(x+s*W*.174,d.high*.47,z+.253,.06,d.high*.94,.124,'#9a8472','grain')
    }
  }
  for(let i=-3;i<3;i++){
    const x=(i+.5)*w,W=w-d.pier
    for(let j=0;j<4;j++){
      const top=d.floor1+j*h+d.ledge
      const span=h-d.mouth
      b.box(x,top-span*.5,z-.169,W+.044,span,.624,cream,pale)
      b.box(x,top-.103,z+.149,W,.206,.147,'#bdab92','grain')
      b.box(x,top-.019,z+.141,W,.069,.279,warm,'grain')
      b.box(x,top-span+.147,z+.14,W,.211,.091,'#dcbea3','grain')
      b.box(x,top-span-.014,z+.044,W,.131,.315,'#765d48','grain')
      const center=top+d.mouth/2
      b.panel(x,center,z-.412,W-.033,d.mouth,'#67a2c9','window')
      for(let k=-1;k<=1;k++)b.box(x+k*W*.275,center,z-.339,.061,d.mouth,.097,iron,'metal')
      for(const offset of [.61,1.62,1.964])b.box(x,top+offset,z-.339,W,.058,.115,iron,'metal')
      const side=(j+i)%2?1:-1
      const tx=x+side*(W/2-.388)
      if(j>0){
        b.box(tx,center,z-.1,.069,1.295,.061,iron,'metal')
        for(const Y of [center-.66,center+.66])b.beam([tx,Y,z-.108],[x+side*(W/2-.06),Y,z-.354],.057,.059,iron,'metal')
      }
    }
    b.panel(x,1.66,z+.046,W,3.41,'#463f35','window')
    for(let k=-1;k<=1;k++)b.box(x+k*W*.48,1.71,z+.151,.104,3.43,.13,iron,'metal')
    b.box(x,2.763,z+.14,W,.102,.11,iron,'metal')
    b.box(x,.353,z+.121,W,.46,.127,base,'metal')
  }
  b.box(0,d.floor1+.421,-d.balcony-.87,4*d.axis+1.84,1.045,1.84,cream,pale)
  b.box(0,d.floor1+.955,-d.balcony-.829,4*d.axis+1.94,.229,2.1,warm,'grain')
  b.box(0,d.floor1+.084,-d.balcony-.871,4*d.axis+2.02,.167,2.076,'#b69b84','grain')
  b.box(0,18.143,z-.059,d.cheek*2,.744,1.019,cream,'stone')
  for(let i=0;i<=14;i++)b.box(-11.29+i*1.615,19.381,z-.127,.136,2.38,.36,'#715848','plain')
  b.box(0,19.34,z-.352,22.83,1.96,.062,'#6f7676','window')
}
function lamp(b,x,y,z){
  b.box(x,y,z,.216,.831,.195,'#765c37','metal')
  b.box(x,y,z+.122,.214,.668,.19,'#ffe5a5','lantern')
  for(const Y of [-.411,0,.411])b.box(x,y+Y,z+.107,.329,.076,.33,'#6f5732','metal')
  for(const s of [-1,1])b.box(x+s*.117,y,z+.196,.024,.851,.06,iron,'metal')
}
function pier(b,x){
  b.contact(x,.014,-.187,3.18,2.92,.94,true)
  b.box(x,d.base/2,-.639,d.boot,d.base,1.43,base,'base')
  for(const [Y,W,H] of [[0,.056,.11],[.151,.017,.127],[d.base-.2,.016,.041],[d.base-.127,.031,.045],[d.base-.078,.105,.111]]){
    b.box(x,Y+H/2,-.639,d.boot+2*W,H,1.45+2*W,shade(base,H>.08?1.26:.66),'grain')
  }
  const h=d.shaft-d.base
  b.box(x,d.base+h/2,-.634,d.width,h,1.268,cream,pale)
  const hw=d.width*.285,t=d.shaft-.47,l=d.base+.273
  for(const sign of [-1,1]){
    b.box(x+sign*hw,(t+l)/2-.038,.007,.038,t-l-.101,.022,dark)
    b.box(x+sign*(hw-.069),t-.05,.007,.173,.056,.026,dark)
    b.box(x+sign*(hw-.139),t+.007,.007,.052,.11,.026,dark)
    b.box(x+sign*hw,l-.097,.009,.058,.058,.031,dark)
  }
  b.box(x,t+.033,.007,hw*2-.23,.046,.034,dark)
  for(const [Y,h,w] of [[d.shaft,.117,.067],[d.shaft+.117,.151,.125],[d.shaft+.268,.348,.189]]){
    b.box(x,Y+h*.5,-.634,d.width+w*2,h,1.268+w*2,Y===d.shaft?'#ac8c73':warm,'grain')
  }
  lamp(b,x,d.lamp,.087)
}
function pergola(b){
  const width=4*d.axis+d.width+2*d.over,Y=d.canopy,h=d.plate,H=d.hang
  b.box(0,Y+h*.5,(H-d.deep)/2,width,h,H+d.deep,warm,pale)
  for(const [y,rise,extension,col] of [[0,.118,.319,cream],[.118,.231,.21,cream],[.347,.079,.14,dark],[h-.69,.116,.142,'#b69a80'],
    [h-.574,.093,.161,'#856850'],[h-.481,.195,.252,'#ddc2a5'],[h-.286,.287,.343,cream]]){
    b.box(0,Y+y+rise/2,(H-d.deep+extension)/2,width+extension*2,rise,H+d.deep+extension,col,rise>.2?pale:'grain')
  }
  for(let i=-2;i<=2;i++)pier(b,i*d.axis)
  const letters=b.palette.label('图 书 馆',{ink:'#faf5e6',weight:700,shadow:true,style:'kai',spacing:.24})
  b.panel(0,Y+.559*h,H+.065,5.526,.871,'#ffffff',letters)
  return b.palette.get(letters)
}
function readingTree(b){
  // Thin secondary branches leave the eaves visible through the crown.
  const r=rng(20131009),wood='#40382d'
  const root=[-13.26,0,11.66],cross=[-13.22,3.53,11.64]
  b.contact(root[0],0,root[2],4.89,4.27)
  b.post(root[0],root[2],.05,3.64,.192,wood,'bark',9,.141)
  b.box(root[0],.134,root[2],1.796,.27,1.743,'#927f6c','base')
  b.floor(root[0],.282,root[2],1.68,1.56,'#4a5232','grain')
  function spray(origin,R){
    const n=b.palette.low?19:37
    for(let i=0;i<n;i++){
      const angle=r(0,TAU),dx=Math.cos(angle),dz=Math.sin(angle)
      const y=r(-.85,.91),scale=R*r(.35,1)*Math.sqrt(1-y*y)
      const p=[origin[0]+dx*scale,origin[1]+y*R*.82,origin[2]+dz*scale]
      const a=r(.22,.562)*(b.palette.low?1.18:1)
      card(b,p,[a*dz,.062,-a*dx],[dx*r(-.08,.26),a*r(.52,1.22),dz*r(.07,.28)],
        shade(i%3?'#45562c':'#4b491f',r(.59,1.24)),'spray-leaf',[dx*.46,.81,dz*.46])
    }
  }
  for(const point of [[-13.17,10.51,7.74],[-14.66,10.85,8.91],[-12.18,11.26,10.23],[-13.42,11.94,11.61],
        [-12.83,12.34,12.68],[-13.42,11.32,14.5],[-11.96,9.76,15.26],[-12.36,8.34,16.2]]){
    const joint=[lerp(cross[0],point[0],.48)+r(-.62,.52),lerp(cross[1],point[1],.472),lerp(cross[2],point[2],.35)+r(-.61,.36)]
    b.tube(cross,joint,.098,.067,wood,'bark',6)
    for(let k=0;k<6;k++){
      const tip=[point[0]+r(-1.16,1.21),point[1]+r(-.79,.58),point[2]+r(-1.081,1.031)]
      const j=[lerp(joint[0],tip[0],.45)+r(-.28,.38),lerp(joint[1],tip[1],.48),lerp(joint[2],tip[2],.51)+r(-.23,.25)]
      b.tube(joint,j,.044,.029,wood,'bark',4)
      b.tube(j,tip,.029,.009,wood,'bark',4)
      spray(tip,r(.79,1.18))
      if(k%2===0)spray(j,.737)
    }
  }
  for(const [X,Z] of [[-11.44,11.7],[-13.47,10.16],[-15.18,12.62]])b.tube([X,.13,Z],cross,.061,.043,'#5c4836','bark',6)
  tree(b,-22,.06,3.55,12.04,4.575,'fresh',8124,2)
  tree(b,15.66,0,4.61,8.36,4.884,'banyan',801,1)
  tree(b,11.98,.03,6.66,8.31,4.42,'early',812,1)
}
function pots(b){
  const r=rng(1994)
  for(const i of [-1,1]){
    for(let j=0;j<(i===1?1:2);j++){
      const x=(i===1?5.986:-2.143)+j*.83,z=-.066
      b.contact(x,.015,z,1.24,1.12)
      b.post(x,z,.026,.348,.194,'#c89560','ceramic',12,.29)
      b.post(x,z,.362,.11,.321,'#dda77a','ceramic',12,.284)
      b.post(x,z,.454,.72,.04,'#58351b','bark',6,.028)
      for(let k=0;k<9;k++)shrub(b,x+r(-.223,.298),r(1.04,1.94),z+r(-.19,.28),.506,.413,.481,'#526039',853+i*21+j*11+k,11)
    }
  }
}
export function makeLibrary(arrival){
  const b=arrival.fork('图书馆',[porch.u,high,porch.v],PI/2)
  b.palette.tile(pale,stoneTex({cols:5,rows:7,seam:2.82,shift:8,noise:11}),4.43,4.47)
  openings(b)
  const letters=pergola(b)
  pots(b)
  readingTree(b)
  b.contact(0,.007,.125,27.18,7.81,1,true)
  b.floor(0,.019,-1.31,18.46,4.52,'#c4b7a4','stone')
  return (earlier=false)=>{letters.color.set(earlier?'#c5234f':'#382e2a')}
}
