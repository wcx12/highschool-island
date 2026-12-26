import study from './plaza.json' with {type:'json'}
import {MURAL} from './plan.js'
import {TAU,rng} from './math.js'
import {tree,shrub} from './trees.js'

const p=study.dim
// Two abstract bronze-coloured sculptures based on the silhouettes in the low-angle picture.
function giraffe(b,x,y,z,scale,angle,looking){
  const g=b.fork('鹿鸣 · 长颈鹿',[x,y,z],angle)
  const main='#c4a376',hi='#d9bf90',spot='#856348',foot='#725341'
  const v=(...a)=>a.map(q=>q*scale)
  const tube=(a,c,r,t,ink=main)=>g.tube(v(...a),v(...c),r*scale,t*scale,ink,'plain',9,{smooth:true,cap:true})
  const oval=(x,y,z,w,h,d,ink=main)=>g.orb(...v(x,y,z),w*scale,h*scale,d*scale,ink,'plain',9,6)
  oval(0,.773,0,.19,.252,.367)
  oval(0,.761,.167,.191,.232,.232,hi)
  for(const s of [-1,1])for(const direction of [-1,1]){
    const a=.11*s,z=.231*direction,kneeZ=z+direction*.056+.022*s
    tube([a,.778,z],[a*1.16,.356,kneeZ],.076,.038)
    tube([a*1.16,.356,kneeZ],[a*1.29,.045,z+.034*s],.037,.029,hi)
    oval(a*1.29,.049,z+.034*s+.013,.041,.055,.061,foot)
    oval(a*1.16,.36,kneeZ,.043,.053,.049,spot)
  }
  tube([0,.834,.189],[.044*looking,1.69,.262],.163,.085)
  tube([.044*looking,1.65,.26],[.021*looking,2.158,.347],.088,.069,hi)
  tube([0,1,.074],[.024*looking,2.161,.263],.055,.033,spot)
  const dx=.035*looking
  oval(dx,2.18,.364,.106,.137,.138,main)
  oval(dx+.081*looking,2.141,.465,.099,.084,.106,hi)
  oval(dx+.104*looking,2.139,.512,.062,.058,.067,spot)
  for(let s of [-1,1]){
    tube([dx+s*.058,2.236,.342],[dx+s*.15,2.324,.321],.042,.012,main)
    tube([dx+s*.036,2.268,.376],[dx+s*.052,2.383,.38],.024,.017,foot)
    oval(dx+s*.052,2.391,.38,.029,.033,.029,hi)
    oval(dx+s*.097,2.21,.406,.017,.019,.019,'#3e3025')
  }
  tube([0,.861,-.297],[.118,.573,-.471],.022,.019,foot)
  oval(.123,.526,-.473,.036,.095,.044,spot)
  for(let i=0;i<8;i++){
    const a=i*.907,r=.104-.008*i
    oval(.032*looking+Math.cos(a)*r,1.052+i*.128,.218+.017*i+r*Math.sin(a),.036,.041,.035,spot)
  }
  g.contact(0,0,0,.86*scale,1.3*scale,.575)
}
function wall(b){
  const w=2*p.half
  const top=p.height,mid=p.tier+.49*(top-p.tier)
  b.box(0,top*.5,-.8,w,top,1.6,'#873f40','ceramic')
  b.box(0,top-.04,-.8,w+.14,.089,1.69,'#ae9582','stone')
  for(let i=0;i<=13;i++){
    const x=-p.half+w*i/13
    b.box(x,(p.tier+top)*.5,.005,.018,top-p.tier,.016,'#9c655a','plain')
  }
  b.box(0,mid,.009,w-.02,.016,.018,'#a76c60')
  for(const s of [-1,1])b.box(s*(p.half+1.17),1.35,-1,2.35,2.7,1.3,'#9b8a71','stone')
  const type={style:'brush',ink:'#d4d5c7',weight:400,spacing:.31}
  const dark=b.palette.label('公正诚朴',{...type,ink:'#45302b'})
  const bronze=b.palette.label('公正诚朴',{...type,edge:'#dadad0'})
  b.panel(p.mid-.056,mid-.055,.024,p.spacing*4,1.59,'#f5ecd9',dark)
  b.panel(p.mid,mid,.055,p.spacing*4,1.59,'#eef1f3',bronze)
  const round=b.palette.illustration('round-mark',384,384,(g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle='#773257';g.strokeStyle='#f6ded1';g.lineWidth=6
    for(const r of [177,164,129]){g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke()}
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f6ded1'
    g.font='bold 156px KaiTi,serif';g.fillText('蜀',0,-13)
    g.font='bold 36px Georgia';g.fillText('1933',0,81)
    for(let i=0;i<40;i++){
      g.rotate(TAU/40)
      g.beginPath();g.arc(0,146,i%5===0?5.5:2.7,0,TAU);g.fill()
    }
  })
  b.panel(p.emblem,mid,.065,1.44,1.44,'#fff',round)
  const levels=[[0,w+2.58,p.step,p.depth],[0,w+2*p.extension,p.step+.38,p.depth*.61],[p.offset,p.cap*2,p.tier,p.topz]]
  for(const [x,width,height,depth] of levels){
    b.box(x,height/2,depth/2,width,height,depth,'#b6a992','stone')
    b.box(x,height-.052,depth/2,width+.043,.105,depth+.023,'#c4b8a3','grain')
    b.box(x,height-.131,depth+.007,width,.028,.022,'#8e7a67','grain')
  }
  b.contact(0,0,1.55,28,14,.91,true)
}
function crown(b,x,z,rnd){
  const tone='#646943'
  const dy=rnd(.35,.84)
  b.post(x,z,p.height,dy,.115,'#a6997e','bark',7,.089)
  for(let s of [-1,1]){
    const q=x+s*.64,h=p.height+dy
    b.tube([x,h-.13,z],[q,h+1.04,z+.1],.092,.054,'#938364','bark',6)
    b.tube([q,h+1.04,z+.1],[q+s*.23,h+1.51,z+.17],.058,.034,'#988569','bark',6)
    shrub(b,q+s*.14,h+1.55,z+.17,.963,.594,.79,tone,undefined,34)
  }
}
export function mottoWall(root){
  const b=root.fork('鹿鸣广场 · 校训墙',MURAL)
  const rand=rng(97341)
  wall(b)
  // Low raised stone and planted island shared by both sculptures.
  b.box(11.52,.57,.76,6.59,1.14,3.16,'#a79a78','base')
  b.floor(11.52,1.156,.76,6.73,3.21,'#607042','grain')
  for(let x=7.2;x<15.4;x+=.49)shrub(b,x,1.19,rand(-.6,1.31),.77,.335,.79,'#7a903c',undefined,14)
  giraffe(b,9.85,1.18,1.57,1.022,.34,1)
  giraffe(b,13.39,1.18,1.5,.88,-.15,-1)
  for(const [x,z] of [[-6,-1.37],[-3.39,-1.53],[-.57,-1.39],[2.73,-1.75],[5.37,-1.61]])crown(b,x,z,rand)
  for(let i=0;i<35;i++){
    const x=-p.half+i*(2*p.half/34)
    b.box(x,p.height+.78,-1.72,.028,1.59,.033,'#49604a')
  }
  b.box(0,p.height+1.566,-1.72,2*p.half,.064,.057,'#425448')
  for(let i=0;i<30;i++){
    const x=-p.half+rand(0,2*p.half)
    shrub(b,x,p.height+.13,-.74,.776,.316,.56,'#556f32',9125+i,14)
  }
  for(let s of [-1,1]){
    const xx=s<0?-10.73:8.42
    for(let i=0;i<6;i++)shrub(b,xx+rand(-1.2,1.2),rand(2.14,3.12),rand(-1.4,.41),1.62,rand(1.13,1.95),1.51,'#46733a')
  }
  tree(b,13.04,0,-3.66,12.06,9.68,'banyan',1344,2)
}
