// The close porch has two distinct planes. A blurred leaf needs to spread
// beyond its silhouette, including over pixels whose depth is stone. Treat
// the near samples as aperture coverage. No screen-space foliage masks.
export const studyLight=`
      float nearPane=1.-smoothstep(7.68,11.8,center);
      float spin=noise(gl_FragCoord.xy)*6.28319;
      vec2 dir=vec2(cos(spin),sin(spin));
      mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
      float weight=(1.-nearPane)*2.;
      vec3 local=sqrt(color)*weight;
      vec3 nearLight=vec3(0.);
      float coverage=0.;
      vec3 behind=vec3(0.);
      float background=0.,occlusion=0.;
      vec2 unitRadius=size/1080.;
      // A soft central lobe for the beam, followed by the disk of confusion.
      float lens=max(2.21,.73*pixel.y*1080./frameScale);
      for(int i=0;i<10;i++){
        float r=sqrt((float(i)+.47)/10.);
        dir=turn*dir;
        vec2 p=tex+dir*r*unitRadius*lens;
        float w=(1.3-.68*r)*smoothstep(8.8,11.8,depth(p));
        local+=sqrt(texture2D(sceneColor,p).rgb)*w;
        weight+=w;
      }
      vec3 focused=local/max(.001,weight);
      focused*=focused;
      float nearRadius=17.6;
      for(int i=0;i<32;i++){
        float r=sqrt((float(i)+.25)/32.)*nearRadius;
        dir=turn*dir;
        vec2 p=tex+unitRadius*dir*r;
        float d=depth(p);
        float w=(1.-smoothstep(8.8,11.8,d))*smoothstep(r-1.,r+1.,1.166*coc(d));
        vec3 c=texture2D(sceneColor,p).rgb;
        nearLight+=sqrt(c)*w;
        coverage+=w;
        float farSample=smoothstep(8.8,11.8,d);
        behind+=c*farSample;
        background+=farSample;
        float shadow=1.-smoothstep(.065,.159,c.r);
        occlusion+=farSample*shadow*(.86+.32*dir.y-.25*dir.x);
      }
      vec3 blurred=nearLight/max(.001,coverage);
      blurred*=blurred;
      float lum=dot(blurred,vec3(.255,.66,.085));
      float leaf=smoothstep(-.024,.052,blurred.g-blurred.r)*smoothstep(.014,.102,blurred.g-blurred.b);
      float shade=1.-smoothstep(.01,.088,lum);
      blurred*=mix(vec3(1.57,1.294,1.204),vec3(1.372,1.51,1.388),leaf);
      blurred*=1.-shade*mix(.49,.22,leaf);
      blurred+=vec3(.005,.009,.011)*leaf;
      float coat=clamp(coverage/29.,0.,1.);
      if(background<.5&&weight<.15)coat=1.;
      focused=mix(focused,behind/max(.001,background),(1.-smoothstep(.015,4.6,weight))*smoothstep(.014,.9,background));
      float ink=smoothstep(.059,.214,focused.r);
      focused*=mix(vec3(1.342,1.408,1.303),vec3(1.024,1.03,1.041),ink);
      focused+=vec3(.0035,.0038,.0042);
      focused*=1.-ink*occlusion*.021;
      color=mix(focused,blurred,coat);
`
