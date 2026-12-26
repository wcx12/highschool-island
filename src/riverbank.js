import {rng,PI,TAU,lerp} from './math.js'
import {blend,shade,rectUV} from './mesh.js'
import {highRise} from './city.js'
import {card} from './trees.js'

// The other bank is layered in depth. Only its silhouette is based on riverside views.
function facetedTower(b,x,z,w,h,tint,seed){
  const pick=rng(seed),n=10,pitch=pick(0,.61)
  const top=h-2.7
  function ring(i,k,height){
    const a=i*TAU/n+pitch
    return [x+Math.cos(a)*w*k, height, z+Math.sin(a)*w*k*.78]
  }
  for(let j=0;j<n;j++){
    const u=ring(j,1,-5),v=ring(j+1,1,-5),t=ring(j,.86,top),s=ring(j+1,.86,top)
    const color=shade(tint,pick(.84,1.27))
    b.quad(v,u,t,s,color,'city-grid',rectUV(.56,Math.ceil(h/3)/4,0,.5))
    b.beam(u,t,.145,.145,'#cfdfdb')
    b.beam(t,s,.325,.49,'#c2d4d0')
    b.quad(s,t,ring(j,.86,h),ring(j+1,.86,h),color)
    for(let k=0;k<3;k++){
      const h=top*(k+1)/4
      b.beam(ring(j,1-(k+1)*.035,h),ring(j+1,1-(k+1)*.035,h),.17,.42,'#c6d3d3')
    }
  }
  b.post(x,z,h-2,3,w*.58,'#a0b1b8','plain',9,w*.51)
}

export function steppedShore(base,point){
  const b=base.fork('江岸 · 层台')
  const r=rng(24861),N=54
  const P=(i,k,h)=>{
    const [x,z]=point(1.57+i/N*1.31,k)
    return [x,h,z]
  }
  // Break the stone walls up with shallow ramps and walkways, overgrown with trees.
  for(let i=0;i<N;i++){
    const ink=i%7===0?'#9c907f':'#b0a598'
    for(const [f,h,w,tone] of [[.932,-17.6,.49,'#a79f86'],[.938,-15.62,.39,ink],[.952,-13.14,.24,'#847d75'],[.959,-12.53,.29,'#dbc9b5'],[.967,-10.94,.22,'#968d7e'],[.978,-7.38,.428,'#d3ccad']]){
      b.beam(P(i,f,h),P(i+1,f,h),w,.34,tone)
    }
    for(const [f,h] of [[.936,-16.95],[.962,-12.69],[.971,-8.47]]){
      const [x,y,z]=P(i,f,h)
      b.box(x,y,z,1.23,1.41,1.15,i%4?'#73736a':'#b7ad9c')
      b.box(x,y+.9,z,1.71,.39,1.57,ink)
    }
    for(let j=0;j<3;j++){
      const [x,y,z]=P(i+j/3,j===0?.949:.978,j===0?-13.18:-6.41)
      const k=r(1.37,2.79)
      b.post(x,z,y,2.23,.116,'#60533d','plain',5,.09)
      const baseColor=j%2?'#466849':'#59793c'
      const c=blend(baseColor,'#a3b98a',r(.035,.35))
      b.orb(x,y+2.1,z,k,.767*k,k,shade(c,.74),'plain',6,3,.27)
      for(let i=0;i<5;i++){
        const a=r(0,TAU)
        card(b,[x+r(-.71,.71),y+2.46+r(-.26,.63),z+r(-.726,.72)],[Math.cos(a)*k,0,Math.sin(a)*k],[.22,k*.78,.07],shade(c,r(.7,1.32)),'spray-mass',[0,1,0])
      }
    }
    if(i%2===1){
      const [x,y,z]=P(i,.954,-12.83)
      b.post(x,z,y,2.9,.062,'#6e705c','plain',5,.044)
      b.box(x,y+2.98,z,.48,.49,.48,'#ffdc8a','lantern')
    }
  }
  for(let i=0;i<9;i++){
    const [x,,z]=P(i*3+2,1.13,-4)
    const col=['#d2d8d5','#87adbc','#a0bcbc','#cfb597'][i%4]
    if(i===2||i===5||i===6)facetedTower(b,x,z,11+i%2*3,37+i*3,col,1334+i)
    else highRise(b,x,z,12.64,12.64,r(24,55),col,i%2?'row':'ledger',-4,16,384+i)
  }
}
