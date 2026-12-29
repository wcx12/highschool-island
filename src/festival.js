import {Batch} from './mesh.js'
import {HALL} from './plan.js'
import {card} from './trees.js'
import {rng,TAU} from './math.js'

// A removable commemoration on the near side of the planter. These relative
// units come from a single photograph and the courtyard projection.
const bluestone='#c7c4c5'
const type='"Songti SC","Source Han Serif SC","SimSun","Noto Serif CJK SC",serif'
function lettering(palette,id,words,k,size,spacing,ink='#88215d'){
  const W=Math.round(250*k),H=250
  const w=palette.low?Math.min(896,W):Math.min(1920,W)
  return palette.illustration('celebration-'+id,w,Math.ceil(w/k),(g,px,py)=>{
    g.scale(px/W,py/H)
    const [family,weight]=size
    g.font=weight+' 184px '+family
    g.textAlign='left'
    g.textBaseline='alphabetic'
    const letters=[]
    let x=0,asc=0,desc=0
    for(const ch of words){
      const b=g.measureText(ch)
      letters.push([ch,x])
      x+=b.width+spacing
      asc=Math.max(asc,b.actualBoundingBoxAscent||0)
      desc=Math.max(desc,b.actualBoundingBoxDescent||0)
    }
    g.translate(41,31)
    g.scale((W-82)/(x-spacing),(H-62)/(asc+desc||184))
    g.lineJoin='round'
    // White cut-out, thin bevel and face of the letters.
    for(const [offset,width,tone] of [[5,44,'#ad9aaa'],[0,42,'#eee8f0'],[0,0,ink]]){
      g.strokeStyle=g.fillStyle=tone
      if(width)g.lineWidth=width
      for(const [ch,u] of letters){
        if(width)g.strokeText(ch,u+offset,asc+offset)
        else g.fillText(ch,u,asc)
      }
    }
  },{double:true,casts:true,cut:.36})
}

function rings(b){
  // Continuous, bevelled bands. The design is our own set of two open
  // numbers and five brass strands, with no photo or official logo file.
  const milk='#d9d4dc',gold='#d58e15'
  function ring(x,y,r,z,width,depth,color){
    const point=(t,a,d)=>[x+(r+a)*Math.cos(t),y+(r+a)*Math.sin(t),z+d]
    const n=72,q=Math.min(width*.52,.012),a=width
    const section=[[-a,-depth],[-a,-q],[-a+q,0],[a-q,0],[a,-q],[a,-depth]]
    for(let j=0;j<n;j++){
      const start=j*TAU/n,end=(j+1)*TAU/n
      for(let i=0;i<section.length-1;i++){
        const u=section[i],v=section[i+1]
        b.quad(point(start,...u),point(start,...v),point(end,...v),point(end,...u),color)
      }
    }
  }
  const centers=[-1.919,-1.362]
  const A=[-1.75,.861,-.185],B=[-2.211,.273,-.185]
  b.beam(A,B,.257,.096,milk,'plain',[0,0,1])
  b.box(-2.192,.254,-.183,.29,.092,.09,milk)
  b.box(-2.201,.243,-.13,.322,.066,.032,milk)
  for(const x of centers){
    b.tube([x,.978,-.227],[x,.978,-.145],.129,.129,'#eadfcc','plain',48,{cap:true})
    ring(x,.978,.205,-.132,.103,.083,milk)
  }
  for(let j=-2;j<=2;j++){
    const r=.205+j*.035
    for(const x of centers)ring(x,.978,r,-.118,.0072,.016,gold)
    // Tangency to each circular band keeps the gold strokes continuous.
    const u=[centers[0]+r*.793,.978-r*.609,-.114]
    b.beam(u,[u[0]-(u[1]-.249)*.768,.249,-.114],.0146,.012,gold,'plain',[0,0,1])
  }
  const th=lettering(b.palette,'suffix','th',1.52,['Georgia,serif',700],5,'#d19327')
  b.panel(-1.003,1.235,-.109,.243,.16,'#ffffff',th)
}

export function makeFestival({palette,scene}){
  const [x,y,z]=HALL
  const b=new Batch('九十周年 · 临时景物',scene,palette,[x-.683,y,z+29.994],-.04)
  const ivory='#c3c4c5'
  b.box(0,.102,-.132,5.186,.202,.264,ivory,'grain',{shade:[.66,.72,1.12,1.12]})
  b.box(-.275,.538,-.611,6.05,.041,.314,'#495960','grain')
  for(let i=0;i<10;i++){
    const tone=i<4?(i%2?'#4c493a':'#515142'):i%2?'#998258':'#a28b5d'
    b.box(-2.995+i*.604,.267,-.647,.6,.498,.24,tone,'base',{shade:i<4?[.35,.28,1,1]:[.86,.71,1.04,1.06]})
  }
  b.box(0,.205,-.132,5.188,.009,.267,'#f5f1f0')
  b.box(0,.013,-.011,5.172,.021,.023,bluestone)
  b.contact(0,.008,-.13,5.93,.83,1.31,true)
  for(const u of [-1.003,.012,.696,.975,1.677]){
    const top=u<0?1.224:u>.9&&u<1?.66:.921
    b.box(u,(top+.21)/2,-.187,.033,top-.21,.034,'#f5f6fa','metal')
    b.box(u,.216,-.181,.083,.012,.093,bluestone,'metal')
  }
  function sign(key,words,X,Y,W,H,font,space){
    const ink=lettering(palette,key,words,W/H,font,space)
    b.panel(X+.006,Y-.007,-.165,W,H,'#c0aebe',ink)
    b.panel(X,Y,-.14,W,H,'#ffffff',ink)
  }
  sign('theme','辉煌九秩 筑梦百年',.851,.98,3.079,.431,[type,900],3)
  sign('line','巴蜀中学建校90周年',.841,.604,1.922,.246,[type,650],2)
  sign('english','The 90th Anniversary of Bashu Secondary School',.852,.405,2.308,.137,['Georgia,"Times New Roman",serif',700],1.5)
  rings(b)
  // Last patch of yellow-white flowers, just beyond the inscription.
  const pick=rng(9023)
  for(let i=0;i<260;i++){
    const a=pick(-2.99,1.671),edge=i%2===0
    const height=edge?pick(.626,.783):pick(.813,1.05)
    const o=[a*(edge?1:.753),height,edge?pick(-1.106,-.84):pick(-1.805,-1.34)]
    const s=pick(.066,.155)
    card(b,o,[s,pick(-.04,.04),0],[0,s*.85,pick(-.16,.06)],edge?(i%7?'#203619':'#cb0141'):i%4?'#143310':'#4f5717','spray-flower',[0,.599,.801])
  }
  for(let i=0;i<126;i++){
    const x=pick(1.54,2.353),z=pick(-.97,-.732),h=pick(.547,.699)
    card(b,[x,h,z],[.086,.017,0],[-.019,.108,.043],i%4?'#c57d08':'#e4db9f','spray-flower')
  }
  return b.finish()
}
