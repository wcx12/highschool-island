import {Color,LinearMipmapLinearFilter,Vector3,Vector4,Matrix4,WebGLRenderTarget} from 'three'
import {yardVector,angle} from './district.js'

// The round mark appears much higher in the reflected image than on
// a level mirror. This fitted optical plane affects only this lens.
// The playable ground stays flat. These are not measured gradients.
export const pooledLight=Object.freeze({across:-.0278,along:.0732,pivot:12.1})
export function pavingFrame(camera,matrix){
  // Place the origin at the eye before reconstructing nearby paving.
  // Removing the large translation keeps shallow reflections stable.
  const local=camera.matrixWorld.clone().setPosition(0,0,0)
  return matrix.makeRotationY(-angle).multiply(local).multiply(camera.projectionMatrixInverse)
}

// Reproject rays reflected at the paving into the same frame, assuming the
// wall is the main reflector. The result is only used where the surface is very
// close and smooth. No second scene draw, screen-space stencil, or photo map.
export function pavingTransform(camera,plate,matrix,plane=null){
  const pv=new Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const inverse=pv.clone().invert()
  const origin=new Vector3(...yardVector(...plate.base))
  const normal=new Vector3(Math.sin(angle),0,Math.cos(angle))
  const up=new Vector3(0,1,0)
  const pivot=origin.clone()
  if(plane){
    const across=new Vector3(Math.cos(angle),0,-Math.sin(angle))
    up.addScaledVector(across,plane.across).addScaledVector(normal,plane.along).normalize()
    pivot.addScaledVector(normal,plane.pivot)
  }
  const reflectedEye=camera.position.clone().sub(pivot).reflect(up).add(pivot)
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
    float polish=0.;
    if(center<4.){
      vec4 floorPoint=clipToWorld*vec4(tex*2.-1.,texture2D(sceneDepth,tex).r*2.-1.,1.);
      vec3 paving=floorPoint.xyz/floorPoint.w;
      float reach=1.236*paving.x-paving.z;
      polish=(1.-smoothstep(.993,1.586,reach))*(1.-smoothstep(2.36,3.873,-paving.z));
      polish*=smoothstep(.164,.189,-paving.y);
    }
    float opening=smoothstep(.54,.64,center)*(1.-smoothstep(3.,7.,center));
    vec3 m=pavingRay*vec3(tex*2.-1.,1.);
    vec2 reflected=m.xy/m.z*.5+.5;
    float inside=smoothstep(.0,.04,min(min(reflected.x,reflected.y),min(1.-reflected.x,1.-reflected.y)));
    vec3 returnLight=vec3(0.);
    float r=(.856+farFog*.088+1.34*opening)/780.;
    for(int i=0;i<13;i++){
      walk=rotate*walk;
      float k=sqrt((float(i)+.41)/13.);
      vec2 off=walk*size*k;
      blur+=sqrt(texture2D(sceneColor,tex+off*r).rgb);
      bloom+=max(texture2D(sceneColor,tex+off*.014).rgb-vec3(.56),vec3(0.));
      if(polish>0.)returnLight+=texture2D(sceneColor,reflected+off*vec2(.00144,.00356)).rgb;
    }
    blur/=13.;blur*=blur;
    color=mix(color,blur,.713);
    color+=bloom*.006;
    float green=smoothstep(.008,.115,color.g-color.r)*(1.-smoothstep(.51,.91,color.b));
    float cool=smoothstep(14.,29.,center);
    float skyline=smoothstep(126.,178.,center)*(1.-smoothstep(329.,467.,center));
    color*=mix(vec3(1.),vec3(.969,.993,1.119),cool*(1.-.226*skyline));
    color=max(vec3(.0),color+skyline*(color-vec3(.881,.785,.748))*.228);
    color*=mix(vec3(1.),vec3(1.035,1.021,.969),smoothstep(420.,661.,center));
    color+=vec3(.007,.019,.022)*green;
    color+=vec3(.029,.041,.046)*cool*(1.-farFog);
    color+=vec3(.009,.014,.015)*green*smoothstep(9.,19.,center)*(1.-cool);
    float lowCrown=smoothstep(5.,7.,center)*(1.-smoothstep(10.77,12.,center));
    float rearCrown=smoothstep(13.64,16.59,center)*(1.-smoothstep(30.,46.,center));
    float blueFill=smoothstep(.009,.049,color.g-color.r)*(1.-smoothstep(.27,.62,color.g));
    color+=blueFill*(vec3(.026,.028,.046)*lowCrown+vec3(.017,.018,.035)*rearCrown);
    float treeline=smoothstep(65.,91.,center)*(1.-smoothstep(135.,154.,center));
    color+=vec3(.009,.049,.071)*treeline*smoothstep(.008,.054,color.g-color.r);
    color*=mix(vec3(1.),vec3(1.25,1.126,1.09),opening);
    vec3 faint=returnLight/13.*vec3(.256,.316,.372)+vec3(.164,.193,.219);
    float grout=1.-smoothstep(.466,.847,dot(color,vec3(.2126,.7152,.0722)));
    color=mix(color,max(color,vec3(.847,.856,.871)),grout*polish);
    color=mix(color,faint,polish*inside*.724);
    // Prefiltered, premultiplied coverage from real foreground geometry.
    // The background is rendered separately, so no sharp cutout leaks under
    // the edge of a soft leaf. A small ring of samples smooths the aperture.
    vec4 sprig=vec4(0.);
    for(int i=0;i<19;i++){
      walk=rotate*walk;
      vec2 dir=walk*size*sqrt((float(i)+.61)/19.)*.026;
      sprig+=textureLod(apertureImage,tex+dir,1.59);
    }
    sprig/=19.;
    float opacity=mix(.993,.806,smoothstep(.093,.427,sprig.g));
    float haze=smoothstep(.156,.376,sprig.b);
    sprig.rgb+=vec3(.012,.016,.008)*haze;
    color=color*(1.-sprig.a*opacity)+sprig.rgb*opacity;
    color+=vec3(noise(gl_FragCoord.yx)-.5)*.013;
    gl_FragColor=vec4(max(color,vec3(.0004)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }`
