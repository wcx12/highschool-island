import {TRACK} from './oval.js'
// All plates share one oval. The pitch, sprint strip and finish markings
// are real surfaces. Separate the darker morning exposure from the afternoon
// study while keeping the same coordinates in the racing activity.
export const strips=Object.freeze({rubber:'track-rubber',green:'track-apron',extra:'relay-lines'})

// MSAA alone frequently loses the outer half of a receding white line.
// Filter the analytical centreline when a stroke gets smaller than a pixel.
// Stroke positions come from the same oval that the runners use.
const metric=value=>Number(value).toFixed(6)
const distantPaint=`
  vec2 side=groundUV-vec2(clamp(groundUV.x,${metric(TRACK.west)},${metric(TRACK.east)}),${metric(TRACK.z)});
  float radius=length(side);
  float held=radius-${metric(TRACK.r)};
  float width=${metric(TRACK.lane)};
  float gap=abs(held-clamp(floor(held/width+.5),0.,${metric(TRACK.lanes)})*width);
  float printWidth=max(.0001,fwidth(radius));
  float belt=1.-smoothstep(.014,.044+.548*printWidth,gap);
  float coverage=belt*smoothstep(.044,.074,printWidth)*min(.649,.079/printWidth);
  if(trackStudy<1.5)outgoingLight=mix(outgoingLight,vec3(1.,.99,.864)*min(1.,.18+2.*outgoingLight.r),coverage);
`

const grain=`
float aggregate(vec2 p){
  vec3 a=fract(p.xyx*vec3(.1437,.3153,.2101));
  a+=dot(a,a.yzx+31.314);
  return fract((a.x+a.y)*a.z);
}`

function finish(material,mode,kind){
  const turf=kind==='pitch-grass',ink=kind==='lane-paint'||kind===strips.extra
  const green=kind===strips.green
  const rubber=kind===strips.rubber
  material.customProgramCacheKey=()=>kind+'-field-surface-1'
  material.onBeforeCompile=shader=>{
    shader.uniforms.trackStudy=mode
    shader.vertexShader='varying vec2 ovalXZ;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
      #include <begin_vertex>
      ovalXZ=position.xz;`)
    const shade=`
      vec2 groundUV=ovalXZ;
      // Spots of light on the granules stay on the ground even as the
      // runner moves. Filter the smallest grain out at a distance.
      vec2 footprint=fwidth(groundUV);
      float span=max(footprint.x,footprint.y);
      float large=1.-smoothstep(.014,.151,span);
      float small=1.-smoothstep(.004,.077,span);
      float flecks=(aggregate(floor(groundUV*27.12))-.5)*large;
      float grains=(aggregate(floor(groundUV*83.73))-.5)*small;
      float rough=1.+.124*flecks+.481*grains;
      if(trackStudy>.5)rough+=.223*(aggregate(floor(groundUV*138.29))-.5)*sqrt(large);
      vec3 baked=outgoingLight;
      if(trackStudy>1.5){
        // A long strip of shade crosses the bend in the 2018 image. Its
        // caster is outside the frame and unknown. The falloff is anchored
        // to two ground positions, so the band also works in portrait.
        float band=groundUV.x-.6363*(groundUV.y+194.)+12.68;
        float direct=smoothstep(-.452,.365,band);
        ${rubber?`
          float sky=smoothstep(-17.,-4.,band);
          vec3 maroon=mix(vec3(.0191,.0051,.0081),vec3(.041,.012,.014),sky);
          baked=mix(maroon,vec3(.411,.085,.031),direct);
          baked*=mix(.911,1.057,diffuseColor.r);
          baked*=1.+.07*flecks;
        `:turf?`
          // The green extension in the laterally offset view ends sooner.
          // A red margin continues into the near, shadowed corner.
          baked=mix(vec3(.023,.0057,.0091),baked*.913,direct);
        `:green?`
          vec3 blue=vec3(.0024,.039,.054);
          baked=mix(blue,baked*vec3(1.33,1.19,1.24)+vec3(.008,.04,.02),direct);
        `:ink?`
          float weathered=smoothstep(3.,12.,-band);
          baked=mix(vec3(.053,.042,.039)+vec3(.111,.104,.092)*weathered,baked*.97,direct);
          baked*=.896+.301*flecks;
        `:''}
      }else if(trackStudy>.5){
        ${rubber?`
          float exposed=1.-smoothstep(-175.3,-169.5,groundUV.y);
          float edge=smoothstep(-166.,-164.5,groundUV.y);
          baked*=vec3(.924,.784,1.039);
          baked*=vec3(1.,1.,1.)+exposed*vec3(.014,.018,-.12)-edge*vec3(.207,.197,.238);
          baked*=1.+.049*flecks;
        `:green?`
          baked*=vec3(.009,.54,.345);
        `:turf?`
          baked*=vec3(.921,.807,.144);
        `:ink?`
          baked*=vec3(1.,1.,1.131);
        `:''}
      }
      outgoingLight=baked*${rubber?'rough':'(1.+(rough-1.)*.519)'};
      ${rubber?distantPaint:''}
      #include <opaque_fragment>`
    shader.fragmentShader='varying vec2 ovalXZ;\nuniform float trackStudy;\n'+grain+'\n'+
      shader.fragmentShader.replace('#include <opaque_fragment>',shade)
  }
}
export function coatTrack(palette){
  const study={value:0}
  const coat=(id,src)=>{
    palette.define(id,palette.get(src).clone(),{casts:false})
    if(palette.metric.has(src))palette.metric.add(id)
  }
  coat(strips.rubber,'grain')
  coat(strips.green,'grain')
  coat(strips.extra,'lane-paint')
  for(const kind of ['lane-paint','pitch-grass',...Object.values(strips)]){
    finish(palette.get(kind),study,kind)
  }
  const extra=palette.get(strips.extra)
  return photo=>{
    study.value=photo==='curve'?2:photo==='straight'?1:0
    extra.visible=photo!=='curve'
  }
}
