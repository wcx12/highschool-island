import {Color,LinearMipmapLinearFilter,Vector3,Vector4,Matrix4,WebGLRenderTarget} from 'three'
import {yardVector,angle} from './district.js'

// Reproject rays reflected at the paving into the same frame, assuming the
// wall is the main reflector. The result is only used where the surface is very
// close and smooth. No second scene draw, screen-space stencil, or photo map.
export function pavingTransform(camera,plate,matrix){
  const pv=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const inverse=pv.clone().invert()
  const origin=new Vector3(...yardVector(...plate.base))
  const normal=new Vector3(Math.sin(angle),0,Math.cos(angle))
  const up=new Vector3(0,1,0)
  const reflectedEye=camera.position.clone()
  reflectedEye.y=2*origin.y-camera.position.y
  const toWall=origin.sub(reflectedEye).dot(normal)
  const columns=[]
  for(const [x,y,w] of [[1,0,0],[0,1,0],[0,0,1]]){
    const q=new Vector4(x,y,0,w).applyMatrix4(inverse)
    const ray=new Vector3(q.x,q.y,q.z).addScaledVector(camera.position,-q.w).reflect(up)
    const d=ray.dot(normal)
    const point=reflectedEye.clone().multiplyScalar(d).addScaledVector(ray,toWall)
    const hit=new Vector4(point.x,point.y,point.z,d).applyMatrix4(pv)
    columns.push(hit.x,hit.y,hit.w)
  }
  return matrix.fromArray(columns)
}

// An isolated low-resolution pass keeps the real wall visible through gaps.
// Dispose the target the moment another picture is requested.
export function makeCloseLeaves(){
  const original=new Color()
  let target=null
  function draw(renderer,camera,branch,dim){
    const ratio=Math.min(.4,426/Math.max(dim.x,dim.y))
    const w=Math.max(2,Math.round(dim.x*ratio)),h=Math.max(2,Math.round(dim.y*ratio))
    if(!target)target=new WebGLRenderTarget(w,h,{generateMipmaps:true,minFilter:LinearMipmapLinearFilter})
    else target.setSize(w,h)
    renderer.getClearColor(original)
    const alpha=renderer.getClearAlpha(),previous=renderer.getRenderTarget()
    const visible=branch.visible
    try{
      branch.visible=true
      renderer.setClearColor(0,0)
      renderer.setRenderTarget(target)
      renderer.render(branch,camera)
      return target.texture
    }finally{
      branch.visible=visible
      renderer.setClearColor(original,alpha)
      renderer.setRenderTarget(previous)
    }
  }
  return {draw,release(){target?.dispose();target=null}}
}

export const plazaLight=`
  if(glare< -3.5){
    float turnAngle=noise(gl_FragCoord.xy)*6.283185;
    vec2 walk=vec2(cos(turnAngle),sin(turnAngle));
    mat2 rotate=mat2(-.73737,.67549,-.67549,-.73737);
    vec3 blur=vec3(0.),bloom=vec3(0.);
    float farFog=smoothstep(24.,143.,center);
    float polish=1.-smoothstep(.78,1.31,center);
    float opening=smoothstep(.54,.64,center)*(1.-smoothstep(3.,7.,center));
    vec3 m=pavingRay*vec3(tex*2.-1.,1.);
    vec2 reflected=m.xy/m.z*.5+.5;
    float inside=smoothstep(.0,.04,min(min(reflected.x,reflected.y),min(1.-reflected.x,1.-reflected.y)));
    vec3 returnLight=vec3(0.);
    float r=(1.02+farFog*.395+1.3*opening)/770.;
    for(int i=0;i<13;i++){
      walk=rotate*walk;
      float k=sqrt((float(i)+.41)/13.);
      vec2 off=walk*size*k;
      blur+=sqrt(texture2D(sceneColor,tex+off*r).rgb);
      bloom+=max(texture2D(sceneColor,tex+off*.014).rgb-vec3(.56),vec3(0.));
      if(polish>0.)returnLight+=texture2D(sceneColor,reflected+off*vec2(.004,.009)).rgb;
    }
    blur/=13.;blur*=blur;
    color=mix(color,blur,.82);
    color+=bloom*.006;
    float green=smoothstep(.008,.115,color.g-color.r)*(1.-smoothstep(.51,.91,color.b));
    float cool=smoothstep(14.,29.,center);
    color*=mix(vec3(1.),vec3(.969,.993,1.119),cool);
    color+=vec3(.007,.019,.022)*green;
    color+=vec3(.029,.041,.046)*cool*(1.-farFog);
    color+=vec3(.009,.014,.015)*green*smoothstep(9.,19.,center)*(1.-cool);
    color*=mix(vec3(1.),vec3(1.25,1.126,1.09),opening);
    color=mix(color,returnLight/13.*vec3(.74,.91,.96)+vec3(.045,.115,.173),polish*inside*.636);
    // Prefiltered, premultiplied coverage from real foreground geometry.
    // The background is rendered separately, so no sharp cutout leaks under
    // the edge of a soft leaf. A small ring of samples smooths the aperture.
    vec4 sprig=vec4(0.);
    for(int i=0;i<19;i++){
      walk=rotate*walk;
      vec2 dir=walk*size*sqrt((float(i)+.61)/19.)*.039;
      sprig+=textureLod(apertureImage,tex+dir,2.34);
    }
    sprig/=19.;
    color=color*(1.-sprig.a*.908)+sprig.rgb*.908;
    color+=vec3(noise(gl_FragCoord.yx)-.5)*.013;
    gl_FragColor=vec4(max(color,vec3(.0004)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }`
