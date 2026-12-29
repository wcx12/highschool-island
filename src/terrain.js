import * as T from 'three'
import {groundAt,levels,grade,toYard,toCampus,angle} from './district.js'
import {rng,lerp} from './math.js'
import {shade,rectUV} from './mesh.js'

const yard=(u,v)=>{const p=toCampus(u,v);return [p.x,p.z]}
export const rim=[
  [-127,-217],[-120,-228],[-83,-231],[-42,-236],[-14,-238],[-3,-245],
  yard(55,-135),yard(59,-117),yard(62,-76),yard(64,-46),yard(53,-6),yard(51,23),yard(31,49),
  yard(3,54),yard(-19,51),yard(-23,42.71),yard(-43.76,42.71),yard(-44.7,35.62),yard(-61,32),yard(-73,-11),yard(-81,-49),
  yard(-87,-88),yard(-92,-118),yard(-102,-140),yard(-100,-166),
  [156,-194],[165,-156],[157,-121],[122,-104],[65,-94],[3,-98],[-43,-103],[-89,-112],
  [-115,-131],[-125,-151],[-129,-178]
]
const grassHole=[[-126,-210],[-126,-159],[10,-159],[10,-210]]
function cut(poly,v,greater){
  const out=[]
  for(let i=0;i<poly.length;i++){
    const a=poly[i],b=poly[(i+1)%poly.length]
    const A=greater?a.v>=v:a.v<=v,B=greater?b.v>=v:b.v<=v
    if(A)out.push(a)
    if(A!==B){
      const t=(v-a.v)/(b.v-a.v)
      out.push({x:lerp(a.x,b.x,t),z:lerp(a.z,b.z,t),u:lerp(a.u,b.u,t),v})
    }
  }
  return out
}
function triangle(b,a,c,d,yard,col){
  if(Math.abs((c.x-a.x)*(d.z-a.z)-(c.z-a.z)*(d.x-a.x))<1e-7)return
  if((c.x-a.x)*(d.z-a.z)-(c.z-a.z)*(d.x-a.x)>0)[d,c]=[c,d]
  const P=o=>[o.x,grade(o.v),o.z]
  const tex=[a,c,d,d].flatMap(e=>yard?[e.u,-e.v]:[e.x,-e.z])
  const last=P(d)
  b.quad(P(a),P(c),last,last,col,'paver',tex)
}
export function terrain(root){
  const b=root.fork('山地台地')
  const pts=a=>a.map(([u,v])=>new T.Vector2(u,v))
  const tris=T.ShapeUtils.triangulateShape(pts(rim),[pts(grassHole)])
  const all=[...rim,...grassHole].map(([x,z])=>({x,z,...toYard(x,z)}))
  for(const indices of tris){
    const tri=indices.map(i=>all[i])
    for(let i=1;i<levels.length;i++){
      const bottom=levels[i-1][0],top=levels[i][0]
      const poly=cut(cut(tri,bottom,true),top,false)
      for(let j=2;j<poly.length;j++){
        triangle(b,poly[0],poly[j-1],poly[j],i!==1,i===1?'#d3cabe':i===levels.length-1?'#c7c8c8':'#c8bca9')
      }
    }
  }
  const r=rng(3911)
  const points=[]
  for(let i=0;i<rim.length;i++){
    const [x,z]=rim[i],[a,c]=rim[(i+1)%rim.length]
    const count=Math.ceil(Math.hypot(a-x,c-z)/4.1)
    for(let k=0;k<count;k++){
      const u=lerp(x,a,k/count),v=lerp(z,c,k/count)
      points.push({x:u,z:v,y:groundAt(u,v),a:r(.82,1.16),dx:r(-2.4,2.4),dz:r(-2.4,2.4)})
    }
  }
  // Inward-sloping river cliffs, with a rough bench just above the waterline.
  const at=(p,k,h)=>[36+(p.x-36)*k+p.dx*(1-k)*9,h,-194+(p.z+194)*k+p.dz*(1-k)*9]
  for(let i=0;i<points.length;i++){
    const p=points[i],q=points[(i+1)%points.length]
    const ring=(v)=>[at(v,1,v.y+.006),at(v,1.003,v.y-1.03),at(v,1.012,-7*v.a),at(v,1.043,-14*v.a),at(v,1.077,-19.3),at(v,1.102,-24)]
    const a=ring(p),c=ring(q)
    const shades=['#6e8354','#977e66','#806d5e','#a79173','#605a56']
    for(let j=0;j<5;j++)b.quad(a[j+1],a[j],c[j],c[j+1],shade(shades[j],p.a),'base',rectUV(4,3.12))
  }
}
