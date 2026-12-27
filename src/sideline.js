import {high} from './district.js'
import {tree,shrub} from './trees.js'
import {rng,PI} from './math.js'
import {rectUV} from './mesh.js'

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
  block(-1.7,8,4,10.29,'#d69770',0)
  block(11.59,3,5,6.34,'#d2b080',.18)
  b.box(-2.72,-.327,-5.13,21.58,1.96,10.77,'#776653','base')
}

// Reuse the narrow planting bed behind the step-seats.
const positions=rng(38032)
export const standGroves=[[-27.86,16.39,7.89],[-32.67,12.16,4.96],[-36.03,7.28,3.2],
    [-54.51,11.46,4.21],[-59.83,8.71,4.87],[-64.77,8.31,5.33],
    [-70.23,7.34,7.83],[-79.35,6.98,7.83],[-88.08,8.96,7.14]]
  .map(([x,h,w],i)=>[x,h,w,(i===3?-156.27:-156.448)+positions(-.19,.21)])
export function sideline(root){
  farEaves(root)
  const b=root.fork('看台树影',[0,high,0]),pick=rng(6373)
  for(let i=0;i<standGroves.length;i++){
    const [x,h,w,z]=standGroves[i]
    const base=1.13
    b.box(x,base/2,z,2.4,base,1.49,'#856653','base')
    b.box(x,base-.066,z,2.51,.138,1.57,'#d5c6ae','grain')
    b.floor(x,base+.004,z,2.157,1.27,'#334628','grain')
    tree(b,x,base,z,h,w,i%3?'deep':'shade',4312+i,1)
    for(let k=0;k<3;k++)shrub(b,x+(k-1)*.71,base+.233,z,.526,.432,.49,'#233b26',6312+3*i+k,14)
  }
  // A darker lower layer at the sides of the seats, leaving the steps unobstructed.
  for(const [start,n] of [[-34.41,7],[-89.21,9],[-68.85,19],[-47.12,10]]){
    for(let i=0;i<n;i++){
      const x=start+i*.968
      shrub(b,x,pick(1.33,2.71),-156.05,.968,pick(1.41,2.53),.476,'#213424',3010+Math.round(-x*10),18)
    }
  }
  // Waist-high border and occasional stone coping in the gap below the branches.
  for(let i=0;i<17;i++){
    const x=-86.82+i*3.46
    b.box(x,.455,-158.734,3.42,.279,.192,'#b6b4a0','stone')
    b.box(x,.602,-158.74,3.452,.07,.237,'#e7dbc5','grain')
  }
  // The outer strip follows the edge of the island.
  for(let k=0;k<9;k++){
    const z=-153.31-k*2.647,x=k<3?-109.64:-120.38
    tree(b,x,0,z,pick(5.82,9.16),pick(4.4,6.14),'deep',7332+k,1)
    shrub(b,x,1.01,z,1.27,1.59,2.47,'#293f27',221+k,18)
  }
}
