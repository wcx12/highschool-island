import * as T from 'three'
import {PI,rng} from './math.js'
import {Batch,shade,rectUV} from './mesh.js'
import {readingPaint} from './reading-paint.js'
import study from './reading.json' with {type:'json'}
const d=study.dim
const wood='#8b3721',trim='#993e21',deep='#582718',light='#b55b31',rim='#d19146'
const grain='grainTable',white='#ffffff'

function stack(b,length,parts,random){
  const w=length/parts,h=(d.shelf-.2)/8
  b.box(0,d.shelf/2,-.257,length+.03,d.shelf,.32,'#421c18')
  b.contact(0,0,0,length+.17,.84,.9,true)
  for(let j=0;j<=8;j++){
    const y=.12+j*h
    b.box(0,y,-.14,length+.037,j===8?.143:.069,.306,j===8?deep:'#672211',grain)
    b.box(0,y+.029,.017,length,.008,.014,'#b2582d','grain')
    if(j===8)break
    for(let i=0;i<parts;i++){
      const x=(i+.5)*w-length*.5
      const records=j>4?7-j:Math.floor(random(3,8))
      const u=random(0,.594)
      const uv=rectUV(.401,.123,u,1-(records+1)/8+.001)
      b.panel(x,y+h*.5,-.048,w-.037,h-.066,shade(white,random(.78,.97)),'bindings',0,uv,[.84,1,.85,.77])
    }
  }
  for(let i=0;i<=parts;i++){
    const x=i*w-length/2
    b.box(x,d.shelf/2,-.092,.057,d.shelf,.239,'#632417',grain)
  }
}
function wall(b){
  const center=(d.right-d.left)/2,w=d.left+d.right,len=d.end+2.62,z=2.62-len/2,Y=d.ceiling
  b.floor(center,0,z,w+.214,len+.15,'#e0dfe4','plain',undefined,[.78,.95,1,.84])
  b.box(center,Y+.23,z,w+.218,.175,len,'#e7e4ec')
  b.box(-d.left-.39,Y/2,z,.11,Y+.262,len,'#f5eff0')
  b.box(center,Y/2,-d.end-.41,w+.92,Y+.19,.131,'#f5eff0')
  b.box(d.right+.042,Y/2,z,.087,Y+.03,len,'#f7eef4','grain')
  b.box(center,Y/2,2.645,w+.9,Y+.14,.06,'#f3eddc','grain')
  b.box(center,.115,2.57,w,.23,.081,deep,grain)
  b.box(d.right-.035,.094,z,.079,.188,len,deep,grain)
  const r=rng(3019)
  stack(b.fork('横墙书架',[center,0,-d.end]),w,7,r)
  stack(b.fork('临窗对面',[ -d.left,0,z],PI*.5),len,22,r)
  for(const Z of [-5.833,-12.092,-17.16]){
    b.box(-d.left+.077,d.shelf/2,Z,.244,d.shelf+.116,.415,wood,grain)
  }
  // The continuation behind the photographer is a small, invented alcove.
  const mount=b.fork('藏书处',[center,0,2.544],PI)
  stack(mount,w-.32,7,r)
  const span=3.478
  const screens=b.fork('山影',[d.right-.012,0,0],-PI/2)
  for(let i=-1;i<5;i++){
    const a=-4.142-i*span
    screens.box(a,d.ceiling/2,.021,span-.44,d.ceiling,.08,'#fff2ed')
    screens.panel(a,d.ceiling/2,.066,span-.53,d.ceiling-.3,white,'riverPainting')
    for(const sign of [-1,1]){
      screens.box(a+sign*(span-.49)/2,d.ceiling/2,.098,.048,d.ceiling,.061,deep,grain)
    }
    screens.box(a+span*.5,1.815,.087,.326,.615,.037,deep)
    screens.panel(a+span*.5,1.815,.11,.307,.59,white,'riverPainting')
  }
  b.box(d.right-.21,.348,-2.684,.424,.697,.917,wood,grain)
  b.box(d.right-.219,.711,-2.684,.455,.032,.971,light,grain)
  for(const side of [-1,1])b.box(d.right-.434,.373,-2.684+side*.211,.026,.54,.383,deep,grain)
  b.box(d.right-.453,.327,-2.684,.044,.044,.932,wood,grain)
  // Sawtooth reveal and diffused light around a sequence of slatted panels.
  const A=d.arch,B=-d.left+1.04,M=(A+B)*.5
  for(let j=0;j<94;j++){
    b.box(M,Y+.111,-d.end+j*.224,A-B,.092,.186,'#d7d3d0','plain')
  }
  for(let i=0;i<=7;i++){
    const Z=-d.end+i*2.983
    b.box(M,Y+.049,Z,A-B,.112,.376,'#fcf8fe','plain')
    for(const side of [-1,1]){
      const X=M+side*(A-B)*.26
      b.beam([X-.98,Y+.032,Z+.38],[X+.99,Y+.032,Z+1.054],.081,.013,'#ffffff','paint')
      b.beam([X-.79,Y+.029,Z+2.617],[X+.88,Y+.029,Z+2.07],.051,.01,'#ffffff','paint')
    }
  }
  for(const [x,W] of [[(d.right+A)/2,d.right-A+.13],[(B-d.left)/2,B+d.left+.352],[M,.29]]){
    b.box(x,Y+.1,z,W,.2,len,'#ffffff')
    if(W>.71)for(let i=0;i<15;i++)b.post(x,z+(i-7)*1.401,Y-.012,.018,.071,white,'paint',9)
  }
}
function teaSeat(b,x,z){
  b.box(x,.432,z,.432,.049,.436,wood,grain)
  b.box(x,.458,z,.394,.018,.411,'#81553a','grain')
  b.contact(x,-.004,z,.92,.77,.92,true)
  for(const i of [-1,1]){
    for(const j of [-1,1]){
      b.post(x+i*.205,z+j*.196,.02,.628,.019,trim,'grain',6)
    }
    b.box(x+i*.213,.654,z,.035,.034,.465,light)
    b.box(x,.183,z+i*.198,.445,.026,.028,deep)
  }
  b.box(x,.63,z-.197,.04,.378,.026,trim)
  for(let i=0;i<8;i++){
    const p=j=>[x+.235*Math.cos(j*.393),.664+.162*Math.sin(j*.393),z-.22]
    b.tube(p(i),p(i+1),.02,.02,light,grain,6)
  }
}
function teaDesk(b,i){
  const x=d.teaX,z=-d.teaD-i*d.teaStep,W=d.teaW,h=d.tea
  b.contact(x,0,z-.374,W*1.47,1.48,1,true)
  b.box(x,h-.024,z-.385,W,.049,.77,'#bc5c2b',grain)
  b.box(x,h-.054,z-.385,W-.072,.018,.713,deep,grain)
  b.box(x,.12,z-.354,W-.313,.04,.56,deep,grain)
  b.box(x,.066,z-.354,W-.295,.034,.587,light,grain)
  for(const side of [-1,1]){
    b.box(x+side*.216,.61,z-.217,.432,.151,.292,trim,grain)
    b.post(x+side*.216,z-.052,.595,.041,.026,rim,'metal',7)
    b.box(x+side*.218,.349,z-.209,.43,.393,.194,'#522015',grain)
    for(let k=0;k<11;k++){
      b.box(x+side*(.038+k*.037),.341,z-.105,.012,.366,.031,light)
    }
    for(const off of [.113,.609]){
      b.post(x+side*(W-.367)/2,z-off,.132,h-.155,.024,trim,grain,7)
      for(const dy of [.169,.607])b.post(x+side*(W-.367)/2,z-off,dy,.019,.036,rim,'metal',7)
    }
    teaSeat(b,x+side*.282,z-1.081)
  }
}
function longDesk(b){
  const X=-d.tableX,W=d.tableW,h=d.table,front=-d.tableD
  for(let m=0;m<3;m++){
    const z=front-m*4.368-.022,len=4.19
    b.contact(X,-.008,z-len*.5,W+.94,len+.48,.99,true)
    b.box(X,h-.028,z-len*.5,W+.022,.057,len,'#bd6137',grain)
    b.box(X,h*.483,z-len*.5,.16,h*.94,len-.081,deep,grain)
    for(const face of [z-.043,z-len+.041]){
      b.box(X,h*.5,face,W,h,.082,trim,grain)
      for(const side of [-1,1]){
        b.box(X+side*.249*W,h*.494,face,W*.457,h-.132,.091,deep,grain)
        b.box(X+side*.249*W,h*.494,face,W*.439,h-.159,.098,wood,grain)
      }
    }
    for(const side of [-1,1])for(let i=0;i<5;i++){
      const x=X+side*(W/2+.263),Z=z-.371-i*.846
      b.box(x,.436,Z,.413,.053,.47,trim,grain)
      b.box(x+side*.221,.683,Z,.059,.321,.487,i%3===1?'#7b3929':'#693627',grain)
      b.box(x+side*.232,.841,Z,.078,.047,.486,light,grain)
      b.box(x+side*.205,.763,Z,.043,.109,.465,'#624338','grain')
      for(const j of [-1,1]){
        b.beam([x+side*.277,.017,Z+j*.218],[x+side*.209,.859,Z+j*.218],.036,.038,trim,grain)
        b.box(x-side*.17,.217,Z+j*.212,.035,.423,.034,wood)
      }
      b.contact(x,0,Z,.69,.723,.74,true)
      b.box(X,.751,Z,.079,.108,.701,'#6d331e',grain)
      b.box(X,.809,Z,.081,.021,.709,light,grain)
    }
  }
}
export function makeReadingHall(palette){
  readingPaint(palette)
  const scene=new T.Scene(),light=new T.DirectionalLight('#fff8f1',1.41)
  light.position.set(3.51,5.42,3.82)
  scene.add(new T.HemisphereLight('#ffffff','#e6edff',2.66),light)
  const bounce=new T.DirectionalLight('#e4ebff',1.52)
  bounce.position.set(3.54,-2.26,-.27);scene.add(bounce)
  const b=new Batch('借阅时光',scene,palette)
  wall(b)
  longDesk(b)
  for(let i=0;i<7;i++)teaDesk(b,i)
  b.box(-2.61,1.303,-16.661,2.31,1.473,.114,'#51341f',grain)
  for(const x of [-3.371,-1.832])b.box(x,.277,-16.66,.081,.566,.067,deep)
  b.finish()
  scene.background=new T.Color('#f6eee3')
  scene.fog=new T.FogExp2('#f7eee5',.0125)
  return {scene,dispose(){scene.traverse(o=>o.geometry?.dispose())}}
}
