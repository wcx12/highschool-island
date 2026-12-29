import * as T from 'three'
import {angle,foot} from './district.js'

// The lantern photograph uses a different crop from the sunny view. Rebuild
// the ray in the shared gate frame, including the crop and the district turn.
const localToWorld=new T.Matrix4().makeRotationY(angle)
localToWorld.setPosition(...foot)
export function gateTransform(camera,localToClip,clipToLocal){
  localToClip.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse).multiply(localToWorld)
  clipToLocal.copy(localToClip).invert()
}

export const lanternFragment=`
varying vec2 tex;
uniform sampler2D sceneColor,sceneDepth;
uniform mat4 clipToWorld,worldToClip;
uniform vec3 lensEye;
uniform vec2 pixel;
uniform float frameScale;
float grain(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float mottled(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(grain(i),grain(i+vec2(1,0)),f.x),mix(grain(i+vec2(0,1)),grain(i+vec2(1.)),f.x),f.y);
}
void main(){
  vec2 size=pixel/pixel.y*frameScale/333.;
  float z=texture2D(sceneDepth,tex).r;
  vec4 local=clipToWorld*vec4(2.*tex-1.,2.*z-1.,1.);
  vec3 p=local.xyz/max(local.w,.00001);
  vec3 color=texture2D(sceneColor,tex).rgb;
  vec3 wash=vec3(0.);
  float a=grain(gl_FragCoord.xy)*6.2831853;
  vec2 dir=vec2(cos(a),sin(a));
  mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
  for(int i=0;i<7;i++){
    dir=turn*dir;
    vec2 jitter=dir*size*sqrt((float(i)+.53)/7.);
    wash+=texture2D(sceneColor,tex+jitter*.923).rgb;
  }
  color=mix(color,wash/7.,.611);
  float value=dot(color,vec3(.213,.715,.072));
  float contrast=max(color.r,max(color.g,color.b))-min(color.r,min(color.g,color.b));
  float stone=(1.-smoothstep(.214,.404,contrast))*smoothstep(.192,.374,value);
  float lime=smoothstep(.032,.144,color.r-color.b);
  float midtone=smoothstep(.256,.451,value)*(1.-smoothstep(.584,.846,value));
  vec3 pale=mix(color,vec3(value),.244);
  pale*=mix(vec3(.933,.991,.969),vec3(1.064,1.095,1.106),lime*midtone);
  color=mix(color,pale,stone);
  // Reflected daylight under the soffit falls off around the two shafts.
  float arch=1.-smoothstep(2.21,3.42,abs(p.z+.19));
  float shade=arch*(1.-smoothstep(6.12,7.36,abs(p.x)))*(1.-smoothstep(7.71,8.29,p.y));
  color*=1.-shade*mix(.044,.397,smoothstep(-.9,.9,p.x))*smoothstep(.141,.452,value)*stone;
  float soffit=arch*(1.-smoothstep(7.06,8.06,abs(p.x)))*(1.-smoothstep(.092,.33,abs(8.15-p.y)));
  color*=mix(vec3(1.),vec3(.743,1.05,1.161),soffit);
  float upper=arch*smoothstep(8.24,8.64,p.y)*(1.-smoothstep(11.37,12.22,p.y));
  float band=1.-smoothstep(10.46,11.256,p.y);
  color=mix(color,vec3(.843,.808,.751),upper*stone*band*(.767-.546*smoothstep(.477,.836,value)));
  color*=mix(vec3(1.),vec3(.913,.957,.893),arch*stone*smoothstep(11.31,11.6,p.y));
  color*=mix(vec3(1.),vec3(.91,.889,.842),arch*stone*smoothstep(7.,10.,p.x)*(1.-smoothstep(7.3,9.,p.y)));
  float vermilion=smoothstep(.21,.39,color.r-color.g)*(1.-smoothstep(.18,.43,color.g));
  color*=mix(vec3(1.),vec3(.893,.97,.968),vermilion);
  float clay=smoothstep(.06,.133,color.r-color.g)*(1.-smoothstep(.33,.52,color.r-color.g));
  color*=mix(vec3(1.),vec3(.96,.568,.38),clay*smoothstep(19.,31.,-p.z));
  float foliage=smoothstep(.005,.06,color.g-color.r)*(1.-smoothstep(.065,.15,color.b-color.g));
  color=mix(color,vec3(value)*vec3(.887,.988,1.073),foliage*.271);
  color+=vec3(.002,.004,.005)*(1.-smoothstep(.07,.24,value));

  // The only reflective surface here is wet paving. Turn the incoming ray
  // upward and find its intersection with the stone, easels or the wall.
  // At the edge of the rendered view fade into diffuse overcast light.
  float wet=(1.-smoothstep(.036,.084,abs(p.y)))*(1.-smoothstep(51.,66.,length(p-lensEye)));
  if(wet>.001){
    vec3 beam=normalize(p-lensEye);
    beam.y=-beam.y;
    float side=abs(p.x+(p.z-2.)*beam.x/max(.001,-beam.z));
    float plane=mix(-.89,2.13,smoothstep(6.35,8.15,side));
    if(p.z<plane)plane=p.x< -3.8?-13.7:-34.;
    float dist=(p.z-plane)/max(.001,-beam.z);
    vec3 hit=p+beam*max(dist,0.);
    vec4 clip=worldToClip*vec4(hit,1.);
    vec2 uv=.5+.5*clip.xy/max(clip.w,.00001);
    vec2 bounds=smoothstep(vec2(.0),vec2(.034),min(uv,1.-uv));
    float flow=mottled(p.xz*vec2(1.79,2.81))-.5;
    float puddle=mottled(p.xz*vec2(.436,1.81)+flow);
    float ripple=mottled(p.xz*vec2(4.17,10.71))-.5;
    uv+=vec2(flow*6.36,ripple*5.7)*size;
    vec3 gloss=vec3(0.);
    for(int i=0;i<9;i++){
      dir=turn*dir;
      vec2 jitter=dir*size*vec2(7.61,3.78)*sqrt((float(i)+.42)/9.);
      gloss+=texture2D(sceneColor,uv+jitter).rgb;
    }
    vec3 sky=vec3(.827,.864,.839);
    gloss=mix(sky,gloss/9.,bounds.x*bounds.y*step(0.,dist)*step(.001,clip.w));
    float edge=smoothstep(6.,10.,abs(p.x));
    float grey=.126*flow+.091*ripple;
    vec3 stoneColor=mix(color*vec3(.807,.874,.841),sky,.461-.331*edge);
    stoneColor*=mix(vec3(1.),vec3(.951,.869,.783),edge);
    stoneColor=mix(stoneColor,gloss,.132+.211*puddle);
    // The damp stone is a little darker near the joints.
    vec2 tile=p.xz*vec2(.879,1.252);
    vec2 seams=abs(fract(tile+.5)-.5);
    vec2 joint=smoothstep(vec2(.001),max(vec2(.02),fwidth(tile)*.773),seams);
    float patina=grain(floor(tile))-.5;
    stoneColor*=.934+.066*joint.x*joint.y+.097*patina;
    color=mix(color,stoneColor*(1.+grey),wet);
  }
  color+=vec3((grain(gl_FragCoord.yx)-.5)*.012);
  gl_FragColor=vec4(max(vec3(.0001),color),1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
