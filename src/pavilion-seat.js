import {pavilion} from './garden-plan.js'
import {PI,TAU,lerp} from './math.js'

const d=pavilion.dim
const depth=d.R*Math.cos(PI/6)
const top=d.back-.021

// The side rails are seen almost edge-on through the two red posts. Use
// continuous swept boards with a narrower, polished arris rather than
// overlapping straight bars that close up all the gaps when viewed obliquely.
export function baluster(t){
  const v=Math.max(0,Math.min(1,(t-.059)/.872))
  const p=v*v*(3-2*v)
  return [lerp(d.seat+.022,top-.01,t),depth-.034+(d.seatOut+.069)*p]
}
function shoe(b,P,end,edge){
  // A curved timber cheek carries the outboard end of the arm rest.
  // Each arc is cut between two flat seats, without exposed strut ends.
  for(const side of [-1,1]){
    const foot=(x,t)=>P(side*(end-.071+x),top-.023-.161*Math.sin(t),edge-.107+.177*Math.cos(t))
    const back=x=>P(side*(end-.071+x),top-.023,edge-.107)
    const width=.046
    for(let i=0;i<7;i++){
      const t=i*PI/14,q=(i+1)*PI/14
      b.quad(foot(-width,t),foot(width,t),foot(width,q),foot(-width,q),'#2b1c18','both')
      for(const x of [-width,width]){
        const a=back(x)
        b.quad(a,foot(x,t),foot(x,q),foot(x,q),'#211511','both')
      }
    }
    b.quad(back(width),back(-width),foot(-width,PI/2),foot(width,PI/2),'#231716','both')
  }
}
export function seat(b,i,P){
  const end=d.R/2-.033
  const span=(y,z,w,h,ink,mat='grain',x=end)=>{
    b.beam(P(-x,y,z),P(x,y,z),w,h,ink,mat)
  }
  span(d.seat*.5-.041,depth-.07,.467,d.seat-.037,'#b4bbc4','stone')
  span(d.seat-.044,depth-.061,.507,.111,'#301b13')
  span(d.seat+.006,depth-.061,.526,.045,'#2f1f1a')
  span(d.seat-.092,depth-.061,.508,.013,'#281914')
  span(d.seat+.027,depth-.061,.528,.014,'#615047','ceramic')
  span(d.seat-.017,depth-.061,.529,.008,'#5e4838')
  const edge=depth+d.seatOut+.038
  span(top-.006,edge,.142,.043,'#211715','grain',end+.024)
  span(top+.014,edge,.149,.021,'#564330','ceramic',end+.026)
  span(top+.022,edge,.139,.006,'#937864','ceramic',end+.023)
  shoe(b,P,end,edge)
  const divisions=i===3?14:16,rings=b.palette.low?5:8
  for(let j=0;j<=divisions;j++){
    const u=(2*j/divisions-1)*(end-.032)
    const row=t=>{
      const [y,z]=baluster(t),a=.0206,q=.015+.008*Math.sin(t*PI)**2
      return [P(u-a+.004,y,z+q),P(u+a,y,z+q),P(u+a,y,z-q),P(u-a,y,z-q),P(u-a,y,z+q-.004)]
    }
    const colors=i===3?['#150f10','#1e1113','#140f0f','#1c1110','#35241e']:
      [j%2?'#2c1b1c':'#2d1b1e','#342423','#271717','#211614','#634f4b']
    let a=row(0)
    for(let n=1;n<=rings;n++){
      const c=row(n/rings)
      for(let k=0;k<5;k++){
        const q=(k+1)%5
        b.quad(a[k],a[q],c[q],c[k],colors[k],'plain')
      }
      a=c
    }
    if(i!==3)continue
    for(const s of [.109,.828]){
      const a=s-.066,c=s+.066
      const [y,z]=baluster(a),[y1,z1]=baluster(c)
      b.beam(P(u,y,z),P(u,y1,z1),.048,.041,s>.5?'#867567':'#b7a28a','ceramic')
    }
  }
}

// The strong narrow highlights follow the cylindrical UVs in every view.
// Their colour and height are estimates from the photograph's lacquer.
export function lacquer(b){
  return b.palette.illustration('pavilion-lacquer',768,160,(g,w,h)=>{
    const a=g.createImageData(w,h)
    const top=Array.from({length:h},(_,j)=>Math.exp(-((j/h-.064)**2)/.013))
    const fading=Array.from({length:h},(_,j)=>.353+.647*Math.exp(-((j/h-.27)**2)/.113))
    for(let i=0;i<w;i++){
      const t=(i+.5)/w*TAU
      const bell=(p,s)=>Math.exp(-(((t-p)/s)**2))
      const blue=bell(4.636,.056)*56+bell(5.385,.039)*141+bell(4.934,.32)*26
      const spec=bell(4.748,.233)*116+bell(4.299,.044)*81
      const glow=bell(5.012,1.021)
      const red=79+46*bell(1.851,1.095)+174*bell(4.912,1.143)+73*bell(5.946,.531)+33*bell(4.038,.49)
      for(let j=0;j<h;j++){
        const reflection=blue*fading[j]+spec*top[j]
        const k=(j*w+i)*4
        a.data[k]=red+reflection*.187
        a.data[k+1]=2+43*glow+reflection
        a.data[k+2]=1+38*glow+reflection*.986
        a.data[k+3]=255
      }
    }
    g.putImageData(a,0,0)
  },{rough:.55,casts:true,cut:0})
}
