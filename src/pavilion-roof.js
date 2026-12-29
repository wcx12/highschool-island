import * as T from 'three'
import {pavilion} from './garden-plan.js'
import {PI,TAU,rng,turn} from './math.js'
import {shade,rectUV} from './mesh.js'

const d=pavilion.dim
const radial=d.rim*Math.cos(PI/6)
const panels=19

// The small overlapping courses run all the way up to the crest. The larger
// scalloped caps at the eaves have their own pitch and real edge geometry.
function shingles(b){
  const tile=b.palette.illustration('pavilion-shingle',768,768,(g,w,h)=>{
    const p=rng(14765)
    g.fillStyle='#52485a';g.fillRect(0,0,w,h)
    const W=w/6,H=h/6
    for(let j=-1;j<=6;j++){
      for(let i=-1;i<=6;i++){
        const x=i*W,y=j*H
        const curve=g.createLinearGradient(x,0,x+W,0)
        const k=p(.972,1.025)
        for(const [t,q] of [[0,161],[.08,158],[.13,144],[.24,129],[.39,125],[.65,136],[.82,149],[.95,163],[1,161]]){
          const v=Math.floor(q*k)
          curve.addColorStop(t,'rgb('+v+','+(v+3)+','+(v+8)+')')
        }
        const bow=(shift,ink,width)=>{
          g.strokeStyle=ink;g.lineWidth=width;g.beginPath()
          g.moveTo(x,y+shift)
          g.bezierCurveTo(x+.42*W,y+shift+H*.55,x+W*.56,y+shift+H*.55,x+W,y+shift)
          g.stroke()
        }
        g.fillStyle=curve;g.fillRect(x,y,W+.5,H+.5)
        for(let k=0;k<111;k++){
          g.fillStyle=k%3?'#fffceb25':'#25263330'
          g.fillRect(x+p(0,W),y+p(0,H),p(1,5),p(1,6))
        }
        bow(H*.31,'#73707e',44)
        bow(H*.252,'#282535',31)
        bow(H*.199,'#161526',14)
        bow(H*.106,'#eae9fb',11)
      }
    }
  },{rough:.62})
  const tex=b.palette.get(tile).map
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.anisotropy=4
  return tile
}

function finial(b,yaw){
  // Two open curls and a stepped return. The narrow silhouette is visible
  // both in profile on the right and nearly head-on above the post.
  const at=(u,h,off=0)=>turn([d.rim+u,d.cap+d.flare+h,-off],yaw-PI/3)
  const curl=(path,ink,r)=>{
    let a=at(...path[0])
    for(let j=1;j<path.length;j++){
      const q=at(...path[j])
      b.tube(a,q,r,r,ink,'ceramic',7,{smooth:true})
      b.orb(...q,r*1.01,r,r,ink,'ceramic',6,3)
      a=q
    }
  }
  curl([[-.194,-.066],[-.108,-.044],[-.025,.019],[.006,.103],[-.028,.173],[-.082,.2],
        [-.142,.193],[-.158,.159],[-.147,.126],[-.115,.124],[-.108,.146]],'#566070',.027)
  curl([[-.158,.157],[-.185,.208]],'#686c7c',.016)
  curl([[-.029,.176],[-.01,.233]],'#6c737f',.016)
  curl([[-.07,-.009],[-.147,-.009],[-.183,.02],[-.166,.067],[-.118,.083],
    [-.077,.117],[-.056,.107],[-.047,.073],[-.067,.059]],'#464a59',.019)
  for(const s of [-1,1]){
    const path=[[-.136,-.05],[-.044,-.004],[.016,.044],[.01,.107],[-.029,.19],[-.076,.201],[-.145,.188]]
    for(let i=1;i<path.length;i++)b.tube(at(...path[i-1],.023*s),at(...path[i],.023*s),.01,.01,'#989db1','ceramic',5)
  }
  for(const [u,h] of [[.014,.061],[.016,.136],[-.044,.193]]){
    b.tube(at(u,h,-.036),at(u,h,.036),.014,.014,'#858a9a','ceramic',8,{cap:true})
  }
}

export function roofHeight(v,t){
  const base=d.cap+(d.peak-d.cap)*Math.max(0,1-v)**1.583
  const returnCurve=(.048*Math.sin(TAU*v+.36)+.01)*Math.sin(PI*v)
  return base+d.flare*v*v*Math.abs(t)**d.power+(returnCurve+.027*Math.sin(PI*v)**2+.018*Math.sin(PI*v)*Math.sin(2*TAU*v-1.16))*t*t
}
export function fascia(t){
  const t2=t*t
  return .202+.081*t2+.064*t2**3-.111*t2**6
}
function eaves(b,pt,k,pick){
  const steps=b.palette.low?4:8
  // Crown and drip lip are distinct edges. The lip shades the boards below,
  // including at steep viewing angles from the steps.
  const sample=(j,s)=>{
    const u=2*(j+s)/panels-1
    const t=u+.064*u*(1-u*u)
    const swell=Math.sin(PI*s)
    const drop=.008+.039*swell+.079*t*t*(1-t*t)
    const depth=fascia(t)
    const dark=pt(1.005,t,drop+.007)
    const inner=pt(.765,t)
    inner[1]=2.986+.172*t*t+.032*t**4
    return {dark,top:pt(1.012,t,drop-.001),base:pt(1.008,t,-.016),
      face:pt(1,t),hem:pt(1,t,depth),inside:pt(.962,t,depth),inner}
  }
  for(let j=0;j<panels;j++){
    const ink=shade(k%3?'#e6a37c':'#ba8281',pick(.948,1.054))
    let a=sample(j,0)
    for(let i=1;i<=steps;i++){
      const q=sample(j,i/steps)
      const u=i/steps
      b.quad(a.hem,q.hem,q.face,a.face,ink,'grain',rectUV(.167/steps,.39,(i-1)*.167/steps,0),
        null,k%3?[.978,.963,.147,.133]:[1.04,1.04,.666,.677])
      b.quad(a.dark,q.dark,q.top,a.top,'#1a1016')
      b.quad(a.top,q.top,q.base,a.base,shade('#89909c',.98+.23*Math.abs(2*u-1)),'plain')
      b.quad(a.hem,a.inside,q.inside,q.hem,'#33171a','grain')
      if(i===1)b.beam(a.dark,a.hem,.004,.005,'#804741')
      if(i%2===0){
        const p=sample(j,(i-2)/steps)
        b.quad(p.inside,p.inner,q.inner,q.inside,shade('#2e0d14',j%2?1:.77),'grain')
        if(k%3===1&&i===2)b.beam(p.inside,p.inner,.007,.013,'#67302a','grain')
      }
      a=q
    }
  }
}

export function roof(b){
  const tile=shingles(b),pick=rng(30125)
  const rings=b.palette.low?10:18,cols=b.palette.low?14:24
  for(let k=0;k<6;k++){
    const yaw=k*PI/3
    function pt(v,t,down=0){
      return turn([d.rim*t*v*.5,roofHeight(v,t)-down,radial*v],yaw)
    }
    const uv=(v,t)=>[.5+t*v*d.rim/(.082*12),-v*d.rim/(.104*6)]
    for(let j=0;j<rings;j++){
      const v=(j+1)/rings,w=j/rings
      for(let i=0;i<cols;i++){
        const a=2*i/cols-1,q=2*(i+1)/cols-1
        const tip=pt(w,q),inside=pt(w,a,.177)
        b.quad(pt(v,a),pt(v,q),tip,w?pt(w,a):tip,
          shade('#e5e6e6',pick(1.384,1.58)*(k%3?1.157:1)),tile,[...uv(v,a),...uv(v,q),...uv(w,q),...uv(w,a)])
        b.quad(inside,w?pt(w,q,.177):inside,pt(v,q,.177),pt(v,a,.177),
          shade(k%2?'#3e201d':'#321519',j%2?.88:1.012),'grain',rectUV(.5,.34))
      }
      b.tube(pt(w,1,-.022),pt(v,1,-.022),.026,.026,'#757681','ceramic',8,{smooth:true})
      b.tube(pt(w,1,-.054),pt(v,1,-.054),.011,.011,'#999caa','ceramic',6,{smooth:true})
    }
    eaves(b,pt,k,pick)
    // Curved rafter under each upturned corner, above the lacquer column.
    const p=t=>turn([1.071+t*.429,3.115+.281*t+.031*t*t,1.855+t*.743],yaw)
    b.beam(p(0),p(.56),.19,.161,'#281216','grain')
    b.beam(p(.54),p(.833),.166,.157,'#2b1118','grain')
    for(let n=1;n<=3;n++){
      const a=.565+.086*n
      b.beam(p(a),p(a+.017),.192,.178,n===3?'#50211d':'#35151b','grain')
    }
    finial(b,yaw)
  }
  b.post(0,0,d.peak-.083,.14,.113,'#544f55','ceramic',16,.074)
  b.post(0,0,d.peak+.037,.036,.099,'#8d7666','ceramic',16,.064)
  b.orb(0,d.peak+d.rise,0,d.ball,d.ball,d.ball,'#715649','ceramic',18,10)
  b.post(0,0,d.peak+d.rise-.092,.011,d.ball*.625,'#b3a79f','ceramic',18,d.ball*.73)
}
