import {albumLight} from './album-light.js'
import {studyLight} from './study-light.js'
import {secondBed} from './terrace-plants.js'
import * as T from 'three'
import {makeCloseLeaves,pavingTransform,pavingFrame,pooledLight,plazaLight} from './plaza-light.js'
import {squareLight} from './square-light.js'
import {gateTransform,lanternFragment} from './lantern-light.js'
import {drizzleFragment} from './drizzle-light.js'
import {galleryLight} from './gallery-light.js'
import {frontLight} from './front-light.js'
import {groveLight} from './jingyuan-light.js'
import {courtyardLight} from './courtyard-light.js'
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
uniform mat4 clipToWorld,worldToClip;
uniform vec3 lensEye;
uniform mat3 pavingRay;
uniform sampler2D apertureImage;
uniform vec3 hallBase,treeBase,air;
uniform float mist;
varying vec2 tex;
float depth(vec2 p){
  float z=texture2D(sceneDepth,p).r;
  return nearClip*farClip/(farClip-z*(farClip-nearClip));
}
float coc(float d){
  float radius=abs(1./max(.7,d)-1./focus.x)*focus.y-1.;
  if(abs(glare)<.5)radius*=mix(1.458,.566,smoothstep(5.16,8.476,d));
  return clamp(radius,0.,20.);
}
float noise(vec2 p){
  return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));
}
void main(){
  float center=depth(tex);
  float radius=coc(center);
  vec3 color=texture2D(sceneColor,tex).rgb;
  vec2 size=pixel/pixel.y*frameScale;
  ${squareLight}
  ${plazaLight}
  ${galleryLight}
  ${frontLight}
  ${courtyardLight}
  if(glare>4.5){
    // White masonry seen through backlit leaves. The glow follows a 3D light,
    // while the foreground branch and background have different blur circles.
    float curve=noise(gl_FragCoord.xy)*6.28319;
    vec2 v=vec2(cos(curve),sin(curve));
    mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
    vec3 diffuse=vec3(0.),halo=vec3(0.);
    float focusBlur=.87+smoothstep(6.,18.,center)*1.37;
    for(int i=0;i<13;i++){
      float off=pow((.63+float(i))/13.,.7);
      v=turn*v;
      diffuse+=texture2D(sceneColor,tex+v*size*off*focusBlur/1080.).rgb;
      halo+=max(vec3(0.),texture2D(sceneColor,tex+v*size*off*.012).rgb-.32);
    }
    color=mix(color,diffuse/13.,.73);
    vec2 q=(tex-flare)/size;
    float front=1.-smoothstep(7.,11.,center);
    float leaf=smoothstep(.031,.146,color.g-color.r);
    float lightStone=smoothstep(.21,.47,min(color.g,color.r))*(1.-front);
    float luminance=dot(color,vec3(.2126,.7152,.0722));
    float black=1.-smoothstep(.021,.117,luminance);
    color*=mix(vec3(.51,.68,.54),vec3(1.08,1.048,.974),1.-black);
    color*=mix(vec3(1.),vec3(1.27,1.61,1.15),leaf);
    color+=halo*mix(.008,.015,front);
    float slab=smoothstep(16.,25.,center);
    color*=mix(vec3(1.),vec3(1.23,1.33,1.57),lightStone*(1.-.97*slab));
    color*=1.-slab*.176;
    // Counter the glare of the pale, nearly horizontal paving with the local depth gradient.
    float ground=abs(dFdy(center))/max(center*pixel.y,.000001);
    float white=smoothstep(.34,.83,min(color.r,color.g));
    color*=mix(vec3(1.),vec3(.58,.63,.802),white*smoothstep(3.,8.,ground));

    color*=mix(vec3(1.),vec3(.87,1.038,1.16),front*smoothstep(.043,.238,color.r-color.b));
    color+=vec3(.73,.68,.426)*(.17*exp(-dot(q,q)*44.)+.20*exp(-dot(q,q)*237.));
    color+=vec3(.012)*(noise(gl_FragCoord.yx)-.5);
    gl_FragColor=vec4(max(color,vec3(.0006)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  if(glare>2.5){
    // Two exterior lenses. Defocus follows eye-space depth, and the shade
    // uses incident colour and distance. No image-plane masks or photographs.
    bool arrival=glare>3.5;
    float nearObject=1.-smoothstep(350.,535.,center);
    float blurScale=arrival?mix(1.05,1.27,smoothstep(26.,46.,center)):.616;
    float theta=noise(gl_FragCoord.yx)*6.2831853;
    vec2 direction=vec2(cos(theta),sin(theta));
    mat2 ring=mat2(-.73737,.67549,-.67549,-.73737);
    vec3 average=vec3(0.);
    vec3 bloom=vec3(0.);
    vec2 footprint=size*blurScale/(arrival?561.:750.);
    for(int i=0;i<12;i++){
      direction=ring*direction;
      float r=(float(i)+.61)/12.;
      average+=texture2D(sceneColor,tex+direction*footprint*sqrt(r)*1.32).rgb;
      vec3 h=texture2D(sceneColor,tex+direction*footprint*(2.+r*4.)).rgb;
      bloom+=max(h-vec3(.37),vec3(0.));
    }
    color=mix(color,average/12.,arrival?.869:.631);
    float value=dot(color,vec3(.2126,.7152,.0722));
    float shady=1.-smoothstep(.043,.26,value);
    if(arrival){
      // Sun on the entrance stone, cooler ambient light on the inner terrace.
      float pergola=smoothstep(25.,41.,center)*(1.-smoothstep(65.,109.,center));
      float shelter=smoothstep(.055,.147,value)*(1.-smoothstep(.215,.49,value));
      float brick=smoothstep(.072,.224,color.r-color.g);
      color+=vec3(.002,.002,.003)*shady*(1.-brick);
      color*=1.+.35*shelter*(1.-brick);
      color=mix(color,color*vec3(.929,.955,.987),smoothstep(.48,.89,value)*nearObject);
      vec3 diffuse=mix(color,vec3(value),.492);
      color=mix(color,diffuse*vec3(.085,.111,.245),pergola*(1.-smoothstep(.23,.67,value))*(.63+.37*brick));
      // Haze falls off on the light limestone of the high terrace.
      color*=1.-mix(.49,.286,smoothstep(.084,.387,value))*smoothstep(120.,175.,center)*nearObject;
      float ground=abs(dFdy(center))/max(center*pixel.y,.000001);
      color*=mix(vec3(1.),vec3(.921,.906,.888),smoothstep(3.,7.,ground)*(1.-smoothstep(19.,25.,center)));
      color*=mix(vec3(1.),vec3(.948,.943,.981),smoothstep(400.,524.,center));
      float sunOnRose=smoothstep(.05,.142,color.r-color.g)*smoothstep(.16,.32,value)*(1.-smoothstep(.39,.54,value));
      color=mix(color,color*vec3(.90,1.,1.15),sunOnRose*nearObject);
      color+=bloom*.00135;
      // Simulate the light of the entrance photograph in gate space.
      // Cooler bounce below the inner terrace, blue light under branches.
      vec4 local=clipToWorld*vec4(2.*tex-1.,2.*texture2D(sceneDepth,tex).r-1.,1.);
      vec3 p=local.xyz/max(local.w,.00001);
      float recess=smoothstep(13.,31.,-p.z)*(1.-smoothstep(37.,44.,-p.z));
      recess*=(1.-smoothstep(4.1,6.6,p.y))*smoothstep(.054,.302,p.y);
      vec3 quiet=mix(color,vec3(dot(color,vec3(.213,.715,.072))),.48);
      color=mix(color,quiet*vec3(.204,.293,.452),recess);
      float west=1.-smoothstep(-7.8,2.,p.x);
      float canopy=smoothstep(7.,18.,-p.z)*(1.-smoothstep(48.,57.,-p.z))*west;
      canopy*=(1.-smoothstep(2.,8.,p.y))*(1.-recess*.89);
      color*=1.-canopy*.731;
      float shade=west*(1.-smoothstep(2.,8.,p.y))*smoothstep(2.,5.,-p.z);
      color*=1.-shade*.364*(1.-recess)*smoothstep(1.9,6.,-p.x);
      // The shadow of the lintel crosses the lower paving. The open
      // paving between it and the steps receives reflected daylight.
      float paving=(1.-smoothstep(.06,.364,p.y))*smoothstep(-9.8,-4.7,p.x);
      float openCourt=smoothstep(14.28,16.92,-p.z)*(1.-smoothstep(28.8,31.,-p.z))*paving;
      float covered=smoothstep(6.7,8.95,-p.z)*(1.-smoothstep(14.37,16.93,-p.z))*paving;
      color+=vec3(.22,.237,.238)*openCourt;
      color=mix(color,quiet*vec3(.339,.408,.779),covered*.94);
      float reflection=(1.-smoothstep(.006,.16,p.y))*smoothstep(3.,7.,-p.z);
      color+=vec3(.076,.09,.093)*reflection*(1.-west*.934)*(1.-covered)*(1.-openCourt);
      float coolSky=smoothstep(495.,542.,center)*(1.-smoothstep(.676,.916,value));
      color*=mix(vec3(1.),vec3(1.038,1.026,.979),coolSky);
      float inside=1.-smoothstep(4.29,6.61,-p.z);
      color*=1.+.294*inside*paving*(1.-smoothstep(.38,2.16,p.z));
      float lowStone=smoothstep(.023,.081,value)*(1.-smoothstep(.147,.42,value));
      color*=mix(vec3(1.),vec3(.919,1.034,1.219),lowStone*west*(1.-smoothstep(1.,7.,-p.z)));
    }else{
      // Shade under the leaves reflects the blue sky. Warm the sunlit stone.
      float court=smoothstep(32.,42.,center)*nearObject;
      float stem=smoothstep(21.,27.,center)*(1.-smoothstep(31.,37.,center));
      float green=smoothstep(-.003,.036,color.g-color.r);
      vec4 world=clipToWorld*vec4(2.*tex-1.,2.*texture2D(sceneDepth,tex).r-1.,1.);
      vec3 position=world.xyz/max(.00001,world.w);
      float altitude=position.y-hallBase.y;
      float leaves=1.-smoothstep(7.46,10.74,length(position.xz-treeBase.xz));
      // Reduce the veiling of deep leaves by estimating the fog contribution in
      // linear light from the renderer. Near masonry and the sky stay exposed.
      float fog=1.-exp(-mist*mist*center*center);
      float sheltered=(1.-smoothstep(.047,.167,value))*smoothstep(41.,58.,center)*nearObject;
      // Distance and height of the low planted skyline behind the field.
      // The incoming fog is linear in this target. Reclaim part of the
      // underlying colour in the shade, retaining haze over the high rises.
      float ledge=smoothstep(163.,197.,center)*(1.-smoothstep(246.,299.,center))*
        (1.-smoothstep(17.3,22.,altitude));
      float amount=min(.586,fog)*sheltered*(1.-ledge);
      float clearAir=min(.577,fog)*ledge*.959;
      color=max(vec3(.001),color-air*clearAir)/(1.-clearAir);
      color=max(vec3(.001),color-air*amount*.67)/(1.-amount*.535);
      float branch=smoothstep(1.61,6.,altitude);
      float exposed=smoothstep(12.,20.,altitude);
      vec3 shadowBounce=vec3(.001,.006,.044)*(.66+.34*green);
      color+=shadowBounce*shady*stem*branch*leaves;
      color+=stem*exposed*vec3(.002,.017,.046)*mix(.3,1.,green);
      color+=stem*(1.-branch)*shady*vec3(.007,.003,.008)*leaves;
      color*=1.-.737*(1.-leaves)*shady*stem;
      color*=mix(vec3(1.),vec3(.925,.965,.67),stem*(1.-leaves)*shady);
      color*=mix(vec3(1.),vec3(1.09,1.027,.98),court);
      color+=bloom*(.142/12.)*nearObject;
      float farField=smoothstep(45.,70.,center)*nearObject;
      float floorShade=(1.-smoothstep(1.,10.,altitude))*smoothstep(51.,69.,center)*nearObject;
      color+=vec3(.013,.017,.021)*farField*(1.-.8*green)*(1.-floorShade);
      color*=1.-.831*green*shady*farField;
      color*=mix(vec3(1.),vec3(.48,.52,.53),floorShade*shady);
      // Stone reflects the warm courtyard light into the recessed arcade.
      float recess=1.-smoothstep(2.93,5.36,abs(position.z-hallBase.z));
      float warm=farField*shady*(1.-green)*(1.-smoothstep(2.4,5.,altitude))*recess;
      color+=vec3(.184,.108,.036)*warm;
      float masonry=smoothstep(.01,.066,color.r-color.g)*(1.-smoothstep(.26,.5,value));
      color*=mix(vec3(1.),vec3(.731,.623,.486),masonry*court*(1.-exposed));
      float stoneTop=smoothstep(21.,26.,altitude)*court;
      color+=vec3(.027,.031,.046)*stoneTop*(1.-green);
      color*=1.-.277*(1.-smoothstep(1.56,3.,altitude))*shady*smoothstep(32.,36.,center)*(1.-smoothstep(44.,54.,center));
      // The terrace bounces warm light up into the ledges below the
      // hanging plants. Retain deep shadows under each archway.
      float innerCourt=(1.-smoothstep(2.68,3.36,abs(position.z-hallBase.z)))*
        (1.-smoothstep(31.,34.,abs(position.x-hallBase.x)));
      float topRail=innerCourt*smoothstep(19.47,20.33,altitude)*(1.-smoothstep(21.7,22.56,altitude));
      color+=vec3(.094,.065,.02)*topRail*(1.-smoothstep(.169,.536,value));
      float pillars=innerCourt*smoothstep(12.38,13.51,altitude)*(1.-smoothstep(19.89,20.67,altitude));
      color+=vec3(.117,.073,.026)*pillars*(1.-smoothstep(.217,.53,value));
      float roofEdge=innerCourt*smoothstep(23.39,24.712,altitude);
      color*=mix(vec3(1.),vec3(.811,.84,1.056),roofEdge);
      // Stop at the back of the tower. An unbounded strip here put
      // reflected stone light hundreds of units away on the sky itself.
      float turret=smoothstep(24.1,26.74,altitude)*smoothstep(-47.,-40.,position.x-hallBase.x)*
        (1.-smoothstep(-26.,-21.,position.x-hallBase.x))*
        (1.-smoothstep(6.78,8.44,abs(position.z-hallBase.z)));
      color+=vec3(.034,.052,.051)*turret*smoothstep(.162,.38,value);
      float garden=smoothstep(31.,49.,center)*(1.-smoothstep(75.,96.,center))*
        smoothstep(25.,32.,position.z-hallBase.z)*(1.-smoothstep(11.,15.,altitude));
      color=mix(color,vec3(.0007,.001,.0021)+color*vec3(.416,.527,.68),garden*(1.-smoothstep(.131,.271,value)));
      color*=mix(vec3(1.),vec3(1.14,1.02,.765),ledge);
      // Keep the natural self-shading of the tree. Add reflected
      // daylight to the lit side of the smaller crown beyond it.
      float sapling=(1.-smoothstep(4.18,7.51,length(position.xz-hallBase.xz-vec2(${secondBed.x},${secondBed.z}))))*
        smoothstep(4.6,7.64,altitude);
      color*=mix(vec3(1.),vec3(1.14,1.47,1.38),sapling*green);
      color+=vec3(.002,.006,.007)*sapling;
      float shadowFoliage=smoothstep(4.,8.,altitude)*leaves*shady;
      color+=vec3(.0055,.0064,.0123)*shadowFoliage;
      float knuckle=(1.-smoothstep(1.31,2.13,length(position.xz-treeBase.xz)))*
        smoothstep(2.63,3.19,altitude)*(1.-smoothstep(5.76,7.28,altitude))*
        smoothstep(.012,.057,color.r-color.b);
      color=mix(color,mix(vec3(value),color,.38)*vec3(.406,.523,.498),.931*knuckle);
      float brightStone=smoothstep(.4,.78,value)*stem;
      color+=vec3(0.,.018,.043)*brightStone;
    }
    color+=vec3(.0042,.004,.0048)*(noise(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(max(color,vec3(.0007)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  if(glare>1.5){
    vec2 q=(tex-.5)/size;
    // Light diffused through a hazy, partly clouded sky. The material uses
    // standard linear RGB here, and the output transfer function below.
    float angular=noise(gl_FragCoord.yx)*6.28319;
    vec2 dir=vec2(cos(angular),sin(angular));
    mat2 spin=mat2(-.73737,.67549,-.67549,-.73737);
    vec3 haze=vec3(0.);
    vec3 local=vec3(0.);
    for(int i=0;i<19;i++){
      float r=(float(i)+.5)/19.;
      dir=spin*dir;
      vec3 lit=texture2D(sceneColor,tex+dir*r*r*size*.037).rgb;
      haze+=max(lit-vec3(.147,.106,.108),vec3(0.));
      if(i<6)local+=lit;
    }
    float radial=dot(q,q);
    float farBuilding=smoothstep(93.,145.,center)*(1.-smoothstep(360.,590.,center));
    float object=1.-smoothstep(125.,600.,center);
    float dim=1.-smoothstep(.025,.254,color.r+color.g+color.b);
    color=mix(color,local/6.,.27*object);
    color*=mix(vec3(1.),vec3(.65,.688,.715),object*dim);
    color+=vec3(.016,.011,.018)*exp(-2.91*radial)*dim*object;
    color+=vec3(.052,.027,.014)*exp(-14.*dot(q-vec2(.2,-.175),q-vec2(.2,-.175)))*dim*.086;
    color+=haze*(.297/19.);
    color*=1.-farBuilding*.64;
    color*=1.-.369*smoothstep(.076,.954,radial);
    color+=vec3(.0039,.0045,.0057)*smoothstep(.092,.641,radial);
    vec3 grainSeed=fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
    grainSeed+=dot(grainSeed,grainSeed.yzx+33.33);
    float grit=fract((grainSeed.x+grainSeed.y)*grainSeed.z);
    color+=(grit-.535)*(vec3(.0019)+.052*sqrt(color));
    gl_FragColor=vec4(max(color,vec3(.00072)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
  if(radius>.27&&(glare>-.5||glare<=-1.5)){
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
  if(glare<-.5){
    // Two old lenses. A bright glint at the edge of the sky and a warmer, closer portrait.
    if(glare< -1.5){
      ${albumLight}
    }else{
      ${studyLight}
    }
  }else if(glare>.5){
    ${groveLight}
  }else{
    // The narrow horizontal reflections track the light in the tree,
    // even when a phone letterboxes the view. Leaf colour is computed
    // from the lit scene and the depth of that branch, never a mask.
    vec2 delta=pixel*.733;
    float edge=1.-smoothstep(.28,1.386,radius);
    if(edge>.001){
      vec3 soft=texture2D(sceneColor,tex+delta).rgb+texture2D(sceneColor,tex-delta).rgb;
      soft+=texture2D(sceneColor,tex+vec2(delta.x,-delta.y)).rgb;
      soft+=texture2D(sceneColor,tex-vec2(delta.x,-delta.y)).rgb;
      color=mix(color,.25*soft,.528*edge);
    }
    float sky=smoothstep(.565,.994,(tex.y-.5)/frameScale+.5)*smoothstep(10.,15.,center);
    float leaf=smoothstep(.009,.063,color.g-max(.89*color.r,color.b));
    float front=1.-smoothstep(5.72,7.1,center);
    float rim=smoothstep(.203,.627,color.g);
    vec3 tint=mix(vec3(.986,1.007,1.053),vec3(.932,.972,1.236),front);
    color=mix(color,color*tint+rim*rim*vec3(.014,.023,.026),leaf);
    color+=sky*mix(vec3(.032,.061,.018),vec3(.142,.174,.076),rim);
    color*=vec3(1.01,1.05,1.084);
    color+=vec3(1.29,1.19,.656)*(1.15*exp(-d*13.25)+.611*exp(-d*24.));
    color+=vec3(.121,.072,.04)*exp(-d*6.21);
    vec3 ray=mix(vec3(.819,.216,.01),vec3(.127,.614,.741),smoothstep(-.09,.121,q.x));
    float w=max(.0027,1.257*pixel.y/frameScale);
    float streak=exp(-q.y*q.y/(w*w))*exp(-1.32*abs(q.x));
    float ghost=exp(-abs(q.y-.043)*503.)*exp(-1.66*abs(q.x));
    color+=ray*streak*.704+vec3(.116,.34,.331)*ghost;
    color*=1.-.069*smoothstep(.47,.939,length((tex-.5)/size));
    color+=.004*(noise(gl_FragCoord.yx)-.5)+.00054;
  }
  if(abs(glare)>.5)color+=((glare>-1.5&&glare<-.5)?.005:.013)*(noise(gl_FragCoord.yx)-.5);
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
export function makePortraitLens(){
  const dim=new T.Vector2(),source=new T.Vector3()
  const uniforms={
    sceneColor:{value:null},sceneDepth:{value:null},nearClip:{value:.055},farClip:{value:740},frameScale:{value:1},glare:{value:0},
    lensEye:{value:new T.Vector3()},worldToClip:{value:new T.Matrix4()},
    air:{value:new T.Color()},mist:{value:0},
    apertureImage:{value:null},pavingRay:{value:new T.Matrix3()},clipToWorld:{value:new T.Matrix4()},hallBase:{value:new T.Vector3()},treeBase:{value:new T.Vector3()},
    pixel:{value:new T.Vector2()},focus:{value:new T.Vector2(10.2,72)},flare:{value:new T.Vector2(.4,.96)}
  }
  const material=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:fragment,
    uniforms,depthTest:false,depthWrite:false})
  let lamps=null,drizzle=null
  const mesh=new T.Mesh(new T.PlaneGeometry(2,2),material)
  mesh.frustumCulled=false
  const screen=new T.Scene(),eye=new T.OrthographicCamera(-1,1,1,-1,0,1)
  screen.add(mesh)
  let target=null
  const closeLeaves=makeCloseLeaves()
  function draw(renderer,scene,camera,plate,blades){
    renderer.getDrawingBufferSize(dim)
    const samples=plate.depth&&dim.x*dim.y<=1220000&&renderer.capabilities.maxSamples>=4&&renderer.getContext().getContextAttributes()?.antialias?4:0
    if(target&&target.samples!==samples)release()
    if(!target){
      target=new T.WebGLRenderTarget(dim.x,dim.y,{
        format:T.RGBAFormat,type:T.UnsignedByteType,samples,
        colorSpace:T.SRGBColorSpace,depthTexture:new T.DepthTexture(dim.x,dim.y,T.UnsignedIntType)
      })
      uniforms.sceneColor.value=target.texture
      uniforms.sceneDepth.value=target.depthTexture
    }else target.setSize(dim.x,dim.y)
    uniforms.pixel.value.set(1/dim.x,1/dim.y)
    if(plate.lens==='lamps'){
      lamps??=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:lanternFragment,
        uniforms,depthTest:false,depthWrite:false})
      mesh.material=lamps
      gateTransform(camera,uniforms.worldToClip.value,uniforms.clipToWorld.value)
      const {x,y,z}=plate.camera
      uniforms.lensEye.value.set(x,y,z)
    }else if(plate.lens==='drizzle'){
      drizzle??=new T.ShaderMaterial({vertexShader:vertex,fragmentShader:drizzleFragment,
        uniforms,depthTest:false,depthWrite:false})
      mesh.material=drizzle
    }else mesh.material=material
    if(plate.lens==='gate')gateTransform(camera,uniforms.worldToClip.value,uniforms.clipToWorld.value)
    if(plate.lens==='plaza'){
      pavingTransform(camera,plate,uniforms.pavingRay.value,pooledLight)
      pavingFrame(camera,uniforms.clipToWorld.value)
    }
    if(plate.lens==='square'||plate.lens==='drizzle'||plate.lens==='glare'){
      uniforms.clipToWorld.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
      uniforms.worldToClip.value.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
      uniforms.hallBase.value.fromArray(plate.base)
      uniforms.lensEye.value.copy(camera.position).sub(uniforms.hallBase.value)
    }
    uniforms.glare.value=plate.lens==='front'?8:plate.lens==='square'?-5:plate.lens==='plaza'?-4:plate.lens==='elevated'?7:plate.lens==='lateSun'?6:plate.lens==='leaves'?5:plate.lens==='gate'?4:plate.lens==='tree'?3:plate.lens==='night'?2:plate.lens==='glare'?1:plate.lens==='gallery'?-3:plate.lens==='memory'?-2:plate.lens==='close'?-1:0
    if(plate.lens==='tree'||uniforms.glare.value>5.5){
      uniforms.clipToWorld.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse)
      uniforms.hallBase.value.fromArray(plate.base)
      uniforms.treeBase.value.fromArray(plate.tree)
      uniforms.air.value.copy(scene.fog.color)
      uniforms.mist.value=scene.fog.density
    }
    if(plate.depth)uniforms.focus.value.set(...plate.depth)
    else if(uniforms.glare.value)uniforms.focus.value.set(53,37)
    else uniforms.focus.value.set(10.2,72)
    uniforms.frameScale.value=Math.min(1,dim.x/dim.y*plate.camera.height/plate.camera.width)
    uniforms.nearClip.value=camera.near
    uniforms.farClip.value=camera.far
    if(plate.glow){
      source.fromArray(plate.glow).project(camera)
      uniforms.flare.value.set(.5+.5*source.x,.5+.5*source.y)
    }else uniforms.flare.value.set(-3,3)
    const wasAuto=renderer.info.autoReset
    renderer.info.autoReset=false
    renderer.info.reset()
    try{
      renderer.setRenderTarget(target)
      renderer.render(scene,camera)
      if(plate.lens==='plaza')uniforms.apertureImage.value=closeLeaves.draw(renderer,camera,blades,dim)
      else {closeLeaves.release();uniforms.apertureImage.value=null}
      renderer.setRenderTarget(null)
      renderer.render(screen,eye)
    }finally{
      renderer.setRenderTarget(null)
      renderer.info.autoReset=wasAuto
    }
  }
  function release(){
    closeLeaves.release()
    uniforms.apertureImage.value=null
    target?.dispose()
    target=null
    uniforms.sceneColor.value=uniforms.sceneDepth.value=null
  }
  return {draw,release,dispose(){release();material.dispose();lamps?.dispose();drizzle?.dispose();mesh.geometry.dispose()}}
}
