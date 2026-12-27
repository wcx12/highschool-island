import * as T from 'three'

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
export function compileIndex(geometry,parts){
  // Keep the silhouettes first, followed by successively smaller fittings.
  // One indexed draw per material, with no buffer uploads as the camera moves.
  const levels=[],indices=[]
  for(let i=widths.length;i>=0;i--){
    const data=parts[i]
    if(data)for(let j=0;j<data.length;j++)indices.push(data[j])
    levels.push(indices.length)
  }
  geometry.setIndex(indices)
  geometry.userData.counts=levels.reverse()
}
export function viewDetail(root){
  root.updateMatrixWorld(true)
  const items=[],frustum=new T.Frustum(),projection=new T.Matrix4()
  root.traverse(obj=>{
    if(!obj.isMesh)return
    const g=obj.geometry,counts=g.userData.counts
    if(!counts||obj.parent.name==='江上客船')return
    g.computeBoundingBox()
    const bounds=g.boundingBox.clone().applyMatrix4(obj.matrixWorld)
    items.push({obj,g,bounds,counts,limit:obj.parent.userData.detailLimit??0})
  })
  return (camera,shortEdge)=>{
    if(shortEdge)frustum.setFromProjectionMatrix(projection.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    for(const {obj,g,bounds,counts,limit} of items){
      const distance=shortEdge||limit?bounds.distanceToPoint(camera.position):0
      const i=bin(Math.max(0,distance-14)*shortEdge)
      // Three’s sphere test overdraws long walls and waterfront strips.
      // Leave nearby trees and buildings in the shadow pass behind the player.
      const n=(limit&&distance>limit)||(shortEdge&&distance>(obj.castShadow?62:5)&&!frustum.intersectsBox(bounds))?0:counts[i]
      if(g.drawRange.count!==n){
        g.setDrawRange(0,n)
        obj.visible=n>0
      }
    }
  }
}
