// Keep the same boughs, silhouettes and shadows in the two courtyard studies.
// Temporarily trade the amber tips for summer greens. Preserve the original
// half-floats bit-for-bit across repeated visits and avoid per-frame allocation.
export function seasonalLeaves(attribute){
  const autumn=attribute.array.slice()
  for(let i=0;i<attribute.count;i++){
    const r=attribute.getX(i),g=attribute.getY(i),b=attribute.getZ(i)
    if(r>1.31*g&&r>b*4){
      attribute.setXYZ(i,.009*r+.004*g,.022*r+.016*g,.006*r+.007*g)
    }
  }
  const green=attribute.array.slice()
  attribute.array.set(autumn)
  let active=false
  return summer=>{
    if(active===summer)return
    attribute.array.set(summer?green:autumn)
    attribute.needsUpdate=true
    active=summer
  }
}
