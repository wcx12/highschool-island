import {clamp,TAU,rng,lerp} from './math.js'
import {blend,shade} from './mesh.js'

// The gallery photograph shows a paler layer of peeling bark on the thick
// stems. Use the same surface for low and high settings, and no image file.
export function galleryBark(palette){
  return palette.illustration('plane-mottle',256,512,(g,w,h)=>{
    const pick=rng(8894)
    g.fillStyle='#f6dfae';g.fillRect(0,0,w,h)
    for(let i=0;i<480;i++){
      const x=pick(0,w),y=pick(0,h),rx=pick(4,24),ry=rx*pick(.57,2.23)
      const shape=new Path2D()
      const N=14,a=pick(0,TAU)
      for(let j=0;j<N;j++){
        const angle=TAU*j/N+a,r=pick(.57,1.19)
        const u=x+rx*Math.cos(angle)*r,v=y+ry*Math.sin(angle)*r
        if(j)shape.lineTo(u,v)
        else shape.moveTo(u,v)
      }
      shape.closePath()
      g.fillStyle=['#67422f91','#fff7dcdb','#e3b469b7','#9b764acb','#fffff499','#9791488c','#d6995338'][i%7]
      g.strokeStyle=i%4?'#6d553446':'#ffffefa6';g.lineWidth=pick(.31,1.41)
      for(const ox of x<34?[0,w]:x>w-34?[0,-w]:[0]){
        g.save();g.translate(ox,0);g.fill(shape);g.stroke(shape);g.restore()
      }
    }
    for(let j=0;j<5000;j++){
      g.fillStyle=j%3?'#4c31132e':'#fffde861'
      g.fillRect(pick(0,w),pick(0,h),pick(.31,1.54),pick(1,5))
    }
  },{casts:true,rough:.93})
}

// Walkway-facing shoots are clipped higher up, leaving the right edge
// irregular. All coordinates are in the same local frame as the path.
export function crownShape(w){
  const middle=clamp((w-9.6)/5.1)*clamp((40-w)/12)
  const ochre=clamp((w-14.7)/31.45)
  return {shift:-.505*middle,span:1-.233*middle,ochre}
}

export function branchTip(x,y,z,w,dx,dz){
  const k=crownShape(w)
  return [x+k.shift+dx*k.span+1.02*clamp((w-45)/5),y,z+dz]
}
const golds=['#d4b022','#f7dc46','#aebf2e','#e89132','#f0d64c']
export function currentLeaves(i,j,w){
  const {ochre}=crownShape(w)
  return blend(golds[(i+j*2)%golds.length],j%3?'#ed521b':'#eb9f1a',ochre)
}
export function leafPaint(paint,w,n,tint,value){
  const fire=crownShape(w).ochre
  const gain=lerp(value,1.09+.59*(value-1.29),fire)
  const warm=n%3?blend('#ffdf32','#f0a02d',fire):'#b62313'
  return shade(blend(paint,warm,tint),gain)
}

// Narrow side branches growing from the angled woody forks, including the
// bare ends under the upper leaves. Geometry is visible when looking up too.
export function twigFan(b,i,j,p,q,y,spray){
  if(i>12)return
  const pick=rng(2222+i*17+j*111),count=b.palette.low?2:4
  const amber=['#ffda48','#c07f2e','#ddd332','#ffc42e','#ba851c']
  for(let k=0;k<count;k++){
    const t=pick(.07,.81),light=pick(.74,1.54)
    const at=p.map((value,n)=>lerp(value,q[n],t))
    const side=pick()>.5?1:-1,dx=side*pick(.23,1.19),dz=pick(-.96,.96)
    const mid=[at[0]+dx*.64,at[1]+pick(.32,.92),at[2]+dz*.55]
    const end=[at[0]+dx,mid[1]+pick(.44,1.41),at[2]+dz]
    const bark=shade(k%3?'#8e5b31':'#cc9741',light)
    b.tube(at,mid,.014,.009,bark,'plain',4)
    b.tube(mid,end,.009,.0026,bark,'plain',4)
    const sec=[end[0]+side*.34,mid[1]+.53,mid[2]-.45]
    b.tube(mid,sec,.006,.0018,bark,'plain',3)
    for(let n=0;n<3;n++){
      const o=n===2?sec:n?mid:end
      const w=pick(.139,.32)
      if(o[1]-y<(i<2?3.97:4.41)&&n===1)continue
      spray(b,o,[w*pick(-.7,.7),.05,w],[pick(-.12,.12),w*1.37,.06],
        shade(amber[(i+k+n)%5],pick(1.21,2.14)),'spray-leaf',[.31,.86,.41])
    }
  }
}

// Late yellow shoots hanging under the high canopy. They grow out of the
// existing main forks. Twigs point upward before the softer tips droop.
export function sideShoots(b,i,base,fork,y,card){
  if(i<6||i>21)return
  const r=rng(8753+i*41)
  const shades=['#f7d639','#f4cf34','#eba834','#ddba27','#f3eb57','#c0c63d']
  const fire=clamp((i-11)/7.84)
  const count=b.palette.low?2:4
  for(let k=0;k<count;k++){
    const side=k%2?-1:1
    const tip=[fork[0]+side*r(.71,1.69),y+r(5.04,7.29),fork[2]+r(-1.76,.39)]
    const elbow=[lerp(fork[0],tip[0],.52),lerp(fork[1],tip[1],.61)+.121,lerp(fork[2],tip[2],.61)]
    const joint=r(.66,1)
    const start=base.map((v,n)=>lerp(v,fork[n],joint))
    b.tube(start,elbow,.021,.011,'#ac7a31','plain',5)
    b.tube(elbow,tip,.012,.004,'#cba648','plain',4)
    for(let a=0;a<(b.palette.low?6:10);a++){
      const t=r(.16,1.12)
      const q=[lerp(elbow[0],tip[0],t)+r(-.31,.31),lerp(elbow[1],tip[1],t)+r(-.44,.51),lerp(elbow[2],tip[2],t)+r(-.38,.38)]
      const tint=blend(shades[(a+k+i)%6],a%2?'#c34718':'#e99a22',fire)
      const dim=r(.214,.479)
      if(a%5===0)b.tube(elbow,q,.008,.002,'#956224','plain',3)
      card(b,q,[dim,.05,.15],[r(-.14,.14),dim*.96,.063],shade(tint,r(1.31,2.79)),'spray-leaf',[.56,.72,.39])
    }
  }
}
