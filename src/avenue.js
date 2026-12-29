import {PI,TAU,rng,lerp} from './math.js'
import {shade,blend} from './mesh.js'
import {promenade,laneD,railSpan,leftAt,pathLift,crestRun,stairStart} from './promenade.js'
import {high} from './district.js'
import {shrub,card} from './trees.js'
import {turningTree} from './gallery-turn.js'
import {galleryViews} from './gallery-view.js'
import {galleryBed,galleryPlantings,soil} from './gallery-bed.js'
import {ironwork,stoneBand,galleryLantern} from './gallery-iron.js'
import {galleryBark,stemStrip,outerShoots,lowerSprigs,branchTip,currentLeaves,leafPaint,twigFan,sideShoots} from './gallery-autumn.js'

const dark='#4d4346',brass='#98704d'
const {x:originX,z:originZ,start,end}=promenade
const d=laneD
function glass(b){
  return b.palette.illustration('gallery-glass',512,384,(g,w,h)=>{
    const color=g.createLinearGradient(0,0,0,h)
    color.addColorStop(0,'#b7d2d2');color.addColorStop(.5,'#f1f9f3');color.addColorStop(1,'#c9e4e1')
    g.fillStyle=color;g.fillRect(0,0,w,h)
    const rims=g.createLinearGradient(0,0,w,0)
    for(const [k,c] of [[0,'#483436d9'],[.056,'#77808124'],[.5,'#eefff801'],[.939,'#777f8224'],[1,'#553f3dd9']])rims.addColorStop(k,c)
    g.fillStyle=rims;g.fillRect(0,0,w,h)
    g.shadowColor='#466674a6';g.shadowBlur=14
    g.translate(w/2,h/2);g.strokeStyle='#a2bbbf';g.fillStyle='#91b2bb'
    for(const [r,l] of [[136,4.2],[121,2],[96,6]]){
      g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=l;g.stroke()
    }
    g.textAlign='center';g.textBaseline='middle'
    // Draw a geometric seal for the frosted panel without transcribing a blurred glyph.
    g.lineWidth=10;g.lineJoin='round'
    for(const y of [-66,15]){
      g.strokeRect(-45,y,90,43)
      g.beginPath();g.moveTo(0,y);g.lineTo(0,y+43);g.stroke()
    }
    g.beginPath();g.moveTo(-42,-4);g.lineTo(41,-4);g.moveTo(-39,75);g.lineTo(40,75);g.stroke()
    for(let i=0;i<50;i++){
      g.rotate(TAU/50);g.fillRect(-1.8,-113,3.6,i%5===0?10:5)
    }
  },{double:true,bright:true})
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
export function planeLeaf(b){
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

export function galleryTrunk(b,i,x,w,split,r){
  const y=high,pick=rng(8150+i*32)
  const pale=shade(i===1?'#f0d083':'#efe7d4',i===1?.947:.994),deep='#784c36',patch='#fff2c7'
  const go=(a,d,r,s,color)=>{
    const mottle=r>.019
    const start=mottle?Math.min(.92,Math.max(.033,(a[1]-y)*.052+.019*i)):0
    b.tube(a,d,r,s,color,mottle?'plane-mottle':'bark',b.palette.low?5:r<.032?4:7,
      {smooth:true,v:start,height:mottle?Math.min(1-start,Math.abs(a[1]-d[1])*.094):1,repeat:1,
        radial:(n,t)=>1+.063*Math.sin(3*t+1.74*i+.81*a[1])})
  }
  const fork=[x,y+split,-w]
  const foot=[x+pick(-.24,.19),y-.1,-w+pick(-.29,.19)]
  const knee=[x+pick(-.08,.08),y+split*.68,-w+pick(-.07,.09)]
  const turn=rng(355+i*51)
  const ankle=foot.map((value,n)=>lerp(value,knee[n],.415))
  ankle[0]+=turn(-.09,.075);ankle[2]+=turn(-.034,.092)
  const wrist=knee.map((v,k)=>lerp(v,fork[k],.543))
  wrist[0]+=turn(-.074,.08);wrist[2]+=turn(-.042,.071)
  stemStrip(b,i,[foot,ankle,knee,wrist,fork],r,pale)
  b.orb(...fork,r*1.02,.136,r*1.05,pale,'plane-mottle',6,4,.144)
  outerShoots(b,i,wrist,fork,card)
  lowerSprigs(b,i,foot,wrist,card)
  sideShoots(b,i,knee,fork,y,card)
  b.contact(foot[0],y+soil,foot[2],1.39,1.57,.81)
  for(let j=0;j<4;j++){
    const k=j*PI/2+pick(-.65,.65)
    const length=pick(1.18,2.31)
    const dx=Math.cos(k)*length,dz=Math.sin(k)*length
    const h=pick(8.1,11.52)+(i<3?1.37:i>=11&&i<17?-.39:0)
    const joint=[x+dx*pick(.173,.48),y+split+pick(.52,1.56),-w+dz*.41]
    const top=branchTip(x,y+h,-w,w,dx,dz)
    const thickness=i<2 ? .946 : (i===3||i===6) ? .867 : .617
    go(fork,joint,r*pick(.29,.47)*thickness,.025*thickness,j%3?pale:deep)
    go(joint,top,.027*thickness,.009,j%3?pale:deep)
    twigFan(b,i,j,joint,top,y,card)
    const paint=currentLeaves(i,j,w)
    const size=pick(1.245,2.09)
    for(let n=0;n<4;n++){
      const E=[top[0]+pick(-1.18,1.18),top[1]+pick(-1.44,1.25),top[2]+pick(-1.07,1.15)]
      go(n%2?joint:top,E,.011,.003,deep)
    }
    // Sample each spray before thinning it so a change in leaf count cannot
    // change the shape or orientation of any later woody branch.
    for(let n=0;n<30;n++){
      const a=pick(0,TAU),h=pick(-1,1),radius=pick(),width=pick(.288,.54)
      const tone=pick(.08,.46),gain=pick(1.29,3.18),lean=pick(-.32,.32),slant=pick(-.2,.19)
      if(n>=15&&b.palette.low)continue
      const u=Math.cos(a),v=Math.sin(a)
      const reach=size*Math.sqrt(1-h*h)*Math.sqrt(radius)
      const pos=[top[0]+u*reach,top[1]+h*size*1.32,top[2]+v*reach]
      const factor=width*(b.palette.low?1.31:1)
      const tint=leafPaint(paint,w,n,tone,gain)
      card(b,pos,[factor*v,.117,-factor*u],[lean,factor,slant],tint,
           n%4||i<8?'spray-leaf':'spray-mass',[u*.61,.75+h*.38,v*.61])
    }
  }
  if(i<10){
    for(let j=0;j<14;j++){
      const a=pick(-1.31,1.22),offset=pick(.15,1)
      const [dx,h,dz]=wrist.map((value,n)=>lerp(value,fork[n],offset))
      b.orb(dx+.812*r*Math.cos(a),h,dz+.812*r*Math.sin(a),.029,pick(.024,.082),.033,
        j%3===1?deep:patch,'bark',5,3)
    }
  }
  if(i<5){
    for(let n=0;n<44;n++){
      const side=n%2===0?1:-1
      const reach=pick(.19,1.94)
      const hx=pick(5.68,7.46)-reach*.31+(i>1 ? 1.09 : 0)+(side>0&&i<2 ? .28 : 0)
      const p=[x+reach*side,y+hx,-w+pick(-1.74,.26)]
      if(n%8===3)go(fork,p,.011,.003,pale)
      card(b,p,[pick(-.29,.47),.055,pick(-.39,.43)],[.057,.437,.067],shade(n%6?'#e1be31':'#aab936',pick(1.72,3.09)),'spray-leaf',[.26,.9,.38])
    }
  }
  if(i===2||i===5||i===8){
    for(let n=0;n<10;n++){
      const h=pick(split-1.66,split+.31)
      card(b,[x+r*1.42,y+h,-w+pick(-.1,.1)],[0,.09,.292],[.08,.29,0],n%2?'#bfba43':'#a8a342','spray-leaf',[.8,.55,.21])
    }
  }
}
export function avenue(parent){
  const b=parent.fork('巴蜀长廊',[originX,0,originZ],-PI/2)
  galleryBark(b.palette)
  rail(b);ramp(b)
  const pick=rng(7372)
  planeLeaf(b)
  galleryBed(b)
  for(const [i,row] of galleryPlantings(pick).entries()){
    const {x,w,split,r,shrubs,lamp}=row
    galleryTrunk(b,i,x,w,split,r)
    if(lamp)galleryLantern(b,lamp.x,high+lamp.lift,-lamp.w,lamp.lift)
    for(const [j,[side,z]] of shrubs.entries()){
      b.contact(side,high+soil,z,1.61,1.93,.79)
      shrub(b,side,high+soil+.386,z,.67,.476,.79,j?'#83983c':'#41662d',i*36+j,18)
    }
  }
  turningTree(b)
  for(let i=0;i<201;i++){
    const a=pick(-8,32),height=high+pathLift(a)
    leafScatter(b,leftAt(a)+.22+Math.pow(pick(),2)*3.35,height+.026,-a,pick(0,TAU),pick(.049,.156),i%3===0?'#d6a34c':'#e1c681')
  }
  return galleryViews(b,leafScatter)
}
function rail(b){
  const screen=glass(b),kerb=stoneBand(b.palette)
  const P=(i,h,lateral=0)=>{
    const dist=i*d.interval,w=dist
    const drop=h>d.lip?d.lip+(h-d.lip)*railSpan(w)/d.frame:h
    return [leftAt(w)+lateral,high+pathLift(w)+drop,-dist]
  }
  const y=d.lip,h=d.frame
  for(let i=-11;i<=28;i++){
    const [x,H,z]=P(i,0)
    const support=high-.09
    ironwork(b,x,H,z,y,h,railSpan(i*d.interval)/h,dark)
    if(i===28){
      // Pale blue end stile. No lettering is legible in the source.
      b.box(x+.062,H+.696,z,.111,1.38,.42,'#3a679e','metal')
      for(let j=0;j<5;j++)b.box(x+.126,H+.288+j*.213,z,.016,.027,.311,'#779ab6')
      break
    }
    const p=P(i,0),q=P(i+1,0)
    for(const s of [-.249,.249]){
      b.quad([p[0]+s,support,p[2]],[q[0]+s,support,q[2]],
        P(i+1,y-.048,s),P(i,y-.048,s),'#815631','both')
    }
    if(i===-11||i===27){
      const j=i===-11?i:i+1
      const [X,,Z]=P(j,0)
      b.quad([X-.249,support,Z],[X+.249,support,Z],P(j,y-.05,.249),P(j,y-.05,-.249),'#815631','both')
    }
    b.quad(P(i,-.018,.26),P(i+1,-.018,.26),P(i+1,y-.046,.26),P(i,y-.046,.26),'#d6c7a7',kerb)
    b.beam(P(i,y-.038),P(i+1,y-.038),.543,.035,'#b39378','grain')
    for(let off of [.042,h-.201,h-.024])b.beam(P(i,y+off),P(i+1,y+off),.062,.04,'#5d5053','metal')
    b.quad(P(i+.113,y+.059),P(i+.887,y+.059),P(i+.887,y+h-.222),P(i+.113,y+h-.222),'#f9faff',screen)
    b.beam(P(i,y+h+.01),P(i+1,y+h+.01),.065,.019,'#886960','metal')
  }
}
function ramp(b){
  const last=end
  const cuts=[start,stairStart,-crestRun,0,d.break*d.interval,27.2,42,last]
  for(let i=1;i<cuts.length;i++){
    const a=cuts[i-1],c=cuts[i]
    const h=high+pathLift(a),k=high+pathLift(c)
    const u=leftAt(a),v=leftAt(c)
    b.quad([u,h+.011,-a],[10,h+.011,-a],[10,k+.011,-c],[v,k+.011,-c],
      '#cfd3d4','paver',[u,a,10,a,10,c,v,c])
    for(const [x,X] of [[u,v],[10,10]]){
      b.quad([x,high,-a],[x,h+.015,-a],[X,k+.015,-c],[X,high,-c],'#a1917c','both')
      b.beam([x,h+.076,-a],[X,k+.076,-c],.26,.16,'#b6a483','grain')
    }
    if(a<27.2){
      const endPoint=Math.min(27.2,c)
      const hy=high+pathLift(endPoint)
      const q=high-.13
      b.quad([10,q,-a],[10,q,-endPoint],[10,hy+1,-endPoint],[10,h+1,-a],'#ad9e89','both')
      b.beam([10,h+1,-a],[10,hy+1,-endPoint],.33,.144,'#e6ccb3','grain')
    }
  }
}
