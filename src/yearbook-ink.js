import {rng,TAU} from './math.js'

const serif='"Songti SC","STSong","SimSun","Noto Serif CJK SC",serif'
const sans='"PingFang SC","Microsoft YaHei","Noto Sans CJK SC",sans-serif'
const green='#16483f',ink='#203e37',red='#a23c2a',paper='#fbf0d7'

// Small two-colour print techniques. Both illustrations are drawn from paths.
// The page can be produced without a renderer, a photo cache or a network.
function tools(g){
  function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
  function cycle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill()}
  function line(x,y,u,v,ink,w=1){
    g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.lineWidth=w;g.strokeStyle=ink;g.stroke()
  }
  function path(d,c,stroke,width=1){
    const p=new Path2D(d)
    if(c){g.fillStyle=c;g.fill(p)}
    if(stroke){g.strokeStyle=stroke;g.lineWidth=width;g.stroke(p)}
  }
  function print(t,x,y,sz,c=ink,font=sans,weight=500,align='left',w=550){
    g.fillStyle=c;g.font=weight+' '+sz+'px '+font;g.textAlign=align
    g.textBaseline='alphabetic';g.fillText(t,x,y,w)
  }
  function fade(a,b,top,bottom){
    const grad=g.createLinearGradient(0,top,0,bottom)
    grad.addColorStop(0,a);grad.addColorStop(1,b);return grad
  }
  return {g,box,cycle,line,path,fade,print}
}
function hillside(t,tower,r){
  const {g,box,cycle,line,path,fade}=t
  box(0,0,540,260,tower?fade('#324c68','#f3a467',0,189):fade('#79bdd1','#f0dfab',21,217))
  cycle(tower?226:422,tower?88:49,tower?38:27,tower?'#ffe4a0':'#fff5c8')
  for(let j=0;j<22;j++){
    const x=r(-76,498),y=r(12,154),w=r(28,168)
    const col=tower?'#ffcda056':'#fffce794'
    line(x,y,x+w,y,col,r(.38,1.42))
    line(x+w*.58,y-2,x+w*1.1,y-2,col,r(.34,.98))
  }
  path('M-5 130L38 105 74 122 118 111 152 136 196 116 234 143 274 145 321 116 395 129 418 103 467 134 508 108 550 90V233H-5Z',tower?'#ac7967':'#82aaa0')
  for(let j=0;j<45;j++){
    const x=r(-10,527),y=r(122,177)
    const paint=tower?'#765568':'#71958e'
    const w=r(5,19)
    box(x,y,w,197-y,paint)
    box(x+1.42,y-2,w*.64,2,paint)
    if(tower&&j%3===0)for(let n=0;n<4;n++)box(x+2.18,y+3.4+n*5,1.75,2.03,'#fcd587')
  }
  path('M0 184Q80 155 131 157L224 182Q394 137 550 157V260H0Z',tower?'#48485d':'#467773')
  g.save()
  g.translate(tower?86:149,tower?45:22)
  for(let j=0;j<3;j++){
    const x=[0,18,38][j],y=[0,6,-8][j]
    g.save();g.translate(x,y);g.scale(.82+j*.17,.9)
    path('M0 0 Q4 -1 6 3 Q9 -2 13 -2',null,tower?'#faebc1':green,1.5)
    g.restore()
  }
  g.restore()
}
function canopy(t,x,y,a,b,pick,colors,amount){
  const {cycle,line}=t
  for(let j=0;j<amount;j++){
    const theta=pick(0,TAU),s=Math.sqrt(pick())
    const h=Math.sin(theta)*s,d=Math.cos(theta)*s
    const idx=Math.min(3,Math.max(0,Math.floor(1.63-h*.99+d*.53+pick(-1.32,.87))))
    const px=x+d*a,py=y+h*b,size=pick(1.45,5.21)*Math.min(1,b/16)
    cycle(px,py,size,colors[idx])
    if(j%4===1)line(px+1,py,px+size+1.5,py-2,colors[3],.81)
  }
}
function towerFace(t,night){
  const {g,box,line,cycle,path,print}=t
  const cap=night?'#213044':'#163f44',stone=night?'#e29c60':'#e4d5ae'
  box(0,0,63,212,stone)
  path('M63 0L91 19V210L63 212Z',night?'#bb704f':'#a89a7f')
  box(2,1,59,49,cap)
  box(-5,-4,72,6,cap)
  path('M67 -4L96 15V21L67 2Z',night?'#584155':'#3a5960')
  path('M63 3L91 21V71L63 50Z',night?'#9b5950':'#7c8478')
  cycle(31.5,26,20.5,night?'#ffedb9':'#fff1c4')
  g.save();g.translate(31.5,26)
  for(let j=0;j<12;j++){
    line(0,-17.6,0,-14.35,cap,1.42);g.rotate(TAU/12)
  }
  line(0,0,0,-13,cap,1.91);line(0,0,5.5,9.53,cap,2.35);cycle(0,0,2.45,cap)
  g.restore()
  g.save();g.translate(77,35);g.transform(.53,.36,0,.89,0,0)
  cycle(0,0,16.44,'#f5dbab')
  line(0,0,0,-11,cap,1.55);line(0,0,4.9,7.7,cap,2.04)
  g.restore()
  box(0,51,63,39,cap)
  for(let j=0;j<4;j++)box(10+j*11.15,54,8,32,night?(j===1?'#ffcf7c':'#426571'):'#577578')
  for(let y of [46,90]){
    box(-5,y,72,5,cap)
    path('M67 '+y+'l28 19v5L67 '+(y+5)+'Z',cap)
  }
  for(const x of [6,13,52])box(x,95,3,104,night?'#924c37':'#807565')
  ;[...'至善楼'].forEach((s,i)=>print(s,32,117+i*19,14.5,cap,serif,700,'center'))
}
function morning(t,r){
  const {g,path,box,line,print,cycle}=t
  hillside(t,false,r)
  const dark='#164841',cream='#fae4bc',ochre='#daba82',forest=['#114941','#2b5f42','#6b873b','#a4ae54']
  g.save();g.translate(304,115);g.scale(.49,.49)
  towerFace(t,false);g.restore()
  for(let i=0;i<40;i++){
    const x=r(0,540)
    canopy(t,x,r(174,206),r(9,29),r(8,19),r,forest,58)
  }
  box(0,204,540,56,'#b09c70')
  path('M214 204H323L515 260H43Z','#e6c891')
  for(let i=-4;i<=4;i++)line(264+i*13.42,205,267+i*63,260,'#836a463d',.69)
  for(let y of [210,218,230,248])line(0,y,540,y,'#fff0c782',1.16)
  for(const [x,y] of [[0,133],[531,110]])canopy(t,x,y,97,96,r,forest,1255)
  path('M65 54Q270 72 475 54V222H403V130Q267 143 137 130V222H65Z',dark)
  path('M66 48Q270 65 474 48V218H408V119Q270 133 132 119V218H66Z',cream,'#9b744c',1.35)
  path('M66 48L130 53L131 219L66 219Z','#ebd3a3')
  path('M66 84Q270 105 474 84V91Q270 112 66 91Z','#956b4c')
  path('M66 73Q270 93 474 73V76Q270 96 66 76Z',dark)
  path('M66 48Q270 65 474 48V38Q270 55 66 38Z',ochre)
  for(let j=0;j<12;j++){
    const y=53+j*14
    for(const x of [66,408]){
      line(x,y,x+65,y+1,'#906a454f',.68)
      for(let u=x+11+(j%2)*10;u<x+64;u+=20)line(u,y,u,y+13,'#906a4547',.6)
    }
  }
  box(183,47,174,39,ochre);box(179,50,182,33,'#997452');box(182,52,176,29,'#674637')
  ;[...'巴蜀中学'].forEach((s,i)=>print(s,209+i*40,75,23,'#ffdc80','KaiTi,STKaiti,'+serif,700,'center'))
  for(const x of [183,357]){
    box(x-9,129,19,90,ochre)
    box(x-4.5,130,9,87,cream)
    for(let j=-2;j<=2;j++)line(x+j*3.2,136,x+j*3.2,205,'#87644291',.7)
    for(const y of [128,133,204,209,216])box(x-11,y,22,y===216?4:2.7,dark)
    box(x-8,210,16,5,cream)
  }
  for(const x of [88,445]){
    box(x-12,207,24,14,'#9c452b');box(x-15,205,30,4,'#d57943')
    for(let j=0;j<26;j++){
      const dx=r(-31,31),y=186+r(-13,9)
      const tone=forest[j%4]
      g.beginPath();g.moveTo(x,207)
      g.quadraticCurveTo(x+dx*.4,y-12,x+dx,y+9)
      g.lineWidth=r(2,4);g.strokeStyle=tone;g.stroke()
    }
  }
  path('M0 237L99 212L157 216L41 260H0Z','#205445bb')
  path('M538 228L421 215L380 219L492 260H540Z','#2054458c')
  canopy(t,8,46,51,95,r,forest,441)
  canopy(t,539,23,69,71,r,forest,544)
  for(let j=0;j<42;j++)cycle(r(0,512),r(226,257),r(.57,1.54),j%2?'#a56938':'#ffe291')
}
function evening(t,r){
  const {g,path,box,line,cycle}=t
  hillside(t,true,r)
  box(0,221,540,39,'#bf7250')
  for(let y of [225,232,243,257])line(0,y,540,y,'#eb9970',1.31)
  for(let j=0;j<43;j++)line(236,215,-845+j*53,260,'#4838414f',.73)
  g.save();g.translate(266,29);g.scale(.946,.923)
  towerFace(t,true);g.restore()
  for(let j=0;j<7;j++){
    const x=325+j*34,d=1-j*.047,y=76+j*5.86
    g.save();g.translate(x,y);g.transform(1,.168,0,d,0,0)
    box(0,0,35,157,'#9d523a');box(0,-7,36,8,'#332e3e')
    box(0,0,5,152,'#fac685')
    for(let k=0;k<5;k++){
      const h=5+k*28.7
      box(4,h,29,20,'#3b3246')
      for(let f=0;f<4;f++){
        box(7+f*6,h+2,5.1,13.46,r()>.42?'#ffd884':'#815054')
      }
      for(let u=7;u<=32;u+=3)line(u,h+10,u,h+20,'#302d37',.97)
      box(4,h+10,30,1.6,'#332d31')
      box(0,h+20,34,4.2,'#f7be7d')
    }
    g.restore()
  }
  g.save();g.translate(350,165);g.transform(1,.164,0,.89,0,0)
  box(0,0,112,59,'#eeac6f');box(-4,0,120,4,'#ffd191')
  for(let j=0;j<3;j++){
    const x=7+j*35
    path('M'+x+' 57v-35q14 -17 28 0v35Z','#4e3341')
    box(x+3,31,21,17,'#ba725a');box(x+4,33,19,14,'#ffd689')
    box(x+12,33,2,15,'#71454a')
  }
  g.restore()
  const leaf=['#112e35','#194343','#336058','#9e9253']
  for(const x of [19,61,532])canopy(t,x,179,61,45,r,leaf,444)
  g.save();g.translate(148,0)
  path('M-22 220Q-5 199 -12 129L-26 102L-4 118L7 141L19 98L36 77L19 132L8 166Q6 202 21 220Z','#302932')
  for(let j=0;j<32;j++){
    const u=r(-84,85),y=r(47,155)
    path('M1 179Q'+(u*.35)+' '+(y+22)+' '+u+' '+y,null,'#302932',r(2,4))
  }
  for(let i=0;i<8;i++){
    const w=[23,35,52,66,77,83,96,69][i]
    canopy(t,r(-12,9),30+i*17,w,31,r,leaf,367)
  }
  for(let j=0;j<119;j++){
    const a=r(-.82,1.45),b=r(41,148)
    cycle(b*.54+20+Math.sin(a)*14,b,r(.84,2.6),j%2?'#c8984d':'#a0a65d')
  }
  path('M-9 201H9L16 217H-17Z','#dfc99b')
  line(-7,151,-51,221,'#262d38',2.7);line(11,154,68,221,'#262d38',2.7)
  box(-74,222,153,13,'#494239');box(-78,220,161,4,'#f0cb8b')
  for(let i=0;i<16;i++)canopy(t,-73+i*9.7,216,12,5,r,leaf,34)
  for(let i=0;i<48;i++)cycle(r(-65,65),r(211,219),r(.74,1.47),'#ee6546')
  g.restore()
  path('M52 236L-8 258L308 238L195 235Z','#713c43a8')
  for(let j=0;j<47;j++)cycle(r(0,540),r(0,89),r(.3,1.13),'#ffe3af')
}

function seal(t,mark,k){
  const {g,print}=t
  const stamp=mark.active?red:'#918873'
  g.save()
  g.translate(71+76.3*(k%7),679+69*Math.floor(k/7))
  g.rotate(([-4,6,-2,3,-9,4,-3,7,-2,4,-5,4,-3,7][k]||0)*TAU/360)
  g.strokeStyle=stamp
  if(!mark.active)g.setLineDash([2,3])
  for(const radius of mark.active?[29.7,26.38]:[27.84]){
    g.beginPath();g.arc(0,0,radius,0,TAU);g.lineWidth=mark.active?1.74:1.03;g.stroke()
  }
  const text=mark.active?mark.text:mark.short
  if(text.length===4){
    print(text.slice(0,2),0,-1.5,15.5,stamp,serif,700,'center')
    print(text.slice(2),0,16,15.5,stamp,serif,700,'center')
  }else print(text,0,6.1,mark.active?18.45:16,stamp,serif,mark.active?700:400,'center',43)
  g.restore()
}

// Keep Chinese opening and closing marks with their adjacent characters.
export function wrapLines(text,max=26){
  const chars=[...text]
  if(chars.length<=max)return [text]
  let point=Math.min(max,Math.ceil(chars.length*.58))
  while(point>1&&('（《“「'.includes(chars[point-1])||'，。！？、）》”」…'.includes(chars[point])))point--
  return [chars.slice(0,point).join(''),chars.slice(point).join('')]
}
function impression(t,entry,n){
  const {g,line,print}=t
  const y=428+n*94
  print(n?'02':'01',41,y,16,red,'Georgia,serif',700)
  line(70,y-12,70,y+1,'#9c8766',.9)
  if(entry){
    print(entry.label+'　·　'+entry.title,83,y,16.6,red,serif,700)
    for(const [j,str] of wrapLines(entry.body).entries()){
      print(str,41,y+29+j*24,19,ink,serif,500,'left',518)
    }
  }else{
    print(n?'还想记得……':'那天放学……',83,y,16,'#806f53',serif,400)
    g.save();g.setLineDash([2,4])
    for(const dy of [29,55])line(41,y+dy,557,y+dy,'#aba084',.98)
    g.restore()
  }
}
export function paintBook(canvas,data){
  const scale=2,w=600,h=840
  canvas.width=w*scale;canvas.height=h*scale
  // This surface is read out on each print. Prefer software rasterization so
  // anti-aliased branches do not depend on GPU batching across fresh loads.
  const g=canvas.getContext('2d',{alpha:false,willReadFrequently:true})
  if(!g)throw Error('canvas unavailable')
  g.scale(scale,scale)
  const t=tools(g),{box,line,print,cycle}=t
  const r=rng(data.image==='gate'?912:1933),night=data.image==='tower'
  box(0,0,w,h,paper)
  box(0,0,w,10,night?'#c27943':green)
  print('高 中 岛   /   黄 花 园',31,46,17.7,green,serif,700)
  line(238,39,416,39,'#9e9580',.89)
  print('放 学 手 记',569,46,16.8,red,serif,700,'right')
  g.save();g.translate(30,66);g.beginPath();g.rect(0,0,540,260);g.clip()
  if(night)evening(t,r);else morning(t,r)
  g.restore()
  print(night?'钟响了，一起走吧':'黄花园，放学了',37,380,36,green,serif,700,'left',432)
  g.save();g.translate(509,365);g.rotate(-.054)
  g.strokeStyle=red;g.lineWidth=1.5;g.strokeRect(-46,-17.6,100,34.8)
  print('毕业纪念',4,6.3,17,red,serif,700,'center');g.restore()
  line(36,397,565,397,'#a39c7d',1.4)
  for(let j=0;j<2;j++)impression(t,data.entries[j],j)
  line(36,596,565,596,'#bdb59b',.84)
  print('沿 途 的 印 章',39,627,19.6,green,serif,700)
  print(String(data.count).padStart(2,'0')+' / '+data.seals.length,560,627,19.6,green,'Georgia,serif',700,'right')
  data.seals.forEach((m,k)=>seal(t,m,k))
  line(30,797,570,797,'#a69c87',1.05)
  print('重庆   ·   北区路五十一号',34,824,14.8,green,serif,500)
  print(night?'至善楼   /   暮色':'黄花园校门   /   日光',566,824,14.8,green,serif,500,'right')
  // Reproducible paper flecks keep the local print the same on repeated visits.
  const grain=rng(1583)
  for(let j=0;j<5470;j++){
    const x=grain(0,w),y=grain(0,h)
    cycle(x,y,grain(.094,.92),j%4===0?'#6760391c':'#fff1cc20')
  }
  return canvas
}
