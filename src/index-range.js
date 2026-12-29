import {Box3} from 'three'

// Clip only the ends of an existing detail level. This keeps one indexed
// draw per material, the same face order and the same GPU buffers. Bounds
// are stored as six floats per block instead of persistent per-block boxes.
export const blockSize=128*3
export const motionPadding=.31

export function rangeBounds(g,matrix){
  const pos=g.attributes.position,index=g.index
  if(!index||index.count<=3*blockSize||pos.itemSize!==3||pos.isInterleavedBufferAttribute||pos.normalized)return null
  const ix=index.array,p=pos.array,box=new Box3()
  const data=new Float32Array(6*Math.ceil(ix.length/blockSize))
  for(let i=0,k=0;i<ix.length;i+=blockSize,k+=6){
    let left=Infinity,bottom=Infinity,near=Infinity,right=-Infinity,top=-Infinity,far=-Infinity
    const end=Math.min(ix.length,i+blockSize)
    for(let j=i;j<end;j++){
      const a=ix[j]*3,x=p[a],y=p[a+1],z=p[a+2]
      left=Math.min(left,x);bottom=Math.min(bottom,y);near=Math.min(near,z)
      right=Math.max(right,x);top=Math.max(top,y);far=Math.max(far,z)
    }
    box.min.set(left,bottom,near)
    box.max.set(right,top,far)
    box.applyMatrix4(matrix).expandByScalar(motionPadding)
    box.min.toArray(data,k)
    box.max.toArray(data,k+3)
  }
  return data
}

function outside(data,i,frustum,box){
  box.min.fromArray(data,i*6)
  box.max.fromArray(data,i*6+3)
  return !frustum.intersectsBox(box)
}

// The final block may straddle the selected level. Test the superset but
// never extend the submitted range beyond the level's original endpoint.
export function visibleRange(data,end,frustum,box,out){
  let a=0,b=Math.ceil(end/blockSize)
  while(a<b&&outside(data,a,frustum,box))a++
  while(a<b&&outside(data,b-1,frustum,box))b--
  out.start=a===b?0:a*blockSize
  out.count=a===b?0:Math.min(end,b*blockSize)-out.start
}
