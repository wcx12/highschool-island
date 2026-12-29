// Hazy autumn view. Depth comes from the accessible model.
// The glass stays nearly sharp and reflections brighten the edges of leaves.
// Compare the same model with post processing disabled in economy mode.
export const galleryLight=`
  if(glare< -2.5){
    float a=noise(gl_FragCoord.xy)*6.2831853;
    vec2 v=vec2(cos(a),sin(a));
    mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
    float farView=smoothstep(24.,84.,center);
    float blur=.99+farView*1.23+1.96*(1.-smoothstep(6.,13.,center));
    vec3 filtered=vec3(0.),bloom=vec3(0.);
    for(int j=0;j<11;j++){
      float off=sqrt((float(j)+.57)/11.);
      v=turn*v;
      filtered+=sqrt(texture2D(sceneColor,tex+v*size*off*blur/1140.).rgb);
      vec3 s=texture2D(sceneColor,tex+v*size*off*10.7/1140.).rgb;
      bloom+=max(s-vec3(.54,.53,.54),vec3(0.));
    }
    filtered/=11.;filtered*=filtered;bloom/=11.;
    float branches=smoothstep(.085,.37,color.r-color.b)*(1.-smoothstep(.41,.69,color.b));
    float warm=smoothstep(.087,.49,color.r-color.g);
    float strip=smoothstep(7.8,13.,center)*(1.-smoothstep(54.,73.,center));
    color=mix(color,filtered,.724+.082*farView);
    float green=max(color.g-color.b,0.);
    float leafMask=smoothstep(.062,.27,green)*strip;
    color.g*=1.0-.149*leafMask*warm;
    color.b*=1.0-.262*leafMask;
    float warmShade=smoothstep(.094,.358,color.r-color.b)*(1.-smoothstep(.18,.42,color.b));
    color.b-=min(color.b*.39,.041)*warmShade;
    color.rg*=1.-warmShade*.044;
    // Mid-distance masonry and tree bark retain their local contrast.
    float relief=smoothstep(20.,38.,center)*(1.-smoothstep(72.,89.,center));
    float tan=1.-smoothstep(.13,.31,green);
    color=max(vec3(.005),color+relief*tan*(color-vec3(.249,.235,.224))*.277);
    float trees=1.-smoothstep(.37,.69,color.g);
    color*=1.-.218*farView*trees;
    color.gb+=vec2(.049,.078)*farView*smoothstep(.012,.105,color.g-color.r)*trees;
    color.g*=1.-.098*warm*leafMask;
    color.rg*=1.-relief*leafMask*vec2(.063,.104);
    // The higher glass reflects a cooler sky than the pale piers below it.
    float blueGlass=smoothstep(.59,.94,farView)*(1.-smoothstep(.54,.761,color.r));
    color+=vec3(.003,.008,.068)*blueGlass*(1.-trees);
    float haze=smoothstep(93.,117.,center)*(1.-smoothstep(134.,162.,center));
    color+=haze*vec3(.046,.061,.105)*(1.-smoothstep(.64,.85,color.r));
    color+=bloom*vec3(.142,.124,.087)*(1.-smoothstep(104.,240.,center));
    color+=strip*vec3(.018,.011,.007)*smoothstep(.38,.73,color.r);
    color+=leafMask*vec3(.007,.023,.005);
    color+=vec3(.004,.008,.014)*farView*(1.-.52*branches);
    vec2 at=(tex-flare)/size;
    color+=vec3(.255,.236,.112)*exp(-dot(at,at)*7.43)*(1.-smoothstep(8.,54.,center));
    color+=vec3(.009+.013*trees)*(noise(gl_FragCoord.yx)-.5);
    gl_FragColor=vec4(max(color,vec3(.0007)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }`
