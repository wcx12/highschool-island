import {secondBed} from './terrace-plants.js'
import study from './study.json' with {type:'json'}
const hall=study.zhishan.dim
const hinge=hall.towerX-hall.bay*5.5-hall.end
// Forward scattering on the sun-facing slopes and cool light in the shade.
// All falloff follows the projected sun, surface depth or 3D height above the
// terrace. The same shader therefore handles portrait and panoramic framing.
export const courtyardLight=`
  if(glare>5.5){
    bool lowSun=glare<6.5;
    vec4 point=clipToWorld*vec4(2.*tex-1.,2.*texture2D(sceneDepth,tex).r-1.,1.);
    vec3 position=point.xyz/max(.00001,point.w);
    float altitude=position.y-hallBase.y;
    float airLight=smoothstep(290.,441.,center);
    float nearGround=(1.-smoothstep(.08,.28,abs(altitude)))*(1.-airLight);
    float floorGlow=1.-smoothstep(.36,.68,abs(altitude));
    float crown=(1.-smoothstep(7.4,10.6,length(position.xz-treeBase.xz)))*smoothstep(3.,6.1,altitude);
    float lamp=smoothstep(.001,.022,color.g-color.r*.918)*(1.-smoothstep(.12,.34,color.b-color.g));
    float tone=dot(color,vec3(.2126,.7152,.0722));
    float leafTint=smoothstep(.0003,.015,color.g-color.r)*smoothstep(.004,.021,color.g-color.b*.83);
    float slope=smoothstep(16.,26.,position.z-hallBase.z)*smoothstep(4.,6.,altitude);
    float leafEdge=lamp*leafTint*slope*(1.-airLight)*(1.-smoothstep(.32,.57,tone));
    float foliage=max(crown*mix(.17,1.,smoothstep(.006,.031,color.g-color.r)),leafEdge)*(1.-nearGround);
    vec2 q=(tex-flare)*vec2(pixel.y/pixel.x,1.)/max(frameScale,.13);
    float dist=dot(q,q);
    float gold=exp(-dist*11.);
    float halo=exp(-dist*2.38);
    // A compact kernel estimates light through gaps around a backlit twig.
    float angle=noise(gl_FragCoord.yx)*6.28318531;
    vec2 ray=vec2(sin(angle),cos(angle));
    mat2 spiral=mat2(-.73737,.67549,-.67549,-.73737);
    float glint=0.;
    vec3 avg=vec3(0.);
    for(int i=0;i<8;i++){
      ray=spiral*ray;
      vec2 offset=ray*size/668.;
      avg+=texture2D(sceneColor,tex+offset*(.21+.043*float(i))).rgb;
      vec3 light=texture2D(sceneColor,tex+offset*(.9+.72*float(i))).rgb;
      glint+=smoothstep(.34,.81,dot(light,vec3(.288,.608,.104)));
    }
    glint*=.125;
    color=mix(color,avg*.125,.19);
    if(lowSun){
      float coolStone=smoothstep(21.,24.,altitude)*(1.-airLight)*(1.-crown);
      color= mix(color,vec3(tone)*vec3(.936,1.066,1.264),.356*coolStone);
      color+=vec3(.016,.023,.038)*coolStone*(1.-smoothstep(.05,.2,tone));
      color*=mix(vec3(1.),vec3(.93,.962,1.087),1.-airLight);
      color+=vec3(.474,.36,.163)*halo*airLight;
      color+=vec3(.954,.809,.507)*(.027*gold+.472*exp(-dist*821.)+.005*halo)*(1.-airLight);
      color+=vec3(.94,.795,.46)*glint*foliage*(.086+.165*gold);
      color+=vec3(.012,.01,.003)*halo*foliage;
      // Diffuse reflection from the bright terrace on shadowed reveals.
      float gallery=(1.-smoothstep(.76,4.84,abs(position.z-hallBase.z)))*
        (1.-smoothstep(32.,35.,abs(position.x-hallBase.x)));
      float upper=smoothstep(17.,20.6,altitude)*(1.-smoothstep(23.4,25.4,altitude));
      float inside=1.-smoothstep(.036,.158,tone);
      color+=gallery*upper*inside*vec3(.056,.039,.023);
      // Backlit morning. Resolve the return in the local coordinates of the
      // masonry. The blue sky lights the side above the running track and
      // the stone facing the court catches a strip of low sunlight.
      vec2 rel=position.xz-hallBase.xz-vec2(${hinge},${hall.towerZ});
      float wide=dot(rel,vec2(${Math.cos(hall.turn)},-${Math.sin(hall.turn)}));
      float along=dot(rel,vec2(${Math.sin(hall.turn)},${Math.cos(hall.turn)}));
      float clockHouse=smoothstep(10.,16.,altitude)*(1.-smoothstep(5.28,6.14,abs(wide-5.)))*
        (1.-smoothstep(3.87,4.68,abs(along+3.5)));
      float belfry=smoothstep(24.27,24.84,altitude);
      float sunnyWall=smoothstep(-.062,.372,wide)*smoothstep(-.411,-.138,along);
      float exposedFace=smoothstep(.097,.247,tone);
      float warmLight=clockHouse*sunnyWall;
      color*=mix(vec3(1.),vec3(1.74,1.66,1.314),warmLight*(1.-smoothstep(.32,.59,tone)));
      color+=vec3(.167,.103,.04)*warmLight*(.112+.888*exposedFace);
      color*=mix(vec3(1.),vec3(1.114,.935,.768),warmLight*exposedFace);
      float shadeSide=clockHouse*(1.-sunnyWall);
      float sideRelief=smoothstep(.02,.161,tone);
      color+=vec3(.012,.039,.08)*shadeSide*belfry*(1.-exposedFace)*(.467+sideRelief);
      color*=mix(vec3(1.),vec3(.953,.973,.939),shadeSide*exposedFace);
      color+=vec3(.11,.127,.16)*shadeSide*(1.-belfry)*sideRelief;
      color*=mix(vec3(1.),vec3(.961,.92,.73),gallery*upper);
      color*=mix(vec3(1.),vec3(1.013,.963,.643),gallery*smoothstep(23.,24.22,altitude)*(1.-clockHouse));
      color*=mix(vec3(1.),vec3(.923,.954,1.024),nearGround*smoothstep(.256,.56,tone));
      color+=vec3(.048,.041,.034)*nearGround*inside;
      // Sun reaches across the terrace. The glint follows each small
      // cluster of leaves even when the picture is framed in portrait.
      vec2 delta=position.xz-hallBase.xz-vec2(${secondBed.x},${secondBed.z});
      float sapling=(1.-smoothstep(4.812,6.77,length(delta)))*smoothstep(1.4,3.83,altitude);
      float rim=smoothstep(-1.6,3.2,delta.x-.29*delta.y);
      float sunny=sapling*smoothstep(4.,7.,altitude);
      float leafBounce=smoothstep(.006,.099,tone);
      color+=vec3(.021,.017,.006)*sunny*(.584+rim*.92);
      color+=vec3(.028,.021,.013)*sapling*leafBounce;
      color+=vec3(.298,.257,.09)*glint*sunny*(.13+.87*rim);
      color+=vec3(.051,.038,.016)*sapling*smoothstep(.003,.057,color.r-color.g);
      color*=mix(vec3(1.),vec3(1.342,1.292,1.147),nearGround);
      color+=vec3(.047,.036,.009)*nearGround;
      color+=vec3(.009,.006,.001)*crown*(.33+1.82*leafTint);
      color+=vec3(.026,.018,.012)*(1.-airLight)*floorGlow*(1.-nearGround);
    }else{
      color*=mix(vec3(1.),vec3(1.56,1.51,.86),foliage);
      color+=vec3(.032,.025,.005)*glint*foliage;
      color*=mix(vec3(1.),vec3(2.46,2.32,2.51),nearGround*(1.-smoothstep(.16,.35,tone)));
      color+=vec3(.009,.006,.003)*foliage;
      color+=vec3(.017,.016,.016)*floorGlow*(1.-airLight);
    }
    float edge=glint*(1.-smoothstep(.06,.18,tone))*(1.-airLight);
    color+=vec3(.032,.032,.027)*edge;
    color+=vec3(.0057)*(noise(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(max(color,vec3(.0007)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }`
