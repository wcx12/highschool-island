// A photographic set. The lane interval is a drawing convention, not a surveyed dimension.
import * as T from 'three'
import {PI,rng} from './math.js'
import {Batch,rectUV,shade} from './mesh.js'
import pool from './pool.json' with {type:'json'}
import {makePoolWater} from './pool-water.js'
import {makeCraft} from './pool-craft.js'
const d=pool.dim,L=d.length,W=6.25+d.space,X=-6.25-d.side,Y=d.roof,H=d.head-d.sill
const sand='#e6d6bd',brick='#b42f1f',pearl='#fff9dc',ash='#938677',end=-L-d.wall
const white='#ffffff',steel=['#796f67','#d0cbbd','#7a7170','#e3e1d4','#85817d','#fdf7e5','#736966','#b4a998']
function framedGlass(b){
  // The windows suggest a second volume only through soft reflections.
  b.palette.illustration('pool-glass',768,464,(g,w,h)=>{
    const r=rng(7502),f=g.createLinearGradient(0,0,0,h)
    for(const [p,c] of [[0,'#b3aabc'],[.32,'#837fa7'],[.53,'#666995'],[.55,'#caceda'],[.74,'#e0e7ef'],[.76,'#8799b3'],[.92,'#8e9cae'],[.93,'#70aec0'],[1,'#99c3cd']])f.addColorStop(p,c)
    g.fillStyle=f;g.fillRect(0,0,w,h)
    for(let i=0;i<17;i++){
      g.fillStyle=i%4===1?'#4947673f':'#c6d0e440'
      g.fillRect(23+i*53,h*.56,7,r(.24,.35)*h)
    }
    g.fillStyle='#b77373';g.fillRect(0,.911*h,w,6)
    for(let i=0;i<8;i++){
      const z=1+i*.36,y=.514*h-8*z*z*z
      g.fillStyle='#f2e8d231';g.fillRect(0,y,w,z*4)
      for(let j=0;j<12;j++){
        g.fillStyle='#fbf8ffd4';g.fillRect(r(-12,w),y+z*5,32*z,z*1.67)
      }
    }
    for(let i=0;i<4;i++){
      const x=w*i/4
      g.fillStyle='#b71117';g.fillRect(x+3,329,w*.25-6,19)
      for(let j=0;j<7;j++){
        g.fillStyle='#fcdfca';g.fillRect(x+64+j*9,335,5,6)
      }
    }
    g.globalCompositeOperation='destination-in'
    g.beginPath();g.roundRect(1,1,w-2,h-2,48);g.fillStyle=white;g.fill()
  },{bright:true})
  const wall=b.fork('赭红圆窗',[X,0,0],PI/2)
  for(const i of [-1,0,1]){
    const span=d.pitch-d.gap,w=span*(i===1?d.short:1)-[.113,.27,.206][i+1],h=H
    const x=d.shift+d.pitch*i-span/2+w/2-.018,y=d.sill+h/2
    // A bevel and a stepped lip catch the pale light of the ceiling.
    for(const [z,t,col] of [[.029,.133,'#9f4b3d'],[.088,.112,brick],[.113,.051,'#d55837'],[.124,.022,'#f48f63']]){
      const R=h*.11,sw=w/2-R,sh=h/2-R
      for(const j of [-1,1]){
        wall.box(x+j*(sw+R),y,z,t,2*sh,.033,col)
        wall.box(x,y+j*(sh+R),z,2*sw,t,.033,col)
        for(const k of [-1,1])for(let a=0;a<8;a++){
          const pt=u=>[x+j*(sw+R*Math.cos(u*PI/16)),y+k*(sh+R*Math.sin(u*PI/16)),z]
          wall.beam(pt(a),pt(a+1),t,t,col)
        }
      }
    }
    wall.panel(x,y,.068,w-.024,h-.024,white,'pool-glass')
    const bays=i===1?2:3
    for(let j=1;j<bays;j++){
      const m=x+w*(j/bays-.5)-.142
      wall.box(m,y,.109,.091,h-.04,.071,'#822117')
      wall.box(m+.019,y,.15,.023,h-.04,.012,'#e9623d')
    }
    wall.box(x,y-.14,.101,w-.08,.094,.072,'#8e1f16')
    wall.box(x,y-.102,.15,w-.08,.019,.03,brick)
    for(const j of [-1,1])wall.box(x+j*w*.33,y-h*.27,.078,.026,h*.42,.031,'#a6a7a7')
  }
}
function fittings(b){
  // Polished handrails use alternating strips to echo the ceiling lights.
  function arc(points){
    const c=new T.CatmullRomCurve3(points.map(p=>new T.Vector3(...p)))
    let prev=c.getPoint(0)
    for(let i=1;i<=24;i++){
      const pt=c.getPoint(i/24)
      b.tube(prev.toArray(),pt.toArray(),.032,.032,'#d6ccb8','paint',8,{smooth:true,rings:steel})
      prev=pt
    }
  }
  for(const [side,z] of [[-1,-7.56],[1,-6.94],[1,-18.19]]){
    for(const t of [-.295,.295]){
      const u=z+t
      arc([[side*(W-.21),-.16,u],[side*(W-.15),.35,u],[side*(W+.16),.89,u],
        [side*(W+.44),1.062,u],[side*(W+.58),.91,u],[side*(W+.58),.018,u]])
      b.post(side*(W+.58),u,.018,.056,.078,'#a7a098','metal',12)
    }
    for(let h=.02;h<.27;h+=.222)b.box(side*(W-.12),h,z,.151,.038,.591,ash,'metal')
  }
  for(let i=0;i<5;i++){
    const x=(i-2)*2.5
    b.panel(x,d.height*.5,-L+.012,.241,d.height,'#23345b')
    b.panel(x,d.height*.5,-L+.016,.014,d.height,'#546187')
  }
}
function ropes(b){
  const num=b.palette.low?177:278
  const dz=(L-.39)/num
  for(let i=0;i<6;i++){
    const x=(i-2.5)*2.5,near=.202
    b.tube([x,.022,-L],[x,.022,-.01],.022,.022,'#b82417','plain',6)
    for(let j=0;j<num;j++){
      const z=-near-dz*j,red=-z<5.1||z<5.1-L
      const ink=red?'#da1815':'#ffb51a'
      const rings=[red?'#991117':'#d6820e',ink,red?'#fb2215':'#ffdf43',ink,red?'#8b1006':'#f99506',ink]
      b.tube([x,.024,z],[x,.024,z-dz*.96],.055,.052,ink,'plain',6,{smooth:true,rings})
      b.tube([x,.024,z-dz*.07],[x,.024,z-dz*.22],.059,.059,red?'#f96655':'#fff3aa','plain',6)
    }
  }
}
function floorAndWalls(b){
  const right=W+1.66,w=right-X,x=(right+X)/2,middle=(end+4.3)*.5,zlength=4.3-end
  b.palette.illustration('pool-end',1024,320,(g,w,h)=>{
    const fade=g.createLinearGradient(0,0,0,h),r=rng(3019)
    for(const [k,tone] of [[0,'#8a7258'],[.11,'#a4907d'],[.74,'#b39d87'],[.93,'#bcae95'],[1,'#aa8f73']])fade.addColorStop(k,tone)
    g.fillStyle=fade;g.fillRect(0,0,w,h)
    for(let i=0;i<15;i++)for(let j=0;j<20;j++){
      g.fillStyle=i%2===j%2?'#fffbe206':'#351b2004'
      g.fillRect(54*j,22*i,54,22)
      g.fillStyle='#f0dbb447';g.fillRect(54*j,22*i,54,1)
      g.fillStyle='#8c78621a';g.fillRect(54*j,22*i,1,21)
    }
    g.setLineDash([8,3])
    for(let i=0;i<8;i++){
      g.beginPath();g.strokeStyle='#fff3da75';g.lineWidth=r(1,2.7)
      const a=w*(.14+i*.108)
      g.moveTo(a,r(30,66));g.lineTo(.44*a+w*.483,r(80,113));g.stroke()
    }
    const spot=g.createRadialGradient(.92*w,.59*h,2,.92*w,.59*h,27)
    spot.addColorStop(0,'#fffaffdc');spot.addColorStop(1,'#ebd5fa00')
    g.fillStyle=spot;g.fillRect(0,0,w,h)
  },{bright:true})
  b.panel(x,Y/2,end,w,Y+.24,white,'pool-end',0,undefined,[.89,1,1,.99])
  for(const [u,sign] of [[X,1],[right,-1]]){
    b.panel(u,Y/2,middle,zlength,Y+.34,sand,'stone',sign*PI/2,rectUV(zlength*1.9,Y*2.5),[.83,1,.96,.81])
    b.box(u+sign*.023,.088,middle,.057,.176,zlength,ash)
    b.box(u+sign*.042,Y-.083,middle,.18,.16,zlength,'#dbc59a')
  }
  for(let i=0;i<18;i++){
    const tone=i%4===0?'#e7dad2':'#ebe7df'
    b.floor(x,.0165,.09+i*.243,w,.005,tone)
  }
  b.box(x,Y/2,4.3,w,Y+.04,.11,sand)
  for(const j of [-1,1]){
    const sw=j<0?-W-X:right-W
    b.floor(j*(W+.5*sw),.016,-L*.5,sw+.015,L,'#e5e0e0','grain',rectUV(sw*2.2,L*1.37))
    const p=j<0?.24:.255
    b.floor(j*(W+p*2),.022,-L*.5,.185,L,'#fff6d1','grain')
    b.floor(j*(W+.029),.023,-L*.5,.064,L,'#27306a')
    for(let i=0;i<146;i++)b.floor(j*(W+p*2),.0235,-L*(i+.5)/146,.158,.011,'#b9b48c')
  }
  b.floor(x,.014,2.15,w,4.3,'#e8e6ee','grain',rectUV(w*1.18,6))
  b.floor(x,.014,-L-d.wall*.5,w,d.wall,'#e9dcd1','stone',rectUV(w*1.67,6))
  b.floor(0,.018,.018,2*W,.036,'#454475')
  b.floor(0,.02,.49,2*(W+.56),.228,'#faf6cf','grain')
  for(let i=0;i<413;i++)b.floor((i-206)*.035,.022,.49,.005,.205,'#b7ae88')
  b.box(0,d.height*.5,-L-.057,W*2,d.height,.114,'#adcced')
  b.box(0,d.height,-L-.052,W*2,.013,.147,'#efe4cf')
  const ceiling=b.fork('百叶顶棚',[0,Y,0])
  ceiling.box(x,.062,middle,w,.117,zlength,'#e9e3da')
  for(let i=0;i<14;i++){
    ceiling.box(x,-.041,3-i*2.26,w,.08,.177,'#ded9d5')
  }
  const lightY=-d.lip,z=-L+1.39,sz=-z-1.89
  for(const j of [-1,0,1]){
    const u=d.axis+j*d.band,fw=d.width
    ceiling.box(u,lightY+.11,z+sz/2,fw,.093,sz,'#686358')
    for(let k=0;k<16;k++){
      const xx=u+fw*((k+.5)/16-.5)
      ceiling.box(xx,lightY+.059,z+sz/2,fw/22,.118,sz,'#aba67b')
      ceiling.box(xx,lightY-.003,z+sz/2,fw/31,.011,sz,'#beba8b')
    }
    for(const t of [-1,1]){
      const xx=u+t*(fw*.5+.052)
      ceiling.box(xx,lightY+.017,z+sz/2,.095,.081,sz+.053,'#b3ae99','metal')
      ceiling.box(xx,lightY-.048,z+sz/2,.084,.029,sz,shade(white,2.5),'paint')
      for(let k=0;k<16;k++)ceiling.box(xx,lightY-.062,z+sz*(k/16),.112,.041,.053,'#706657')
    }
    for(const a of [-1,1])ceiling.box(u,lightY+.026,z+sz*(.5+a*.5),fw,.075,.069,'#cbc5ae')
  }
  for(const k of [-1,1])ceiling.box(k*6.93,-.153,middle,.161,.081,zlength,shade(pearl,1.65),'paint')
  for(let j=0;j<7;j++){
    const v=-j*3.14-3.26
    ceiling.box(6.43,-.066,v,.22,.05,.42,'#847f7c')
    for(let k=0;k<4;k++)ceiling.box(6.43,-.093,v-.123+k*.082,.214,.012,.02,'#d2d5c7')
  }
}
export function makePool(palette){
  const scene=new T.Scene()
  const light=new T.DirectionalLight('#fff9ed',1.03)
  light.position.set(3,6,2)
  const bounce=new T.DirectionalLight('#fbfcff',1.46)
  bounce.position.set(-6,-4,2)
  scene.add(new T.HemisphereLight('#fff7ee','#e7ecff',2.58),light,bounce)
  scene.background=new T.Color(sand)
  scene.fog=new T.FogExp2('#ece1d4',.0109)
  const b=new Batch('泳池 · 六线之间',scene,palette)
  floorAndWalls(b);framedGlass(b);fittings(b);b.finish()
  const floats=new Batch('分道浮标',scene,palette)
  ropes(floats);floats.finish()
  const boat=makeCraft(scene,palette)
  const water=makePoolWater(scene,floats.group,palette.low,boat.group)
  return {...water,boat,dispose(){
    water.release()
    scene.traverse(o=>o.geometry?.dispose())
    water.material.dispose()
  }}
}
