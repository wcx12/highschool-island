import {groveView as view,wall,rail,leftBank,bankLift,laneBeds,leafHeight,fringe} from './leaf-lane-plan.js'
import {high} from './district.js'
import {TAU,rng,lerp,PI,clamp,mix3} from './math.js'
import {rectUV,shade as shadeColor,blend} from './mesh.js'
import {shrub,tree,card} from './trees.js'
import {leafScatter} from './avenue.js'
import {canopy} from './autumn-shoots.js'

const iron='#3b3533'
const pavingHeight=(x,d)=>leafHeight(view.x+x,view.z-d)
function road(b){
  // Subdivide each grade and cross slope at the same breakpoints as the walk surface.
  const offsets=[-3.7,-.5,0,3.9,4.2,7.3],cuts=[4.7,...rail.map(k=>k[0]),39.8]
  const P=(d,u)=>[leftBank(d)+u,.024+bankLift(d)*clamp((u+3.7)/3.2)*clamp((7.3-u)/3.1),-d]
  for(let i=1;i<cuts.length;i++){
    const start=cuts[i-1],end=cuts[i],steps=Math.ceil((end-start)/.57)
    for(let k=0;k<steps;k++){
      const a=lerp(start,end,k/steps),z=lerp(start,end,(k+1)/steps)
      for(let j=1;j<offsets.length;j++){
        const p=offsets[j-1],q=offsets[j]
        const A=P(a,p),B=P(a,q),C=P(z,q),D=P(z,p)
        b.quad(A,B,C,D,j===3?'#a1a5b2':j===4?'#a39885':'#bcb4a6','paver',
          [p,a,q,a,q,z,p,z])
      }
    }
  }
  // Sills follow the grade, with an extra turning joint beside the hedge.
  for(let i=1;i<rail.length;i++){
    const [a,x,h]=rail[i-1],[z,r,H]=rail[i]
    const A=[x,h+bankLift(a),-a],B=[r,H+bankLift(z),-z]
    const length=Math.hypot(z-a,r-x)
    const base=P(a,0),tip=P(z,0)
    for(let j=0;j<3;j++){
      const lift=j===0?.087:j===1?.196:0
      const at=(p,y)=>[p[0],p[1]+y,p[2]]
      const size=j===0?[.195,.174]:j===1?[.04,.05]:[.102,.063]
      b.beam(at(j===2?A:base,lift),at(j===2?B:tip,lift),...size,
        ['#807163','#2a3030','#63483c'][j],j===0?'base':'metal')
    }
    const n=Math.ceil(length/(b.palette.low?.154:.084))
    for(let k=0;k<n;k++){
      const t=k/n,X=lerp(x,r,t),d=lerp(a,z,t),s=k%16===0?.047:.018
      const y=bankLift(d)
      b.box(X,y+(lerp(h,H,t)+.204)/2,-d,s,lerp(h,H,t)-.181,s,k%16===0?iron:'#272829','metal')
    }
  }
}
function wallArt(palette){
  // Watercolours replace unreadable pictures. No names or school portraits.
  return palette.illustration('ink-history',768,512,(g,w,h)=>{
    const r=rng(3174)
    for(let i=0;i<3;i++){
      g.save();g.translate(i*256,0)
      g.beginPath();g.rect(0,0,256,512);g.clip()
      g.fillStyle=i%2?'#f6f4e5':'#e2eaec';g.fillRect(0,0,256,512)
      for(let j=0;j<4;j++){
        g.fillStyle=['#c1d2dc','#9ab4c4','#7c97ae','#6c859c'][j]
        g.beginPath();g.moveTo(-4,422)
        for(let x=-10;x<275;x+=12)g.lineTo(x,160+j*43+47*Math.sin(x/75+i+j*.45)+r(-15,15))
        g.lineTo(267,432);g.fill()
      }
      g.fillStyle='#d7dfe2';g.fillRect(0,359,256,70)
      for(let j=0;j<45;j++){
        const x=r(-26,264),y=r(229,356)
        g.fillStyle=j%4===0?'#cfbdad':'#526c7d';g.fillRect(x,y,r(6,31),361-y)
        g.fillStyle='#eae0cf';g.fillRect(x+4,y+6,4,13)
      }
      g.strokeStyle='#6a5551';g.lineWidth=7;g.beginPath()
      g.moveTo(-7,378);g.quadraticCurveTo(153,214,264,368);g.stroke()
      g.fillStyle='#685650';g.fillRect(0,337,256,7)
      // Two silhouettes distinguish the river crossing from the roofs and hills.
      if(i===1){
        g.fillStyle='#465965'
        g.fillRect(74,223,103,128)
        for(let j=0;j<3;j++){
          g.fillStyle=['#b29275','#657581','#475969'][j]
          const y=264-j*42,x=46+j*16
          g.fillRect(x,y,256-2*x,12)
          g.beginPath();g.moveTo(x-21,y+4);g.lineTo(128,y-39)
          g.lineTo(277-x,y+4);g.quadraticCurveTo(128,y-8,x-21,y+4);g.fill()
          g.fillStyle='#d4d8d5'
          for(let k=0;k<4;k++)g.fillRect(82+k*24,y-1,12,19)
        }
      }else if(i===2){
        g.fillStyle='#4f6977'
        g.beginPath();g.moveTo(0,360)
        for(let x=0;x<=268;x+=5)g.lineTo(x,252+Math.sin(x/49-.868)*74+Math.cos(x/7)*5)
        g.lineTo(260,365);g.fill()
        g.strokeStyle='#425465';g.lineWidth=3;g.beginPath();g.moveTo(-3,256);g.lineTo(261,134);g.stroke()
        g.fillStyle='#8e5041';g.fillRect(137,208,51,33)
        g.fillStyle='#d7d4bf';g.fillRect(143,212,39,12)
        g.fillStyle='#415761';g.fillRect(160,181,4,28)
      }
      for(let j=0;j<96;j++){
        g.fillStyle=j%2?'#fffbe693':'#72889964'
        g.fillRect(r(0,256),r(366,427),r(4,36),1.5)
      }
      g.fillStyle='#5d7481'
      for(let k=0;k<4;k++)g.fillRect(26,451+k*10,r(92,214),2)
      g.restore()
    }
  })
}
function crenels(root){
  const b=root.fork('白墙 · 山城画册',[wall.base,0,0],Math.atan(wall.slope))
  const end=wall.far,top=wall.height,draw=wallArt(b.palette)
  const count=11,w=(end-wall.near)/count
  for(let i=0;i<count;i++){
    const t=end-w*(i+.5)
    b.box(.163,1.13,-t,.319,2.286,w+.002,'#eae7df','grain')
    b.box(.154,.18,-t,.358,.38,w+.003,'#575860','base')
    b.box(.16,2.43,-t-w/2,.368,.81,.13,'#ebdfc9','stone')
    b.box(.16,2.843,-t-w/2,.423,.061,.178,'#f5eadb','grain')
    const N=b.palette.low?9:15
    for(let j=0;j<N;j++){
      const at=k=>{
        const a=k/N*PI
        return [-.021,2.825-.576*Math.sin(a),-t-w*.456*Math.cos(a)]
      }
      const A=at(j),C=at(j+1)
      const lowered=(P,y)=>[-.021,y,P[2]]
      b.quad(lowered(A,2.252),lowered(C,2.252),C,A,'#efe7ce','both')
      b.beam(A,C,.054,.084,'#ebdcc0','grain')
      const y=lerp(A[1],C[1],.5)
      b.box(.11,(y+top)/2,(A[2]+C[2])/2,.022,top-y+.02,.019,'#c6c3b9','metal')
    }
    b.box(.132,(top+2.8)/2,-t-w/2,.092,top-2.8,.094,iron,'metal')
    b.box(.13,top-.081,-t,.282,.112,w+.01,'#633b2c','grain')
    b.box(.13,top-.013,-t,.376,.065,w+.007,'#452a27','base')
    b.box(.145,3.11,-t,.04,.039,w+.002,'#6c5350','metal')
    // A brick plinth and stone coping also finish the side seen from the terrace.
    b.box(.344,.17,-t,.066,.336,w+.01,'#79736b','grain')
    b.box(.342,2.196,-t,.068,.109,w+.012,'#e1dace','grain')
    b.box(.339,1.228,-t+w*.5,.081,1.813,.129,'#dbd2c2','grain')
    if(i%4===2||i===7)continue
    b.box(-.032,1.296,-t,.084,1.555,w-.209,i%3?'#cbc9bb':'#979ea5','grain')
    b.panel(-.077,1.296,-t,w-.261,1.504,i%3?'#eaeef6':'#94b5cc',draw,-PI/2,rectUV(.329,.995,.002+i%3/3,.002))
  }
}
function shadeTree(b,x,y,d,i){
  const random=rng(17316+11*i)
  const ay=i===1?2.65:2.92,root=[x,y,-d],joint=[x+random(-.17,.13),y+ay,-d+.14]
  const wood=i%2?'#60583d':'#6d6855'
  const tube=(a,k,r,q)=>b.tube(a,k,r,q,wood,'bark',6,{smooth:true})
  tube(root,joint,.115,.093)
  b.post(x,-d,y-.08,.86,.129,'#dbe0da','bark',8,.122)
  const count=b.palette.low?49:104
  const shade=[['#183d23','#51863c'],['#7abe47','#b6e96e'],['#357338','#a8c544'],['#246934','#82af49']]
  for(let j=0;j<9;j++){
    const alpha=(j+random(-.31,.25))/9*TAU,span=random(.81,2.37)
    const tip=[x+span*Math.cos(alpha),y+random(3.69,6.03)-(i===1?1.13:0),-d+span*Math.sin(alpha)]
    const branch=mix3(joint,tip,.53)
    branch[1]+=random(-.36,.28)
    tube(joint,branch,.047,.024);tube(branch,tip,.028,.014)
    for(let k=0;k<count;k++){
      const a=random(0,TAU),h=random(-1,1),s=Math.sqrt(1-h*h),r=random(.28,1.41)
      const nx=Math.cos(a)*s,nz=Math.sin(a)*s
      const q=random(.263,.537)*(b.palette.low?1.45:1)
      const pos=[tip[0]+nx*r,tip[1]+h*r*.81,tip[2]+nz*r]
      const ink=blend(...shade[i],clamp(.35+.31*h+.12*nx+random(-.29,.37)))
      card(b,pos,[q*Math.sin(a),.09,-q*Math.cos(a)],[random(-.19,.21),q,random(-.23,.24)],shadeColor(ink,random(.81,1.47)),k%3?'spray-leaf':'spray-mass',[nx,h,nz])
    }
  }
}
function grove(b){
  const r=rng(5207)
  for(const [i,[x,d,w,l,h]] of laneBeds.entries()){
    const ground=bankLift(d+l/2),y=ground+h
    b.box(x,y-.38,-d,w,.76,l,'#786d62','base')
    b.box(x,y,-d,w+.063,.089,l+.058,'#baad94','grain')
    b.floor(x,y+.046,-d,w-.32,l-.31,'#443226','grain')
    for(let j=0;j<8;j++){
      const z=d+(j/7-.5)*(l-.8)
      const col=i<2?'#446829':i===4?'#42522a':'#356943'
      shrub(b,x+.3,y+.293,-z,r(.57,.91),r(.38,.552),.74,col,i*40+j,16)
    }
    if(i===0){
      b.box(x+.578,y+.331,-d,w-.92,.662,l-.46,'#3c5326','grain')
      for(let j=0;j<31;j++){
        const z=-d+3.06-j*.261
        b.orb(x+2,y+.303,z,.366,.352,.46,'#354530','plain',6,4,.167)
        for(let k=0;k<21;k++){
          const q=r(.161,.246),lat=r(0,PI),pos=[x+2+.345*Math.sin(lat),y+.302+.349*Math.cos(lat),z+r(-.22,.23)]
          card(b,pos,[.031,0,q],[r(.031,.19),q,.025],shadeColor('#8a9f40',r(.69,1.56)),'spray-mass',[Math.sin(lat),Math.cos(lat),0])
        }
      }
      for(let n=0;n<37;n++){
        const xx=x+1.92,z=-d-2.98+(n%19)*.344
        shrub(b,xx,y+.228+.281*Math.floor(n/19),z,.19,.226,.176,n%3?'#56762e':'#788d36',1673+n,13)
      }
      for(let k=0;k<31;k++){
        const X=x+r(-.71,1.56),Z=-d+r(-3.19,3.19)
        shrub(b,X,y+.632,Z,.43,.262,.51,k%2?'#93ae46':'#5a8b33',136+k,11)
      }
    }
  }
  // The left side is shaded by a continuous level of trees. Fine branches in
  // the foreground are separate objects from these distant masses.
  const stems=[[-4.55,10.6],[-3.14,17.83],[-.83,24.64],[.54,29.42]]
  for(const [i,[x,d]]of stems.entries())shadeTree(b,x,pavingHeight(x,d)+.29,d,i)
  for(let i=0;i<6;i++){
    const [x,d,h,w]=fringe[i]
    tree(b,x,0,-d,h,w,'banyan',1946+i,1)
    shrub(b,x+1.22,1.04,-d,1.28,1.1,1.11,'#416c3c',2603+i,24)
  }
  for(const [x,d,h,s]of [[-3.17,11.93,5.27,1],[-1.035,22.96,2.44,1],[1.87,34.12,3.69,1]]){
    const y=pavingHeight(x,d)+.35
    b.post(x,-d,y,h,.069,'#22282a','metal',9,.046)
    b.box(x,y+.612,-d,.147,1.21,.147,'#222c2f','base')
    b.box(x,y+.66,-d+.077,.061,.363,.014,'#b49750','metal')
    for(let j=-1;j<=1;j++)b.box(x,y+.66+j*.101,-d+.088,.037,.037,.021,'#e5c070','lantern')
    b.box(x+s*.36,y+h,-d,.86,.079,.133,'#262d32','metal')
    b.box(x+s*.716,y+h-.032,-d,.326,.096,.159,'#bdbcb3','lantern')
  }
  // An extra line of rounded shrubs around the far bend, behind the rail.
  for(let j=0;j<6;j++){
    const x=-.17+j*.517,d=30.6+(j%3)*2.7
    b.post(x,-d,.21,1.46,.063,'#66523d','bark',6)
    shrub(b,x,1.43+(j%3)*.22,-d,.598,.53,.525,j%2?'#344f21':'#295239',5420+j,31)
  }
  // A low layer of glossy twigs beneath the larger shade crowns.
  for(let j=0;j<17;j++){
    const x=-4.1+j*.196,d=18.03+j*.16
    towardLight(b,x,d,j)
  }
  const n=b.palette.low?65:154
  for(let i=0;i<n;i++){
    const d=r(6.5,32),x=leftBank(d)+.18+r()**2*2.84
    leafScatter(b,x,pavingHeight(x,d)+.043,-d,r(0,TAU),r(.067,.133),i%5?'#cb982c':'#ae6437')
  }
}
function towardLight(b,x,d,j){
  const r=rng(20478+j),p=[x,r(1.5,2.38),-d]
  const source=j<12?[-3.14,1.73+.123*(j%9),-17.83]:[-.83,1.87+.141*(j%6),-24.64]
  const joint=mix3(source,p,.56)
  joint[0]+=.26*Math.sin(j*13.4)
  joint[1]+=.17*Math.cos(j*7.8)
  b.tube(source,joint,.018,.009,'#604a31','bark',5)
  b.tube(joint,p,.009,.004,'#56442d','bark',4)
  for(let k=0;k<(b.palette.low?27:66);k++){
    const a=r(-PI,PI),y=r(-1,1),xz=Math.sqrt(1-y*y),u=xz*Math.sin(a),v=xz*Math.cos(a)
    const point=[p[0]+u*.672,p[1]+y*.504,p[2]+v*.6]
    const q=r(.12,.277)
    card(b,point,[q*Math.cos(a),.017,-q*Math.sin(a)],[r(-.086,.12),q,r(-.104,.135)],
      shadeColor('#75aa35',r(.81,1.77)+.47*y),'spray-leaf',[u,y,v])
  }
}
export function leafLane(arrival){
  const b=arrival.fork('黄叶步道 · 校景习作',[view.x,high,view.z])
  road(b)
  crenels(b)
  grove(b)
  const sprays=b.fork('檐前枝叶')
  sprays.group.userData.detailLimit=54
  canopy(sprays,b)
}
