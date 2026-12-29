// The backlit tree and the masonry share the same camera. Classify the
// nearest surface by depth and reflectance, then sample towards the sun.
// The radial pass reads the real gaps between the leaves, even in wide views.
export const groveLight=`
    vec4 wp=clipToWorld*vec4(tex*2.-1.,texture2D(sceneDepth,tex).r*2.-1.,1.);
    float above=wp.y/max(wp.w,.00001)-hallBase.y;
    // In a portrait crop the near paving reflects warm light too, but
    // it must not receive the amber transmission of a backlit leaf.
    float grove=(1.-smoothstep(34.,48.,center))*smoothstep(.31,2.53,above);
    float green=smoothstep(.003,.029,color.g-max(1.072*color.r,.967*color.b));
    float amber=(1.-smoothstep(.0,.035,color.g-color.r))*smoothstep(.022,.152,color.r-color.b);
    float farWall=smoothstep(44.,53.,center)*(1.-smoothstep(85.,105.,center));
    vec3 sky=vec3(1.16,1.128,1.131);
    // A second, broad falloff on the blue parapet, with less haze on stone.
    float slate=smoothstep(.031,.156,color.b-color.r);
    float pale=smoothstep(.209,.422,color.g)*(1.-smoothstep(.598,.83,color.g));
    vec3 white=color*vec3(.962,.978,.989);
    white+=vec3(.055,.058,.069)*pale;
    white=mix(white,color*vec3(.769,.965,1.368),slate);
    vec3 base=mix(color*sky,white,farWall);
    base=mix(base*vec3(.917,.946,.998),base,smoothstep(.146,.372,above));
    float lit=smoothstep(.094,.425,color.g);
    vec3 canopy=color*vec3(1.287,1.402,.815);
    canopy+=vec3(.112,.117,.046)*lit*lit;
    canopy*=1.-.493*(1.-lit);
    canopy*=1.-.328*smoothstep(16.,20.,center)*(1.-smoothstep(24.,28.,center));
    canopy=mix(canopy,canopy*vec3(.327,.385,.174),1.-smoothstep(7.98,9.98,center));
    color=mix(base,canopy,green*grove);
    vec3 honey=color*vec3(.967,.975,.468);
    honey+=vec3(.112,.034,.018)*smoothstep(.108,.61,color.g);
    honey.r=min(.97,honey.r+.035*smoothstep(.051,.676,honey.g));
    honey.g=min(honey.r*.826,honey.g*1.143);
    honey.b=min(honey.g*.273,honey.b+.053*honey.g*honey.g);
    color=mix(color,honey,amber*grove);

    vec2 ref=(.5-flare)/size;
    vec2 g=q-ref*.808;
    vec2 h=q-ref*.646;
    float sun=exp(-d*7.48);
    float spread=exp(-d*d*5.34);
    float rays=0.;
    float jitter=noise(gl_FragCoord.yx);
    for(int i=0;i<10;i++){
      float step=(float(i)+jitter)/12.;
      vec2 uv=mix(tex,flare,step);
      vec3 tint=texture2D(sceneColor,uv).rgb;
      rays+=smoothstep(.55,.992,tint.g)*(1.-.53*step);
    }
    vec3 veil=vec3(.891,.847,.225)*(.636*sun+.057*spread);
    veil+=vec3(.888,.804,.272)*rays*.236*spread;
    // Stray light on the leading diagonal of the lens.
    vec2 axis=normalize(ref);
    float reach=dot(q,axis),sidestep=dot(q,vec2(-axis.y,axis.x));
    float streak=exp(-reach*reach*5.41)*smoothstep(-.052,.113,reach);
    float scatter=.373*exp(-abs(sidestep)*19.7)+.379*exp(-abs(sidestep)*417.);
    float twin=.315*exp(-abs(sidestep+.045)*209.)+.076*exp(-abs(sidestep-.046)*175.);
    veil+=streak*(scatter+twin)*vec3(.47,.474,.15);
    vec3 ghost=vec3(.448,.513,.588)*exp(-dot(h,h)*41.);
    ghost+=vec3(.577,.453,.119)*exp(-dot(g,g)*251.);
    ghost+=vec3(.096,.119,.171)*exp(-dot(q-ref*.438,q-ref*.438)*61.);
    color+=(veil+ghost*(.079+.921*farWall))*max(vec3(.045),1.-color);
`
