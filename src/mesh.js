import * as T from 'three'
import {bin,compileIndex} from './detail.js'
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

class Sheet {
  constructor(){
    this.p=[];this.n=[];this.c=[];this.uv=[];this.parts=[];this.quads=0
  }
  quad(a,b,c,d,col,tex,N,factors,part=Infinity) {
    if(!Number.isFinite(a[0]+a[1]+a[2]+b[0]+b[1]+b[2]+c[0]+c[1]+c[2]+d[0]+d[1]+d[2]))throw new Error('Invalid vertex '+JSON.stringify({a,b,c,d,col}))
    const base=this.p.length/3
    this.p.push(...a,...b,...c,...d)
    const n=N||unit(cross(sub(b,a),sub(c,a)))
    if(Array.isArray(n[0]))this.n.push(...n[0],...n[1],...n[2],...n[3])
    else this.n.push(...n,...n,...n,...n)
    const ink=pigment(col)
    if(factors)for(let i=0;i<4;i++){
      let k=factors[i]
      this.c.push(ink[0]*k,ink[1]*k,ink[2]*k)
    }
    else this.c.push(...ink,...ink,...ink,...ink)
    this.uv.push(...(tex||fullUV))
    const indices=this.parts[bin(part)]??=[]
    indices.push(base,base+1,base+2)
    if(c!==d)indices.push(base,base+2,base+3)
    this.quads++
  }
  upload(mat){
    const geom=new T.BufferGeometry()
    geom.setAttribute('position',new T.Float32BufferAttribute(this.p,3))
    const n=new Int16Array(this.n.length),c=new Uint16Array(this.c.length)
    for(let i=0;i<n.length;i++){
      n[i]=Math.round(Math.max(-1,Math.min(1,this.n[i]))*32767)
      c[i]=T.DataUtils.toHalfFloat(this.c[i])
    }
    geom.setAttribute('normal',new T.BufferAttribute(n,3,true))
    geom.setAttribute('color',new T.Float16BufferAttribute(c,3))
    if(mat?.map||mat?.isShaderMaterial)geom.setAttribute('uv',new T.Float32BufferAttribute(this.uv,2))
    compileIndex(geom,this.parts)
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
  finish(){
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
    this.children.forEach(b=>b.finish())
    this.children.length=0
    return this.group
  }
}
