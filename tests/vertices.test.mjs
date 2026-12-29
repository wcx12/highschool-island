import test from 'node:test'
import assert from 'node:assert/strict'
import * as T from 'three'
import {Batch} from '../src/mesh.js'
import {packCorners} from '../src/vertices.js'
import {compileIndex,widths} from '../src/detail.js'

const geometry=(mapped,binary=false)=>{
  const mat=new T.MeshLambertMaterial({map:mapped?new T.Texture():null})
  const group=new Batch('smooth and flat',new T.Scene(),{isMetric:()=>false,get:()=>mat})
  if(!binary){
    group.orb(.7,1,-3,1.7,.5,2,'#672c35','plain',27,14)
    group.tube([0,0,-1],[0,3,-1],1,1,'#fefac7','plain',36,{smooth:true,cap:true})
  }
  for(let i=0;i<30;i++){
    group.box(1+i,2,3,.4,.5,.2,'#faf4ee')
    group.box(1+i,2,3,.4,.5,.2,'#faf4ee')
  }
  const q=[0,3,0]
  group.quad([0,0,0],[2,0,1],q,q,'#113355')
  const sheet=group.sheets.get('plain')
  const raw=sheet.parts.slice().reverse().flat()
  const mesh=group.finish().children[0]
  return {sheet,raw,g:mesh.geometry}
}

test('Expanded faces retain exact geometry, normal, tint, UV and count at each detail level',()=>{
  for(const [map,binary] of [[false,false],[true,false],[true,true]]){
    const {sheet,raw,g}=geometry(map,binary)
    const {position,normal,color,uv}=g.attributes
    assert.ok(position.count<sheet.p.length/3*.72)
    assert.equal(raw.length,g.index.count)
    assert.equal(normal.count,position.count);assert.equal(color.count,position.count)
    if(map){
      assert.equal(uv.count,position.count)
      assert.equal(uv.array instanceof Uint8Array,binary)
      assert.equal(uv.normalized,false)
    }else assert.equal(uv,undefined)
    for(let i=0;i<raw.length;i++){
      const a=raw[i],b=g.index.array[i]
      assert.ok(b<position.count)
      for(let j=0;j<3;j++){
        assert.equal(position.array[3*b+j],Math.fround(sheet.p[3*a+j]))
        const component=Math.max(-1,Math.min(1,sheet.n[3*a+j]))
        assert.equal(normal.array[3*b+j],Math.round(component*32767)||0)
        assert.equal(color.array[3*b+j],T.DataUtils.toHalfFloat(sheet.c[3*a+j]))
      }
      if(map)for(let j=0;j<2;j++)assert.equal(uv.array[2*b+j],Math.fround(sheet.uv[2*a+j]))
    }
    assert.equal(g.userData.counts[0],g.index.count)
    for(const [i,count] of g.userData.counts.entries()){
      assert.equal(count,sheet.parts.slice(i).flat().length)
    }
  }
})
test('Coincident corners with hard edges, seams or tint changes stay separate',()=>{
  const count=256,p=new Float32Array(3*count),n=new Int16Array(3*count),c=new Uint16Array(3*count)
  const uv=new Float32Array(2*count)
  for(let i=0;i<count;i++){
    const code=i%16
    n[3*i+2]=code&1?32767:-32767
    c[3*i]=code&2?4001:4000
    uv[2*i+1]=code&4?.5:.5001
    p[3*i]=code&8?-0:0
  }
  const data=packCorners(p,n,c,uv)
  assert.equal(data.p.length,3*16)
  assert.equal(new Set(data.remap).size,16)
  for(let i=16;i<count;i++)assert.equal(data.remap[i],data.remap[i%16])
})
test('District flush frees temporary arrays while later branches still use the original frame',()=>{
  const root=new Batch('outside',new T.Scene(),{get:()=>new T.MeshBasicMaterial(),isMetric:()=>false})
  const entry=root.fork('hill',[17,5,-24],Math.PI)
  const first=entry.fork('front',[0,0,2])
  first.box(0,0,0,3,3,1,'#a4462b')
  root.flush()
  assert.equal(first.sheets.size,0)
  const next=entry.fork('alcove',[0,0,-2])
  next.box(0,0,0,2,1,1,'#efefcb')
  root.flush()
  assert.equal(next.sheets.size,0)
  const group=root.finish(),z=[]
  group.traverse(o=>{if(o.isMesh)z.push(o.getWorldPosition(new T.Vector3()).z)})
  assert.deepEqual(z,[-26,-22])
  assert.equal(root.children.length,0)
})
test('An isolated custom UV never shifts the earlier or later default quads',()=>{
  const mat=new T.MeshBasicMaterial({map:new T.Texture()})
  const b=new Batch('flags',new T.Scene(),{get:()=>mat})
  const uv=[.25,.5,1,.5,1,1,.25,1]
  for(let i=0;i<4;i++)b.panel(i,0,0,1,1,'#ddd','plain',0,i===2?uv:null)
  const g=b.finish().children[0].geometry
  const standard=[0,0,1,0,1,1,0,1]
  assert.deepEqual(Array.from(g.attributes.uv.array),[...standard,...standard,...uv,...standard])
})
test('each polar sector contributes a single outward triangle with its pole UV and normal',()=>{
  const b=new Batch('tree',new T.Scene(),{get:()=>new T.MeshLambertMaterial({map:new T.Texture()})})
  const n=13,rings=7
  b.orb(0,0,0,1,1,1,'#0f674e','plain',n,rings)
  const g=b.finish().children[0].geometry
  const ix=g.index.array,{position:p,normal,uv}=g.attributes
  assert.equal(ix.length,6*n*(rings-1))
  const ends=[[],[]]
  for(let j=0;j<ix.length;j+=3){
    const [a,c,d]=Array.from(ix.slice(j,j+3),i=>new T.Vector3().fromBufferAttribute(p,i))
    assert.ok(c.sub(a).cross(d.sub(a)).dot(a)>0)
    for(let k=0;k<3;k++){
      const i=ix[j+k],sign=p.getY(i)
      if(Math.abs(sign)!==1)continue
      const top=sign>0?1:0
      assert.equal(p.getX(i),0)
      assert.equal(p.getZ(i),0)
      assert.equal(normal.getY(i),sign)
      assert.ok(Math.abs(uv.getY(i)-top)<1e-6)
      ends[top].push(uv.getX(i))
    }
  }
  for(const [k,us] of ends.entries()){
    assert.equal(us.length,n)
    for(let i=0;i<n;i++)assert.equal(us[i],Math.fround((i+k)/n))
  }
})

test('A bank can reshape a completed run and keep appending faces across chunk boundaries',()=>{
  const mat=new T.MeshLambertMaterial({map:new T.Texture()})
  const b=new Batch('tiered garden',new T.Scene(),{get:()=>mat})
  const s=b.sheet('porch')
  assert.equal(s.p.length,0)
  const put=i=>{
    const x=i+.032017+1e-11,z=i%9
    const uv=i===600?[0,.21,1,.21,1,1,0,1]:null
    s.quad([x,0,z],[x+.75,0,z],[x+.75,1,z],[x,1,z],
      [.31,.47,.72],uv,[0,0,1],i%2?[1,.7,1,.5]:null)
  }
  for(let i=0;i<597;i++)put(i)
  const {p,n,c}=s
  assert.equal(p.length,597*12)
  assert.equal(n.length,p.length)
  assert.equal(c.length,p.length)
  // Apply a tiny displacement before quantizing the slope and sending it to the GPU.
  assert.equal(p[596*12],596+.032017+1e-11)
  for(const j of [0,15,16,47,48,111,112,239,240,495,496,596]){
    const k=j*12
    p[k]+=.275
    n[k]=.6;n[k+2]=.8
    c[k+2]=.39
  }
  for(let i=597;i<1488;i++)put(i)
  const g=b.finish().children[0].geometry
  assert.equal(g.index.count,1488*6)
  const {position,normal,color,uv}=g.attributes
  for(let j=0;j<1488;j++){
    const id=g.index.getX(j*6)
    const edited=!!n[j*12]
    assert.equal(position.getX(id),Math.fround(j+.032017+1e-11+(edited?.275:0)))
    assert.equal(normal.array[3*id],Math.round(32767*(edited?.6:0)))
    assert.equal(color.array[3*id+2],T.DataUtils.toHalfFloat(edited?.39:.72))
    assert.equal(uv.getY(id),j===600?Math.fround(.21):0)
  }
})

test('A packed short index never consumes the reserved WebGL2 restart index',()=>{
  for(const count of [65534,65535,65536,73801]){
    for(const useMap of [false,true]){
      const g=new T.BufferGeometry(),parts=[]
      g.setAttribute('position',new T.BufferAttribute(new Float32Array(count*3),3))
      parts[0]=[count-3,count-2,count-1];parts[widths.length]=[0,1,2]
      const map=useMap?Uint32Array.from({length:count},(_,i)=>count-1-i):undefined
      compileIndex(g,parts,map)
      assert.equal(g.index.array instanceof Uint32Array,count>65535)
      const expected=[...parts[widths.length],...parts[0]]
      assert.deepEqual(Array.from(g.index.array),map?expected.map(i=>map[i]):expected)
      assert.deepEqual(g.userData.counts,[6,...Array(widths.length).fill(3)])
    }
  }
})
