import * as T from 'three'
// Static telephoto view. Depth is rendered from the same walkable scene, never a photo plate.
const vertex=`
varying vec2 tex;
void main() {
  tex=uv;
  gl_Position=vec4(position.xy,0.,1.);
}`
const fragment=`
uniform sampler2D sceneColor,sceneDepth;
uniform vec2 pixel,focus;
uniform float nearClip,farClip,frameScale,glare;
uniform vec2 flare;
varying vec2 tex;
float depth(vec2 p){
  float z=texture2D(sceneDepth,p).r;
  return nearClip*farClip/(farClip-z*(farClip-nearClip));
}
float coc(float d){
  return clamp(abs(1./max(.7,d)-1./focus.x)*focus.y-1.,0.,20.);
}
float noise(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
void main(){
  float center=depth(tex);
  float radius=coc(center);
  vec3 color=texture2D(sceneColor,tex).rgb;
  vec2 size=pixel/pixel.y*frameScale;
  if(radius>.27){
    vec3 sum=color;
    float weight=1.;
    float j=noise(gl_FragCoord.xy)*6.28319;
    vec2 stepDir=vec2(cos(j),sin(j));
    mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
    for(int i=0;i<28;i++){
      float r=sqrt((float(i)+.54)/28.)*radius;
      vec2 sampleAt=tex+stepDir*r*size/1080.;
      stepDir=turn*stepDir;
      float d=depth(sampleAt);
      float layer=smoothstep(r-.4,r+1.3,coc(d));
      float near=1.-smoothstep(5.,9.6,center);
      float w=mix(.14+.86*layer,1.,near);
      vec3 c=texture2D(sceneColor,sampleAt).rgb;
      w*=1.+.36*max(c.g-.41,0.);
      sum+=w*c;
      weight+=w;
    }
    color=mix(color,sum/weight,smoothstep(.15,1.44,radius));
  }
  // A small bloom from the light gap in the canopy. Aspect comes from the actual buffer.
  vec2 q=(tex-flare)/size;
  float d=length(q);
  if(glare>.5){
    // Veiling glare and two broad lens reflections in the backlit courtyard.
    vec2 ref=(.5-flare)/size;
    vec2 g=q-ref*.818;
    vec2 h=q-ref*.64;
    color*=vec3(.879,.915,.954);
    float leaf=1.-smoothstep(16.,47.,center);
    color=mix(color,color*vec3(1.5,1.37,.31),leaf);
    color+=vec3(.96,.89,.314)*(.402*exp(-d*6.8)+.034*exp(-d*d*3.84));
    color+=vec3(.419,.534,.714)*.94*exp(-dot(h,h)*27.);
    color+=vec3(.98,.874,.348)*.274*exp(-dot(g,g)*169.);
    color+=vec3(.106,.148,.226)*exp(-dot(q-ref*.367,q-ref*.367)*59.);
  }else{
    color+=vec3(1.12,1.094,.97)*(.892*exp(-d*9.4)+.58*exp(-d*23.));
    color+=vec3(.64,.64,.38)*.145*exp(-abs(q.y)*235.)*exp(-abs(q.x)*3.8);
    float sky=smoothstep(.56,.966,(tex.y-.5)/frameScale+.5)*smoothstep(10.,15.,center);
    color+=sky*vec3(.16,.229,.087);
    color=vec3(.002,.002,.004)+color*vec3(1.018,1.047,1.067);
  }
  color+=.013*(noise(gl_FragCoord.yx)-.5);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export function makePortraitLens(){
  const dim=new T.Vector2(),source=new T.Vector3()
  const uniforms={
    sceneColor:{value:null},sceneDepth:{value:null},nearClip:{value:.055},farClip:{value:740},frameScale:{value:1},glare:{value:0},
    pixel:{value:new T.Vector2()},focus:{value:new T.Vector2(10.2,72)},flare:{value:new T.Vector2(.4,.96)}
  }
  const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
    uniforms,depthTest:false,depthWrite:false})
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
  mesh.frustumCulled=false
  const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
  screen.add(mesh)
  let target=null
  function draw(renderer,scene,camera,plate){
    renderer.getDrawingBufferSize(dim)
    if(!target){
      target=new T.WebGLRenderTarget(dim.x,dim.y,{
        format:T.RGBAFormat,type:T.UnsignedByteType,
        colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(dim.x,dim.y,T.UnsignedIntType)
      })
      uniforms.sceneColor.value=target.texture
      uniforms.sceneDepth.value=target.depthTexture
    }else target.setSize(dim.x,dim.y)
    uniforms.pixel.value.set(1/dim.x,1/dim.y)
    uniforms.glare.value=plate.lens==='glare'?1:0
    if(uniforms.glare.value)uniforms.focus.value.set(53,37)
    else uniforms.focus.value.set(10.2,72)
    uniforms.frameScale.value=Math.min(1,dim.x/dim.y*plate.camera.height/plate.camera.width)
    uniforms.nearClip.value=camera.near
    uniforms.farClip.value=camera.far
    if(plate.glow){
      source.fromArray(plate.glow).project(camera)
      uniforms.flare.value.set(.5+.5*source.x,.5+.5*source.y)
    }
    const wasAuto=renderer.info.autoReset
    renderer.info.autoReset=false
    renderer.info.reset()
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      renderer.setRenderTarget(null)
      renderer.render(screen,eye)
    }finally{
      renderer.setRenderTarget(null)
      renderer.info.autoReset=wasAuto
    }
  }
  function release(){
    target?.dispose()
    target=null
    uniforms.sceneColor.value=uniforms.sceneDepth.value=null
  }
  return {draw,release,dispose(){release();material.dispose();mesh.geometry.dispose()}}
}
