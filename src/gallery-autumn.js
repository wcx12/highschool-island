import {clamp,TAU,rng,lerp} from './math.js'
import {blend,shade} from './mesh.js'

// The gallery photograph shows a paler layer of peeling bark on the thick
// stems. Use the same surface for low and high settings, and no image file.
export function galleryBark(palette){
  return palette.illustration('plane-mottle',256,512,(g,w,h)=>{
    const pick=rng(8894)
    g.fillStyle='#e0cfb5';g.fillRect(0,0,w,h)
    for(let i=0;i<893;i++){
      const x=pick(0,w),y=pick(0,h),rx=pick(2,15),ry=rx*pick(.73,2.42)
      const shape=new Path2D()
      const N=14,a=pick(0,TAU)
      for(let j=0;j<N;j++){
        const angle=TAU*j/N+a,r=pick(.57,1.19)
        const u=x+rx*Math.cos(angle)*r,v=y+ry*Math.sin(angle)*r
        if(j)shape.lineTo(u,v)
        else shape.moveTo(u,v)
      }
      shape.closePath()
      g.fillStyle=['#4a3426dc','#fffcefee','#f4c875a7','#89613cde','#fffff4d9','#827e51da','#ac754ba3'][i%7]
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

// Horizontal rings share both the shoulder profile and the UV basis.
// Two separate tubes meeting at a bend used to leave daylight between them.
export function stemStrip(b,i,spine,r,pale){
  const n=b.palette.low?6:9
  const scale=[1.29,1.056,.922,.864,.934]
  const start=i*.218% .343,first=spine[0][1],run=spine.at(-1)[1]-first
  const seed=rng(945+i*32)
  const phase=seed(0,TAU)
  const ang=j=>TAU*j/n+phase
  const surface=b.sheet('plane-mottle')
  const vary=Array.from({length:n},()=>seed(.799,1.194))
  let previous
  for(const [k,[x,y,z]]of spine.entries()){
    const t=(y-first)/run
    const radius=r*scale[k]
    const row=Array.from({length:n},(_,j)=>{
      const a=ang(j)+.194*t,dx=Math.cos(a),dz=-Math.sin(a)
      const s=radius*(1+.073*Math.cos(3*a+1.37*i+.52*y))
      return {P:[x+dx*s,y,z+dz*s],N:[dx,0,dz],v:start+.649*t}
    })
    if(previous){
      const tone=i>=11&&k<3?blend(pale,'#f8f9ee',k===1?.848:.429):pale
      for(let j=0;j<n;j++){
        const next=(j+1)%n
        const a=previous[j],c=previous[next],d=row[next],e=row[j]
        const u=j/n,v=(j+1)/n
        surface.quad(a.P,c.P,d.P,e.P,shade(tone,vary[j]),[u,a.v,v,c.v,v,d.v,u,e.v],
          [a.N,c.N,d.N,e.N],null,3.07*r)
      }
    }
    previous=row
  }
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
  const near=clamp(1-Math.abs(w-12.8)/1.48)
  const gap=clamp((w-22)/9)*clamp((47-w)/6)
  const fringe=clamp((w-36)/9)
  const centre=clamp((w-29)/7)*clamp((45-w)/6)
  const right=clamp((w-47)/7)
  const reach=clamp(1-Math.abs(w-15.94)/2.8),tight=clamp(1-Math.abs(w-21)/3.8)
  const shift=k.shift+.439*reach-.35*tight-.388*near-.779*gap+.835*right
  return [x+shift+dx*k.span,y-1.51*centre-.669*fringe,z+dz]
}
const golds=['#d4b022','#f7dc46','#aebf2e','#e89132','#f0d64c']
export function currentLeaves(i,j,w){
  const {ochre}=crownShape(w)
  return blend(golds[(i+j*2)%golds.length],j%3?'#ef4411':'#d3b028',ochre)
}
export function leafPaint(paint,w,n,tint,value){
  const fire=crownShape(w).ochre
  const gain=lerp(value,1.16+.56*(value-1.29),fire)
  const warm=n%3?blend('#ffdf32','#f0a02d',fire):'#b62313'
  return shade(blend(paint,warm,tint),gain)
}


// Short bare fans grow from the broken outer forks. Some stay high, some
// lean over the walk. All use the same shoulders with either quality setting.
const fans=[
  [[.22,1.6],[1.17,.086]],[[.67,.918],[-.934,1.29]],
  [[-.981,1.78],[-.117,2.342],[.377,2.54]],
  [[.594,1.423],[-.279,1.92]],[[.643,1.824],[.079,1.676]],
  [[.767,1.745],[-.397,2.764]],[[-1.146,1.93],[.341,1.821]],
  [[-1.36,1.474],[.937,1.474]],[[2.4,5.308],[2.34,4.179]],
  [[1.11,2.1]],[[1.87,4.775]],[[1.036,3.442]],
  [[.52,3.655]],[[1.22,2.73]],[[2.089,4.798],[2.013,3.183]],
  [[1.325,3.089]],[[1.347,3.667]],[[.819,4.122]],
  [[1.427,1.315]],[[1.69,.87]],[[2.62,2.44]],[[2.477,.61]],
  [[2.828,2.34]],[[2.598,1.09],[3.127,2.991]]
]
export function outerShoots(b,i,wrist,fork,card){
  const pick=rng(78512+i*39)
  for(const [j,[dx,dy]]of fans[i].entries()){
    const cool=i<8,far=i>17
    const root=wrist.map((v,n)=>lerp(v,fork[n],far?.29:j%2?.58:.893))
    const tip=[fork[0]+dx,fork[1]+dy,fork[2]+pick(-.49,.65)]
    const t=pick(.32,.66),knot=[lerp(root[0],tip[0],t)+pick(-.182,.223),
      lerp(root[1],tip[1],far?.48:.604),lerp(root[2],tip[2],t)+pick(-.155,.134)]
    const bark=j%2?'#75512e':'#935f2d'
    const thick=cool?.019:far?.04:.031
    b.tube(root,knot,thick*1.18,thick,bark,'bark',5)
    b.tube(knot,tip,thick,.005,bark,'bark',4)
    const sides=cool?4:7
    for(let branch=0;branch<sides;branch++){
      const p=branch?pick(.156,.965):1
      const start=knot.map((v,n)=>lerp(v,tip[n],p))
      const fan=branch%2?-1:1,extent=cool?.546:1
      const reach=pick(.096,.55)*extent
      const end=[start[0]+fan*reach,start[1]+pick(-.079,.697)*extent,start[2]+pick(-.63,.656)*extent]
      const f=pick(.9,1.17)
      if(b.palette.low&&branch>=sides-2)continue
      b.tube(start,end,thick*.461,.003,bark,'plain',3)
      const count=cool?2:5
      for(let k=0;k<count;k++){
        const u=k*.214
        const center=end.map((v,n)=>lerp(v,start[n],u)+pick(-.107,.122)*extent)
        const d=extent*pick(.153,.366)
        const tone=['#f0ce1a','#a4ad37','#c78d27','#efd55a','#c69214'][(i+branch+k)%5]
        const tint=blend(tone,k%3?'#d95216':'#e1a412',Math.min(.816,Math.max(0,(i-10)/13)))
        card(b,center,[d,.026,pick(-d,d)],[pick(-.069,.089),d*f,.081],shade(tint,pick(1.37,2.7)),
          'spray-leaf',[.43,.815,.362])
      }
    }
  }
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

// Smaller sprigs can be seen between the broad bare trunks, particularly
// in the lower half of the row. Keep their woody growth over the bed.
export function lowerSprigs(b,i,foot,wrist,card){
  if(i<7||i>17)return
  const pick=rng(3516+71*i),n=b.palette.low?4:7
  const scale=i>=15?.733:.849
  for(let j=0;j<3;j++){
    const t=pick(.616,.971),start=foot.map((v,k)=>lerp(v,wrist[k],t))
    const side=j===1&&i%3===0?.153:-1
    const x=start[0]+side*pick(.367,1.542),z=start[2]+pick(-1.23,.446)
    const knot=[lerp(start[0],x,.713),start[1]+.116,lerp(start[2],z,.615)]
    const end=[x,Math.max(foot[1]+2.74,knot[1]+pick(-.3,.562)),z]
    const bark=j?'#946936':'#7c502c'
    b.tube(start,knot,.017,.011,bark,'bark',4)
    b.tube(knot,end,.013,.005,bark,'bark',4)
    for(let k=0;k<10;k++){
      const r=pick(.187,.368)*scale
      const t=pick(.166,1.07)
      const q=knot.map((v,a)=>lerp(v,end[a],t)+pick(-.322,.341))
      const s=pick(-.237,.267)
      const tint=shade(['#8a9f3c','#9aa834','#dbb84e','#c49537','#eee76b'][(i+k+j)%5],pick(1.126,1.975))
      if(k<n)card(b,q,[r,-.047,.161],[s,r,.109],tint,'spray-leaf',[.39,.775,.524])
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
