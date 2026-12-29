import * as T from 'three'
import {rangeBounds,visibleRange,motionPadding} from './index-range.js'

// An object such as a post or rail is kept whole. Very thin parts fall away
// together as their shorter visible dimensions get smaller than a few pixels.
export const widths=[.012,.017,.024,.034,.048,.068,.096,.136,.192,.272,.384,.544,.768,1.088,1.536,2.176,3.072]
export function bin(size){
  if(!(size<3.072))return widths.length
  let a=0,b=widths.length
  while(a<b){
    const k=(a+b)>>1
    if(size<=widths[k])b=k
    else a=k+1
  }
  return a
}
export function compileIndex(geometry,parts,remap){
  // Keep the silhouettes first, followed by successively smaller fittings.
  // One indexed draw per material, with no buffer uploads as the camera moves.
  const levels=[]
  let size=0
  for(const part of parts)if(part)size+=part.length
  // WebGL2 reserves 0xffff for primitive restart. Address 0..65534 with
  // a short index, and use the actual post-weld vertex count at the boundary.
  const Index=geometry.attributes.position.count<=65535?Uint16Array:Uint32Array
  const indices=new Index(size)
  let at=0
  for(let i=widths.length;i>=0;i--){
    const data=parts[i]
    if(data){
      if(remap)for(let j=0;j<data.length;j++)indices[at+j]=remap[data[j]]
      else indices.set(data,at)
      at+=data.length
    }
    levels.push(at)
  }
  geometry.setIndex(new T.BufferAttribute(indices,1))
  geometry.userData.counts=levels.reverse()
}
export function viewDetail(root,visibility=null){
  root.updateMatrixWorld(true)
  const items=[],frustum=new T.Frustum(),projection=new T.Matrix4()
  const box=new T.Box3(),range={start:0,count:0}
  root.traverse(obj=>{
    if(!obj.isMesh)return
    const g=obj.geometry,counts=g.userData.counts
    if(!counts||obj.parent.name==='江上客船')return
    g.computeBoundingBox()
    const bounds=g.boundingBox.clone().applyMatrix4(obj.matrixWorld)
    let mobile=false
    for(let a=obj.parent;a;a=a.parent)if(a.userData.dynamicBounds)mobile=true
    // Wind, fading foliage and thin edge decorations can move just outside
    // the raw geometry. Only the visibility test uses this extra allowance.
    const padded=visibility?bounds.clone().expandByScalar(motionPadding):null
    const ranges=visibility&&!mobile&&obj.frustumCulled&&!obj.material.isShaderMaterial?
      rangeBounds(g,obj.matrixWorld):null
    items.push({obj,g,bounds,padded,counts,mobile,ranges,limit:obj.parent.userData.detailLimit??0})
  })
  return (camera,shortEdge,reflection=null,cache=null)=>{
    const mirror=reflection?.isCamera?reflection:null
    const view=mirror||camera
    const useMask=visibility&&!reflection
    if(shortEdge||useMask||mirror)frustum.setFromProjectionMatrix(projection.multiplyMatrices(view.projectionMatrix,view.matrixWorldInverse))
    // An unchanged walk frame reuses the shadow map. Only its colour pass
    // needs meshes now. Default to the entire caster volume for any caller
    // that does not explicitly pass the current renderer state.
    const frozen=shortEdge>0&&cache?.autoUpdate===false&&cache.needsUpdate===false&&cache.enabled===true
    const reuse=useMask&&frozen&&visibility.shadow.map!=null
    const shadow=useMask&&!reuse&&visibility.shadow.getFrustum()
    const region=useMask&&visibility.prepare?.(camera.position)
    for(const {obj,g,bounds,padded,counts,mobile,ranges,limit} of items){
      if(mobile){
        bounds.copy(g.boundingBox).applyMatrix4(obj.matrixWorld)
        if(padded)padded.copy(bounds).expandByScalar(motionPadding)
      }
      const distance=shortEdge||limit?bounds.distanceToPoint(camera.position):0
      const i=bin(Math.max(0,distance-14)*shortEdge)
      // The mirror pass uses its own wider, oblique frustum. Do not apply
      // the hill mask to an eye below the paving or clip it to the main view.
      // No shadow update occurs in this pass. The main view follows it.
      let hidden
      if(mirror)hidden=!frustum.intersectsBox(padded||bounds)
      else if(useMask)hidden=(!shadow||!obj.castShadow||!shadow.intersectsBox(padded))&&
        (!frustum.intersectsBox(padded)||visibility.blocked(camera.position,padded,region))
      else hidden=shortEdge&&distance>(obj.castShadow?62:5)&&!frustum.intersectsBox(bounds)
      let start=0,n=hidden||limit&&distance>limit?0:counts[i]
      if(n&&ranges&&(reuse||mirror&&frozen)){
        visibleRange(ranges,n,frustum,box,range)
        start=range.start;n=range.count
      }
      if(g.drawRange.count!==n||g.drawRange.start!==start){
        g.setDrawRange(start,n)
        obj.visible=n>0
      }
    }
  }
}
