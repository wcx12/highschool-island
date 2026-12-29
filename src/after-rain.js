import * as T from 'three'
import {groundAt,high,toYard,grade} from './district.js'
import {rng} from './math.js'
import {courtAxis,archDepth,archHalf} from './court-link.js'

const shelter=`
float roofShade(vec2 p){
  vec2 local=p-vec2(${courtAxis.x.toFixed(3)},${courtAxis.z.toFixed(3)});
  float depth=max(local.y-.675,-local.y-${(archDepth+.36).toFixed(3)});
  return smoothstep(-.29,.24,max(depth,abs(local.x)-${archHalf.toFixed(3)}));
}
`

const puddles=`${shelter}
varying vec3 wetPoint;
uniform float wetClock;
uniform float rainfall;
uniform float wetPlane;
uniform float mirrorReady;
uniform vec3 steps[4];
uniform mat4 wetProject;
uniform sampler2D wetImage;
float streetHash(vec2 c){
  vec3 v=fract(vec3(c.xyx)*.1031);
  v+=dot(v,v.yzx+33.33);
  return fract((v.x+v.y)*v.z);
}
float streetNoise(vec2 p){
  vec2 uv=fract(p),g=floor(p);
  uv=uv*uv*(3.-2.*uv);
  return mix(mix(streetHash(g),streetHash(g+vec2(1,0)),uv.x),
       mix(streetHash(g+vec2(0,1)),streetHash(g+vec2(1,1)),uv.x),uv.y);
}
vec2 rainRing(vec2 coord){
  vec2 cell=floor(coord),pos=fract(coord)-.5;
  float k=streetHash(cell);
  pos-=(vec2(k,streetHash(cell.yx+18.22))-.5)*.55;
  float t=fract(k*54.+wetClock*(.71+.31*k));
  float r=length(pos),d=r-.196*t;
  float w=(1.-smoothstep(.022,.046,abs(d)))*(1.-t)*smoothstep(.0,.03,t);
  return pos/(r+.0001)*w*cos(120.*d);
}
vec3 afterRain(vec3 original){
  vec2 p=wetPoint.xz;
  float dist=length(wetPoint-cameraPosition);
  float fade=(1.-smoothstep(18.,71.,dist))*roofShade(p);
  if(fade<.001)return original;
  float n=streetNoise(p*vec2(.48,.73))*.50+streetNoise(p*vec2(.97,1.29))*.27+
    streetNoise(p*2.69)*.16+streetNoise(p*6.91)*.07;
  vec2 ripple=vec2(.0);
  float crest=0.;
  float closeUp=1.-smoothstep(7.,23.,dist);
  if(closeUp>0.){
    if(rainfall>0.)ripple=(rainRing(p*1.27)+rainRing(p*1.89+5.2)*.69)*rainfall;
    for(int i=0;i<4;i++){
      float t=wetClock-steps[i].z;
      if(t>=0.&&t<1.19){
        vec2 q=p-steps[i].xy;
        float r=length(q),d=r-.54*t;
        float w=(1.-smoothstep(.01,.087,abs(d)))*(1.-t*.84);
        ripple+=q/(r+.001)*w*sin(89.*d)*1.91;
      }
    }
    ripple*=closeUp;
    crest=length(ripple);
  }
  float cover=smoothstep(.476-rainfall*.044,.593-rainfall*.044,n);
  float shine=pow(1.-abs(normalize(cameraPosition-wetPoint).y),2.);
  vec3 dark=original*mix(vec3(.617,.654,.708),vec3(.314,.355,.382),cover);
  vec3 reflected=vec3(.40,.52,.62)*(.65+.31*streetNoise(p*.54));
  if(mirrorReady>.5&&abs(wetPoint.y-wetPlane)<.18){
    vec4 samplePoint=wetProject*vec4(wetPoint,1.);
    vec2 uv=samplePoint.xy/samplePoint.w*.5+.5;
    float grain=streetNoise(p*vec2(16.,35.));
    uv+=vec2(grain-.5,streetNoise(p*21.)-.5)*vec2(.0021,.0092)+ripple*.016;
    vec2 bounds=smoothstep(vec2(0.),vec2(.047),min(uv,1.-uv));
    reflected=mix(reflected,texture2D(wetImage,clamp(uv,.001,.999)).rgb,bounds.x*bounds.y);
  }
  float weight=(.059+.448*cover)*(.68+.78*shine);
  vec3 wet=mix(dark,reflected,weight);
  wet+=vec3(.14,.19,.22)*crest*(.45+cover*.7);
  return mix(original,wet,fade);
}
`
function wetStone(surface,uniforms){
  const material=surface.clone()
  material.name='雨后的石阶'
  material.customProgramCacheKey=()=> 'wet-stone-v2'
  material.onBeforeCompile=shader=>{
    Object.assign(shader.uniforms,uniforms)
    shader.vertexShader='varying vec3 wetPoint;\n'+shader.vertexShader.replace('#include <project_vertex>',
      '#include <project_vertex>\nwetPoint=(modelMatrix*vec4(transformed,1.)).xyz;')
    shader.fragmentShader=puddles+shader.fragmentShader.replace('#include <opaque_fragment>',
      'outgoingLight=afterRain(outgoingLight);\n#include <opaque_fragment>')
  }
  return material
}
const rainVert=`${shelter}
  attribute vec3 fall;
  uniform float wetClock;
  uniform float wetPlane;
  varying float opacity;
  void main(){
    float t=wetClock;
    vec3 P=position;
    float tip=fall.y;
    vec2 area=vec2(27.,27.);
    P.xz=mod(P.xz-cameraPosition.xz+area*.5,area)-area*.5+cameraPosition.xz;
    float u=mod(P.y-t*fall.x,14.);
    P.y=u+wetPlane-.24;
    P.x+=u*.074+sin(u*.3+fall.z)*.04;
    P+=vec3(.013,.17,.003)*tip;
    vec3 rel=P-cameraPosition;
    float d=length(rel);
    opacity=(1.-smoothstep(10.,17.,d))*smoothstep(.31,1.7,d)*(.139+fall.z*.162)*(.97-tip*.76);
    if(P.y<wetPlane+4.51)opacity*=roofShade(P.xz);
    gl_Position=projectionMatrix*viewMatrix*vec4(P,1.);
  }
`
function makeStreaks(scene,uniforms,n){
  const geom=new T.BufferGeometry(),points=[],vel=[],r=rng(30195)
  for(let i=0;i<n;i++){
    const pos=[r(-13,13),r(0,14),r(-13,13)],speed=r(6.31,8.88),a=r(.28,1.16)
    points.push(...pos,...pos);vel.push(speed,0,a,speed,1,a)
  }
  geom.setAttribute('position',new T.Float32BufferAttribute(points,3))
  geom.setAttribute('fall',new T.Float32BufferAttribute(vel,3))
  const mat=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{wetClock:uniforms.wetClock,wetPlane:uniforms.wetPlane},
    vertexShader:rainVert,fragmentShader:`
      varying float opacity;
      void main(){
        gl_FragColor=vec4(.74,.85,.95,opacity);
        #include <colorspace_fragment>
      }`})
  const drops=new T.LineSegments(geom,mat)
  drops.name='屋檐外的细雨';drops.frustumCulled=false;drops.visible=false;drops.renderOrder=5
  scene.add(drops)
  return drops
}

// The virtual eye looks up through the plane. Clip away geometry below it by
// making the water plane the near boundary in the reflected camera's clip space.
export function mirrorEye(out,camera,floor){
  const reflect=new T.Matrix4().makeScale(1,-1,1)
  reflect.elements[13]=2*floor
  const flip=new T.Matrix4().makeScale(1,-1,1)
  reflect.multiply(camera.matrixWorld).multiply(flip).decompose(out.position,out.quaternion,out.scale)
  out.near=camera.near;out.far=camera.far
  out.updateMatrixWorld(true)
  const projection=out.projectionMatrix
  projection.makeScale(.76,.82,1).multiply(flip).multiply(camera.projectionMatrix).multiply(flip)
  const surface=new T.Plane(new T.Vector3(0,1,0),-floor-.044).applyMatrix4(out.matrixWorldInverse)
  const plane=new T.Vector4(...surface.normal.toArray(),surface.constant)
  const corner=new T.Vector4(Math.sign(plane.x),Math.sign(plane.y),1,1).applyMatrix4(projection.clone().invert())
  const denom=plane.dot(corner)
  if(denom<=.01||!Number.isFinite(denom))return false
  plane.multiplyScalar(2/denom)
  for(let i=0;i<4;i++)projection.elements[i*4+2]=plane.getComponent(i)-projection.elements[i*4+3]
  out.projectionMatrixInverse.copy(projection).invert()
  return true
}
export function makeRain(scene,palette){
  const paving=palette.get('paver'),surfaces=[]
  scene.traverse(o=>{
    if(o.isMesh&&o.material===paving&&o.geometry.attributes.position.count>3)surfaces.push(o)
  })
  const steps=Array.from({length:4},()=>new T.Vector3(0,0,-999))
  const params={steps:{value:steps},wetClock:{value:0},wetPlane:{value:0},rainfall:{value:0},
    mirrorReady:{value:0},wetImage:{value:null},wetProject:{value:new T.Matrix4()}}
  const wet=wetStone(paving,params)
  const streaks=makeStreaks(scene,params,palette.low?1390:3860)
  const cam=new T.PerspectiveCamera()
  let last=null,count=0,previousTime=-500,buffer=null,on=false,phase=0,extraCalls=0,extraFaces=0
  const here=new T.Vector3(),dir=new T.Vector3(),cached=new T.Vector3(),oldDir=new T.Vector3()
  function reset(){
    buffer?.dispose()
    buffer=null
    params.wetImage.value=null
    params.mirrorReady.value=0
    previousTime=-500
    last=null
    for(const step of steps)step.z=-999
  }
  function clear(){
    if(!on)return
    for(const mesh of surfaces)mesh.material=paving
    streaks.visible=false
    reset();on=false
  }
  function apply(renderer,camera,walker,sky,time,quiet,saving,detail,shortEdge){
    const falling=sky==='shower'
    if(!falling&&sky!=='rain'){clear();return}
    const p=walker.position
    const floor=grade(toYard(p.x,p.z).v)
    const y=groundAt(p.x,p.z)
    params.wetClock.value=quiet?0:time
    params.wetPlane.value=floor
    params.rainfall.value=quiet?0:falling?1:.089
    if(!quiet&&(!last||Math.hypot(p.x-last.x,p.z-last.z)>.674)){
      if(last)steps[count++%4].set(p.x,p.z,time)
      last=p
    }
    if(quiet)for(const step of steps)step.z=-999
    params.mirrorReady.value=0
    const enabled=!saving&&!palette.low&&Math.abs(y-floor)<.19&&camera.position.y>floor+.34&&
      (floor===0||floor===high)&&walker.mode!=='above'
    if(enabled){
      camera.getWorldDirection(dir)
      here.copy(camera.position)
      const canvas=renderer.domElement,ratio=Math.min(.67,827/Math.max(canvas.width,canvas.height))
      const w=Math.max(4,Math.round(canvas.width*ratio)),h=Math.max(4,Math.round(canvas.height*ratio))
      if(!buffer||buffer.width!==w||buffer.height!==h){
        buffer?.dispose()
        buffer=new T.WebGLRenderTarget(w,h)
        params.wetImage.value=buffer.texture
        previousTime=-500
      }
      const elapsed=time-previousTime
      const shifted=dir.dot(oldDir)<.99954||here.distanceToSquared(cached)>.048
      const abrupt=dir.dot(oldDir)<.9877||here.distanceToSquared(cached)>1.056
      let valid=true
      // Texture coordinates are reprojected into the last image. A wider
      // field lets slow camera motion reuse the same reflection across frames.
      if(elapsed>.156||elapsed<0||abrupt||shifted&&elapsed>.047){
        valid=mirrorEye(cam,camera,floor)
        if(valid){
          for(const mesh of surfaces)mesh.material=paving
          streaks.visible=false
          const prior=renderer.getRenderTarget()
          const pending=renderer.shadowMap.needsUpdate
          renderer.shadowMap.needsUpdate=false
          try{
            renderer.setRenderTarget(buffer)
            detail?.(camera,shortEdge,cam,renderer.shadowMap)
            renderer.render(scene,cam)
            params.wetProject.value.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse)
            extraCalls+=renderer.info.render.calls
            extraFaces+=renderer.info.render.triangles
            previousTime=time;cached.copy(here);oldDir.copy(dir);phase++
          }finally{
            renderer.setRenderTarget(prior)
            if(pending)renderer.shadowMap.needsUpdate=true
          }
        }
      }
      params.mirrorReady.value=Number(valid)
    }
    if(!enabled&&buffer&&(saving||palette.low)){
      buffer.dispose();buffer=null;params.wetImage.value=null
    }
    streaks.visible=falling&&!quiet
    for(const mesh of surfaces)mesh.material=wet
    on=true
  }
  return {apply,clear,dispose(){clear();wet.dispose();streaks.geometry.dispose();streaks.material.dispose()},
    info(){return {on,drops:streaks.visible,reflected:!!params.mirrorReady.value,updates:phase,steps:count,extraCalls,extraFaces}}}
}
