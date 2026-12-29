// Intersect a segment with the original game geometry before upload.
// Used for framing and player/camera occlusion tests without relying on GPU timing.
function yawPoint([x,y,z],turn,[ox,oy,oz]){
  const c=Math.cos(turn),s=Math.sin(turn)
  return [ox+c*x+s*z,oy+y,oz-s*x+c*z]
}
const sub=(p,q)=>[p[0]-q[0],p[1]-q[1],p[2]-q[2]]
const dot=(p,q)=>p[0]*q[0]+p[1]*q[1]+p[2]*q[2]
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]]
const axes=[0,1,2]
function bounds(items){
  const lo=[Infinity,Infinity,Infinity],hi=lo.map(v=>-v)
  for(const f of items)for(const i of axes){
    lo[i]=Math.min(lo[i],f.lo[i])
    hi[i]=Math.max(hi[i],f.hi[i])
  }
  return {lo,hi}
}
function branch(items){
  const node=bounds(items)
  if(items.length<12)return {...node,items}
  const span=sub(node.hi,node.lo)
  const axis=span.indexOf(Math.max(...span))
  items.sort((a,b)=>(a.lo[axis]+a.hi[axis])-(b.lo[axis]+b.hi[axis]))
  const middle=items.length>>1
  return {...node,left:branch(items.slice(0,middle)),right:branch(items.slice(middle))}
}
function near({lo,hi},a,d,limit){
  let t0=0,t1=limit
  for(let i=0;i<3;i++){
    if(Math.abs(d[i])<1e-10){
      if(a[i]<lo[i]||a[i]>hi[i])return false
      continue
    }
    const u=(lo[i]-a[i])/d[i],v=(hi[i]-a[i])/d[i]
    t0=Math.max(t0,Math.min(u,v))
    t1=Math.min(t1,Math.max(u,v))
    if(t0>t1)return false
  }
  return true
}
export function meshQuery(batch,{filter=(id)=>!id.startsWith('contact'),offset=[0,0,0]}={}){
  const items=[]
  function add(a,b,c,id,name){
    const u=sub(b,a),v=sub(c,a)
    if(Math.hypot(...cross(u,v))<1e-12)return
    const lo=axes.map(i=>Math.min(a[i],b[i],c[i]))
    const hi=axes.map(i=>Math.max(a[i],b[i],c[i]))
    items.push({a,u,v,id,name,lo,hi})
  }
  function walk(b,angle,base,scale){
    const {position:p,rotation:r,scale:s}=b.group
    const center=yawPoint([p.x*scale,p.y*scale,p.z*scale],angle,base)
    const turn=angle+r.y,size=s.x*scale
    if(s.x!==s.y||s.z!==s.y)throw Error('Use a uniform scale')
    for(const [id,{p:vertices}] of b.sheets){
      const name=b.name
      if(!filter(id,name))continue
      const at=i=>yawPoint([vertices[i]*size,vertices[i+1]*size,vertices[i+2]*size],turn,center)
      for(let i=0;i<vertices.length;i+=12){
        const a=at(i),f=at(i+3),c=at(i+6),d=at(i+9)
        add(a,f,c,id,name)
        add(c,d,a,id,name)
      }
    }
    for(const child of b.children)walk(child,turn,center,size)
  }
  walk(batch,0,offset,1)
  const root=branch(items)
  function first(a,b){
    let found=null,limit=1
    const d=sub(b,a)
    function visit(node){
      if(!near(node,a,d,limit))return
      if(!node.items){visit(node.left);visit(node.right);return}
      for(const face of node.items){
        const {u,v}=face
        const h=cross(d,v),det=dot(u,h)
        if(Math.abs(det)<1e-10)continue
        const r=sub(a,face.a),s=dot(r,h)/det
        if(s< -1e-9||s>1+1e-9)continue
        const q=cross(r,u),w=dot(d,q)/det
        if(w< -1e-9||w+s>1+1e-9)continue
        const t=dot(q,v)/det
        if(t<1e-7||t>limit)continue
        limit=t
        found={name:face.name,id:face.id,at:a.map((v,i)=>v+d[i]*t),fraction:t}
      }
    }
    visit(root)
    return found
  }
  return {first,count:items.length,lo:root.lo,hi:root.hi}
}
