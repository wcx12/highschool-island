// Cloudy morning with an eye close to the ground. Reflect the viewing ray
// first at the paving, then at the two rows of stands or at the arch.
// Only existing scene colours are sampled. The effect has no static plate.
export const squareLight=`
  if(glare< -4.5){
    float a=noise(gl_FragCoord.xy)*6.283185;
    mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
    vec2 dir=vec2(cos(a),sin(a));
    vec4 wp=clipToWorld*vec4(tex*2.-1.,texture2D(sceneDepth,tex).r*2.-1.,1.);
    vec3 place=wp.xyz/max(wp.w,.00001)-hallBase;
    float floorMask=(1.-smoothstep(.063,.134,abs(place.y)))*(1.-smoothstep(41.,50.,center));
    float closeup=(1.-smoothstep(.45,3.9,center))*floorMask;
    float distant=smoothstep(38.,78.,center);
    vec3 mean=vec3(0.),glow=vec3(0.);
    float blur=(.733+.214*distant+3.57*closeup)/240.;
    for(int i=0;i<9;i++){
      dir=turn*dir;
      float k=sqrt((float(i)+.66)/9.);
      vec2 d=dir*k*size;
      mean+=sqrt(texture2D(sceneColor,tex+d*blur).rgb);
      glow+=max(vec3(0.),texture2D(sceneColor,tex+d*.029).rgb-.46);
    }
    mean/=9.;
    color=mix(color,mean*mean,.68+.3*closeup);
    color+=glow*.0076;
    float green=smoothstep(.012,.082,color.g-color.r);
    float leaf=green*(1.-smoothstep(.007,.084,color.b-color.g));
    float pale=1.-smoothstep(.062,.184,max(abs(color.r-color.b),abs(color.r-color.g)));
    float sky=smoothstep(95.,236.,center);
    float blue=smoothstep(.039,.17,color.b-max(color.g,color.r));
    color+=blue*(1.-smoothstep(28.,37.,center))*vec3(.003,.007,.091);
    float nearTree=1.-smoothstep(24.,37.,center);
    color*=mix(vec3(1.),vec3(1.194,1.315,1.126),leaf);
    color*=mix(vec3(1.),vec3(1.296,1.168,.92),leaf*nearTree);
    color+=pale*sky*.113;
    float moss=smoothstep(.044,.172,color.g)*leaf;
    color*=mix(vec3(1.),vec3(1.115,1.041,.868),moss);
    float shaded=leaf*smoothstep(-3.,7.,place.x);
    color+=shaded*vec3(.05,.057,.046);
    color+=shaded*(1.-smoothstep(9.,17.,place.y))*vec3(.006,.009,.041);
    color+=shaded*smoothstep(10.,16.,place.y)*vec3(.009,.01,-.017);
    if(floorMask>.001){
      vec3 r=normalize(place-lensEye);
      r.y=-r.y;
      float toSide=(r.x>0.?6.08-place.x:place.x+8.68)/max(.0001,abs(r.x));
      float toWall=(place.z-.389)/max(.0001,-r.z);
      vec3 hit=place+r*max(0.,min(toSide,toWall));
      vec4 clip=worldToClip*vec4(hit+hallBase,1.);
      vec2 uv=clip.xy/max(.0001,clip.w)*.5+.5;
      vec2 legal=smoothstep(vec2(-.009),vec2(.024),min(uv,1.-uv));
      vec3 reflection=vec3(0.);
      vec2 stepSize=size*vec2(.029,.019);
      for(int i=0;i<15;i++){
        dir=turn*dir;
        vec2 d=dir*sqrt((float(i)+.67)/15.)*stepSize;
        reflection+=texture2D(sceneColor,clamp(uv+d,.001,.999)).rgb;
      }
      reflection/=15.;
      float soft=smoothstep(.047,.112,r.y);
      float polish=legal.x*legal.y*(.208+.041*noise(place.xz*51.))*(1.-soft*.803);
      vec3 wet=mix(color*vec3(.883,.956,1.091),reflection,polish);
      float gap=1.-smoothstep(.019,.752,abs(r.x/max(-r.z,.001)));
      float broad=gap*(1.022-soft*.037);
      wet+=vec3(.262,.265,.341)*broad;
      wet+=vec3(.018,.022,.027)+vec3(.031,.001,-.005)*soft;
      float shade=smoothstep(.087,.85,r.x)*soft;
      wet*=1.-shade*.3;
      color=mix(color,wet,floorMask);
    }
    color+=.021*(noise(gl_FragCoord.yx)-.5);
    gl_FragColor=vec4(max(color,vec3(.0001)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }
`
