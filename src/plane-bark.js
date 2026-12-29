import * as T from 'three'
import {rng,TAU,lerp,unit,mul,sub,cross,add} from './math.js'
import {shade} from './mesh.js'

// A tiling of irregular sheets of grey, tan and olive bark. The same trunk
// has to look credible at arm's length and from the other side of the track.
export function planeBark(palette){
  const width=palette.low?256:512,height=width*2
  const id=palette.illustration('梧桐 · 斑驳的树皮',width,height,(g,w,h)=>{
    g.scale(w/512,h/1024)
    const pick=rng(127849)
    g.fillStyle='#69695b';g.fillRect(0,0,512,1024)
    const tones=['#3c4338','#282f29','#464d41','#5f5646','#655f50','#596456','#758075','#777865','#817a6b','#898372','#ada991','#d2c99e']
    for(let i=0;i<1460;i++){
      const broad=i<157,rx=broad?pick(19,49):pick(2,18)
      const ry=pick(.97,2.16)*rx
      const x=pick(0,512),y=pick(0,1024),ph=pick(0,TAU)
      const n=broad?29:15
      const loop=[]
      for(let j=0;j<n;j++){
        const a=j*TAU/n
        const r=pick(.81,1.149)+.18*Math.sin(4*a+ph)+.116*Math.cos(7*a+ph)
        loop.push([Math.cos(a)*rx*r+Math.sin(a)*ry*Math.cos(ph)*.12,Math.sin(a)*ry*r])
      }
      g.fillStyle=tones[Math.floor(pick(0,tones.length))]
      g.lineWidth=broad?2.7:1.6;g.strokeStyle=pick()>.39?'#29261fb9':'#e0d6b28a'
      for(const u of [x,x<100?x+512:x-512])for(const v of [y,y<171?y+1024:y-1024]){
        if(u< -90||u>602||v< -166||v>1190)continue
        g.beginPath()
        for(const [a,b] of loop)g.lineTo(u+a,v+b)
        g.closePath()
        g.globalAlpha=broad?.89:.6
        g.fill();g.stroke()
      }
    }
    g.globalAlpha=.4
    for(let k=0;k<1780;k++){
      const x=pick(0,512),y=pick(0,1024),w=pick(.5,1.6)
      g.fillStyle=k%4?'#303228':'#e6dabf'
      g.fillRect(x,y,w,pick(1.6,6.2))
    }
    g.globalAlpha=1
    const bytes=g.getImageData(0,0,w,h),p=bytes.data
    for(let i=0;i<p.length;i+=4){
      const t=pick(-29,29)
      p[i]+=t;p[i+1]+=t;p[i+2]+=t
    }
    g.putImageData(bytes,0,0)
  },{rough:.97})
  const map=palette.get(id).map
  map.wrapS=map.wrapT=T.RepeatWrapping
  return id
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// Sweep an undulating ring down a continuous path. Project the last
// tangent basis into the next ring, avoiding a UV flip at each elbow.
export function limb(b,mat,points,seed=0,ink='#ffffff',count=9){
  const steps=points.length-1,repeat=b.palette.low?1:2
  const curve=new T.CatmullRomCurve3(points.map(([x,y,z])=>new T.Vector3(x,y,z)))
  const n=b.palette.low?Math.max(5,Math.floor(count*.77)):count
  const geom=b.sheet(mat),seam=.151*seed
  let prev,axis,cum=0,centre
  for(let j=0;j<=steps*repeat;j++){
    const t=j/(steps*repeat),where=j/repeat
    const k=Math.min(steps-1,Math.floor(where))
    const radius=lerp(points[k][3],points[k+1][3],where-k)
    const tangent=curve.getTangent(t).toArray(),p=curve.getPoint(t).toArray()
    if(axis&&Math.abs(dot(axis,tangent))<.98)axis=unit(sub(axis,mul(tangent,dot(axis,tangent))))
    else axis=unit(cross(Math.abs(tangent[2])<.86?[0,0,1]:[1,0,0],tangent))
    const transverse=cross(tangent,axis)
    const height=centre?Math.hypot(...sub(p,centre)):0
    const ring=[]
    for(let i=0;i<n;i++){
      const a=TAU*i/n
      const N=add(mul(axis,Math.cos(a)),mul(transverse,Math.sin(a)))
      const w=radius*(1+.047*Math.sin(a*4+seed+t*6)+.054*Math.cos(a*3+seed-t*4))
      const scale=.92+.104*Math.cos(a*4+t*2)-.124*Math.sin(a*3+2.2*t+seed)
      ring.push([add(p,mul(N,w)),N,scale])
    }
    if(prev){
      const v0=cum/2.53+seam,v1=(cum+height)/2.53+seam
      for(let i=0;i<n;i++){
        const f=(i+1)%n
        const a=prev[i],d=ring[i],q=prev[f],c=ring[f]
        const u0=i/n+seam,u1=(i+1)/n+seam
        geom.quad(a[0],q[0],c[0],d[0],ink,[u0,v0,u1,v0,u1,v1,u0,v1],
          [a[1],q[1],c[1],d[1]],[a[2],q[2],c[2],d[2]],points[0][3]*3.7)
      }
    }
    cum+=height;centre=p;prev=ring
  }
}
export function healedKnot(b,base,tilt,r,tone){
  const axis=unit(tilt)
  const to=f=>add(base,mul(axis,r*f))
  b.tube(to(-.25),to(.77),r*1.39,r,shade(tone,.89),'bark',9,{smooth:true})
  for(const [a,d,r1,r2,k] of [[.685,.89,1.08,1.013,.43],[.881,.92,1.01,.877,1.33],[.92,.97,.87,.544,.8]]){
    b.tube(to(a),to(d),r*r1,r*r2,shade(tone,k),'plain',9,{cap:k===.8})
  }
}
