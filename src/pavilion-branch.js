import {smooth,dist,rng,mix3} from './math.js'
import {blend,shade} from './mesh.js'
import {toCampus} from './district.js'
import {pavilion} from './garden-plan.js'
import {blade,leaf,twig} from './pavilion-garden.js'

const centre=toCampus(pavilion.x-.394,pavilion.z+4.855)
export const pivot=[-1.463,1.743,4.916]

// A single soft bough over the walk. It springs clear as either the
// visitor or the following camera passes. Reduced motion keeps the limb
// raised throughout a walk. A still picture uses its natural resting pose.
export function angleFor(player,camera,reduced){
  if(!player)return 0
  if(reduced)return .672
  const distance=Math.min(dist(player,centre),camera?dist(camera,centre):Infinity)
  return .672*(1-smooth(1.39,3.427,distance))
}
export function bendingBranch(b){
  const group=b.fork('亭前垂枝',pivot)
  const r=rng(9386)
  const rel=p=>p.map((v,k)=>v-pivot[k])
  function branch(points,width,lit=.78){
    const path=points.map(rel)
    twig(group,path,path.map((_,i)=>width*(1-.933*i/(path.length-1))),5)
    for(let i=1;i<path.length;i++){
      const a=path[i-1],c=path[i]
      const n=Math.ceil(Math.hypot(...c.map((v,k)=>v-a[k]))/.042)
      for(let j=0;j<n;j++){
        const p=mix3(a,c,(j+.36)/n)
        const sign=(i+j)%2?-1:1
        const t=[p[0]+r(.025,.101)*sign,p[1]+r(-.048,.068),p[2]+r(-.133,.126)]
        twig(group,[p,t],[.0025,.0017],3)
        const color=blend('#173519','#a6d844',lit*r(.053,1))
        const q=r(.061,.111)
        blade(group,t,color,r(.29,1.24)*sign,q*.674,q*.21)
        blade(group,p,color,r(1.661,3.542)*sign,q*.541,q*.16)
        if(j%4!==2)leaf(group,r,t,q,shade(color,r(.532,1.362)))
      }
    }
  }
  const node=[-.885,1.427,4.82],arc=[-.591,1.293,4.754],mid=[-.412,1.158,4.755]
  branch([pivot,[-1.136,1.685,4.888],node,arc,mid,[-.434,.808,4.78],[-.34,.56,4.82]],.018,.53)
  branch([node,[-.838,1.227,4.872],[-.81,1.083,4.881],[-.657,.847,4.856]],.012,.39)
  branch([arc,[-.428,1.292,4.894],[-.362,1.178,4.957],[-.286,1.126,4.971]],.009,.54)
  branch([mid,[-.321,1.07,4.843],[-.286,.918,4.866]],.007,.497)
  branch([node,[-.776,1.591,4.729],[-.543,1.686,4.687],[-.274,1.538,4.769]],
    .015,.894)
  const high=[-.269,1.557,4.781],tip=[.023,1.394,4.787]
  branch([[-.274,1.538,4.769],high,[-.114,1.426,4.812],tip,[.053,1.204,4.783],[.073,1.067,4.775]],.012,.967)
  branch([tip,[.146,1.26,4.823],[.157,1.191,4.831]],.005,.977)
  branch([[.053,1.204,4.783],[.134,1.073,4.78],[.214,.994,4.751]],.008,.948)
  const limb=group.group
  limb.userData.dynamicBounds=true
  limb.rotation.order='YXZ'
  let lastShadow=0
  return (player,camera,reduced=false)=>{
    const angle=angleFor(player,camera,reduced)
    if(limb.rotation.z===angle)return false
    // Sweep back towards the hedge as well as up. A straight lift would
    // hold the leaves across the inscription from a following camera.
    limb.rotation.y=angle*1.506
    limb.rotation.z=angle
    limb.updateWorldMatrix(true,true)
    // Keep the walk's cached shadow while a twig moves less than about
    // the width of a leaf. Always settle at the two end positions.
    if(Math.abs(angle-lastShadow)<.071&&angle>0&&angle<.672)return false
    lastShadow=angle
    return true
  }
}
