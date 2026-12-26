// An original sky dome. The warmer lobe and the moon have fixed directions in the
// island, so they stay put when the player looks away, rotates the phone or walks.
export const nightSkyGLSL=`
vec3 oldSky(vec3 d,vec3 daySky,float weight){
  vec3 glowDir=normalize(vec3(-.55,.518,-.669));
  vec3 delta=d-glowDir;
  float aura=exp(-9.07*dot(delta,delta));
  float nebula=.76+.12*noise(d.xz*26.)+.18*noise(d.zy*8.)+.13*noise(d.yx*14.);
  vec3 ember=mix(vec3(.090,.070,.108),vec3(.427,.257,.281),aura*nebula);
  ember+=vec3(.055,.033,.031)*pow(max(0.,1.-abs(d.y)),3.4);
  vec3 deep=mix(daySky*.58,pow(ember,vec3(2.27)),weight);

  // Procedural, non-astronomical stars on angular cells. Use a very small
  // derivative-limited halo so distant points survive a phone-sized buffer.
  vec2 uv=vec2(atan(d.z,d.x),asin(clamp(d.y,-1.,1.)))*65.9;
  vec2 cell=floor(uv);
  float a=hash21(cell+vec2(95.3,17.4)),b=hash21(cell+vec2(-53.8,7.3));
  vec2 pos=vec2(a,b)*.84+.08;
  float len=length(fract(uv)-pos);
  float magnitude=hash21(cell+3.);
  float strength=smoothstep(.39,.87,magnitude);
  float w=.038+.035*pow(magnitude,13.);
  float aa=clamp(length(fwidth(uv)),.029,.146);
  float signal=exp(-len*len/(w*w*.297+aa*aa*.112))*(.33+.26*a)*strength;
  signal*=.83+.17*sin(a*30.+time*(.3+b));
  signal+=exp(-len*len*163.)*step(.968,magnitude)*.035;
  signal*=smoothstep(.02,.36,d.y)*smoothstep(.0,.07,1.-d.y);
  deep+=mix(vec3(.7,.81,1.),vec3(1.,.82,.69),b)*signal;
  vec3 moonDir=normalize(vec3(-.5353,.6961,-.5197));
  float angle=length(d-moonDir);
  float moon=1.-smoothstep(.00457,.00527,angle);
  float glow=.016*exp(-angle*119.)+.078*exp(-angle*347.);
  float stone=.51+.43*noise(d.xy*295.)+.16*noise(d.yz*907.);
  vec3 rose=vec3(.826,.471,.332);
  deep+=rose*(moon*stone*.64+glow);
  return deep;
}
`
