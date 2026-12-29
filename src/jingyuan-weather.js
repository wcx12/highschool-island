// The narrow stripe of sun seen between the two blocks of shade is part
// of this afternoon only. Project a light mask into 3D without inventing
// a specific building behind the observer.
import {MeshBasicMaterial,DoubleSide} from 'three'

export const courtSun=[-.419,.629,1.187]
const edge=[
  // horizontal station, upper edge, dark strip depth, gap below
  [-31,.14,0,0],[-13,-.435,0,0],[-10.9,.461,0,0],[-7.2,2.51,.34,.21],
  [-1.6,8.779,1.879,.55],[4.363,12.355,1.952,.568],[11.87,16.845,1.92,.64],
  [13.14,17.318,1.894,.56],[17.291,17.366,1.836,.522],[20.171,17.341,1.778,.394],
  [22.185,17.201,.962,0],[25.171,19.39,.393,0],[31,22.87,.302,0]
]
export function afternoon(root){
  const b=root.fork('静远楼乙 · 午后斜影')
  const material=new MeshBasicMaterial({colorWrite:false,depthWrite:false,side:DoubleSide})
  material.shadowSide=DoubleSide
  const id=b.palette.define('square-shade',material,{casts:true,receives:false})
  const [u,v,z]=courtSun,depth=14.2
  const at=(x,y)=>[x+depth*u/z,y+depth*v/z,depth]
  for(let i=1;i<edge.length;i++){
    const [x,h,d,g]=edge[i-1],[X,H,D,G]=edge[i]
    if(d+D>0)b.quad(at(x,h-d),at(X,H-D),at(X,H),at(x,h),'#ffffff',id)
    b.quad(at(x,-9),at(X,-9),at(X,H-D-G),at(x,h-d-g),'#ffffff',id)
  }
  b.group.visible=false
  return show=>{
    const changed=show!==b.group.visible
    b.group.visible=show
    return changed
  }
}
