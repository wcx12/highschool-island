// Normals and colours are already in the exact format consumed by the GPU.
// A smooth sphere can share corners. A hard edge, a UV seam, a tint or a
// change of normal at the same point must keep separate vertex records.
export function packCorners(p,n,c,uv,missing=[]){
  const count=p.length/3
  // Four-corner cutouts have a different position or UV on every vertex.
  if(count<96||uv instanceof Uint8Array&&!missing.length)return {p,n,c,uv}
  const words=new Uint32Array(p.buffer,p.byteOffset,p.length)
  const remap=new Uint32Array(count)
  let slots=1
  while(slots<count*1.5)slots*=2
  const table=new Uint32Array(slots),mask=slots-1
  let kept=0,skip=0
  for(let i=0;i<count;i++){
    if(missing[skip]===i){skip++;continue}
    const a=i*3
    let hash=Math.imul(words[a]^words[a+1],73856093)^Math.imul(words[a+2],19349663)
    hash^=Math.imul(n[a]+c[a+1],83492791)
    let slot=(hash^(hash>>>16))&mask
    let id
    for(;;){
      id=table[slot]-1
      if(id<0){
        id=kept++
        table[slot]=id+1
        if(id!==i){
          for(let j=0;j<3;j++){
            words[id*3+j]=words[a+j]
            n[id*3+j]=n[a+j]
            c[id*3+j]=c[a+j]
          }
          if(uv){uv[2*id]=uv[2*i];uv[2*id+1]=uv[2*i+1]}
        }
        break
      }
      const b=id*3
      if(words[a]===words[b]&&words[a+1]===words[b+1]&&words[a+2]===words[b+2]
        &&n[a]===n[b]&&n[a+1]===n[b+1]&&n[a+2]===n[b+2]
        &&c[a]===c[b]&&c[a+1]===c[b+1]&&c[a+2]===c[b+2]
        &&(!uv||uv[2*i]===uv[2*id]&&uv[2*i+1]===uv[2*id+1]))break
      slot=(slot+1)&mask
    }
    remap[i]=id
  }
  if(kept===count)return {p,n,c,uv}
  return {p:p.slice(0,kept*3),n:n.slice(0,kept*3),c:c.slice(0,kept*3),uv:uv?.slice(0,kept*2),remap}
}
