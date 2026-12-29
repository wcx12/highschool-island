import {exhibitWing} from './court-wing.js'
import {PI,TAU} from './math.js'
import {rectUV} from './mesh.js'

// Narrow, freestanding boards seen in a school exterior from the 2020 album.
// The graphics and all four entries are original, unrelated to the actual event.
export const boards=[
  ['水落在石头上','雨停了。梧桐树还在下雨。刚才从叶尖滴下来的那一滴，推着一圈细纹，碰到了石阶的边。'],
  ['叶子的小路','捡起一片梧桐叶，对着天。五条路从手心里伸出去，每一条都走到一处尖尖的山顶。'],
  ['灯亮以前','趁教室还没开灯，把天上先亮起来的几颗星连一连。差一笔，像一只折到一半的纸船。'],
  ['山脊的轮廓','隔江看山，最远的一道颜色最浅。在本子上轻轻画一笔，合上它，明天再来认。']
]
export const inks=['#55c5ff','#77efff','#6cceff','#53b2ff','#6fb7ff','#5c99ff','#5976fe',
  '#524bea','#533ddd','#683bcf','#812dc4','#951488','#ad2e8a','#bb3295','#ce4184']
const shadeTint=['#fbcbde','#96bef5','#abdbff','#9febff','#b6efff','#d9caff','#a7afff',
  '#aeb398','#b6d6d9','#ddbaa3','#ffe6ae','#f3e5eb','#fbe9e0','#efdfde','#efdfde']
export function drawBoard(g,index,ink='#ffffff'){
  g.save()
  g.fillStyle=ink
  g.fillRect(0,0,240,700)
  const line=(paint,t=2)=>{g.strokeStyle=paint;g.lineWidth=t;g.stroke()}
  const dot=(x,y,r,tint)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=tint;g.fill()}
  const rule=(x,y,l,c)=>{g.beginPath();g.moveTo(x,y);g.lineTo(x+l,y);line(c)}
  const [r,g0,b]=ink.match(/[\da-f]{2}/gi).map(c=>parseInt(c,16))
  const deep=.2126*r+.7152*g0+.0722*b<126
  const dark=deep?'rgba(249,255,255,.92)':'rgba(5,16,44,.81)',mid='rgba(14,41,89,.22)',light='rgba(255,255,255,.88)'
  const shade=g.createLinearGradient(0,0,66,700)
  shade.addColorStop(0,'rgba(253,255,255,.015)')
  shade.addColorStop(.44,'rgba(225,235,255,.025)')
  shade.addColorStop(.747,'rgba(35,44,72,.124)')
  shade.addColorStop(1,'rgba(248,251,255,.082)')
  g.fillStyle=shade;g.fillRect(0,0,240,700)
  g.fillStyle=mid;g.fillRect(0,0,240,6);g.fillRect(0,694,240,6)
  g.textAlign='center';g.fillStyle=dark
  g.font='500 14px sans-serif';g.fillText('黄 花 园    /    四 季',120,48)
  rule(26,67,188,'#182f5938')
  g.font='700 35px serif';g.fillText('自然笔记',120,153)
  g.font='bold 23px sans-serif';g.fillText('0'+(index+1),120,111)
  g.font='600 19px sans-serif';g.fillText(boards[index][0],120,188)
  g.lineCap='round'
  g.save()
  g.beginPath();g.rect(0,208,240,290);g.clip()
  if(index===0){
    for(let j=0;j<10;j++){
      g.beginPath();g.ellipse(123,398,j*17+10,j*5+3,0,0,TAU);line(j%3===0?light:mid,2)
    }
    for(let j=0;j<5;j++){
      const x=44+41*j,y=232+(j*47)%83
      g.beginPath();g.moveTo(x+11,y);g.lineTo(x,y+34);line(mid,3);dot(x,y+39,2.4,dark)
    }
    dot(125,362,10,light)
  }else if(index===1){
    g.translate(120,354);g.rotate(-.19)
    // A palmately veined leaf held up to the light.
    g.beginPath();g.moveTo(0,70)
    for(const s of [1,-1]){
      if(s<0){g.save();g.scale(-1,1);g.moveTo(0,70)}
      g.quadraticCurveTo(25,83,44,68)
      g.lineTo(83,73);g.lineTo(76,61);g.lineTo(100,51)
      g.quadraticCurveTo(69,38,64,18)
      g.bezierCurveTo(71,1,102,-6,112,-46)
      g.lineTo(91,-42);g.lineTo(98,-61);g.lineTo(72,-54);g.lineTo(68,-63)
      g.quadraticCurveTo(53,-42,34,-37)
      g.bezierCurveTo(42,-72,11,-96,0,-129)
      if(s<0)g.restore()
    }
    g.fillStyle=mid;g.fill();line(light,2.6)
    g.beginPath();g.moveTo(-12,128);g.quadraticCurveTo(-2,104,0,66);g.lineTo(0,-123);line(light,3.1)
    for(const s of [-1,1]){
      g.beginPath();g.moveTo(0,68);g.quadraticCurveTo(s*36,50,s*93,51)
      g.moveTo(0,68);g.quadraticCurveTo(s*45,-4,s*104,-42)
      g.moveTo(0,7);g.lineTo(s*25,-31);g.moveTo(0,-29);g.lineTo(s*18,-69)
      g.moveTo(s*36,19);g.lineTo(s*55,-28)
      g.moveTo(s*38,56);g.lineTo(s*61,64)
      g.moveTo(s*54,1);g.lineTo(s*80,-13);line(light,2)
    }
  }else if(index===2){
    for(let j=0;j<94;j++)dot(13+(j*151)%211,243+(j*j*21)%209,(j%5)*.39+.42,light)
    const stars=[[52,378],[74,311],[141,308],[181,357],[119,417],[52,378],[29,406]]
    g.beginPath();for(const [x,y] of stars)g.lineTo(x,y);line(dark,2)
    for(const [x,y] of stars)dot(x,y,5.1,light)
    dot(192,273,25,light);dot(202,271,23,ink)
  }else{
    for(let j=0;j<16;j++){
      g.beginPath()
      for(let k=-5;k<=250;k+=4)g.lineTo(k,333+7*j+31*Math.sin(k*.019+j*.077)-33*Math.cos(k*.036+j*.117))
      line(j%3===0?light:mid,2.48)
    }
    dot(149,258,26,light)
    for(let j=0;j<3;j++){
      g.beginPath();g.moveTo(17,271+11*j);g.bezierCurveTo(49,239,91,296,121,257+11*j);line(mid,2.3)
    }
  }
  g.restore()
  g.fillStyle='rgba(255,255,255,.73)'
  g.font='bold 22px serif'
  g.fillText('·   ·   ·',120,483)
  for(let j=0;j<12;j++){
    const a=j*TAU/12
    dot(120+17*Math.cos(a),524+13*Math.sin(a),3.3,dark)
  }
  g.font='600 16px sans-serif';g.fillStyle=dark;g.fillText('拱下的小展览',120,573)
  rule(26,603,188,mid)
  g.font='15px serif';g.fillText('四季观察簿',120,642)
  g.restore()
}
function exhibitionPaper(palette){
  const w=palette.low?96:156,h=w*700/240
  return palette.illustration('court-illustrations',w*4,h*4,(g)=>{
    for(let i=0;i<16;i++){
      g.save();g.translate((i%4)*w,Math.floor(i/4)*h);g.scale(w/240,w/240)
      drawBoard(g,i%4,inks[i%15]);g.restore()
    }
  },{bright:true})
}
export function standAt(side,i){
  const right=side>0
  const x=right?6.153:-8.739+i*.011
  return {x,z:right?33.018-1.996*i:32.126-1.904*i,
    h:right?2.545:2.606,w:right?.881:.877,top:3.119,yaw:-side*.051}
}
function stand(b,texture,side,i){
  const {x,z,h,w,top,yaw:a}=standAt(side,i)
  const index=i%4
  const tint=side<0?'#ffffff':shadeTint[i]
  const leg='#182330',base=top-h
  const dx=Math.cos(a),dz=-Math.sin(a)
  for(const s of [-1,1]){
    const d=s*(w/2+.021)
    b.box(x+dx*d,top/2,z+dz*d,.043,top+.019,.052,leg,'metal')
  }
  b.box(x,base-.045,z,w+.054,.071,.087,leg,'metal')
  b.box(x,top+.012,z,w+.08,.05,.091,'#2e3f48','metal')
  b.panel(x,top-h/2,z,w,h,tint,texture,a,rectUV(.247,.248,.0015+index*.25,.751-Math.floor(i/4)*.25))
  b.panel(x,top-h/2,z-.036,w,h,'#2f4462','plain',a+PI)
}
export function paperStands(root){
  const b=root.fork('广场临时展板')
  const texture=exhibitionPaper(b.palette)
  exhibitWing(b)
  for(const s of [-1,1]){
    for(let i=0;i<15;i++)stand(b,texture,s,i)
    // Low temporary stone-coloured bases share the rhythm of the stands.
    for(let j=0;j<16;j++){
      const {x,z}=standAt(s,j)
      b.box(x,.231,z,.933,.454,1.941,'#817f79','grain')
    }
  }
  // A red and gold accent seen THROUGH the arch, part of this display only.
  const z=-8.32
  b.box(0,2.315,z-.74,7.41,4.63,.533,'#061f20','base')
  b.box(0,1.611,z-.442,6.397,.221,.116,'#252e32','metal')
  for(const x of [-1.625,0,1.625,5.63]){
    b.box(x,.802,z,1.584,1.536,.13,'#ad2e2b','grain')
    b.box(x,1.319,z+.078,1.562,.24,.066,'#ffce52','lantern')
    b.box(x,.747,z+.076,1.15,.044,.04,'#ff9b43','plain')
    b.box(x,.633,z+.076,.74,.044,.04,'#ff9b43','plain')
  }
  b.group.visible=false
  return b.group
}
