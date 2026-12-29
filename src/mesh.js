import * as T from 'three'
import {bin,compileIndex} from './detail.js'
import {packCorners} from './vertices.js'
import {PI,TAU,mul,unit,add,sub,cross} from './math.js'

// Small independent meshes are grouped by material and district. No graph node per tile.
const inks=new Map()
export function pigment(value) {
  if(Array.isArray(value))return value
  if(!inks.has(value)) inks.set(value,new T.Color(value).toArray())
  return inks.get(value)
}
export const shade=(v,f)=>mul(pigment(v),f)
export const blend=(v,u,t)=>add(shade(v,1-t),shade(u,t))
const UP=[0,1,0], X=[1,0,0], Z=[0,0,1]
const normals=[[0,0,1],[1,0,0],[0,0,-1],[-1,0,0],[0,1,0],[0,-1,0]]
const faceList=[[0,1,2,3],[1,5,6,2],[5,4,7,6],[4,0,3,7],[3,2,6,7],[4,5,1,0]]
const fullUV=[0,0,1,0,1,1,0,1]
export const rectUV=(w,h,u=0,v=0)=>[u,v,u+w,v,u+w,v+h,u,v+h]

function corners(out,i,a,b,c,d){
  out[i]=a[0];out[i+1]=a[1];out[i+2]=a[2]
  out[i+3]=b[0];out[i+4]=b[1];out[i+5]=b[2]
  out[i+6]=c[0];out[i+7]=c[1];out[i+8]=c[2]
  out[i+9]=d[0];out[i+10]=d[1];out[i+11]=d[2]
}
function defaultMapping(array){
  for(let i=0;i<array.length;i+=8){
    array[i]=array[i+1]=array[i+3]=array[i+6]=0
    array[i+2]=array[i+4]=array[i+5]=array[i+7]=1
  }
  return array
}

class Sheet {
  constructor(){
    this.mapping=null;this.parts=[];this.quads=0;this.missing=[]
    this.blocks=[]
    this.current=null;this.used=0
  }
  // Small sheets can be tiny. Cap the later chunks at 256 quads, so
  // growing a tree never copies the already generated leaves and branches.
  allocate(n){
    const a=new Float64Array(n*3)
    return {p:a.subarray(0,n),n:a.subarray(n,n*2),c:a.subarray(n*2)}
  }
  // A bank can transform a completed run of faces, in double precision,
  // before more faces are appended. Return views over just the used prefix.
  contiguous(){
    const len=12*this.quads
    if(this.blocks.length===1&&this.current.p.length===len)return this.current
    const out=this.allocate(len)
    let at=0
    for(const block of this.blocks){
      const used=block===this.current?this.used:block.p.length
      for(const k of ['p','n','c'])out[k].set(block[k].subarray(0,used),at)
      at+=used
    }
    this.blocks=[this.current=out];this.used=len
    return out
  }
  get p(){return this.contiguous().p}
  get n(){return this.contiguous().n}
  get c(){return this.contiguous().c}
  // Most planes, leaves and plain boxes do not need a JS array of
  // identical UVs. Backfill only if a metric texture appears later.
  get uv(){return this.mapping??=defaultMapping(new Array(8*this.quads))}
  quad(a,b,c,d,col,tex,N,factors,part=Infinity) {
    if(!Number.isFinite(a[0]+a[1]+a[2]+b[0]+b[1]+b[2]+c[0]+c[1]+c[2]+d[0]+d[1]+d[2]))throw new Error('Invalid vertex '+JSON.stringify({a,b,c,d,col}))
    if(!this.current||this.current.p.length===this.used){
      this.current=this.allocate(Math.min(256*12,this.used*2||16*12))
      this.blocks.push(this.current)
      this.used=0
    }
    const base=this.quads*4,k=this.used,block=this.current
    this.used+=12
    corners(block.p,k,a,b,c,d)
    const n=N||unit(a===b?cross(sub(c,a),sub(d,a)):cross(sub(b,a),sub(c,a)))
    if(Array.isArray(n[0]))corners(block.n,k,n[0],n[1],n[2],n[3])
    else corners(block.n,k,n,n,n,n)
    const ink=pigment(col)
    if(factors)for(let i=0;i<4;i++){
      const f=factors[i],at=k+i*3
      block.c[at]=ink[0]*f;block.c[at+1]=ink[1]*f;block.c[at+2]=ink[2]*f
    }
    else corners(block.c,k,ink,ink,ink,ink)
    if(this.mapping||tex&&tex!==fullUV){
      const a=tex||fullUV
      this.uv.push(a[0],a[1],a[2],a[3],a[4],a[5],a[6],a[7])
    }
    const indices=this.parts[bin(part)]??=[]
    if(a!==b)indices.push(base,base+1,base+2)
    else this.missing.push(base+1)
    if(c!==d)indices.push(base,base+2,base+3)
    else this.missing.push(base+3)
    this.quads++
  }
  upload(mat){
    const geom=new T.BufferGeometry()
    const p=new Float32Array(this.quads*12),n=new Int16Array(p.length),c=new Uint16Array(p.length)
    let at=0
    for(const block of this.blocks){
      const used=block===this.current?this.used:block.p.length
      for(let i=0;i<used;i++){
        p[at]=block.p[i]
        n[at]=Math.round(Math.max(-1,Math.min(1,block.n[i]))*32767)
        c[at]=T.DataUtils.toHalfFloat(block.c[i])
        at++
      }
    }
    let uv
    if(mat?.map||mat?.isShaderMaterial){
      if(!this.mapping)uv=defaultMapping(new Uint8Array(8*this.quads))
      else uv=this.uv.every(x=>x===0||x===1)?new Uint8Array(this.uv):new Float32Array(this.uv)
    }
    const packed=packCorners(p,n,c,uv,this.missing)
    geom.setAttribute('position',new T.BufferAttribute(packed.p,3))
    geom.setAttribute('normal',new T.BufferAttribute(packed.n,3,true))
    geom.setAttribute('color',new T.Float16BufferAttribute(packed.c,3))
    if(uv)geom.setAttribute('uv',new T.BufferAttribute(packed.uv,2))
    compileIndex(geom,this.parts,packed.remap)
    geom.computeBoundingSphere()
    return geom
  }
}

export class Batch {
  constructor(name,parent,palette,origin=[0,0,0],yaw=0){
    this.name=name
    this.palette=palette
    this.group=new T.Group()
    this.group.name=name
    this.group.position.set(...origin)
    this.group.rotation.y=yaw
    this.sheets=new Map()
    this.children=[]
    parent.add(this.group)
  }
  fork(name,origin=[0,0,0],yaw=0){
    const b=new Batch(name,this.group,this.palette,origin,yaw)
    this.children.push(b)
    return b
  }
  sheet(id='plain') {
    if(!this.sheets.has(id))this.sheets.set(id,new Sheet())
    return this.sheets.get(id)
  }
  quad(a,b,c,d,col,mat='plain',uv,N,factors){
    const sheet=this.sheet(mat)
    // Each spray uses many overlapping, randomly oriented leaf clusters.
    // Leave a stable core on every tree even when it is across the valley.
    let size=Infinity
    if(mat==='spray-mass'||mat==='spray-leaf'){
      const pick=(sheet.quads*79)%113
      if(pick>36)size=.061+(pick-37)*.0064
    }
    if(mat==='spray-flower')size=.104
    sheet.quad(a,b,c,d,col,uv,N,factors,size)
  }
  // Components are specified about their center, with +Z facing the viewer.
  box(x,y,z,w,h,d,col,mat='plain',opts=null) {
    const l=x-w/2,r=x+w/2,t=y+h/2,b=y-h/2,f=z+d/2,k=z-d/2
    const p=[[l,b,f],[r,b,f],[r,t,f],[l,t,f],[l,b,k],[r,b,k],[r,t,k],[l,t,k]]
    const sheet=this.sheet(mat)
    const real=this.palette.isMetric(mat)
    const mask=opts?.mask??63
    const span=Math.max(w,h,d)
    const edge=w+h+d-span-Math.min(w,h,d)
    const size=edge*Math.min(2,1+.11*span)
    for(let i=0;i<6;i++){
      if(!(mask&(1<<i)))continue
      const [a,b,c,d]=faceList[i]
      let uv
      if(real)uv=rectUV(i%2===1&&i<4?Math.abs(f-k):w,i<4?h:f-k,opts?.u||0,opts?.v||0)
      const ink=i===5?shade(col,.72):col
      sheet.quad(p[a],p[b],p[c],p[d],ink,uv,normals[i],opts?.shade && i<4 ? opts.shade:null,size)
    }
  }
  panel(x,y,z,w,h,col,mat='plain',angle=0,uv,factors) {
    const dx=.5*w*Math.cos(angle),dz=-.5*w*Math.sin(angle)
    this.quad([x-dx,y-h/2,z-dz],[x+dx,y-h/2,z+dz],[x+dx,y+h/2,z+dz],[x-dx,y+h/2,z-dz],col,mat,uv,[Math.sin(angle),0,Math.cos(angle)],factors)
  }
  floor(x,y,z,w,d,col,mat='plain',uv,factors){
    const a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2
    this.quad([a,y,e],[b,y,e],[b,y,c],[a,y,c],col,mat,uv||(this.palette.isMetric(mat)?rectUV(w,d):null),UP,factors)
  }
  // Rectangular section beam, with its local Y axis as close to up as possible.
  beam(a,b,w,h,col,mat='plain',axis){
    const dir=unit(sub(b,a))
    const right=unit(cross(axis||(Math.abs(dir[1])>.996?Z:UP),dir))
    const up=unit(cross(dir,right))
    const r=mul(right,w/2),u=mul(up,h/2)
    const loop=o=>[sub(sub(o,r),u),sub(add(o,r),u),add(add(o,r),u),add(sub(o,r),u)]
    const p=loop(b).concat(loop(a))
    const sheet=this.sheet(mat)
    for(const [i,j,k,l] of faceList)sheet.quad(p[i],p[j],p[k],p[l],col,null,null,null,Math.max(w,h)*1.52)
  }
  tube(a,b,rA,rB,col,mat='plain',n=8,opts={}){
    const v=sub(b,a),dir=unit(v)
    const r=unit(cross(dir,Math.abs(dir[1])>.98?Z:UP)),t=cross(dir,r)
    const sheet=this.sheet(mat)
    const at=i=>{
      let theta=TAU*i/n+(opts.offset||0)
      const N=add(mul(r,Math.cos(theta)),mul(t,Math.sin(theta)))
      const scale=opts.radial?opts.radial(i,theta):1
      return [add(a,mul(N,scale*rA)),add(b,mul(N,scale*rB)),N]
    }
    let [c,d,n0]=at(0)
    const size=3.07*Math.max(rA,rB)
    const dy=(opts.height||Math.hypot(...v)), dv=opts.v||0
    const length=opts.repeat||1
    for(let i=1;i<=n;i++){
      const [e,f,n1]=at(i)
      const base=opts.rings?opts.rings[(i-1)%opts.rings.length]:col
      const uv=rectUV(length/n,dy,(i-1)*length/n,dv)
      sheet.quad(c,e,f,d,base,uv,opts.smooth?[n0,n1,n1,n0]:null,opts.shade,size)
      if(opts.cap){
        sheet.quad(d,f,b,b,col,fullUV,dir,null,size)
        sheet.quad(e,c,a,a,col,fullUV,mul(dir,-1),null,size)
      }
      c=e;d=f;n0=n1
    }
  }
  post(x,z,bottom,h,r,col,mat='plain',n=12,rTop=r,opts={cap:true}){
    this.tube([x,bottom,z],[x,bottom+h,z],r,rTop,col,mat,n,opts)
  }
  orb(x,y,z,rx,ry,rz,col,mat='plain',nx=9,ny=6,distort=0){
    const rows=[]
    for(let j=0;j<=ny;j++){
      // The polar ring is a single point. Share its exact position so the
      // sheet emits one triangle per sector, while retaining separate UVs
      // on the surviving corners (including the longitudinal seam).
      if(j===0||j===ny){
        const ySign=j?1:-1
        const pole={p:[x,y+ry*ySign,z],n:[0,ySign,0]}
        rows.push(Array(nx).fill(pole))
        continue
      }
      const theta=PI*j/ny-PI/2, row=[]
      for(let i=0;i<nx;i++){
        const angle=TAU*(i+j%2*.39)/nx
        const n=[Math.sin(angle)*Math.cos(theta),Math.sin(theta),Math.cos(angle)*Math.cos(theta)]
        const sc=1+distort*Math.cos(angle*3+theta*7)*Math.cos(theta)
        row.push({p:[x+n[0]*sc*rx,y+n[1]*sc*ry,z+n[2]*sc*rz],n})
      }
      rows.push(row)
    }
    const sheet=this.sheet(mat)
    for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
      const k=(i+1)%nx,a=rows[j][i],b=rows[j][k],c=rows[j+1][k],d=rows[j+1][i]
      const ao=.62+.38*j/ny,hi=ao+.38/ny
      sheet.quad(a.p,b.p,c.p,d.p,col,rectUV(1/nx,1/ny,i/nx,j/ny),[a.n,b.n,c.n,d.n],[ao,ao,hi,hi],Math.max(rx,ry,rz)*2.35)
    }
  }
  contact(x,y,z,w,d,strength=1,rect=false) {
    this.floor(x,y+.015,z,w,d,shade('#ffffff',strength),rect?'contactBox':'contact')
  }
  // Release each district's construction arrays before starting the next.
  // Keep the branch graph until the final pass so a later fork is still
  // attached to the same group and transform.
  flush(){this.finish(true)}
  finish(keepBranches=false){
    for(const [id,sheet] of this.sheets){
      if(!sheet.quads)continue
      const mat=this.palette.get(id)
      const mesh=new T.Mesh(sheet.upload(mat),mat)
      mesh.name=this.name+' / '+id
      mesh.castShadow=mat.userData.casts!==false
      mesh.receiveShadow=mat.userData.receives!==false
      mesh.renderOrder=mat.userData.order||0
      this.group.add(mesh)
    }
    this.sheets.clear()
    this.children.forEach(b=>b.finish(keepBranches))
    if(!keepBranches)this.children.length=0
    return this.group
  }
}
