import * as T from 'three'
import {pavilion,gardenBeds,stepAt} from './garden-plan.js'
import {high} from './district.js'
import {rng,PI,TAU,turn,lerp} from './math.js'
import {shade,rectUV} from './mesh.js'
import {tree,card,shrub} from './trees.js'

const {x:pu,z:pv,lift,dim:d}=pavilion
const red='#e72f22',walnut='#241813'
const ap=d.R*Math.cos(PI/6)
const sideAt=i=>i*PI/3
function roofMaps(b){
  const tile=b.palette.illustration('pavilion-shingle',768,768,(g,w,h)=>{
    const p=rng(14765)
    g.fillStyle='#50474c';g.fillRect(0,0,w,h)
    // Low semicylindrical ridges and the long shadow under an overlapping tile lip.
    const num=6,rows=6
    for(let j=-1;j<=rows;j++){
      const W=w/num,H=h/rows
      for(let i=-1;i<=num;i++){
        const x=i*W,y=j*H
        const curve=g.createLinearGradient(x,0,x+W,0)
        for(const [t,q] of [[0,189],[.10,218],[.19,139],[.31,94],[.47,125],[.73,157],[.84,137],[.93,185],[1,194]]){
          const v=Math.floor(q*p(.93,1.05))
          curve.addColorStop(t,'rgb('+v+','+(v+3)+','+(v+9)+')')
        }
        g.fillStyle=curve;g.beginPath()
        g.moveTo(x,y);g.lineTo(x+W,y);g.lineTo(x+W,y+H+.1*H);g.quadraticCurveTo(x+.5*W,y+H*1.87,x,y+H+.1*H);g.closePath();g.fill()
        const arc=(dy,c,k)=>{
          g.lineWidth=k;g.strokeStyle=c;g.beginPath()
          g.moveTo(x,y+dy);g.quadraticCurveTo(x+W*.5,y+dy+H*.77,x+W,y+dy);g.stroke()
        }
        arc(H*.16,'#241f28bf',18);arc(H*.11,'#2d2630',8);arc(H*.064,'#ecf3fa',4)
        for(let k=0;k<99;k++){
          g.fillStyle=k%3?'#fffceb34':'#25263338'
          g.fillRect(x+p(0,W),y+p(0,H),p(1,5),p(1,6))
        }
      }
    }
  },{rough:.45})
  const tex=b.palette.get(tile).map
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tile
}
function screenMap(b){
  return b.palette.illustration('wooden-lattice',1024,192,(g,w,h)=>{
    const line=(pixels,stroke)=>{
      g.strokeStyle=stroke;g.lineWidth=pixels
      for(let i=-2;i<7;i++){
        const x=i*192+31
        g.strokeRect(x,41,104,111)
        g.strokeRect(x+46,-3,100,95)
        g.strokeRect(x+46,101,100,95)
        g.beginPath()
        g.moveTo(x-43,97)
        g.quadraticCurveTo(x+9,93,x+10,40)
        g.quadraticCurveTo(x+55,40,x+55,-9)
        g.moveTo(x-43,97)
        g.quadraticCurveTo(x+9,98,x+10,153)
        g.quadraticCurveTo(x+55,153,x+55,203)
        g.stroke()
      }
      g.strokeRect(0,1,w,190)
    }
    line(11,'#291810')
    line(6,'#603328')
  },{double:true,casts:true})
}
function roof(b){
  const tile=roofMaps(b),pick=rng(30125)
  const rings=b.palette.low?9:15,wedges=b.palette.low?34:68
  const tileHeight=.132
  const getY=(v,t)=>d.cap+(d.peak-d.cap)*Math.pow(Math.max(0,1-v),1.583)+d.flare*v*v*Math.pow(Math.abs(t),d.power)
  for(let k=0;k<6;k++){
    const yaw=sideAt(k)
    function pt(v,t,bottom=0,offset=0){
      const x=d.rim*t*v*.5,z=d.rim*Math.cos(PI/6)*v
      return turn([x,getY(v,t)-bottom+offset,z],yaw)
    }
    const uv=(v,t)=>[.5+t*v*d.rim/(.173*12),-v*d.rim/(tileHeight*6)]
    const cols=b.palette.low?13:23
    for(let j=0;j<rings;j++){
      const v=(j+1)/rings,w=j/rings
      for(let i=0;i<cols;i++){
        const a=2*i/cols-1,q=2*(i+1)/cols-1
        b.quad(pt(v,a),pt(v,q),pt(w,q),pt(w,a),
          shade('#e1e5eb',pick(1.42,1.69)),tile,[...uv(v,a),...uv(v,q),...uv(w,q),...uv(w,a)])
        b.quad(pt(w,a,.169),pt(w,q,.169),pt(v,q,.169),pt(v,a,.169),
               shade(k%2?'#653224':'#56281f',j%2?.91:1.04),'grain',rectUV(.5,.34))
      }
      const r1=pt(w,1,0,.023),r2=pt(v,1,0,.023)
      b.tube(r1,r2,.043+.019*w,.043+.019*v,'#606778','ceramic',7,{smooth:true})
      if(k===0||k===1||k===5){
        b.tube(pt(w,1,0,.068),pt(v,1,0,.068),.019,.019,'#a5acb8','ceramic',6,{smooth:true})
      }
    }
    for(let i=0;i<wedges;i++){
      const a=2*i/wedges-1,q=2*(i+1)/wedges-1
      const lip=t=>.014+.038*(1-Math.pow(Math.cos((t+1)*8.5*PI),2))
      const h=t=>d.eave+.023*Math.abs(t)**4
      b.quad(pt(1,a,h(a)),pt(1,q,h(q)),pt(1,q),pt(1,a),
        shade(k%3?'#aa513e':'#bc5e46',pick(.91,1.08)),'grain',rectUV(.24,.38))
      b.quad(pt(1.004,a,lip(a)),pt(1.004,q,lip(q)),pt(1.004,q,-.014),pt(1.004,a,-.014),
        '#403e45','ceramic')
      b.quad(pt(1,a,h(a)),pt(.949,a,h(a)),pt(.949,q,h(q)),pt(1,q,h(q)),'#462124','grain')
      if(i*17%wedges===0)b.beam(pt(1.003,a,lip(a)),pt(1.003,a,h(a)),.007,.008,'#763024')
    }
    // Hand-finished ridge terminal. The small photographed ornament is indistinct.
    let prev=pt(1,1,0,.032)
    for(const [v,y,r] of [[1.009,.075,.05],[1.007,.145,.051],[.999,.21,.046],[.981,.226,.039],[.969,.195,.034],[.976,.163,.026],[.985,.172,.016]]){
      const next=pt(v,1,0,y)
      b.tube(prev,next,r,r*.92,'#4b515b','ceramic',8,{smooth:true})
      b.orb(...prev,r*1.13,r,r*1.13,'#464a53','ceramic',6,3)
      prev=next
    }
  }
  b.post(0,0,d.peak-.13,.092,.17,'#59483d','ceramic',12,.124)
  b.post(0,0,d.peak-.039,.14,.099,'#8b7460','ceramic',12,.071)
  b.orb(0,d.peak+d.rise,0,d.ball,d.ball,d.ball,'#996d41','raised',16,10)
}
function frame(b){
  const sign=b.palette.label('勖艾亭',{ink:'#ffda72',spacing:.238,style:'brush',shadow:true})
  const screen=screenMap(b)
  for(const [y,h,r,c] of [[-lift,lift-.115,d.R+.217,'#8d8271'],[-.115,.116,d.R+.267,'#d1c5b2']]){
    b.post(0,0,y,h,r,c,'grain',6,r,{cap:true})
  }
  b.floor(0,.003,0,d.R*1.36,d.R*1.59,'#bcafa0','paver')
  for(let i=0;i<6;i++){
    const yaw=sideAt(i),P=(x,y,z)=>turn([x,y,z],yaw)
    const X=d.R/2
    const [x,,z]=P(X,0,ap)
    b.contact(x,.012,z,.97,.91,.85)
    b.post(x,z,.004,.071,d.pillar*1.56,'#2d2427','ceramic',16,d.pillar*1.52,{smooth:true,cap:true})
    b.orb(x,.09,z,d.pillar*1.56,d.foot*.584,d.pillar*1.56,'#272027','ceramic',15,6)
    // Narrow window reflections vary around the lacquer, with a darker return under the lintel.
    const postInk=i<=1||i===5?red:'#aa2217'
    const bands=Array.from({length:32},(_,j)=>{
      const a=(j+.5)/32*TAU
      const strip=Math.pow(Math.max(0,Math.cos(a-5.31)),37)
      const reflected=Math.pow(Math.max(0,Math.cos(a-4.83)),222)
      const c=shade(postInk,.45+.07*Math.sin(3*a)+.86*Math.max(0,Math.cos(a-4.65)))
      return [c[0]+.16*strip+.39*reflected,c[1]+.042*strip+.286*reflected,c[2]+.029*strip+.218*reflected]
    })
    b.post(x,z,d.foot-.02,d.cap-d.foot+.018,d.pillar,postInk,'ceramic',32,d.pillar*.98,{smooth:true,cap:true,rings:bands,shade:[1.08,1.08,.913,.913]})
    const beam=(h,y,col,depth=d.beamDepth*1.83)=>{
      b.beam(P(-X+.072,y+h/2,ap),P(X-.072,y+h/2,ap),depth,h,col,'grain')
    }
    beam(d.bar,d.tie,i>1&&i<5?'#702620':'#da876e')
    beam(.056,d.tie-.027,'#62251e',d.beamDepth*1.73)
    const yh=d.tie+d.bar,top=yh+d.carving
    beam(d.cap-top-.021,top,'#9b3428')
    b.quad(P(-X+.08,yh,ap),P(X-.08,yh,ap),P(X-.08,top,ap),P(-X+.08,top,ap),'#e8d7cf',screen)
    b.beam(P(0,d.cap-.14,ap),P(0,d.peak-.539,0),.134,.154,'#42231d')
    b.beam(P(X,d.cap-.09,ap),P(0,d.peak-.42,0),.133,.127,'#763326')
    if(i===0){
      b.box(0,(yh+top)/2,ap+d.beamDepth*.71,d.plaque,d.carving+.014,.076,'#62574e','grain')
      b.panel(0,(yh+top)/2,ap+d.beamDepth+.014,d.plaque*.837,.291,'#fff6dd',sign)
      continue
    }
    const end=X-.033
    b.beam(P(-end,d.seat*.5-.025,ap-.07),P(end,d.seat*.5-.025,ap-.07),.471,d.seat-.045,'#b1aaa0','stone')
    b.beam(P(-end,d.seat,ap-.061),P(end,d.seat,ap-.061),.52,.072,walnut,'grain')
    b.beam(P(-end,d.back,ap+d.seatOut),P(end,d.back,ap+d.seatOut),.143,.039,'#271a14','ceramic')
    const count=i===3?15:18
    for(let j=0;j<=count;j++){
      const u=(2*j/count-1)*(end-.034)
      let prev=P(u,d.seat+.006,ap-.017)
      for(let k=1;k<=5;k++){
        const t=k/5
        const depth=ap-.017+(.017+d.seatOut)*t*t*(3-2*t)
        const next=P(u,lerp(d.seat,d.back,t),depth)
        b.beam(prev,next,.034,.044,j%2?walnut:'#2d1c18')
        prev=next
      }
    }
  }
}
function grounds(b){
  const r=rng(31722)
  for(let i=0;i<5;i++){
    const h=lift*(5-i)/5
    const start=stepAt(i-1),end=stepAt(i)
    b.box(0,-lift+h/2,(start+end)/2,2.976,h,end-start+.003,'#9f978a','stone')
    b.box(0,-lift+h-.031,(start+end)/2+.005,3.071,.064,end-start+.03,'#c9bfaa','grain')
    b.box(0,-lift+h-.091,end+.001,2.971,.032,.006,'#72665d')
  }
  for(const sign of [-1,1]){
    for(let j=0;j<=3;j++){
      const x=sign*((sign<0?1.34:2.48)+j*1.042),y=-.48,z=2.744
      b.box(x,y+.147,z,.314,1.62,.292,'#898577','base')
      b.box(x,.589,z,.34,.17,.323,'#b4a793','grain')
      b.post(x,z,.641,.282,.206,'#beb6aa','grain',8,.209)
      b.post(x,z,.919,.053,.212,'#d2cabc','grain',8,.161)
      if(j<3){
        b.box(x+sign*.521,-.029,z,1.056,1.33,.211,'#c4beaf','base')
        b.box(x+sign*.521,.536,z,1.056,.248,.262,'#bcb5a8','grain')
        b.box(x+sign*.521,.661,z,1.061,.065,.289,'#e0d9cc','grain')
      }
    }
    b.beam([sign*1.41,.15,2.69],[sign*1.41,-.47,4.35],.244,.34,'#938879','base')
  }
  // Only the low dark stair and slatted screen seen between the posts are modelled.
  b.box(0,.894,-5.66,14.74,3.89,.32,'#282426','grain')
  for(let i=0;i<23;i++)b.box(0,-.19+.095*i,-5.424,14.64,.049,.095,'#09090a')
  for(let i=0;i<6;i++)b.box(0,1.78+i*.209,-5.443,14.72,.202,.085,i%2?'#515556':'#474850','stone')
  for(let sign of [-1,1]){
    b.box(sign*4.219,.457,-3.29,3.24,2.41,.258,'#efe5d3','stone')
    b.box(sign*4.219,1.641,-3.29,3.41,.11,.321,'#c5b699','grain')
  }
  for(let i=0;i<9;i++){
    const x=.517-i*.176
    b.box(x,-.343+i*.094,-4.913,.178,.757+.174*i,.685,'#3b3634','grain')
    b.post(x,-4.59,.024+.183*i,.614,.014,'#211d1e','metal',6)
  }
  b.beam([.818,.687,-4.59],[-1.046,2.338,-4.59],.054,.034,'#242127','metal')
  for(const [i,[x,z,w,h]] of gardenBeds.entries()){
    b.box(x,-lift+.232,z,w,.481,h,'#998974','base')
    b.box(x,-lift+.479,z,w+.08,.063,h+.08,'#d1c2a9','grain')
    b.floor(x,-lift+.514,z,w-.097,h-.087,'#555534','grain')
    for(let j=0;j<13;j++){
      const ax=x+r(-.397,.397)*w,az=z+r(-.391,.372)*h
      if(i===4&&Math.abs(ax)<2.25||az>3.07&&Math.abs(ax)<2.72||Math.abs(ax)<3.66&&az<2.54)continue
      shrub(b,ax,r(-.13,.225),az,r(.45,.965),r(.427,.982),r(.52,.911),j%3?'#4c7630':'#739831',i*65+j,15)
    }
  }
  for(const [x,z,h,w] of [[-6.14,-1.72,11.84,8.11],[6.73,-2.41,10.8,4.52],
    [-3.19,-8.77,10.92,8.12],[2.145,-9.88,15.3,6.28],[6.425,-7.32,9.4,5.04],
    [-4.5,4.76,8.78,6.22],[7.003,5.31,8.28,4.35],[-5.48,10.33,9.56,5.84]]){
    tree(b,x,-.23,z,h,w,x<0?'fresh':'early',Math.floor(x*100+z),1)
  }
  for(let i=0;i<22;i++){
    const x=r(-8.3,8.3),y=r(1.83,5.2)
    shrub(b,x,y,-8.99+r(-1.8,1.83),r(1.4,2.2),1.6,1.65,i%2?'#82a533':'#658f39',817+i,25)
  }
  for(let sign of [-1,1]){
    for(let k=0;k<14;k++){
      const pos=[sign*r(3.69,5.72),r(1.54,2.31),r(-3.95,-2.881)]
      shrub(b,...pos,r(.367,.776),.472,.654,k%3?'#62903d':'#76a942',6331+k*sign,22)
    }
  }
  for(let i=0;i<186;i++){
    const x=r(2.97,3.85),y=r(1.28,2.46)
    const q=r(.18,.41),v=r(-.411,.654)
    card(b,[x,y,-2.423+r(-.53,.52)],[q,.018,v*q],[-.03,q,.071],shade(i%3?'#60962e':'#78b646',r(.76,1.54)),'spray-leaf',[v,.53,.774])
  }
  // Small side branches in the sun above the far wall.
  for(let i=0;i<132;i++){
    const x=r(-2.1,6.421),y=r(4.123,9.11),z=r(-8.5,-5.97)
    if(x<2.46&&y<6.5)continue
    const a=r(-1.71,1.8),q=r(.68,1.47)
    card(b,[x,y,z],[q*Math.cos(a),.043,q*Math.sin(a)],[.056,q,.102],shade(i%3?'#a8cf39':'#64952e',r(.93,2.11)),'spray-leaf',[.389,.831,.56])
  }
  for(let i=0;i<22;i++){
    const s=i/21
    const q=r(.071,.157)
    const x=-1.31+1.61*s+r(-.12,.115)
    const y=2.939-.624*s+.133*Math.sin(s*PI)+r(-.093,.076)
    card(b,[x,y,4.31-r(.3,1.01)],[q,.011,q*r(-.44,.61)],[.014,q,.005],shade(i%2?'#8bb933':'#afca54',r(1.1,2.12)),'spray-leaf',[.45,.623,.69])
  }
  // Foreground branches grow back into the composition from the shaded bed at left.
  for(let k=0;k<34;k++){
    const base=[-3.66,.529,4.55],tip=[r(-1.9,k===31?.39:-.365),r(.32,2.812),r(5.92,7.311)]
    const mid=[lerp(base[0],tip[0],.62),tip[1]+r(.04,.74),lerp(base[2],tip[2],.57)]
    b.tube(base,mid,.032,.01,'#5f4f2a','bark',5)
    b.tube(mid,tip,.016,.003,'#5f4f2a','bark',5)
    for(let i=0;i<14;i++){
      const s=r(.015,1)
      const p=[lerp(mid[0],tip[0],s),lerp(mid[1],tip[1],s)+r(-.1,.09),lerp(mid[2],tip[2],s)]
      const size=r(.132,.237),a=r(-1.04,1.37)
      card(b,p,[size*Math.cos(a),size*r(-.3,.3),size*Math.sin(a)],[.031,size,.062],
        shade(k%3?'#82ae32':'#9bc13c',r(.72,2.3)),'spray-leaf',[.12,.74,.54])
    }
  }
}
export function buildPavilion(arrival){
  const b=arrival.fork('勖艾亭',[pu,high+lift,pv])
  roof(b)
  frame(b)
  grounds(b)
}
