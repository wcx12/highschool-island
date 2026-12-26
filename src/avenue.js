import {PI,TAU,rng,lerp,clamp} from './math.js'
import {shade,blend,rectUV} from './mesh.js'
import {promenade,laneD,leftAt,pathLift} from './promenade.js'
import {high,grade,levels} from './district.js'
import {tree,shrub,card} from './trees.js'

const dark='#4b3531',light='#c0a683',brass='#98704d'
const {u,v,start,end}=promenade
const d=laneD
function glass(b){
  return b.palette.illustration('gallery-glass',512,384,(g,w,h)=>{
    const color=g.createLinearGradient(0,0,0,h)
    color.addColorStop(0,'#b7d2d2');color.addColorStop(.5,'#f1f9f3');color.addColorStop(1,'#c9e4e1')
    g.fillStyle=color;g.fillRect(0,0,w,h)
    g.translate(w/2,h/2);g.strokeStyle='#73949a';g.fillStyle='#73949a'
    for(const [r,l] of [[136,4.2],[121,2],[96,6]]){
      g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=l;g.stroke()
    }
    g.textAlign='center';g.textBaseline='middle'
    g.font='bold 118px KaiTi,serif';g.fillText('蜀',0,2)
    for(let i=0;i<50;i++){
      g.rotate(TAU/50);g.fillRect(-1.8,-113,3.6,i%5===0?10:5)
    }
  },{double:true})
}

export function lamp(b,x,y,z,theta=1){
  const iron='#364349'
  b.post(x,z,y,.798,.144,iron,'metal',9,.106)
  b.post(x,z,y,4.44,.073,iron,'metal',10,.052)
  for(const tilt of [3.51,3.87,4.37])b.post(x,z,y+tilt,.084,.091,brass,'metal',8)
  b.beam([x,y+4.42,z],[x+theta*.57,y+4.42,z],.07,.09,iron,'metal')
  b.beam([x,y+4.04,z],[x+theta*.49,y+4.42,z],.045,.046,iron)
  const k=x+theta*.54
  b.box(k,y+4.54,z,.241,.267,.204,'#fff2a8','lantern')
  b.box(k,y+4.697,z,.346,.065,.327,iron,'metal')
  b.post(k,z,y+4.726,.124,.225,iron,'metal',4,.088)
  for(const dx of [-.12,.12])for(const dz of [-.1,.1])b.box(k+dx,y+4.54,z+dz,.018,.294,.016,iron)
}
export function planeTree(b,x,y,z,H,W,seed,amber=1){
  const pick=rng(seed),c=pick(.14,.25),dx=pick(-.37,.39)
  const pale='#bcaf86',bark='#8c795b'
  const go=(a,d,r,s,color)=>b.tube(a,d,r,s,color,'bark',7,{smooth:true,height:Math.hypot(a[1]-d[1]),repeat:Math.max(.21,TAU*r)})
  const fork=[x+dx,y+H*.349,z+.08]
  go([x,y-.25,z],fork,c,c*.756,pale)
  b.contact(x,y,z,2.5,2.1,.62)
  for(let i=0;i<5;i++){
    const th=TAU*(i+pick(-.25,.25))/5,len=pick(.21,.61)*W
    const ax=x+Math.cos(th)*len,az=z+Math.sin(th)*len,h=pick(.64,.86)*H
    const joint=[lerp(fork[0],ax,.44),y+h*.775,lerp(z,az,.45)]
    const end=[ax,y+h,az]
    go(fork,joint,c*.47,c*.26,i%3?pale:bark)
    go(joint,end,c*.262,.041,bark)
    const leaf=blend('#60883b',i%3?'#dd9234':'#d8b336',amber)
    const tone=shade(leaf,pick(.73,1.4))
    for(let j=0;j<3;j++){
      const ext=[ax+pick(-1.1,1.07),y+h+pick(.48,1.6),az+pick(-1.01,1.04)]
      go(j%2?joint:end,ext,.041,.012,bark)
    }
    const rx=W*pick(.32,.59),ry=H*pick(.13,.23)
    b.orb(ax,y+h,az,rx*.75,ry*.79,rx*.71,shade(tone,.86),'plain',6,4,.29)
    for(let j=0;j<(b.palette.low?17:32);j++){
      const alpha=pick(0,TAU),vertical=pick(-.86,.9),r=Math.sqrt(1-vertical*vertical)
      const u=Math.cos(alpha)*r,v=Math.sin(alpha)*r
      const center=[ax+u*rx,y+h+vertical*ry,az+v*rx]
      const q=pick(.72,1.43)
      const ink=blend(tone,j%3?'#f6d63c':'#eb7525',pick(.04,.55)*amber)
      card(b,center,[q*v,.14,-q*u],[pick(-.57,.57),q,pick(-.67,.61)],shade(ink,pick(.71,1.24)),j%3?'spray-leaf':'spray-mass',[u,vertical,v])
    }
  }
  for(let j=0;j<12;j++){
    const a=pick(0,TAU),r=c*pick(.71,1),h=pick(.07,.32)*H
    const X=x+dx*h/(H*.349)
    b.orb(X+r*Math.cos(a),y+h,z+r*Math.sin(a),.047,pick(.063,.24),.046,j%2?bark:'#daceaa','plain',5,3)
  }
}
function planeLeaf(b){
  return b.palette.illustration('fallen-plane-leaf',256,256,(g,w,h)=>{
    g.translate(w/2,h*.68)
    g.fillStyle='#f0cc7b';g.strokeStyle='#9b6a2c';g.lineWidth=5
    g.beginPath();g.moveTo(0,54);g.quadraticCurveTo(11,24,0,0);g.stroke()
    g.beginPath();g.moveTo(0,0)
    for(const [x,y] of [[-65,8],[-52,-23],[-110,-72],[-79,-75],[-74,-108],[-29,-73],[-35,-112],[-18,-111],[0,-158],[19,-110],[31,-123],[29,-76],[84,-114],[76,-78],[110,-74],[55,-21],[71,6]])g.lineTo(x,y)
    g.closePath();g.fill()
    g.lineWidth=2.25
    for(const [x,y] of [[-93,-69],[-62,-87],[0,-137],[63,-89],[93,-69],[-57,-1],[56,-1]]){g.beginPath();g.moveTo(0,0);g.lineTo(x,y);g.stroke()}
  },{double:true})
}
export function leafScatter(b,x,y,z,heading,size,ink){
  const yaw=Math.cos(heading)*size,tilt=Math.sin(heading)*size
  card(b,[x,y,z],[yaw,.006,tilt],[tilt,.011,-yaw],ink,'fallen-plane-leaf',[0,1,0])
}

export function avenue(parent){
  const b=parent.fork('巴蜀长廊',[u,0,v],PI)
  rail(b);ramp(b)
  const pick=rng(7372)
  planeLeaf(b)
  for(let i=0;i<19;i++){
    const dist=i*3.14+pick(-.27,.32)
    const h=grade(v+dist)
    const x=leftAt(v+dist)-pick(.62,1.39)
    planeTree(b,i===1?-.76:x,h,-dist,pick(10.92,14.01),pick(2.16,3.36),3677+i,clamp(.62+i*.034))
    if(i%5===3)lamp(b,x+.21,h+pathLift(v+dist),-dist+1.36,1)
    for(let j=0;j<3;j++){
      const a=pick(-.2,1.1)-dist
      shrub(b,x-pick(.9,1.63),h+1.09,a,1.55,1.12,1.23,j%2?'#83a044':'#496b35',i*36+j,11)
    }
  }
  for(let i=0;i<201;i++){
    const a=pick(-8,32),height=high+pathLift(v+a)
    leafScatter(b,leftAt(v+a)+.22+Math.pow(pick(),2)*3.35,height+.033,-a,pick(0,TAU),pick(.063,.18),i%3===0?'#b46d2d':'#dbb760')
  }
}
function rail(b){
  const screen=glass(b)
  const P=(i,h,lateral=0)=>{
    const dist=i*d.interval,w=v+dist
    return [leftAt(w)+lateral,high+pathLift(w)+h,-dist]
  }
  const y=d.lip,h=d.frame
  for(let i=-8;i<=28;i++){
    const [x,H,z]=P(i,0)
    const support=high-.09
    b.box(x,H+(y+h)*.5,z,.107,y+h+.09,.259,dark,'metal')
    b.box(x,H+y+.047,z,.134,.088,.294,brass,'metal')
    b.box(x,H+y+h-.039,z,.139,.11,.285,dark,'metal')
    for(let s of [-1,1]){
      b.box(x+.066,H+y+.488,z+.086*s,.017,.878,.027,brass,'metal')
      for(let k=0;k<4;k++){
        const Y=H+y+.1+.198*k
        b.beam([x+.068,Y,z+.083*s],[x+.068,Y+.196,z-.083*s],.021,.022,brass)
      }
    }
    if(i===28)break
    const p=P(i,0),q=P(i+1,0)
    const ld=(q[1]-p[1])/2
    const cx=(p[0]+q[0])/2,cz=(p[2]+q[2])/2
    const lift=H+ld+y-.026
    b.box(cx,(lift+support)/2,cz,.51,lift-support,d.interval+.013,'#a89774','base')
    b.beam(P(i,y-.047),P(i+1,y-.047),.55,.09,'#d5bb97','grain')
    for(let off of [0,h-.21,h])b.beam(P(i,y+off),P(i+1,y+off),.093,.067,dark,'metal')
    b.quad(P(i+.075,y+.057),P(i+.925,y+.057),P(i+.925,y+h-.239),P(i+.075,y+h-.239),'#f5f8f4',screen)
    b.beam(P(i,y+h+.044),P(i+1,y+h+.044),.101,.026,'#785242','metal')
  }
}
function ramp(b){
  const last=end-v
  const cuts=[start-v,-7.2,0,d.break*d.interval,42,last]
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],c=cuts[i]
    const h=high+pathLift(v+a),k=high+pathLift(v+c)
    b.quad([0,h+.011,-a],[10,h+.011,-a],[10,k+.011,-c],[0,k+.011,-c],'#e1d7c6','paver',rectUV(10,c-a,0,a))
    for(const x of [0,10]){
      b.quad([x,high,-a],[x,h+.015,-a],[x,k+.015,-c],[x,high,-c],'#a1917c','both')
      b.beam([x,h+.076,-a],[x,k+.076,-c],.26,.16,'#b6a483','grain')
    }
    if(a<=0){
      const endPoint=Math.min(27.2,c)
      const hy=high+pathLift(v+endPoint)
      const q=high-.13
      b.quad([10,q,-a],[10,q,-endPoint],[10,hy+1,-endPoint],[10,h+1,-a],'#ad9e89','both')
      b.beam([10,h+1,-a],[10,hy+1,-endPoint],.33,.144,'#e6ccb3','grain')
    }
  }
  const front=-27.2
  for(let j=0;j<16;j++){
    const x=5.21+j*.79,height=5.75-clamp(j/4)*2.43
    b.box(x,high+height/2,front-6.4,.79,height,12.8,'#938575','base')
    b.box(x,high+height,front-6.4,.83,.18,12.91,'#dfc8aa','grain')
    const height2=8.82+Math.min(j,4)*.56
    b.box(x,high+height2*.5,front-7.05,.798,height2,11.51,'#a29480','stone')
    b.box(x,high+height2*.5,front-1.29,.42,height2,.28,'#c3b5a5','stone')
    b.box(x,high+height2,front-1.26,.73,.29,.68,'#675f55')
    b.box(x,high+height2-.22,front-1.25,.595,.2,.53,'#efe0c6')
  }
  for(let i=0;i<8;i++){
    const z=front-2.2-i*1.2
    b.box(4.93,high+3.59,z,.53,7.18,.45,'#c0ad91','stone')
    b.box(4.93,high+7.23,z,.68,.21,.57,'#99816e','grain')
  }
}
