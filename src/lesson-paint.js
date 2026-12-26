import {rng,TAU} from './math.js'
const brush='KaiTi,STKaiti,"楷体","Songti SC",SimSun,serif'
const chalk='#efecd0',peach='#f3b69b'
function stroke(g,xy,color=chalk,width=3){
  g.strokeStyle=color;g.lineWidth=width;g.beginPath()
  xy.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y))
  g.stroke()
}

export function slate(g,w,h,clean=false){
  g.save()
  g.scale(w/1600,h/480)
  const random=rng(546)
  const fade=g.createLinearGradient(0,0,1580,237)
  fade.addColorStop(0,'#23514c');fade.addColorStop(.27,'#183e36')
  fade.addColorStop(1,'#153730')
  g.fillStyle=fade;g.fillRect(0,0,1600,480)
  const stain=g.createRadialGradient(570,200,10,570,200,732)
  stain.addColorStop(0,'#bddbd019');stain.addColorStop(1,'#b6c2bc00')
  g.fillStyle=stain;g.fillRect(0,0,1600,480)
  g.lineJoin=g.lineCap='round'
  for(let i=0;i<136;i++){
    const x=random(-50,1687),y=random(36,573)
    g.strokeStyle=i%2?'#6886750e':'#fcfff00a'
    g.lineWidth=random(3,30)
    g.beginPath();g.moveTo(x-75,y)
    g.bezierCurveTo(x-52,y-60,x+24,y-91,x+108,y-95)
    g.stroke()
  }
  if(!clean){
    g.fillStyle=chalk;g.font='bold 60px '+brush
    g.fillText('从球场到抛物线',71,100)
    stroke(g,[[73,119],[322,116],[531,122]],'#e7c267',4)
    g.font='italic 52px Georgia,serif'
    g.fillText('y  =  − (x − 2)² + 4',77,204)
    g.font='43px '+brush
    g.fillText('顶点 ( 2, 4 )',74,298)
    g.fillText('对称轴  x = 2',74,378)
    const x=668,y=386,A=113,B=76
    stroke(g,[[568,y],[1191,y],[1172,y-11]],chalk,3)
    stroke(g,[[x,430],[x,40],[x-11,56]],chalk,3)
    stroke(g,[[x+2*A,y],[x+2*A,y-4*B],[x,y-4*B]],'#b8e2d97c',3)
    const curve=Array.from({length:111},(_,i)=>{
      const t=i*.038-.09
      return [x+A*t,y-B*(4-(t-2)**2)]
    })
    stroke(g,curve,'#f4cb65',5)
    for(const t of [0,2,4]){
      g.fillStyle=peach
      g.beginPath();g.arc(x+A*t,y-B*(4-(t-2)**2),9,0,TAU);g.fill()
    }
    g.fillStyle=chalk;g.font='italic 36px Georgia,serif'
    for(const [s,u,v] of [['O',632,427],['2',x+2*A-9,y+38],['4',x+4*A-9,y+38],['4',x-35,y-B*4+9],['y',x+19,51],['x',1191,428]])g.fillText(s,u,v)
    stroke(g,[[1260,57],[1256,424]],'#dbe3c4af',3)
    g.fillStyle='#fee0a2';g.font='bold 48px '+brush
    g.fillText('今 日 值 日',1301,111)
    g.font='46px '+brush;g.fillStyle=chalk
    g.fillText('擦黑板',1328,211);g.fillText('排桌椅',1328,294)
    g.fillText('关好灯',1328,377)
  }
  for(let i=0;i<16800;i++){
    g.fillStyle=i%2?'#effff50e':'#06232233'
    g.fillRect(random(0,1600),random(0,480),random(.6,3.6),random(.5,2.4))
  }
  g.restore()
}

export function lessonMaterials(palette){
  palette.illustration('chalkboard',1600,480,(g,w,h)=>slate(g,w,h))
  palette.illustration('pencilOak',384,256,(g,w,h)=>{
    const r=rng(671),fade=g.createLinearGradient(0,0,w,h)
    fade.addColorStop(0,'#ffecd1');fade.addColorStop(.58,'#fffcf0');fade.addColorStop(1,'#ead7c0')
    g.fillStyle=fade;g.fillRect(0,0,w,h)
    for(let i=0;i<681;i++){
      const y=r(-10,h+10)
      g.lineWidth=r(.3,2.1);g.strokeStyle=i%5?'#633e1414':'#ffe6b243'
      g.beginPath();g.moveTo(0,y);g.bezierCurveTo(125,y+r(-7,9),260,y-6,w,y+2);g.stroke()
    }
  },{rough:.57})
  palette.illustration('afterClass',512,512,(g,w,h)=>{
    g.translate(w/2,h/2);g.fillStyle='#fffce3';g.beginPath()
    g.arc(0,0,250,0,TAU);g.fill()
    g.strokeStyle='#2d4746';g.lineWidth=17;g.stroke()
    for(let i=0;i<60;i++){
      g.rotate(TAU/60);g.fillStyle='#405a53'
      g.fillRect(-2.5,-228,5,i%5?8:23)
    }
    g.textAlign='center';g.font='bold 49px Arial,sans-serif'
    for(let i=1;i<=12;i++)g.fillText(String(i),Math.sin(TAU*i/12)*166,-Math.cos(TAU*i/12)*166+17)
    stroke(g,[[0,-179],[0,0],[56,98]],'#273e3e',14)
    stroke(g,[[-33,-48],[119,170]],'#aa3720',5)
  },{cut:.4})
  palette.illustration('workSheet',450,584,(g,w,h)=>{
    g.fillStyle='#fffce6';g.fillRect(0,0,w,h)
    g.fillStyle='#354c5e';g.font='bold 34px '+brush
    g.fillText('课 堂 笔 记',39,53)
    for(let i=0;i<14;i++)stroke(g,[[28,77+i*35.5],[427,77+i*35.5]],'#b5b9a9',1.52)
    stroke(g,[[61,340],[61,153]],'#446689')
    stroke(g,[[35,320],[392,320]],'#446689')
    stroke(g,Array.from({length:71},(_,j)=>[59+4.5*j,320-((35*35)-(j-35)**2)*.127]),'#c57142',5)
    g.font='italic 27px Georgia,serif';g.fillText('y = − (x − 2)² + 4',47,131)
    g.fillText('O',35,352);g.fillText('2',207,352);g.fillText('4',369,352)
    g.font='31px '+brush;g.fillText('四点五十，窗外有风。',53,461)
  })
  palette.illustration('classNews',1024,400,(g,w,h)=>{
    const r=rng(109)
    g.fillStyle='#326b61';g.fillRect(0,0,w,h)
    g.fillStyle='#fae8aa';g.font='bold 72px '+brush
    g.fillText('一周小记',48,104)
    for(let i=0;i<6;i++){
      g.save()
      g.translate(121+i*154,222+r(-9,19));g.rotate(r(-.14,.11))
      g.fillStyle=['#fff0ce','#badce6','#ead4b8'][i%3]
      g.fillRect(-63,-74,126,176)
      g.fillStyle=i%2?'#b15f3e':'#217266';g.beginPath();g.arc(0,-72,6,0,TAU);g.fill()
      g.fillStyle='#2c4c4d';g.font='bold 29px '+brush
      g.fillText(['球赛','借书','春游','值日','夏夜','假期'][i],-32,-30)
      for(let j=0;j<5;j++)g.fillRect(-48,j*18,r(47,96),2)
      g.restore()
    }
    stroke(g,[[743,369],[796,324],[838,365],[912,311],[972,348]],'#f9da8b',4)
  })
}

export function inscription(g,w,h,words){
  slate(g,w,h,true)
  g.save();g.scale(w/1600,h/480)
  g.fillStyle=chalk;g.font='bold 161px '+brush;g.textAlign='center'
  g.translate(800,237);g.rotate(-.027)
  g.fillText(words,0,24)
  stroke(g,[[-398,107],[-166,102],[170,113],[309,108],[386,109]],'#f0bf61',6)
  const s=words==='明天见'
  if(s){
    for(let i=0;i<8;i++){
      const a=i*TAU/8,u=Math.cos(a),v=Math.sin(a)
      stroke(g,[[492+58*u,-54+58*v],[492+80*u,-54+80*v]],'#f6ce66',5)
    }
    g.beginPath();g.arc(492,-54,41,0,TAU);g.stroke()
    stroke(g,[[671,105],[540,117],[480,146],[458,142],[548,97],[445,111]],chalk,4)
  }else if(words==='再投一球'){
    g.beginPath();g.arc(532,-41,62,0,TAU);g.strokeStyle='#e8a168';g.stroke()
    stroke(g,[[490,-86],[575,3]],'#e8a168',5)
    stroke(g,[[575,-86],[489,3]],'#e8a168',5)
    stroke(g,[[447,41],[511,51],[591,51],[644,38]],chalk,4)
  }else{
    stroke(g,[[473,-102],[537,-82],[598,-102],[598,3],[537,24],[473,3],[473,-102]],'#d5e5d3',4)
    stroke(g,[[537,-82],[537,24]],chalk,4)
    g.font='36px '+brush
    g.fillText('103',561,-13)
  }
  const r=rng(1005)
  g.fillStyle='#254c4172'
  for(let i=0;i<6100;i++)g.fillRect(r(-531,609),r(-204,164),r(.38,3.6),r(.38,2.1))
  g.restore()
}
