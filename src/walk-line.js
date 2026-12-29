// Traversability is a property of the whole segment. Sampling at the frame
// rate (or even every few centimetres) misses grazing contacts at corners.
// Use one t in [0,1] in both frames, including where their paving overlaps.
import {clamp} from './math.js'
import {pavilion,pavilionHit} from './garden-plan.js'
import {courtAxis,archHalf,archDepth,meetsArch} from './court-link.js'

export function line(x,z,endX,endZ){
  const dx=endX-x,dz=endZ-z
  return {x,z,dx,dz,left:Math.min(x,endX),right:Math.max(x,endX),near:Math.min(z,endZ),far:Math.max(z,endZ)}
}
function outside(l,x0,x1,z0,z1){
  return l.right<x0||l.left>x1||l.far<z0||l.near>z1
}
// Clip to two closed slabs. A single point is enough to touch masonry.
export function interval(l,x0,x1,z0,z1){
  if(outside(l,x0,x1,z0,z1))return null
  let a=0,b=1
  if(l.dx!==0){
    const x=(x0-l.x)/l.dx,y=(x1-l.x)/l.dx
    a=Math.max(a,Math.min(x,y));b=Math.min(b,Math.max(x,y))
  }
  if(l.dz!==0){
    const x=(z0-l.z)/l.dz,y=(z1-l.z)/l.dz
    a=Math.max(a,Math.min(x,y));b=Math.min(b,Math.max(x,y))
  }
  return a<=b?[a,b]:null
}
export function crossesSolid(l,r,boxes,posts){
  for(const q of boxes){
    if(interval(l,q[0]-r,q[1]+r,q[2]-r,q[3]+r))return true
  }
  const d=l.dx*l.dx+l.dz*l.dz
  for(const q of posts){
    const v=q[2]+r
    if(outside(l,q[0]-v,q[0]+v,q[1]-v,q[1]+v))continue
    const x=q[0]-l.x,z=q[1]-l.z
    const t=d?clamp((x*l.dx+z*l.dz)/d):0
    if((x-l.dx*t)**2+(z-l.dz*t)**2<v*v)return true
  }
  return false
}
export function paved(l,lawns,garden,lower){
  const spans=[]
  for(let i=0;i<2;i++){
    const a=i?garden:l
    for(const q of i?lower:lawns){
      if(a.left>=q[0]&&a.right<=q[1]&&a.near>=q[2]&&a.far<=q[3])return true
      const s=interval(a,q[0],q[1],q[2],q[3])
      if(s)spans.push(s)
    }
  }
  let end=0
  spans.sort((a,b)=>a[0]-b[0])
  for(const [a,b] of spans){
    if(a>end+1e-12)return false
    end=Math.max(end,b)
    if(end>=1)return true
  }
  return false
}

// Evaluate the original player-height test at each possible maximum.
// The clearance decreases away from the axis, except at a change in trim.
export function crossesVault(l,r){
  const {x,z}=courtAxis
  const s=interval(l,x-archHalf-r,x+archHalf+r,z-archDepth-r-.43,z+.74+r)
  if(!s)return false
  const a=l.x+l.dx*s[0],b=l.x+l.dx*s[1]
  if(meetsArch(Math.abs(a-x),r,-1)||meetsArch(Math.abs(b-x),r,-1))return true
  for(const sign of [-1,1]){
    const lip=x+sign*(.34+r-1e-9)
    if(lip>=Math.min(a,b)&&lip<=Math.max(a,b)&&meetsArch(Math.abs(lip-x),r,-1))return true
  }
  return false
}

// Break a segment at the faces of the pavilion's two concentric hexagons
// and the slot leading to the steps. Within each span its status is fixed.
export function crossesBench(l,r){
  const {x,z}=pavilion
  if(outside(l,x-3.28-r,x+3.28+r,z-3-r,z+3+r))return false
  const dx=l.x-x,dz=l.z-z
  const cuts=[0,1]
  function split(a,d,value){
    if(!d)return
    const t=(value-a)/d
    if(t>0&&t<1)cuts.push(t)
  }
  split(dz,l.dz,0)
  for(const sign of [-1,1]){
    split(dx,l.dx,sign*(.91-r))
    for(const v of [1.52-r,2.32+r]){
      split(dz,l.dz,sign*v)
      for(const side of [-.5,.5])split(.8660254*dx+side*dz,.8660254*l.dx+side*l.dz,sign*v)
    }
  }
  cuts.sort((a,b)=>a-b)
  const hits=t=>pavilionHit(l.x+l.dx*t,l.z+l.dz*t,r,-1)
  for(let i=1;i<cuts.length;i++){
    if(hits(cuts[i-1])||hits((cuts[i-1]+cuts[i])*.5))return true
  }
  return hits(1)
}
