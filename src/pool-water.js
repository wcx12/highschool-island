import * as T from 'three'
import pool from './pool.json' with {type:'json'}

const d=pool.dim
const vertexShader=`
  varying vec3 pond;
  varying vec4 clip;
  void main(){
    vec4 P=modelMatrix*vec4(position,1.);
    pond=P.xyz;
    clip=projectionMatrix*viewMatrix*P;
    gl_Position=clip;
  }
`
const fragmentShader=`
  varying vec3 pond;
  varying vec4 clip;
  uniform sampler2D mirrorImage;
  uniform float time;
  uniform float nearWake;
  uniform vec3 drops[6];
  float line(float d,float width){
    float aa=max(.001,min(.24,.56*fwidth(d)));
    return 1.-smoothstep(width-aa,width+aa,abs(d));
  }
  float band(float t,float scale){
    float dd=abs(fract(t)-.5);
    float aa=clamp(fwidth(t)*.46,.004,.46);
    return (1.-smoothstep(scale-aa,scale+aa,dd))*(1.-smoothstep(.42,1.,aa*2.));
  }
  void main(){
    vec3 ray=pond-cameraPosition;
    vec2 p=pond.xz;
    vec2 wave=.42*vec2(
      sin(p.x*21.+p.y*4.3+time*2.9)+.42*sin(p.y*38.+time*1.4),
      cos(p.y*27.-p.x*6.9-time*1.7)+.34*cos(p.y*43.+p.x*39.+time*3.2)
    );
    wave+=.34*vec2(cos(p.y*9.+sin(p.x*7.)+time*1.42),sin(p.x*8.65-p.y*6.05-time));
    float rim=0.;
    for(int i=0;i<6;i++){
      vec2 delta=p-drops[i].xy;
      float t=time-drops[i].z;
      float r=length(delta);
      float k=r-1.93*t;
      float strength=smoothstep(0.,.09,t)*(1.-smoothstep(.42,3.7,t))*exp(-1.6*abs(k));
      wave+=strength*delta/(.1+r)*2.6*sin(k*16.);
      rim+=strength*(.5+.5*cos(k*16.));
    }
    float strip=6.25-abs(p.x);
    float edge=clamp(strip*5.+1.,0.,1.);
    float cosine=clamp(-normalize(ray).y,0.,1.);
    vec2 q=p+wave*.007+ray.xz*${d.tdep.toFixed(5)}/max(.001,cameraPosition.y);
    float across=q.x-2.5*floor(q.x/2.5+.5);
    float lane=line(across,.124);
    float ends=abs(abs(q.y+${(d.length*.5).toFixed(5)})-${(d.length*.5-d.tbar).toFixed(5)});
    float flag=line(ends,.117)*line(across,.524);
    lane*=smoothstep(-.055,.026,min(-q.y-${d.tbar.toFixed(5)},q.y+${(d.length-d.tbar).toFixed(5)}));
    lane=max(lane,flag);
    vec3 tiles=mix(vec3(.277,.718,.793),vec3(.009,.035,.149),lane);
    float grout=max(band(q.x*7.+.5,.016),band(q.y*7.+.5,.016));
    tiles=mix(tiles,vec3(.69,.84,.93),grout*(.084+lane*.24));
    float deep=1.-smoothstep(0.,.38,min(${(6.25+d.space).toFixed(4)}-abs(p.x),min(-p.y,p.y+${d.length.toFixed(4)})));
    tiles*=.94-.19*deep+.034*sin(p.x*.94+p.y*.86+time*.34);
    tiles*=1.-.25*band((p.x-1.25-.087)/2.5+.5,.019);
    vec2 uv=clip.xy/clip.w*vec2(.475,-.475)+.5;
    uv+=wave*(.0021+.0085*cosine)*nearWake;
    vec3 bounce=texture2D(mirrorImage,clamp(uv,.001,.999)).rgb;
    float shine=smoothstep(.75,.99,min(min(bounce.r,bounce.g),bounce.b));
    float blend=.062+.29*pow(1.-cosine,3.1);
    vec3 col=mix(tiles,bounce,blend);
    col+=vec3(1.,1.,.967)*shine*.85;
    col+=vec3(.61,.89,.94)*rim*.47;
    col*=.929+.071*edge;
    gl_FragColor=vec4(col,1.);
    #include <colorspace_fragment>
  }
`

// In a static shot or a tap-only game one mirrored frame is enough. Animated
// normals reuse the image. Reallocate only on a camera or canvas size change.
export function makePoolWater(scene,floats,low,boat){
  const drops=Array.from({length:6},()=>new T.Vector3(0,0,-10000))
  let n=0,buffer=null,previous='',snapshot=false
  const uniforms={mirrorImage:{value:null},drops:{value:drops},time:{value:0},nearWake:{value:.73}}
  const material=new T.ShaderMaterial({uniforms,vertexShader,fragmentShader})
  const surface=new T.Mesh(new T.PlaneGeometry(12.5+2*d.space,d.length),material)
  surface.rotation.x=-Math.PI/2
  surface.position.z=-d.length*.5
  surface.name='池水和灯影';scene.add(surface)
  const reflected=new T.PerspectiveCamera(),flip=new T.Matrix4().makeScale(1,-1,1)
  const inset=new T.Matrix4().makeScale(.95,.95,1),tmp=new T.Matrix4()
  function release(){
    buffer?.dispose();buffer=null;previous=''
    uniforms.mirrorImage.value=null
  }
  function draw(renderer,camera,time=0,still=false){
    camera.updateMatrixWorld(true)
    if(still!==snapshot){
      for(const v of drops)v.z=-10000
      snapshot=still
    }
    uniforms.time.value=time
    uniforms.nearWake.value=still?.78:1.71
    boat.visible=!still
    const canvas=renderer.domElement,ratio=Math.min(still?1.34:.78,(low?788:still?1746:1198)/Math.max(canvas.width,canvas.height))
    const w=Math.max(4,Math.round(canvas.width*ratio)),h=Math.max(4,Math.round(canvas.height*ratio))
    if(!buffer||w!==buffer.width||h!==buffer.height){
      release()
      buffer=new T.WebGLRenderTarget(w,h,{depthBuffer:true})
      uniforms.mirrorImage.value=buffer.texture
    }
    const key=camera.matrixWorld.elements.join(',')+'|'+camera.projectionMatrix.elements.join(',')
    if(previous!==key){
      tmp.copy(flip).multiply(camera.matrixWorld).multiply(flip)
      tmp.decompose(reflected.position,reflected.quaternion,reflected.scale)
      reflected.near=camera.near;reflected.far=camera.far
      reflected.projectionMatrix.copy(inset).multiply(flip).multiply(camera.projectionMatrix).multiply(flip)
      reflected.projectionMatrixInverse.copy(reflected.projectionMatrix).invert()
      reflected.updateMatrixWorld(true)
      const prior=renderer.getRenderTarget()
      surface.visible=floats.visible=boat.visible=false
      try{
        renderer.setRenderTarget(buffer)
        renderer.render(scene,reflected)
        previous=key
      }finally{
        surface.visible=floats.visible=true
        boat.visible=!still
        renderer.setRenderTarget(prior)
      }
    }
    renderer.render(scene,camera)
  }
  function splash(x,z,t){drops[n++%drops.length].set(x,z,t)}
  return {draw,release,splash,material,clearWake(){for(const v of drops)v.z=-10000}}
}
