import {sign} from './drizzle.js'

// The pavement is reconstructed from this camera's actual depth texture.
// Reflections use the same board, tree and gallery in the forward render.
// They never need a photograph or a second copy of the island.
export const drizzleFragment=`
varying vec2 tex;
uniform sampler2D sceneColor,sceneDepth;
uniform mat4 clipToWorld,worldToClip;
uniform vec3 lensEye,hallBase;
uniform vec2 pixel;
uniform float frameScale;
float seed(vec2 p){return fract(52.982*fract(dot(p,vec2(.06711056,.00583715))));}
float damp(vec2 p){
  vec2 i=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(seed(i),seed(i+vec2(1,0)),f.x),mix(seed(i+vec2(0,1)),seed(i+vec2(1.)),f.x),f.y);
}
void main(){
  vec4 hit=clipToWorld*vec4(2.*tex-1.,2.*texture2D(sceneDepth,tex).r-1.,1.);
  vec3 p=hit.xyz/max(hit.w,.00001)-hallBase;
  vec3 color=texture2D(sceneColor,tex).rgb;
  vec2 size=pixel/pixel.y*frameScale/333.;
  float a=seed(gl_FragCoord.yx)*6.28318531;
  vec2 d=vec2(cos(a),sin(a));
  mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
  vec3 halo=vec3(0.);
  float veil=0.;
  for(int i=0;i<8;i++){
    d=turn*d;
    vec2 delta=d*size*sqrt((float(i)+.45)/8.);
    halo+=texture2D(sceneColor,tex+delta*.913).rgb;
    vec3 c=texture2D(sceneColor,tex+delta*7.24).rgb;
    veil+=smoothstep(.403,.93,dot(c,vec3(.25,.63,.12)));
  }
  veil*=.125;
  color=mix(color,halo*.125,.38);
  float lum=dot(color,vec3(.213,.715,.072));
  float depth=length(p-lensEye);
  float geometry=1.-smoothstep(240.,420.,depth);
  // Short distances have a little blue sky between the leaves, deep
  // openings are warmer under the gallery. Do not tint the lettering.
  float leaf=smoothstep(.001,.018,color.g-color.r*.92);
  float canopy=1.-smoothstep(7.28,10.11,length(p.xz-vec2(-1.46,25.6)));
  float trunk=1.-smoothstep(.56,1.744,length(p.xz-vec2(-1.46,25.6)));
  float green=leaf*smoothstep(.012,.036,color.g-color.b*.84);
  float arbor=max(green*.73,canopy)*(1.-trunk*.9)*smoothstep(4.65,7.02,p.y)*smoothstep(7.,14.,p.z)*geometry;
  float tower=smoothstep(22.1,28.9,p.y)*(1.-smoothstep(-28.,-22.,p.x))*geometry;
  float brick=(1.-smoothstep(2.69,4.34,abs(p.z)))*smoothstep(.35,1.5,p.y)*geometry;
  float inside=1.-smoothstep(.017,.161,lum);
  float eaves=(1.-smoothstep(3.51,5.81,abs(p.z)))*smoothstep(22.1,24.,p.y)*(1.-smoothstep(26.46,27.51,p.y))*geometry;
  float pale=smoothstep(.158,.414,lum);
  float chamber=brick*(1.-smoothstep(1.,2.86,abs(p.z)))*(1.-smoothstep(20.,24.,p.y));
  float reach=smoothstep(3.9,8.3,length(p.xz-vec2(-1.46,25.6)));
  float through=smoothstep(.28,.76,dot(color,vec3(.34,.55,.11)));
  vec3 shade=vec3(.005,.014,.014)*(.44+smoothstep(7.,19.,p.y)*.62);
  color=mix(color,vec3(lum)*vec3(.827,1.026,1.051),.329*arbor);
  color+=arbor*(shade+veil*vec3(.228,.274,.303)+reach*vec3(.047,.052,.059));
  color*=mix(vec3(1.),vec3(.382,.361,.424),trunk*step(3.8,p.y));
  color+=vec3(.046,.075,.098)*veil*reach*arbor;
  color*=mix(vec3(1.),vec3(.855,.886,.842),arbor);
  color*=mix(vec3(1.),vec3(1.041,.966,.917),brick);
  color*=1.-(.151+.22*inside)*chamber*smoothstep(-2.5,10.,p.x);
  color*=1.-.29*brick*(1.-pale)*(1.-smoothstep(4.,4.4,p.y));
  color*=1.-.303*inside*brick;
  color+=vec3(.52,.49,.413)*.074*veil*brick;
  color=mix(color,color*vec3(.833,1.085,1.316)+vec3(.042,.047,.092),tower*(1.-smoothstep(.211,.333,lum)));
  color*=mix(vec3(1.),vec3(.979,.924,.812),tower*through);
  color+=vec3(.021,.055,.092)*eaves;
  color+=vec3(.03,.038,.054)*veil*eaves;
  float balustrade=(1.-smoothstep(.314,.863,abs(p.z)))*smoothstep(19.74,20.38,p.y)*(1.-smoothstep(21.87,22.65,p.y));
  color+=vec3(.045,.061,.058)*balustrade;
  // Distant grooves and a few flecks in the residual water are fixed to
  // the paving, rather than the viewport.
  float wet=(1.-smoothstep(.037,.092,abs(p.y)))*(1.-smoothstep(64.,88.,depth));
  if(wet>.001){
    vec3 ray=normalize(p-lensEye);
    ray.y=-ray.y;
    vec2 normal=vec2(${Math.sin(sign.angle)},${Math.cos(sign.angle)});
    vec2 tangent=vec2(normal.y,-normal.x);
    vec2 center=vec2(${sign.x},${sign.z});
    float dist=dot(p.xz-center,normal)/max(.001,-dot(ray.xz,normal));
    vec3 ref=p+dist*ray;
    float flow=damp(p.xz*vec2(2.73,4.31))-.5;
    float still=damp(p.xz*vec2(1.39,2.73)+flow*.37);
    float ripple=damp(p.xz*vec2(9.17,6.71))-.5;
    float farEdge=dot(ref.xz-center,tangent)+flow*1.871+ripple*.703;
    float board=step(.001,dist)*(1.-smoothstep(${sign.w/2}-.26,${sign.w/2}+.267,abs(farEdge)))*step(ref.y,${sign.h+sign.y});
    float gallery=(p.z-1.2)/max(.001,-ray.z);
    float aisle=clamp((p.x+23.2)/max(.001,-ray.x),0.,81.);
    float ahead=min(gallery,aisle);
    vec3 mirror=p+ray*mix(ahead,dist,step(.001,board));
    vec4 clip=worldToClip*vec4(mirror+hallBase,1.);
    vec2 uv=.5+.5*clip.xy/max(clip.w,.0001);
    vec2 bounds=smoothstep(vec2(.0),vec2(.034),min(uv,1.-uv));
    uv+=vec2(flow*18.41,ripple*8.46)*size;
    vec3 gloss=vec3(0.);
    for(int i=0;i<9;i++){
      d=turn*d;
      vec2 delta=d*size*vec2(11.86,4.22)*sqrt((float(i)+.42)/9.);
      gloss+=texture2D(sceneColor,uv+delta).rgb;
    }
    vec3 sky=vec3(.863,.935,.994);
    float sharp=bounds.x*bounds.y*step(.001,clip.w)*step(.001,ahead);
    gloss=mix(sky,gloss/9.,sharp);
    float view=smoothstep(2.3,9.33,depth);
    float fall=smoothstep(.09,.136,ray.y);
    float dampness=damp(vec2(p.x-p.z*.32,p.z+p.x*.58)*vec2(4.5,1.84)+.71*ripple);
    float splash=smoothstep(-1.,3.7,farEdge+flow*2.4);
    float strength=.154+still*.149+.097*view+(.271-.263*splash)*board-.188*fall;
    float overcast=1.-smoothstep(.0,.241,-ray.z);
    gloss=mix(gloss,sky,clamp(.597*(1.-board)+overcast*.631+board*(.093*fall+smoothstep(.62,.83,dampness)*.296),0.,1.));
    vec3 stone=color*vec3(1.155,1.083,1.161);
    vec3 pool=mix(stone,gloss,strength);
    pool*=.88+.204*dampness+.071*ripple;
    pool+=vec3(.031,.059,.064)*overcast*(1.-smoothstep(.07,.145,ray.z));
    pool*=mix(vec3(1.),vec3(1.008,.879,.973),board*(1.-splash)*smoothstep(11.,18.,depth));
    float line=1.-smoothstep(.21,.302,abs(p.x-21.48+.053*flow));
    pool*=1.-line*(.46+.237*damp(p.xz*21.41));
    color=mix(color,pool,wet);
  }
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
