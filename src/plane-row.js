import {plot} from './row-plan.js'
import {high} from './district.js'
import {planeLeaf,leafScatter} from './avenue.js'
import {PI,rng} from './math.js'
import {rectUV,shade,blend} from './mesh.js'
import {palm,leaves,card} from './trees.js'
import {planeTrees} from './plane-trees.js'

// Model units are local to the island. Positions fit the repeated rectangles
// in the 2020 picture, constrained to the previously blocked edge of the stands.
// The last two colours continue the line where the edges are indistinct.
const {first,step,thick,span,tall,rim,sill,number}=plot
export const groves=Array.from({length:number},(_,i)=>({
  i,x:first+i*step,z:rim-span/2,
  // The trees beside the small riser are pollarded. Looking across them
  // from the upper walk, the vertical name of Zhishan remains visible.
  h:[8.81,9.37,7.9,8.02,8.57,7.81,7.19,5.3,4.47,4.11,4.31,4.63,5.21,6.03][i]
}))
export const fieldLampXs=Array.from({length:7},(_,i)=>first+step*(.84+2*i))
export const railZ=-156.899
const grey='#1b2226'
function longRail(b){
  const z=railZ
  for(const [y,h,d] of [[.553,.053,.119],[.655,.033,.057],[1.261,.036,.059],[1.482,.046,.074]]){
    b.box(-58,y,z,64,h,d,grey)
  }
  for(let i=0;i<32;i++){
    const x=-89+i*2
    for(let j=0;j<12;j++){
      b.box(x-1+j/6,.999,z,j?.023:.041,.947,j?.028:.057,j?'#161e21':grey)
    }
  }
  for(const x of fieldLampXs){
    b.box(x,.724,z,.206,1.444,.206,grey,'metal')
    b.box(x,1.451,z,.228,.053,.228,grey)
    b.box(x,1.615,z,.161,.32,.161,grey)
    b.box(x,1.769,z,.29,.043,.29,grey)
    b.box(x,1.846,z,.256,.173,.256,'#b8bcb8','plain')
    b.box(x,1.944,z,.323,.034,.323,grey)
    b.box(x,1.975,z,.219,.032,.219,grey)
    for(const a of [-1,1]){
      for(const d of [-1,1])b.box(x+a*.133,1.848,z+d*.133,.022,.172,.022,grey)
      b.box(x,1.86,z+a*.136,.021,.16,.014,grey)
      b.box(x+a*.136,1.86,z,.014,.16,.021,grey)
      b.box(x,1.828,z+a*.136,.264,.016,.014,grey)
      b.box(x+a*.136,1.828,z,.014,.016,.264,grey)
    }
  }
}
function stoneWalk(b){
  const pick=rng(42338)
  b.floor(-57.24,.006,-152.14,78,6.62,'#b0ae9c','paver',rectUV(78,6.62))
  for(const [z,d,c] of [[-155.217,.151,'#5b81ac'],[-155.097,.058,'#758397'],[-149.152,.197,'#817e77']]){
    b.floor(-57.24,.011,z,78,d,c,'grain')
  }
  for(let i=0;i<40;i++){
    const x=first+(i-3.55)*step/2
    b.floor(x,.013,-152.13,pick(.126,.19),5.68,i%4?'#999792':'#797e7d','grain')
    for(let j=0;j<3;j++){
      const z=-153.94+j*1.89
      b.floor(x+.143,.013,z,.136,.136,'#82837f','grain')
      b.floor(x+.497,.012,z,.508,.048,'#b1a99f','grain')
    }
  }
}
function planters(b){
  for(const {x,z,i} of groves){
    b.box(x,.049,z-.032,1.381,.102,1.317,'#888277','grain')
    b.box(x,.127,z-.032,1.318,.075,1.288,'#b4ada0','stone')
    b.floor(x,.166,z,1.17,1.091,'#3b3d24','grain')
    b.contact(x,0,z,2.617,2.083,.58,true)
    const r=rng(2311+i*97)
    const greens=['#1b2812','#344215','#5c711b','#758c2e']
    for(const side of [-1,1]){
      leaves(b,x+side*.45,.186,z,.058,.042,.441,r,greens,19,.115,'leaf',.416)
      leaves(b,x,.19,z+side*.432,.44,.044,.068,r,greens,17,.12,'mass',.528)
    }
  }
}
// Near-ground details take inspiration from a second photograph in the
// chapter. It cannot establish where the two pictures touch. This part
// of the garden, including the small strip of ferns, is an interpretation.
function fernStrip(parent){
  const b=parent.fork('树池 · 蕨与小花')
  b.group.userData.detailLimit=49
  const draw=rng(33175)
  for(let j=6;j<groves.length-1;j++){
    const x=groves[j].x+step/2,z=groves[j].z
    const w=step-1.385
    b.box(x,.038,z,w,.083,1.275,'#898071','grain')
    b.box(x,.124,z,w,.089,1.19,'#bfbcb1','stone')
    b.floor(x,.17,z,w-.06,1.071,'#392c1d','grain')
    b.contact(x,0,z,w*1.211,2.01,.5,true)
    const start=x-.59,end=x+.612
    for(const [u,h,rad]of[[start,.509,.352],[end,.39,.272]]){
      b.post(u,z,.158,h,rad,'#6c5a48','bark',11,rad*.78,{radial:i=>1+.063*Math.sin(7*i+j)})
      b.post(u,z,.158+h,.013,rad*.733,'#ac946f','grain',11)
      b.post(u,z,.171+h,.005,rad*.528,'#937956','grain',11)
      b.post(u,z,.176+h,.003,rad*.453,'#bba17d','grain',11)
    }
    for(let i=0;i<7;i++){
      const u=x-1.41+i*.46
      const v=z+draw(.265,.381)
      for(let k=0;k<(b.palette.low?5:10);k++){
        const a=k*2.4+j,dx=Math.cos(a),dz=Math.sin(a)
        const t=draw(.217,.417),r=.098,h=draw(.115,.273)
        const c=shade('#61872c',draw(.41,1.56)),w=t*dx,q=t*dz
        card(b,[u+w*.5,.17+h,v+q*.5],[-dz*r,0,dx*r],[w*.5,h,q*.5],c,'spray-palm',[dx*.414,.91,dz*.414])
      }
      leaves(b,u,.282,z+.016,.332,.152,.407,draw,['#0f1e18','#13391d','#245b26','#44863c'],12,.232,'mass',.79)
      if((i+j)%3!==0){
        const pos=[u,.473,z+.419]
        b.tube([u,.174,z+.301],pos,.016,.009,'#488431','plain',4)
        for(let k=0;k<4;k++){
          const a=draw(-.11,1.21),p=[pos[0]+draw(-.127,.092),pos[1]+draw(-.069,.082),pos[2]+draw(-.08,.08)]
          card(b,p,[.082,0,.039],[-.024,.084,a*.073],k===0?'#ff5630':'#f0301b','spray-flower',[0,.81,.58])
        }
      }
    }
  }
}
// New field-note exhibition, drawn from scratch. No photographs, logos,
// student work, visitor signs or competition mascots are in the textures.
const titles=['梧桐的叶脉','斑驳的树皮','舒展的蕨叶','蒲公英的风','花坛的来客','雨后的水洼','攀上栏杆的藤','枝头的白花','草地里的露珠','种子的旅行','斜阳下的翅膀','光斑的形状','落在书里的叶','明天的树荫']
const dyes=['#2a71ed','#2463df','#2662dd','#1c40a7','#1d46ba','#1d40aa','#143596','#39379e','#403593','#46358c','#512e7f','#5a2675','#63205b','#781d57']
function printSheet(palette){
  const edge=palette.low?512:1024
  return palette.illustration('树下 · 博物课',edge,edge,(ctx,w,h)=>{
    ctx.scale(w/1024,h/1024)
    for(let i=0;i<number;i++){
      ctx.save();ctx.translate(i%4*256,Math.floor(i/4)*256)
      ctx.fillStyle=dyes[i];ctx.fillRect(0,0,256,256)
      const fold=ctx.createLinearGradient(0,176,217,78)
      fold.addColorStop(0,'#020722bc');fold.addColorStop(.31,'#04082c33')
      fold.addColorStop(.71,'#05226304');fold.addColorStop(1,'#2b68e600')
      ctx.fillStyle=fold;ctx.fillRect(0,0,256,256)
      ctx.fillStyle='#def2ff'
      ctx.font='500 18px sans-serif'
      ctx.fillText('第 '+String(i+1).padStart(2,'0')+' 期　校园博物课',32,57,199)
      ctx.font='500 18px sans-serif'
      ctx.fillText(titles[i],32,81,192)
      ctx.font='400 11px sans-serif'
      ctx.fillText('HUANGHUAYUAN',30,117)
      ctx.fillText('NATURE JOURNAL',30,132)
      ctx.translate(196,207);ctx.rotate(.57-i*.043);ctx.scale(.59,.59)
      ctx.strokeStyle='#d4efff';ctx.lineWidth=2.1
      ctx.beginPath()
      ctx.moveTo(0,25);ctx.bezierCurveTo(-46,2,-17,-22,0,-33)
      ctx.bezierCurveTo(12,-11,41,13,0,25)
      ctx.moveTo(0,36);ctx.lineTo(0,-26)
      for(let j=0;j<4;j++)for(const side of [-1,1]){
        ctx.moveTo(0,20-9*j);ctx.lineTo(side*(j===3?8:14),9-j*9)
      }
      ctx.stroke();ctx.restore()
    }
  },{bright:true,cut:.08})
}
function pennants(b){
  const wave=b.palette.illustration('蓝色的风',128,256,(g,w,h)=>{
    g.fillStyle='#aecbd5';g.fillRect(0,0,w,h)
    for(const [i,c] of ['#1178b7','#259cca','#32a5c0','#c9e2ec','#056a83'].entries()){
      g.fillStyle=c;g.beginPath()
      g.moveTo(-10+i*4,28+i*30);g.bezierCurveTo(54,34+i*28,24+i*8,141,152,186+i*12)
      g.lineTo(152,201+i*12);g.bezierCurveTo(64,183,0,100+i*31,0,75+i*33);g.closePath();g.fill()
    }
    g.fillStyle='#ac5551';g.beginPath();g.ellipse(36,190,14,66,-.42,0,Math.PI*2);g.fill()
  },{bright:true,double:true})
  for(const [x,z,w,h,k]of[[-73.33,-155.84,2.63,4.454,2.446],[-69.75,-155.59,2.24,4.262,2.153]]){
    const p=(s,t)=>[x+w*s,h-k*(1-t)-s*.163,z+.083*s-.058*t+.047*Math.sin(t*6)]
    for(let i=0;i<7;i++){
      const a=i/7,d=(i+1)/7
      b.quad(p(0,a),p(1,a),p(1,d),p(0,d),'#f7ffff',wave,rectUV(1,d-a,0,a))
    }
    for(const t of [0,1])b.tube(p(0,t),p(1,t),.014,.014,'#9a9587','plain',5)
    for(const s of [0,1])b.tube(p(s,1),[x+w*s,h+.834,z],.008,.008,'#77614b','plain',4)
    b.tube([x,h+.834,z],[x+w,h+.834,z],.009,.009,'#77614b','plain',4)
    for(const s of [0,1])b.tube([x+w*s,h+.834,z],[x+w*s,.114,z],.018,.018,'#6a5d4c','plain',5)
  }
  b.box(-19.932,1.694,-154.31,1.216,.341,2.818,'#a00072')
  b.box(-20.1,1.44,-154.31,.873,.172,2.65,'#f8eef4')
  for(const z of [-155.47,-153.155]){
    b.box(-20.11,.731,z,.247,1.465,.206,'#943158')
    b.box(-20.11,.362,z,.389,.504,.39,'#9d166a')
  }
}
// A pale ribbon of balconies beyond the tree line in the 2020 walk.
// A background for this picture only. A range of plausible distances put
// these blocks in unsubstantiated places above the roof in other views.
function hillFlats(parent){
  const b=parent.fork('远山 · 粉墙',[32.06,-1.59,-225.1],-.694)
  b.group.scale.setScalar(.354)
  const id='plain'
  const tile=(x,y,z,w,h,d,c)=>b.box(x,y,z,w,h,d,c,id)
  const lite='#ffede1',rose='#e9bdb2',slate='#647277',peach='#f4caba'
  const rnd=rng(17739)
  for(const [x,z,w,n,wall,bays] of [[-7.77,0,28.9,23,peach,5],[12,-5.33,10.7,22,slate,2],[31.8,-1.47,29.1,23,lite,6]]){
    const step=6.911,H=n*step
    tile(x,H/2-2,z-11,w,H+4,22,wall)
    tile(x,H,z-10.88,w+1.3,1.74,23,lite)
    tile(x,H+.86,z-10,w*.6,1.71,14,rose)
    for(let i=1;i<n;i++){
      const y=i*step+step*.47
      tile(x,y-2.84,z+.77,w+.68,.66,2.19,lite)
      tile(x,y-2.18,z+.58,w,.652,1.69,wall===slate?slate:rose)
      for(let j=0;j<bays;j++){
        const u=w/bays,v=x+(j+.5-bays*.5)*u
        b.panel(v,y+.04,z+.124,u-.54,3.49,rnd()>.39?'#858e8c':'#627175',id)
        b.panel(v+.51,y+.04,z+.187,.288,3.52,lite,id)
        b.panel(v,y+.859,z+.196,u-.57,.28,lite,id)
        if(rnd()>.73)tile(v+.44,y-1.576,z+.987,1.88,.976,.78,'#dad5c5')
      }
    }
    for(const side of [-1,1]){
      tile(x+side*(w*.5-.39),H*.5,z+.69,1.06,H,2.36,lite)
      tile(x+side*(w*.5-.47),H*.5,z+1.88,.326,H,.27,'#998f80')
    }
  }
}
function temporary(b){
  hillFlats(b)
  pennants(b)
  const design=printSheet(b.palette)
  for(const {i,x,z} of groves){
    const tone=dyes[i]
    const h=tall-sill,c=(sill+tall)*.5
    b.box(x,c,z,thick,h,span,tone,'plain',{mask:15})
    b.box(x-thick/2,c,z,.016,h,span,shade(tone,.962))
    b.box(x,c,z+span/2,thick,h,.016,blend(tone,'#86c5f7',i<2?.252:.067))
    b.panel(x-thick/2-.011,c,z,span,h,'#ffffff',design,-PI/2,rectUV(.244,.244,.25*(i%4)+.003,.753-.25*Math.floor(i/4)))
    // These collars are open at the top around the trunk.
    for(const s of [-1,1]){
      b.box(x+s*thick*.5,tall-.008,z,.024,.022,span+.015,shade(tone,1.26))
      b.box(x,tall-.008,z+s*span*.5,thick,.022,.024,shade(tone,1.26))
    }
    b.box(x,c-.273,z+span/2+.014,thick*.57,.015,.01,'#b2cee4')
    b.box(x,c-.309,z+span/2+.014,thick*.41,.008,.01,'#b2cee4')
  }
  for(let i=0;i<13;i++){
    const x=-82.782+1.21*i
    const h=1.914+.06*i
    b.box(x,h/2,-156.782,1.213,h,.055,'#ebeee9','grain')
    b.box(x,1.386+i*.016,-156.741,1.212,.037,.031,'#ad897d')
    b.box(x,h,-156.781,1.211,.049,.07,'#ecefe9')
    b.box(x-.598,h/2,-156.748,.015,h,.016,'#c8c5b8')
  }
}
export function buildPlanes(root){
  const b=root.fork('梧桐大道 · 场边',[0,high,0])
  const display=b.fork('蓝色展牌')
  display.group.visible=false
  const ordinary=b.fork('梧桐大道 · 落叶')
  ordinary.group.userData.detailLimit=41
  planeLeaf(ordinary)
  const rnd=rng(3166)
  for(let i=0;i<79;i++){
    const z=i%4===1?rnd(-151,-149.38):rnd(-154.99,-153.48)
    leafScatter(ordinary,rnd(-89.1,-27.8),.034,z,rnd(0,2*PI),rnd(.094,.17),i%2?'#ffcd63':'#d79152')
  }
  longRail(b)
  stoneWalk(b)
  planters(b)
  fernStrip(b)
  planeTrees(b,groves)
  temporary(display)
  palm(b,-84.62,.587,-158.014,.736)
  palm(b,-81.59,.59,-158.136,.874)
  return {
    get active(){return display.group.visible},
    display(next){
      if(next===display.group.visible)return false
      display.group.visible=next
      ordinary.group.visible=!next
      return true
    }
  }
}
