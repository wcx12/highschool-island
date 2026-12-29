import {TAU,rng,lerp} from './math.js'
import {rectUV,shade} from './mesh.js'
import {leaves,shrub,tree} from './trees.js'

// This plate has a different skyline and temporary art. It is not possible
// to place the cropped buildings consistently in the daily scene from these
// images. Draw only the visible exterior motifs, as in the plaza study.
function paleBlock(b){
  const stone='#f5e9da',concrete='#c9cbc5',rail='#e6e5df'
  const wings=[[-31.8,-98.1,-9.2,-78.3],[-9.2,-78.3,10.36,-97.63]]
  for(const [k,[x,z,X,Z]] of wings.entries()){
    const w=Math.hypot(x-X,z-Z),q=b.fork('取景中的浅色折角',[x,0,z],Math.atan2(z-Z,X-x))
    const h=3.33,n=19
    q.box(w/2,n*h/2,-3.2,w,n*h,6.4,concrete,'base')
    for(let bay=0;bay<3;bay++){
      const s=w/3,xx=s*(bay+.5),d=bay===1?2.11:.77
      q.box(xx,n*h/2,d/2,s,n*h,d,'#d6c1b8')
      q.panel(xx,n*h/2,d+.02,s-.949,n*h,'#c0cad4','city-row',0,rectUV(1,n/4))
      for(const side of [-1,1]){
        q.box(xx+side*(s/2-.21),n*h/2,d*.5,.44,n*h,d+.41,stone)
        q.box(xx+side*.17*s,n*h/2,d+.08,.172,n*h,.27,concrete)
      }
      for(let j=6;j<n;j++){
        const y=h*j
        q.box(xx,y,d+.09,s+.13,.238,.55,rail)
        if(bay===1||bay===k*2){
          q.box(xx,y+.634,d+.504,s-.88,.83,.329,'#fde0ce')
          q.box(xx,y+1.155,d+.537,s-.84,.122,.297,stone)
        }
      }
    }
    q.box(w/2,n*h-.058,-.827,w+.366,.42,6.46,rail)
  }
  b.box(-9.22,31.745,-76.93,2.183,63.49,1.237,'#bf948c')
  b.panel(-9.22,31.72,-76.303,1.317,63.24,'#a9b1b9','city-ledger',0,rectUV(.26,4.75))
}

function roundWindows(b){
  const X=-24.13,Z=-11,cream='#cccabb'
  const pt=(i,y,r)=>[X+r*Math.sin(i*TAU/48),y,Z+r*Math.cos(i*TAU/48)]
  function arc(y,h,r,c){
    for(let i=-6;i<26;i++)b.quad(pt(i,y,r),pt(i+1,y,r),pt(i+1,y+h,r),pt(i,y+h,r),c,'plain')
  }
  arc(.026,21.31,6.93,'#405258')
  for(let j=0;j<5;j++){
    const y=2.332+j*4.097
    for(let i=-6;i<26;i++){
      const a=pt(i,y+.845,7.027),c=pt(i+1,y+.845,7.027)
      b.quad(a,c,pt(i+1,y+3.963,7.027),pt(i,y+3.963,7.027),i%3?'#96bac1':'#c3c8bb','window')
      b.beam(a,pt(i,y+4.013,7.027),.092,.078,cream,'plain')
      b.beam(pt(i,y+3.261,7.037),pt(i+1,y+3.261,7.037),.085,.091,cream)
      b.beam(pt(i,y,7.276),pt(i+1,y,7.276),.517,.18,'#22292c')
      b.beam(pt(i,y+.78,7.191),pt(i+1,y+.78,7.191),.424,.107,'#c8c4b6')
    }
    arc(y,.832,7.088,'#49423b')
    if(j===4)for(let i=2;i<15;i++){
      // Brass-coloured insets, with no legible building name.
      b.beam(pt(i+.152,y+.387,7.117),pt(i+.69,y+.387,7.117),.104,.259,'#ca9551','metal')
    }
  }
  b.post(X,Z,21.11,.417,7.735,'#d5dbd4','plain',48)
  b.post(X,Z,21.525,.604,7.391,'#576567','plain',48)
}

function brickWing(b){
  const x=-17.791,y=14.52,z=-18.65
  b.box(x,y,z-2.439,16.81,29.04,4.87,'#ba674b','grain')
  for(let j=0;j<9;j++){
    const level=1.017+3.097*j
    for(let i=0;i<3;i++){
      const xx=x+(i-1)*5.41
      b.panel(xx,level+1.47,z,4.27,2.47,'#cacbc1','city-row',0,rectUV(.75,.25))
      b.box(xx,level+.184,z,4.373,.158,.343,'#d7d2b9')
      b.box(xx,level+2.714,z,4.373,.134,.349,'#ece3cd')
      for(const s of [-1,1])b.box(xx+s*2.156,level+1.493,z,.123,2.582,.304,'#e5ded6')
    }
  }
  b.box(x,8.984,z+.132,16.88,1.091,.267,'#af2b26')
  b.box(x,5.953,z+.132,16.82,2.131,.268,'#1e99f3')
  b.box(x,7.309,z+.033,16.82,.976,.042,'#75aed3')
  for(let i=0;i<14;i++){
    b.panel(x-7.565+i*1.17,9.07,z+.271,.672,.145,'#f8e2bd')
    b.panel(x-7.564+i*1.17,5.735,z+.271,.72,.204,'#efeeeb')
    b.panel(x-7.564+i*1.17,6.021,z+.271,.59,.091,'#f4feff')
    b.box(x-7.614+i*1.17,7.32,z+.078,.098,1.123,.081,'#47616f')
  }
  for(const s of [-1,1])b.box(x+s*8.41,14.467,z-.031,.312,28.934,.329,'#c4bba9')
  b.box(x,29.05,z-2.447,17,.272,5.32,'#8f7867')
}
function artwork(palette){
  return palette.illustration('rainy-school-show',1024,256,(g,w,h)=>{
    // An invented little exhibition, drawn with the island's river and hill
    // colours. No photographic images or borrowed school posters.
    for(let n=0;n<8;n++){
      g.save()
      g.translate(n*128,0)
      g.beginPath();g.rect(0,0,128,h);g.clip()
      const c=['#652158','#854778','#267fa6','#e3ceb9','#245c90','#3b868a','#e87d5f','#245c90'][n]
      g.fillStyle=c;g.fillRect(0,0,128,h)
      g.fillStyle='#fff2d5';g.fillRect(9,18,69,4);g.fillRect(9,26,48,2)
      g.beginPath();g.arc(86,153-6*n,n%2?26:17,0,TAU);g.fill()
      for(let i=0;i<4;i++){
        g.beginPath();g.moveTo(-10,h)
        g.quadraticCurveTo((n%3)*67,51+38*i,145,128+29*i)
        g.lineTo(145,h);g.fillStyle=['#96b4b5','#597b90','#2d4853','#326569'][i];g.fill()
      }
      g.restore()
    }
  })
}

function stands(b){
  const key=artwork(b.palette),n=8
  for(let j=0;j<n;j++){
    // A short break between the first easel and the long row leaves
    // space for the clipped tree. The stands do not bisect its trunk.
    const u=j===0?0:.365+(j-1)*.635/(n-1),v=j===0?.088:.365+j*.635/(n-1)
    const a=[lerp(-10.942,-6.137,u),.124,lerp(-3.783,-18.186,u)]
    const c=[lerp(-10.942,-6.137,v),.124,lerp(-3.783,-18.186,v)]
    const d=[c[0],3.802,c[2]],e=[a[0],3.802,a[2]]
    b.quad(a,c,d,e,'#f9fafc',key,rectUV(1/n,1,u,0))
    b.beam(a,c,.129,.17,'#5d5e5f')
    b.beam(d,e,.089,.067,'#bcc3c4')
    b.post(a[0],a[2],.051,3.794,.042,'#dad1b6','metal',6)
    if(!j)b.post(c[0],c[2],.051,3.794,.042,'#dad1b6','metal',6)
  }
  b.post(-6.137,-18.186,.051,3.794,.042,'#dad1b6','metal',6)
}

function grotto(b){
  const r=rng(7306)
  b.box(-4.68,.231,-23.96,9.77,.462,4.338,'#696461','grain')
  b.box(-4.68,.485,-23.96,9.906,.106,4.39,'#b8aa90','grain')
  b.floor(-4.68,.546,-23.96,9.501,4.11,'#312d21','grain')
  for(let i=0;i<32;i++){
    const x=r(-8.06,-1.754),u=Math.max(0,1-((x+5.62)/4.34)**2)
    const y=.587+(i%4)*.92*u
    const a=[x,y,r(-24.22,-22.44)]
    const h=r(.425,.969),w=r(.659,1.353)
    const c=i%2?'#374349':'#283533'
    b.orb(...a,w,h,r(.72,1.12),shade(c,r(.584,1.055)),'plain',7,5,.287)
    if(i%4===3)shrub(b,x,y+h*.931,a[2],w*.82,.331,.527,'#314b2f',964+i,16)
  }
  for(let i=0;i<12;i++){
    const x=-4.245+i*.317
    b.orb(x,.685,-21.908,.211,.173,.138,i%2?'#b31915':'#e03c23','plain',6,4,.39)
  }
  b.contact(-4.775,0,-23.973,14.477,6.19,.86,true)
}

function garden(b){
  const pick=rng(6214),dark=['#16201d','#213c36','#304840','#658661']
  for(const [i,[x,y,z,w,h,d]] of [
    [-17.2,19.55,-17.51,3.991,5.41,2.93],[-12.69,18.97,-16.275,6.22,2.057,2.358],
    [-8.451,17.96,-16.286,3.92,2.69,2.02],[15.872,18.24,-15.022,4.481,3.389,3.226],
    [12.353,16.154,-15.871,2.472,1.965,1.873],
    [-12.35,6.717,3.156,2.739,2.354,2.348],[-12.124,4.952,3.306,2.747,1.906,1.798],
    [-11.414,8.419,3.18,2.818,1.307,1.577],
    [-1.293,10.332,-23.132,5.791,3.181,3.114],[4.671,8.33,-22.761,4.369,2.964,3.612],
    [8.625,8.911,-22.131,3.642,3.264,3.754],[-4.72,7.29,-24.56,5.538,3.734,3.085],
    [-5.513,5.18,-24.896,3.139,1.862,3.119]
  ].entries()){
    const left=i>=5&&i<8
    const root=left?[-14.031,0,3.976]:[x+(x<0?-1:1),0,z]
    const branch=[root[0],y*.52,root[2]]
    b.tube(root,branch,.276,.187,'#45352a','bark',8)
    b.tube(branch,[x,y,z],.194,.068,'#4c392d','bark',8)
    const sun=i===3||i===4
    const scale=sun?5.52:i===6?1.1:left?2.46:i===10?3.42:i>8?1.92:1
    const colors=dark.map(c=>shade(c,scale))
    leaves(b,x,y,z,w,h,d,pick,colors,i>7?139:189,left?.119:.13,'leaf',i===6?.902:i>=3&&i<=7?.711:.957)
  }
  for(let i=0;i<3;i++){
    const x=[-13.546,-10.671,-9.657][i],z=[-11.462,-14.786,-17.356][i],h=4.867-.07*i
    b.post(x,z,.201,h,.133,'#574534','bark',9,.075)
    shrub(b,x,h,z,i===1?1.286:1.089,.811,1.08,'#205537',898+i,59)
    shrub(b,x,h-1.477,z,1.143,.776,1.2,'#284d2f',784+i,64)
    shrub(b,x,h-2.812,z,1.272,.514,1.2,'#395529',933+i,53)
  }
  tree(b,12.24,0,-28.981,13.617,7.44,'shade',8197,1)
  for(let i=0;i<6;i++){
    const x=-10.633+i*1.713,z=-29.104+pick(-1,1)
    shrub(b,x,1.584,z,1.48,1.578,1.47,'#273737',5164+i,37)
  }
  b.box(-11.451,.347,-7.21,1.761,.694,2.29,'#49463a','grain')
  b.box(-11.451,.707,-7.21,1.839,.105,2.352,'#8f8874','grain')
  b.post(-11.346,-7.152,.659,3.549,.138,'#4c4135','bark',9,.078)
  for(let i=0;i<3;i++)shrub(b,-11.227+i*.048,1.449+i*1.267,-7.124,.904,.674,.836,'#1c4826',1283+i,79)
  grotto(b)
}
export function albumSetting(b){
  paleBlock(b)
  roundWindows(b)
  brickWing(b)
  stands(b)
  garden(b)
}
