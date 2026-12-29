// Soft daylight from above the courtyard meets the darker tree trunk.
// Work in linear light. Distances below are relative to the shared tree
// and the terrace. There is no projected photograph or screen overlay.
export const frontLight=`
  if(glare>7.5){
    vec4 hp=clipToWorld*vec4(2.*tex-1.,2.*texture2D(sceneDepth,tex).r-1.,1.);
    vec3 p=hp.xyz/max(.00001,hp.w)-treeBase;
    float height=p.y;
    float foot=1.-smoothstep(.035,.139,abs(height));
    float bark=(1.-smoothstep(1.7,2.21,length(p.xz)))*smoothstep(.59,1.22,height);
    float wall=1.-smoothstep(-22.8,-19.,p.z);
    float leaves=smoothstep(.002,.057,color.g-color.r)*smoothstep(3.53,4.37,height);
    float sun=smoothstep(-1.31,1.38,p.x);
    float shade=1.-smoothstep(1.54,3.321,height);
    float l=dot(color,vec3(.2126,.7152,.0722));
    // Reflected light on the pale stone and dark neighbouring glazing.
    vec3 stone=color*vec3(.841,.902,.977)*1.44;
    vec3 windows=max(vec3(.0023),color*vec3(.64,.603,.497)-.008);
    color=mix(color,mix(windows,stone,smoothstep(.089,.329,l)),wall*(1.-foot));
    // Keep the whitewash legible in the shade, with a softer edge at
    // the flared roots and a patch of green bounce from the planting.
    vec3 wood=mix(color,color*vec3(1.195,1.168,1.126),.87);
    wood*=mix(1.,.468+.429*sun,shade);
    wood*=mix(.732+.52*sun,1.,shade);
    color=mix(color,wood,bark);
    // Transmission on thin leaves alone, principally at their edges.
    vec3 trans=color*vec3(1.466,1.456,.896)+vec3(.009,.014,.004);
    color=mix(color,trans,leaves);
    // Sun hits the terrace in front of the tree. Shadows pick up some sky.
    vec3 cool=mix(vec3(l),color,.367)*vec3(.923,.939,.961);
    cool+=vec3(.22,.221,.237)*(1.-smoothstep(.297,.812,l));
    color=mix(color,cool,foot);
    color+=vec3(.0035)*(noise(gl_FragCoord.xy)-.5);
    gl_FragColor=vec4(max(color,vec3(.0007)),1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
    return;
  }`
