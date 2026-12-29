import {lightPaving} from './rain-slate.js'
import {Batch} from './mesh.js'
import {HALL,TREE} from './plan.js'
import {TAU,rng} from './math.js'
import {leaves,shrub,card} from './trees.js'

// Estimated in the shared hall frame. The front face also defines the
// reflecting plane in the rain lens. These sets never obstruct free play.
export const sign=Object.freeze({x:4.11834,z:25.81533,angle:1.13794,w:7.31823,h:3.57384,y:.017})

function artwork(palette){
  const width=palette.low?512:1024
  return palette.illustration('under-one-umbrella',width,width/2,(g,w,h)=>{
    g.scale(w/1024,h/512)
    const blush=g.createLinearGradient(200,0,430,512)
    blush.addColorStop(0,'#a6369c')
    blush.addColorStop(.52,'#8a247b')
    blush.addColorStop(1,'#7d1e6e')
    g.fillStyle=blush;g.fillRect(0,0,1024,512)
    const side=g.createLinearGradient(0,0,1024,0)
    side.addColorStop(0,'#ff91ed3d')
    side.addColorStop(.425,'#8306621a')
    side.addColorStop(.792,'#66005520')
    side.addColorStop(1,'#3402465e')
    g.fillStyle=side;g.fillRect(0,0,1024,512)
    // An original paper boat on ripples. No event logo or photograph.
    g.save();g.translate(156,157)
    g.strokeStyle='#f4dfd7';g.lineWidth=4.8;g.lineJoin='round'
    g.beginPath()
    g.moveTo(-52,-6);g.lineTo(0,9);g.lineTo(52,-6)
    g.lineTo(30,18);g.lineTo(-34,18);g.closePath();g.stroke()
    g.beginPath();g.moveTo(-26,-4);g.lineTo(2,-38);g.lineTo(22,-4);g.stroke()
    for(let i=0;i<3;i++){
      g.beginPath();g.moveTo(-44+20*i,28+7*i);g.lineTo(44-8*i,28+7*i);g.stroke()
    }
    g.restore()
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff0e1'
    g.font='bold 40px "Songti SC","Noto Serif CJK SC",serif'
    g.fillText('树 下  听 雨   ·   黄 花 园 自 然 笔 记',567,149,698)
    g.font='16px Georgia,serif'
    g.fillText('H U A N G H U A Y U A N     /     N O T E S    F R O M    T H E    R A I N',568,195,593)
    g.font='20px "Songti SC",serif';g.fillStyle='#f0d5ef'
    g.fillText('十 月      ·      树 影      ·      一 顶 蓝 伞      ·      一 页 秋 天',564,334,607)
    g.fillStyle='#d297bc';g.fillRect(361,361,407,1.25)
    g.fillStyle='#59154e';g.fillRect(1017,0,7,512)
  },{bright:true,cut:0})
}
function easel(root,x,z,angle,w,h,art){
  const b=root.fork('雨后 · 展板',[x,sign.y,z],angle)
  b.box(0,h/2,-.082,w,h,.161,'#5a154d','grain')
  b.panel(0,h/2,0,w,h,'#ffffff',art)
  for(const s of [-1,1]){
    const x=s*(w/2-.082)
    b.box(x,h/2,-.192,.078,h,.071,'#65455c','metal')
    b.beam([x,.031,-.92],[x,h*.62,-.16],.072,.066,'#524555','metal',[1,0,0])
    b.box(x,.043,-.484,.124,.082,.954,'#4b4046','metal')
  }
  b.contact(0,.004,-.12,w*1.11,.73,1.21,true)
}

function canopy(root){
  const b=root.fork('十月 · 细叶',[TREE[0]-HALL[0],0,TREE[2]-HALL[2]])
  const random=rng(4771),leaf=['#0e1b22','#254436','#366558','#599579']
  // The shallow-angle picture has a more spreading canopy than the later
  // jubilee pictures. Seasonal tips sit on the same Y-shaped trunk.
  for(const [x,y,z,w,h] of [
    [1.4,17.07,5.23,1.35,2.1],[1.1,14.3,5.51,1.52,1.84],
    [2.2,12.57,6.215,.963,1.37],[.3,11.8,6.512,1.47,1.24],
    [2,10.08,6.33,1.273,1.34],[2.36,8.49,6.06,1.37,1.33],
    [1.98,8.16,4.77,1.51,1.08],[2.71,6.37,-4.7,1.69,1.51],
    [3.07,9.62,-6.128,1.74,1.621],[2.7,12.49,-5.711,1.82,2.415],
    [2.48,16.51,-4.652,1.73,1.95],[2.54,19.88,-3.032,1.58,2.47],
    [4.65,11.65,1.182,2.64,2.72],[4.16,14.35,-1.57,2.642,2.68],
    [4.27,8.23,-1.016,2.251,1.93],[3.84,6.99,1.04,1.57,1.292],
    [1.24,19.064,5.154,1.115,.702],[2.81,18.56,-5.043,1.102,1.38],
    [2.24,19.81,-4.338,.637,.793],[2.1,7.674,7.011,.896,.967],
    [1.96,11.137,7.78,1.124,.443],[2.719,6.602,4.574,1.182,.937],
    [1.66,8.59,7.529,.786,.718],[1.41,15.92,5.967,1.139,.794],
    [2.06,12.399,6.92,.68,.509]
  ]){
    const elbow=[x*.61,y-2.02,z*.63]
    b.tube([.04,Math.max(4.3,y-5.42),.15],elbow,.084,.044,'#3d342f','bark',5)
    b.tube(elbow,[x,y,z],.043,.012,'#39372e','bark',5)
    leaves(b,x,y,z,w,h,w*.811,random,leaf,119,.16,'leaf',.438)
  }
}
function frontBeds(b){
  const pick=rng(8372)
  for(const s of [-1,1]){
    const x=s*8.61
    b.box(x,.428,3.418,2.461,.836,.915,'#825738','base')
    b.box(x,.825,3.418,2.517,.131,.927,'#674d3c','base')
    for(let j=0;j<5;j++){
      const x0=x+(j-2)*.494
      b.box(x0,.46,3.886,.028,.68,.038,'#936d48','grain')
      const tip=pick(1.34,1.87)
      b.tube([x0,.86,3.4],[x0,tip,3.415],.062,.048,'#433228','bark',5)
      for(let i=0;i<24;i++){
        const a=TAU*i/24,q=pick(.27,.66),ux=Math.sin(a),uz=Math.cos(a)
        card(b,[x0+q*ux,tip+pick(-.97,.62),3.41+q*uz],[.249*uz,.024,-.249*ux],
          [.451*ux,pick(-.44,.32),.451*uz],i%3?'#142f1b':'#244b26','spray-palm')
      }
    }
    b.contact(x,.006,3.412,3.5,2.44,.972,true)
  }
  // Folded panels and shows of light in recessed glazing.
  b.box(2.81,2.056,-2.518,1.119,2.363,.075,'#035e9c','paint')
  b.panel(2.779,2.29,-2.473,1.01,1.866,'#0484da','paint')
  for(let i=0;i<4;i++)b.panel(2.533,1.414+i*.398,-2.467,.434,.046,'#7fc9eb','paint')
  b.box(-.47,1.873,-.628,.623,2.043,.2,'#b27f4f','base')
  for(const x of [-7.2,-5.72,-1.1,3.45,6.44,8.44,13.96]){
    b.box(x,3.724,-.823,.167,.064,.113,'#ffcf77','paint')
  }
}
function umbrella(root){
  // A little stand beside the far planter substitutes for people.
  const b=root.fork('花架边的蓝伞',[-19.36,0,29.157],.19)
  b.box(0,.364,-1.64,.836,.72,2.614,'#9d784a','base')
  for(let j=0;j<5;j++)shrub(b,0,.91,-.67-j*.47,.32,.31,.384,'#575f18',711+j,24)
  b.tube([0,.024,0],[0,2.392,0],.021,.014,'#50423e','metal',6)
  b.tube([0,0,0],[0,.068,0],.239,.218,'#534636','base',8,{cap:true})
  for(let i=0;i<12;i++){
    const a=i*TAU/12,d=a+TAU/12
    const pt=(t,r,h)=>[Math.cos(t)*r,h,Math.sin(t)*r]
    const color=i%2?'#1c83bd':'#169fd1'
    b.quad(pt(a,.017,2.349),pt(d,.017,2.349),pt(d,.49,2.203),pt(a,.49,2.203),color,'both')
    b.quad(pt(a,.49,2.203),pt(d,.49,2.203),pt(d,.701,1.961),pt(a,.701,1.961),color,'both')
  }
  b.contact(0,.003,0,1.41,1.41)
}

export function makeDrizzle({palette,scene}){
  const b=new Batch('至善楼 · 十月雨后',scene,palette,HALL)
  const art=artwork(palette)
  easel(b,sign.x,sign.z,sign.angle,sign.w,sign.h,art)
  easel(b,-12.12,5.9,.487,3.047,2.33,art)
  easel(b,2.57,3.032,.56,.56,1.27,art)
  canopy(b)
  frontBeds(b)
  umbrella(b)
  const pick=rng(62466)
  for(let i=0;i<4;i++){
    const x=-32.56+i*2.1,y=10.971-i*1.194,z=31.73-i*.234
    b.tube([-33,0,32.5],[x,y,z],.17,.047,'#29372f','bark',6)
    leaves(b,x,y,z,2.14,1.576,1.771,pick,['#1f2c2c','#25412a','#44704e','#496a39'],107,.1,'leaf',.69)
  }
  const water=lightPaving(b,sign,art)
  water.visible=false
  const group=b.finish()
  return {group,water}
}
