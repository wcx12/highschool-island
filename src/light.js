import * as T from 'three'
import {albumSky} from './album-light.js'
import {courtSun} from './jingyuan-weather.js'
import {fieldSkyGLSL} from './field-sky.js'
import {nightSkyGLSL} from './night-sky.js'
import {clamp} from './math.js'

// Distant haze, sky gradient and a sparse, procedurally lit cloud layer.
const skyVert=`
varying vec3 ray;
void main(){
  ray=position;
  vec4 clip=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);
  gl_Position=clip.xyww;
}`
const skyFrag=`
varying vec3 ray;
uniform vec3 zenith, horizon, sun, glow;
uniform float cloudiness, time, stars, embers, fair, fieldDay;
uniform vec2 skyEast;
float hash21(vec2 p){
  vec3 p3=fract(vec3(p.xyx)*.1031);
  p3+=dot(p3,p3.yzx+33.33);
  return fract((p3.x+p3.y)*p3.z);
}
float noise(vec2 p){
  vec2 i=floor(p), f=fract(p);
  vec2 u=f*f*(3.-2.*f);
  return mix(mix(hash21(i),hash21(i+vec2(1.,0.)),u.x),
             mix(hash21(i+vec2(0.,1.)),hash21(i+vec2(1.)),u.x),u.y);
}
float vapour(vec2 p){
  mat2 m=mat2(.8,.6,-.6,.8);
  float v=.55*noise(p);
  p=m*p*2.07+9.;v+=.255*noise(p);
  p=m*p*2.21-1.;v+=.123*noise(p);
  p=m*p*2.16+4.;v+=.066*noise(p);
  p=m*p*2.24+5.;v+=.033*noise(p);
  return v;
}
${nightSkyGLSL}
${fieldSkyGLSL}
${albumSky}
void main(){
  vec3 d=normalize(ray);
  float y=max(d.y,0.);
  float day=1.-stars;
  vec3 c=mix(horizon,zenith,pow(smoothstep(-.04,.7,y),.48));
  float rd=max(0.,dot(d,sun));
  c+=glow*(pow(rd,7.)*.19+pow(rd,90.)*.23+pow(rd,1800.)*.75+smoothstep(.99979,.99991,rd)*2.);
  if(d.y>0.001&&abs(fieldDay)>.5){
    c=stadiumSky(d,fieldDay);
  }else if(d.y>0.001&&fair>1.5){
    c=albumClouds(d);
  }else if(d.y>0.001){
    vec2 uv=d.xz/(d.y+.075)*vec2(1.8,2.35);
    uv+=time*vec2(.006,.002);
    float f=vapour(uv);
    float clouds=smoothstep(.71-cloudiness*.3,.88-cloudiness*.28,f)*smoothstep(.015,.19,y);
    if(fair>.5){
      // Aim the fair-weather clouds in the gate's local sky, so the
      // whole district can turn without turning them out of the frame.
      vec2 v=vec2(dot(d.xz,skyEast),dot(d.xz,vec2(-skyEast.y,skyEast.x)));
      vec2 local=v/(d.y+.09)*vec2(1.9,2.4)+time*vec2(.006,.002);
      float flake=vapour(local*3.1+2.79);
      float billow=vapour(local*7.8-3.68);
      float a=dot(v,vec2(.883,-.469)),b=dot(v,vec2(.845,.535));
      float west=min(length(vec2((a+.074)*14.7,(y-.488)*43.6)),
                     length(vec2((a-.055)*10.7,(y-.476-.051*a)*33.2)));
      float east=min(length(vec2((b+.057)*13.1,(y-.487+.055*b)*22.9)),
                     length(vec2((b-.068)*9.7,(y-.479+.23*b)*16.2)));
      float edge=min(west,east)+(.527-flake)*1.56+(.54-billow)*.92;
      f=.8*flake+.2*billow;
      clouds=(1.-smoothstep(.51,1.19,edge))*(.36+.6*f)*smoothstep(.14,.32,-v.y);
      if(west>east)clouds*=.75;
    }else if(fair<-.5){
      // Inward looking sky has a deeper blue on the right.
      float drift=-dot(d.xz,skyEast);
      float across=smoothstep(-.016,.291,drift);
      c=mix(horizon,zenith,smoothstep(.092,.707,y));
      c*=mix(vec3(1.),vec3(.39,.648,.873),across*smoothstep(.12,.7,y));
      c*=mix(vec3(1.),vec3(.674,.843,.878),smoothstep(.66,.82,-drift)*smoothstep(.31,.62,y));
    }
    vec3 skyCloud=mix(horizon*.84,vec3(.99,.991,1.),day*.78)+.18*glow*pow(rd,4.);
    skyCloud*=1.-.16*smoothstep(.7,.93,f);
    c=mix(c,skyCloud,min(1.,clouds*(.64+.22*day)));
  }
  if(stars>.12)c=oldSky(d,c,embers);
  gl_FragColor=vec4(c,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export const SKIES={
  planeDay:{label:'梧桐 · 薄雾',zenith:'#fffffc',horizon:'#ffffff',sky:'#f2f7ff',ground:'#e1e8dd',ambient:3.12,beam:'#fff6de',brightness:1.61,glow:'#fffcf7',sun:[-.54,1.06,-.482],mist:'#f6fbf9',density:.00669,cloud:.12,stars:0},
  lamps:{label:'校门 · 灯影',zenith:'#ffffff',horizon:'#f3fafd',sky:'#f6faff',ground:'#fcefe3',ambient:3.59,beam:'#fffbf6',brightness:1.39,glow:'#fbfcff',sun:[-.399,.864,.84],mist:'#e9f3fb',density:.00322,cloud:.48,stars:0},
  lateSun:{label:'至善楼 · 斜阳',zenith:'#a2b7d0',horizon:'#f0f0f4',sky:'#edf2ff',ground:'#ffefe3',ambient:1.66,beam:'#ffe6c7',brightness:3.71,glow:'#fff8ed',sun:[.92986,.34535,-.12685],mist:'#d7dafa',density:.00305,cloud:-.71,stars:0},
  ceremony:{label:'树前 · 午间',zenith:'#718eb9',horizon:'#deeafd',sky:'#ecf3ff',ground:'#e0eaf9',ambient:2.82,beam:'#fffefa',brightness:3.41,glow:'#fffbd8',sun:[-.705,1,.335],mist:'#d3e1f9',density:.00215,cloud:.09,stars:0},
  displayDay:{label:'广场 · 云下',zenith:'#ffffff',horizon:'#faffff',sky:'#e4f5ff',ground:'#e4e6e6',ambient:3.62,beam:'#fff9df',brightness:1.95,glow:'#fbf8f4',sun:[-.51,1.06,.29],mist:'#eff7ff',density:.0046,cloud:.3,stars:0},
  drizzle:{label:'树下 · 雨后',zenith:'#ffffff',horizon:'#ffffff',sky:'#d9f5ff',ground:'#e4edfc',ambient:3.04,beam:'#ffffff',brightness:.64,glow:'#ffffff',sun:[-.76,1.16,.36],mist:'#dcf7ff',density:.0039,cloud:.27,stars:0},
  highGarden:{label:'楼前 · 俯望',zenith:'#b2d3ff',horizon:'#e0fffa',sky:'#d3e9ff',ground:'#e7d4c3',ambient:1.22,beam:'#fff8d7',brightness:3.97,glow:'#fffde8',sun:[-.684,.65,-.974],mist:'#c5fff0',density:.00293,cloud:.31,stars:0},
  curveDay:{label:'弯道 · 树荫',dial:'#dfcb93',zenith:'#436e98',horizon:'#d1e1ea',sky:'#b6cefd',ground:'#e5c9ba',ambient:.459,beam:'#fff2d8',brightness:4.17,glow:'#f4fcff',sun:[-.784,.566,-.126],mist:'#a2bbce',density:.00105,cloud:.408,stars:0},
  trackDay:{label:'直道 · 斜阳',zenith:'#a5bbd6',horizon:'#f3e6d7',sky:'#cce2fa',ground:'#e2bc8f',ambient:.215,beam:'#fff1ce',brightness:5.2,glow:'#ffe5c1',sun:[.934,1.385,.27],mist:'#f1e0d7',density:.00123,cloud:.16,stars:0},
  noir:{label:'冬夜自习',zenith:'#161125',horizon:'#583342',sky:'#9a90cf',ground:'#9c677e',ambient:.307,beam:'#d87962',brightness:.096,glow:'#c07460',sun:[-.47,.31,-.58],mist:'#492e38',density:.0051,cloud:.04,stars:1},
  oldLibrary:{label:'书窗 · 秋晨',zenith:'#bccdd7',horizon:'#f8f7ee',sky:'#fff1d6',ground:'#f2c08b',ambient:1.052,beam:'#fff2da',brightness:4.5,glow:'#fffee1',sun:[-.227,.941,1],mist:'#fbe6d5',density:.00247,cloud:-.24,stars:0},
  porch:{label:'知行 · 午间',zenith:'#8ab1cf',horizon:'#fbf2ec',sky:'#e1eafc',ground:'#e3d4cc',ambient:2.673,beam:'#fff8ed',brightness:3.27,glow:'#ffeacf',sun:[.93,.94,-.16],mist:'#dfe6ef',density:.0014,cloud:.22,stars:0},
  album:{label:'旧相册 · 放晴',zenith:'#4babe5',horizon:'#d2ebf8',sky:'#ecf6fb',ground:'#f5dcc4',ambient:2.072,beam:'#fff5e2',brightness:3.52,glow:'#fff6de',sun:[.724,.936,1.13],mist:'#ffeed8',density:.003,cloud:.41,stars:0},
  sunLibrary:{label:'书窗 · 晴天',zenith:'#739bc2',horizon:'#faf0e6',sky:'#d9d7d3',ground:'#ffddbd',ambient:1.072,beam:'#fff6ec',brightness:4.23,glow:'#ffeece',sun:[-.646,1.29,1],mist:'#dde5f4',density:.0033,cloud:.2,stars:0},
  haze:{label:'晴天 · 树梢',zenith:'#efeff0',horizon:'#ffffff',sky:'#f1f5ff',ground:'#f6f4f0',ambient:2.89,beam:'#fffde1',brightness:3.45,glow:'#ffffe7',sun:[-.79,.83,-.42],mist:'#ecf2fa',density:.0066,cloud:.18,stars:0},
  square:{label:'庭院 · 下午',zenith:'#8baddb',horizon:'#eff7fe',sky:'#f1f6ff',ground:'#ebe6e5',ambient:1.723,beam:'#fff3df',brightness:2.68,glow:'#ffe9ba',sun:courtSun,mist:'#d5e2f1',density:.00287,cloud:.206,stars:0},
  grove:{label:'树隙 · 午后',zenith:'#7cb2e5',horizon:'#fffaee',sky:'#e3f2ff',ground:'#ffe5c8',ambient:2.63,beam:'#fff8ce',brightness:4.54,glow:'#fffce3',sun:[-.12,1.21,.8],mist:'#c9daed',density:.0048,cloud:.12,stars:0},
  garden:{label:'亭前 · 绿荫',zenith:'#b8d9f2',horizon:'#f8f6ed',sky:'#f1f4ff',ground:'#ffeade',ambient:2.91,beam:'#fffae7',brightness:3.43,glow:'#fffcd9',sun:[.79,.953,.85],mist:'#e7f6fa',density:.0036,cloud:.27,stars:0},
  reverse:{label:'北区路 · 回望',zenith:'#8cbde4',horizon:'#dbe2eb',sky:'#e0ebfb',ground:'#dec5a8',ambient:1.62,beam:'#ffe5ca',brightness:3.27,glow:'#ffeacc',sun:[-.33,.873,-.79],mist:'#bde1f3',density:.00464,cloud:-.42,stars:0},
  plaza:{label:'广场 · 雨歇',zenith:'#f9f9f6',horizon:'#fffffe',sky:'#e3f1fc',ground:'#eadfd9',ambient:3.53,beam:'#ffffee',brightness:1.53,glow:'#fefefe',sun:[.37,1.09,.42],mist:'#fffefc',density:.00386,cloud:-.03,stars:0},
  autumn:{label:'长廊 · 秋',zenith:'#f7f7f8',horizon:'#fcfcfc',sky:'#fffbff',ground:'#f5eee2',ambient:3.27,beam:'#fff6ed',brightness:1.68,glow:'#fff8ea',sun:[.51,.9,.789],mist:'#f8f4ff',density:.00718,cloud:.28,stars:0},
  sun:{label:'蓝天下课',zenith:'#498fef',horizon:'#d3edff',sky:'#d9e8ff',ground:'#edd4b9',ambient:1.65,beam:'#fff0d5',brightness:2.12,glow:'#ffe4ba',sun:[.6,.89,.82],mist:'#cddeed',density:.00317,cloud:.19,stars:0},
  gate:{label:'校门 · 日光',zenith:'#579ffa',horizon:'#b4e1ff',sky:'#c5dbff',ground:'#e0d8d5',ambient:1.13,beam:'#fff7e8',brightness:3.79,glow:'#ffebcd',sun:[-.81,.69,1.03],mist:'#9ab4d3',density:.00109,cloud:.08,stars:0},
  bodhi:{label:'树下 · 晴',zenith:'#abd7ff',horizon:'#fffdfb',sky:'#dbe7ff',ground:'#ffeadb',ambient:2.06,beam:'#fff2d1',brightness:4.03,glow:'#ffedd4',sun:[1.23,.85,.68],mist:'#e0e9f7',density:.0037,cloud:.42,stars:0},
  gold:{label:'晚自习前',zenith:'#6b93ca',horizon:'#ffdbb4',sky:'#ccd9fc',ground:'#f5bd9c',ambient:1.55,beam:'#ffd09c',brightness:2.68,glow:'#ffd69e',sun:[-.85,.46,.74],mist:'#ffdecc',density:.00335,cloud:.39,stars:0},
  blue:{label:'钟楼亮了',zenith:'#172447',horizon:'#b18b9e',sky:'#9aaff2',ground:'#a48c92',ambient:1.03,beam:'#f3b494',brightness:.19,glow:'#dba8a1',sun:[-.8,.065,-.5],mist:'#495e89',density:.0041,cloud:.2,stars:.8},
  shower:{label:'黄花园小雨',zenith:'#5f7783',horizon:'#a5bac1',sky:'#d5e3ef',ground:'#c0c9d4',ambient:2.34,beam:'#f8f6f4',brightness:.24,glow:'#d2dce8',sun:[.49,.81,.24],mist:'#a5bac1',density:.0083,cloud:.97,stars:0},
  rain:{label:'雨过山城',zenith:'#88a3b7',horizon:'#d5e4e3',sky:'#e1ecfa',ground:'#c4c9d0',ambient:2.2,beam:'#fff6ec',brightness:.32,glow:'#d3e1f0',sun:[.45,.88,.25],mist:'#cad6de',density:.0052,cloud:.95,stars:0}
}
export function makeLight(scene,renderer,palette,tier='high'){
  const uniforms={}
  for(const name of ['zenith','horizon','glow'])uniforms[name]={value:new T.Color()}
  uniforms.sun={value:new T.Vector3()}
  uniforms.skyEast={value:new T.Vector2()}
  for(const name of ['cloudiness','time','stars','embers','fair','fieldDay'])uniforms[name]={value:0}
  const sky=new T.Mesh(new T.SphereGeometry(1,36,18),new T.ShaderMaterial({
    uniforms,vertexShader:skyVert,fragmentShader:skyFrag,side:T.BackSide,depthTest:false,depthWrite:false
  }))
  sky.frustumCulled=false;sky.renderOrder=-999
  scene.add(sky)
  scene.fog=new T.FogExp2()
  const hemi=new T.HemisphereLight(),sun=new T.DirectionalLight()
  const shadow=sun.shadow
  scene.add(hemi,sun,sun.target)
  const size=tier==='high'?3072:tier==='mid'?1536:1024
  renderer.shadowMap.enabled=true
  renderer.shadowMap.type=T.PCFSoftShadowMap
  renderer.shadowMap.autoUpdate=false
  sun.castShadow=true
  shadow.mapSize.set(size,size)
  shadow.bias=-.00016
  shadow.normalBias=.039
  const target=new T.Vector3(0,4,-100),dir=new T.Vector3()
  let radius=120
  function focus(x,y,z,r=58,force=false){
    if(!force && Math.abs(x-target.x)<r*.22 && Math.abs(z-target.z)<r*.22 && radius===r)return
    radius=r
    target.set(x,y,z)
    Object.assign(shadow.camera,{left:-r,right:r,bottom:-r,top:r,near:3,far:420})
    shadow.camera.updateProjectionMatrix()
    sun.target.position.copy(target)
    sun.position.copy(target).addScaledVector(dir,194)
    // Make the current caster volume available before the colour pass.
    sun.updateMatrixWorld(true)
    sun.target.updateMatrixWorld(true)
    shadow.updateMatrices(sun)
    renderer.shadowMap.needsUpdate=true
  }
  let mode='',rotation=0
  function set(name,turn=0){
    if(name===mode&&rotation===turn)return
    mode=name;rotation=turn
    const s=SKIES[name]||SKIES.sun
    for(const key of ['zenith','horizon','glow'])uniforms[key].value.set(s[key])
    dir.fromArray(s.sun).normalize().applyAxisAngle(new T.Vector3(0,1,0),turn)
    uniforms.sun.value.copy(dir)
    uniforms.cloudiness.value=s.cloud
    uniforms.fieldDay.value=name==='curveDay'?1:name==='trackDay'?-1:0
    if(palette.leafBacklight)palette.leafBacklight.value=name==='curveDay'?(s.backlight??1.421):name==='haze'?3.16:0
    if(palette.dialContrast)palette.dialContrast.value=name==='curveDay'?1:0
    uniforms.fair.value=name==='album'?2:name==='gate'?1:name==='reverse'?-1:0
    uniforms.skyEast.value.set(Math.cos(turn),-Math.sin(turn))
    uniforms.stars.value=s.stars
    uniforms.embers.value=name==='noir'?1:.27
    hemi.color.set(s.sky)
    hemi.groundColor.set(s.ground)
    hemi.intensity=s.ambient
    sun.color.set(s.beam)
    sun.intensity=s.brightness
    scene.fog.color.set(s.mist)
    scene.fog.density=s.density
    scene.background=new T.Color(s.horizon)
    // Diffuse exposure for the unlit clock illustration. Reset on return to play.
    if(palette.store.has('faceted-clock'))palette.get('faceted-clock').color.set(s.dial||'#ffffff')
    if(palette.store.has('raised')){
      const metal=palette.get('raised').color
      if(name==='lamps')metal.setRGB(.896,1.408,1.393)
      else metal.setRGB(1,1,1)
    }
    if(palette.store.has('shaded-clock')){
      const glass=palette.get('terrace-glass')
      glass.emissive.set(name==='drizzle'?'#8294a6':name==='bodhi'?'#73725a':name==='lateSun'?'#16181a':'#121925')
      glass.color.set(name==='lateSun'?'#afb1aa':name==='noir'?'#69656a':'#fcffff')
      palette.get('tower-slate').color.set(name==='curveDay'?'#857563':name==='drizzle'?'#cce5ff':name==='lateSun'?'#fafbff':'#fcfdff')
      // These glass panels face the track and catch the sky on the backlit side.
      // Sunlit limewash and reflected skylight. The warmer grazing light in the
      // backlit photographs differs from the blue bounce in the 2023 tree view.
      const white=name==='bodhi'?[.894,.965,1.225]:name==='lateSun'?[3.93,2.85,2.01]:
        name==='highGarden'?[5.16,3.81,2.17]:name==='ceremony'?[1.441,1.16,.83]:[1.83,1.27,.774]
      if(palette.store.has('limewash'))palette.get('limewash').color.setRGB(...white)
      palette.get('spray-leaf').alphaTest=name==='lateSun'?.63:name==='highGarden'?.42:.34
      palette.get('shaded-clock').color.set(name==='lateSun'?'#e7e9e2':name==='curveDay'?'#9d966c':s.dial||'#ffffff')
      palette.get('tower-glass').emissive.set(name==='lateSun'?'#5083ad':name==='curveDay'?'#334455':'#101724')
      palette.get('hall-window-panes').emissive.set(name==='noir'?'#040406':name==='blue'?'#110d0e':'#0b1115')
    }
    if(palette.store.has('book-glass')){
      const wash=palette.get('book-wash')
      wash.visible=name==='blue'||name==='gold'
      wash.opacity=name==='blue'?.58:.097
      const reflection=palette.get('book-glass')
      const early=name==='oldLibrary'
      reflection.map.offset.y=early?.5:0
      reflection.emissive.set(name==='noir'?'#0d0c0a':name==='blue'?'#485565':early?'#c9c7b6':'#919ead')
      reflection.color.set(early?'#ecded6':'#a4b3b5')
    }
    palette.get('lantern').emissive.set(name==='noir'?'#34272f':name==='blue'?'#ffe2a0':'#937044')
    palette.get('window').emissive.set(name==='noir'?'#090916':name==='blue'?'#15213b':'#161d24')
    focus(target.x,target.y,target.z,radius,true)
  }
  set('sun')
  function resetShadow(size,force=false){
    if(!force&&shadow.mapSize.x===size)return
    shadow.map?.dispose()
    shadow.map=null
    shadow.mapSize.set(size,size)
    renderer.shadowMap.needsUpdate=true
  }
  return {set,focus,sun,uniforms,resetShadow,update(t){uniforms.time.value=t}}
}
