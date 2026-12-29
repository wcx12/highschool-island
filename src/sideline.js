import {high} from './district.js'
import {tree,shrub} from './trees.js'
import {rng,PI} from './math.js'
import {rectUV} from './mesh.js'
import {groves,buildPlanes} from './plane-row.js'

// The low warm band beyond the left edge of the straight is visible in the
// school athletics picture. Its identity, position and hidden faces are unknown.
// This is scenery outside the walking area, not another named school building.
function farEaves(root){
  const b=root.fork('场边远檐',[-109.67,high-2.65,-149.58],PI/2)
  const pick=rng(6196)
  function block(a,n,floors,d,ink,step){
    const w=n*2.641,H=floors*3.053+.86
    b.box(a,H/2-.57,-d/2+step,w,H+1.14,d,ink,'stone')
    for(let i=0;i<floors;i++){
      const y=i*3.053+1.87
      b.box(a,y-1.171,.051+step,w+.14,.174,.185,'#7b5347','grain')
      for(let j=0;j<n;j++){
        const x=a+(j-(n-1)/2)*2.641
        b.box(x,y,.067+step,1.701,1.784,.137,'#834d36','base')
        b.panel(x,y,.153+step,1.52,1.62,pick()>.4?'#544845':'#777673','window')
        b.box(x,y,.172+step,.08,1.62,.041,'#c08862')
        b.box(x,y+.53,.18+step,1.52,.12,.06,'#553f32')
        if(pick()>.74)b.box(x+.99,y-.59,.188+step,.524,.547,.36,'#d6c7b3','base')
      }
    }
    for(const s of [-1,1]){
      const x=a+s*(w/2+.014)
      b.panel(x,H/2,-d/2+step,d-.25,H-.45,ink,'city-row',s*PI/2,rectUV(d/12,floors/4))
      b.box(x,H-.761,.064+step,.241,1.51,.24,'#733e2f','grain')
    }
    b.box(a,H-.592,-d/2+step,w+.8,.264,d+1.26,'#9c5648','grain')
    b.box(a,H-.388,-d/2+step,w+1.02,.16,d+1.496,'#674336','base')
    b.box(a,H-.096,-d/2+step,w+.22,.238,d+.193,'#c4a079','grain')
    b.box(a-1.08,H+.303,-d*.46+step,w*.33,.612,d*.54,'#997564','stone')
  }
  block(-1.7,8,6,10.29,'#e6ac93',0)
  block(11.59,3,5,6.34,'#dc9586',.18)
  b.box(-2.72,-.327,-5.13,21.58,1.96,10.77,'#776653','base')
  b.box(26.644,2.851,-21.728,18.573,5.789,8.476,'#e9c097','base')
  b.box(26.648,5.943,-21.746,18.84,.483,8.733,'#974e39')
  b.panel(26.63,4.37,-17.416,18.33,2.31,'#f2e4bd','city-row',0,rectUV(2,.25))
}

// Broad clearance probes for the stand strip, preserving the legacy bounds
// test. The actual centres of the new planters live in plane-row.js.
export const standGroves=groves.map(({x,h})=>[x,h,4.89,-156.27])
export function sideline(root){
  farEaves(root)
  // Keep the outer strip's seed independent of the number of shrubs.
  const b=root.fork('看台树影',[0,high,0]),pick=rng(1604774455)
  // Waist-high border and occasional stone coping in the gap below the branches.
  for(let i=0;i<17;i++){
    const x=-86.82+i*3.46
    b.box(x,.455,-158.734,3.42,.279,.192,'#b6b4a0','stone')
    b.box(x,.602,-158.74,3.452,.07,.237,'#e7dbc5','grain')
  }
  // The outer strip follows the edge of the island.
  for(let k=0;k<9;k++){
    const z=-153.31-k*2.647,x=k<3?-109.64:-120.38
    tree(b,x,0,z,pick(5.82,9.16)*(k>6?.52:k>3?.884:1),pick(4.4,6.14)*(k>4?.673:1),'deep',7332+k,1)
    shrub(b,x,1.01,z,1.27,1.59,2.47,'#293f27',221+k,18)
  }
  return buildPlanes(root)
}
