// The 2013 straight and 2018 bend show different skies. Cloud bands
// follow wind axes on the sky dome. They have no dependency on a photo,
// a viewport rectangle or the player's camera.
export const fieldSkyGLSL=`
vec3 stadiumSky(vec3 d,float plate){
  float y=max(.001,d.y);
  vec2 horizonPlane=d.xz/(y+.087);
  vec2 vortex=vec2(.734,.679);
  vec2 wind=vec2(dot(horizonPlane,vortex),dot(horizonPlane,vec2(vortex.y,-vortex.x)));
  float plume=vapour(wind*vec2(1.64,6.31)+vec2(1.78,3.73));
  float plumelet=vapour(wind*vec2(6.84,16.2)+plume*1.04);
  float wisp=vapour(wind*vec2(28.62,55.16)+plumelet*2.44);
  float cloud=.51*plume+.31*plumelet+.18*wisp;
  // One initialized result and one return keep ANGLE's D3D compiler
  // from generating an unassigned temporary for the early exit.
  vec3 sky=vec3(0.);
  if(plate>.5){
    float side=dot(d.xz,vec2(.509,.861));
    float rise=y-.071*side;
    float air=1.-smoothstep(.222,.57,rise);
    vec3 blue=mix(vec3(.036,.123,.281),vec3(.046,.256,.512),air);
    vec3 white=mix(vec3(.436,.564,.722),vec3(.873,.926,.987),air);
    float far=1.-smoothstep(.265,.359,rise+.093*(cloud-.5)+.127*max(0.,side-.336));
    float trail=1.-smoothstep(.372,.587,rise);
    float curl=side+.19*(cloud-.5)-.157;
    float breakUp=smoothstep(-.016,.193,curl)*smoothstep(.243,.336,rise+.041*(plumelet-.5))*
      (1.-smoothstep(.346,.434,rise+.154*(cloud-.5)));
    float cirrus=.041+.342*trail+.36*smoothstep(.233,.751,cloud);
    cirrus+=.104*smoothstep(-.034,.093,-side);
    float slit=1.-smoothstep(.03,.137,abs(side+.351)+abs(rise-.562));
    cirrus*=1.-.92*breakUp;
    cirrus*=1.-.84*slit;
    cirrus*=mix(.445,1.,trail);
    float opacity=mix(cirrus,.853+.167*cloud,far)+.126*(wisp-.52);
    sky=mix(blue,white,clamp(opacity,.02,1.));
    sky*=.935+.158*plumelet;
  }else{
    // The sun was out of frame. A warm scattering lobe and thin stretched
    // cirrus sit over the near edge of the stand.
    float left=dot(d.xz,vec2(-.593,.805));
    float rise=y+.292*left*left;
    float end=1.-smoothstep(.169,.741,rise);
    vec3 azure=mix(vec3(.179,.347,.617),vec3(.721,.74,.784),end);
    float window=smoothstep(.03,.731,left);
    float veil=1.-smoothstep(.066,.368,abs(left-.503)+.269*(y-.326));
    float spread=(window*.475+.427*veil)*smoothstep(.125,.492,y);
    float thin=smoothstep(.177,.842,cloud);
    float haze=spread*(.457+.526*thin+.199*(wisp-.5));
    sky=mix(azure,vec3(.84,.807,.865),haze);
    sky*=1.-.216*smoothstep(.51,.813,abs(left));
    sky+=vec3(.093,.056,.05)*veil*end;
    sky+=vec3(.059,.048,.029)*(cloud-.517)*(.49+.744*window);
  }
  return sky;
}`
