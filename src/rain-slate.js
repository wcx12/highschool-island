import {ShaderMaterial,Vector3} from 'three'
import {HALL} from './plan.js'

// On small GPUs use one extra quad. It samples only the two existing
// generated textures, with no offscreen target, depth copy or new scene.
export function lightPaving(b,sign,art){
  const slab=b.fork('雨后 · 省电水面')
  const id=b.palette.define('rain-slate',new ShaderMaterial({
    uniforms:{
      paper:{value:b.palette.get(art).map},
      tiles:{value:b.palette.get('paver').map},
      base:{value:new Vector3(...HALL)}
    },
    vertexShader:`
      varying vec3 vLocal;
      void main(){
        vLocal=position;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }`,
    fragmentShader:`
      varying vec3 vLocal;
      uniform vec3 base;
      uniform sampler2D paper,tiles;
      void main(){
        vec2 p=vLocal.xz;
        vec3 dir=normalize(vLocal+base-cameraPosition);
        vec2 n=vec2(${Math.sin(sign.angle)},${Math.cos(sign.angle)});
        vec2 t=vec2(n.y,-n.x);
        vec2 q=p-vec2(${sign.x},${sign.z});
        float distanceToSign=dot(q,n)/max(.001,-dot(dir.xz,n));
        vec3 slate=texture2D(tiles,(p+base.xz)/vec2(7.7,-6.4)).rgb;
        vec3 rain=texture2D(tiles,(p*vec2(.816,2.7)+.64)/5.5).rgb;
        float wave=(rain.g-.791)*.61+.036*sin(dot(p,vec2(27.7,33.6)));
        float u=dot(q+dir.xz*distanceToSign,t)/${sign.w}+.5+wave;
        float v=-dir.y*distanceToSign/${sign.h}+wave*.524;
        float a=1.-smoothstep(.396,.538,abs(u-.5));
        a*=smoothstep(-.05,.06,v)*(1.-smoothstep(.63,1.04,v))*step(.001,distanceToSign);
        vec3 sky=vec3(.639,.688,.713);
        float trees=smoothstep(.06,.31,dir.z+.036*wave);
        sky*=1.-.64*trees;
        vec3 shade=texture2D(paper,vec2(clamp(u,.02,.98),clamp(v,.025,.997))).rgb;
        vec3 water=mix(sky,shade,a);
        vec3 color=mix(slate*vec3(.627,.656,.675),water,.336+a*.233+wave);
        color*=1.-(1.-smoothstep(.186,.313,abs(p.x-21.48+wave*.53)))*(.41+wave);
        gl_FragColor=vec4(color,1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`
  }),{casts:false,receives:false})
  slab.floor(0,.021,24,84,47,'#ffffff',id)
  return slab.group
}
