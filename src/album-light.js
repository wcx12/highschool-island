// A small cumulus bank and two drifting wisps in local sky coordinates.
// The sky turns with the model. No texture is fetched from a photograph.
export const albumSky=`
vec3 albumClouds(vec3 d){
  vec2 v=vec2(dot(d.xz,skyEast),dot(d.xz,vec2(-skyEast.y,skyEast.x)));
  vec2 p=vec2(dot(v,vec2(.65855,-.75256)),d.y);
  vec2 uv=v/(d.y+.096)*vec2(2.56,2.94)+time*vec2(.005,.003);
  float a=vapour(uv*4.71+vec2(6.,.08));
  float b=vapour(uv*14.71+vec2(7.,2.396));
  float bank=min(length((p-vec2(-.301,.494))*vec2(8.86,17.71)),
                 length((p-vec2(-.337,.436))*vec2(12.6,19.28)));
  bank=min(bank,length((p-vec2(-.396,.516))*vec2(24.,32.)));
  float puff=min(length((p-vec2(-.006,.583))*vec2(33.,76.)),
                 length((p-vec2(.218,.553))*vec2(18.,27.)));
  float streak=1.-smoothstep(.42,1.34,puff+(.55-a)*1.74+(.56-b)*1.12);
  float cotton=1.-smoothstep(.57,1.18,bank+(.49-a)*1.11+(.51-b)*.82);
  vec3 sky=mix(horizon,zenith,pow(smoothstep(.204,.653,p.y),.86));
  float lit=smoothstep(-.307,.206,p.x);
  sky+=vec3(.018,.051,.059)*lit;
  vec3 cloud=mix(vec3(.828,.899,.958),vec3(1.,.986,.962),a);
  return mix(sky,cloud,clamp(.776*cotton+.543*streak,0.,1.)*smoothstep(.11,.32,d.y));
}
`

// Slightly soften distant wall joints, letting the thin raised strokes
// keep their contrast. The nearby leaves get the wider disc in the lens.
export const albumLight=`
      vec2 q=(tex-.5)/size;
      float a=noise(gl_FragCoord.xy)*6.283185;
      vec2 dir=vec2(cos(a),sin(a));
      mat2 turn=mat2(-.73737,.67549,-.67549,-.73737);
      vec3 filtered=sqrt(color)*2.;
      float amount=2.;
      float r0=max(3.54,.878*pixel.y*1080./frameScale);
      for(int i=0;i<12;i++){
        float r=sqrt((float(i)+.46)/12.);
        vec2 p=tex+dir*r*r0*size/1080.;
        dir=turn*dir;
        float w=(1.-.31*r);
        filtered+=sqrt(texture2D(sceneColor,p).rgb)*w;
        amount+=w;
      }
      float object=1.-smoothstep(105.,265.,center);
      float distant=smoothstep(7.8,17.,center);
      vec3 soft=filtered/amount;
      color=mix(color,soft*soft,mix(.724,.817,distant));
      float nearLight=(1.-smoothstep(5.,22.,center))*smoothstep(-.19,.32,q.y);
      color*=vec3(1.006,.998,.982);
      color*=1.-.073*smoothstep(.45,.92,length(q));
      color+=vec3(.239,.195,.018)*nearLight*smoothstep(.074,.291,color.g);
      // Under the eaves the side light just catches the top leaves.
      float foliage=smoothstep(.003,.112,color.g-color.b)*(1.-smoothstep(.012,.13,color.r-color.g));
      float shoot=smoothstep(9.,12.,center)*(1.-smoothstep(19.,24.,center))*foliage;
      color*=mix(vec3(1.),vec3(1.248,.933,.721),shoot);
      color+=vec3(.267,.191,.019)*shoot*smoothstep(.1,.43,color.g);
      // A row of internal reflections follows the line from the bright
      // corner of the sky towards the sunlit rim above the second pillar.
      vec2 sunPoint=q-vec2(-.585,.581);
      color+=vec3(.403,.267,.041)*exp(-dot(sunPoint,sunPoint)*9.2);
      vec2 glint=q-vec2(-.011,.223);
      float wash=exp(-dot(glint,glint)*19.);
      color+=vec3(.258,.176,.007)*wash*smoothstep(.035,.39,color.r)*object;
      color+=vec3(.214,.165,.061)*exp(-dot(glint,glint)*70.)*object;
      vec2 sunlit=q-vec2(.289,.285);
      color+=vec3(.23,.228,.077)*exp(-dot(sunlit,sunlit)*38.)*nearLight;
      vec2 gleam=q-vec2(-.153,.032);
      color+=vec3(.123,.063,.001)*exp(-dot(gleam,gleam)*36.)*smoothstep(.2,.91,color.r)*object;
      float spot=1.-smoothstep(.056,.068,length(q-vec2(-.115,.319)));
      float dotA=1.-smoothstep(.017,.027,length(q-vec2(-.182,.39)));
      float dotB=1.-smoothstep(.117,.137,length(q-vec2(-.365,.557)));
      color+=vec3(.204,.143,.051)*(spot+.58*dotA+.49*dotB);
`
