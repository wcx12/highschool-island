// The same grove is seen in green and amber. On a single-pass renderer
// Three may cache an attribute upload performed by the previous shadow pass.
// Leave the half-float colours immutable and choose a material per season.
// Only these four batches receive the additional vertex operation.
export function seasonalLeaves(mesh,palette){
  const amber=mesh.material
  const id='summer-'+amber.name
  if(!palette.store.has(id)){
    const green=amber.clone()
    green.customProgramCacheKey=()=>amber.customProgramCacheKey()+'-summer-1'
    green.onBeforeCompile=(shader,renderer)=>{
      // Keep the motion shader (and its shared wind clock) on leaf sprays.
      amber.onBeforeCompile.call(green,shader,renderer)
      shader.vertexShader=shader.vertexShader.replace('#include <color_vertex>',`
        #include <color_vertex>
        #ifdef USE_COLOR
          vec3 tint=vColor.xyz;
          if(tint.r>1.31*tint.g&&tint.r>4.*tint.b){
            vColor.xyz=vec3(.009,.022,.006)*tint.r+vec3(.004,.016,.007)*tint.g;
          }
        #endif`)
    }
    palette.define(id,green)
  }
  const summer=palette.get(id)
  return active=>{mesh.material=active?summer:amber}
}
