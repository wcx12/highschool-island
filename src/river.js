import * as T from 'three'
import {rng,PI,TAU,clamp,lerp} from './math.js'
import {shade,blend,rectUV} from './mesh.js'
import {waterfrontCars} from './parked.js'
import {highRise} from './city.js'
import {steppedShore} from './riverbank.js'
import {tree,shrub} from './trees.js'
import {lamp} from './avenue.js'
import {bench,grassStrip,tinyFlowers} from './furniture.js'

const waterY=-20.1
// A small custom water shader uses the same sunlight, haze and sky as the rest of the island.
// It does not render the campus a second time. Reflected shore light is an impression.
const waterVertex=`
varying vec3 where;
varying vec2 river;
void main(){
  vec4 p=modelMatrix*vec4(position,1.);
  where=p.xyz;
  river=position.xz;
  gl_Position=projectionMatrix*viewMatrix*p;
}`
const waterFragment=`
varying vec3 where;
varying vec2 river;
uniform float time,stars;
uniform vec3 horizon,zenith,glow,sun;
float h(vec2 p){
  vec3 q=fract(vec3(p.xyx)*vec3(.109,.104,.097));
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float n(vec2 p){
  vec2 a=floor(p),f=fract(p);
  f=f*f*(3.-2.*f);
  return mix(mix(h(a),h(a+vec2(1,0)),f.x),mix(h(a+vec2(0,1)),h(a+1.),f.x),f.y);
}
float swell(vec2 uv){
  float t=time*.29;
  float wide=n(uv*vec2(.15,1.13)+vec2(t*.46,t));
  float mid=n(uv*vec2(.43,2.79)+vec2(t,t*1.73)+wide);
  return wide+.48*mid+.21*n(uv*vec2(.87,5.51)+vec2(-t,t*.71)+mid);
}
void main(){
  vec3 V=normalize(cameraPosition-where);
  float d=distance(cameraPosition,where);
  vec2 uv=river;
  float f=swell(uv);
  float calm=1.-.77*smoothstep(75.,460.,d);
  vec3 N=normalize(vec3((f-swell(uv+vec2(.11,0.)))*.85*calm,1.,(f-swell(uv+vec2(0.,.081)))*.57*calm));
  vec3 R=reflect(-V,N);
  float grazing=pow(1.-clamp(dot(N,V),0.,1.),3.6);
  float sky=clamp(R.y*2.,0.,1.);
  vec3 reflection=mix(horizon,zenith,sky*.63);
  float olive=n(uv*.027+time*.004);
  vec3 ink=mix(vec3(.053,.16,.157),vec3(.165,.201,.155),olive);
  ink*=1.-.87*stars;
  float wake=smoothstep(.95,1.33,f);
  vec3 col=mix(ink,reflection,.19+.58*grazing);
  col*=.86+f*.124+wake*.113;
  float a=clamp(dot(R,sun),0.,1.);
  col+=glow*(.21*pow(a,14.)+.85*pow(a,180.)+1.96*pow(a,1300.))*calm;
  float glints=h(vec2(floor(atan(V.x,V.z)*62.+(f-.84)*1.48),0.));
  col+=vec3(.86,.42,.12)*smoothstep(.75,1.,glints)*wake*stars*smoothstep(31.,70.,d);
  col=mix(col,horizon,.54*smoothstep(118.,530.,d));
  gl_FragColor=vec4(col,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
function riverSurface(b,light){
  const geometry=new T.PlaneGeometry(1650,1650)
  geometry.rotateX(-PI/2)
  const mat=new T.ShaderMaterial({uniforms:light.uniforms,vertexShader:waterVertex,fragmentShader:waterFragment})
  b.palette.define('jialing-water',mat,{casts:false,receives:false})
  const surface=new T.Mesh(geometry,mat)
  surface.name='嘉陵江 · 水波'
  surface.position.set(0,waterY,-148)
  b.group.add(surface)
}

const bankPoint=(a,k=1)=>[Math.cos(a)*271*k, -133+Math.sin(a)*354*k]
// A continuous far bank. The skyline is condensed for a readable silhouette from the gate.
function skyline(b){
  const r=rng(1412),n=146
  const heights=Array.from({length:n},(_,i)=>{
    const a=i*TAU/n
    const q=a>4.49&&a<5.97?.24:a>1.04&&a<1.7?.292:a>.66&&a<2.74?.52:.8
    return [r(3.1,8.01)+2*Math.cos(a*6),q*(r(12,19)+Math.cos(a*6)*7),q*(45+r(1,8)+Math.sin(7*a)*15)]
  })
  const rim=i=>{
    const a=i*TAU/n
    const [h1,h2,h3]=heights[i%n]
    function spot(k,y){const [x,z]=bankPoint(a,k);return [x,y,z]}
    return [spot(.928,-22),spot(.939,-14.8),spot(.951,-13.2),spot(.967,-13),spot(.97,-8.2),spot(.984,-6.7),spot(1,h1-8.5),spot(1.19,h2),spot(1.55,h3)]
  }
  const colors=['#958675','#667069','#b0a796','#757168','#57664d','#5b7254','#58836a','#637a7b']
  for(let i=0;i<n;i++){
    const a=rim(i),c=rim(i+1)
    for(let j=0;j<8;j++){
      b.quad(a[j],c[j],c[j+1],a[j+1],shade(colors[j],r(.82,1.17)),'both')
    }
    if(i%2===1)b.beam(a[3],c[3],.23,.53,'#f4c985','lantern')
    b.beam(a[5],c[5],.57,.36,'#c8bdab')
  }
  const paint=['#ded5c7','#d6c7aa','#b7b6af','#b8c5ca','#ceb9a9','#9badaa','#a7b3b4','#d4d7d6']
  const styles=['row','grid','ledger']
  for(let i=0;i<80;i++){
    const a=TAU*i/80
    const [x,z]=bankPoint(a,1.032+r(-.033,.039))
    const alongGate=z>137&&x>=-37&&x<=188
    const behindField=a>4.49&&a<5.97
    const acrossRiver=a>1.58&&a<2.94
    const h=alongGate?r(12,19):behindField?r(8,17):acrossRiver?r(10,i%4?21:34):r(15,63)
    const color=blend(paint[i%paint.length],'#b4cad9',alongGate?.73:.36)
    if(i%5!==3)highRise(b,x,z,r(11,19),r(11,19),h,color,styles[i%3],-8,Math.round(h/3.5),i+729)
    if(i%5===2&&!behindField){
      const size=r(6,14)
      highRise(b,x+8,z+6,size*.85,size,h*.68,shade(color,1.04),i%2?'row':'grid',-7,Math.round(h/4.5),i+55)
    }
    if(i%4!==1&&!alongGate){
      const [u,v]=bankPoint(a+.036,1.174)
      let h=r(39,109)+16*Math.sin(a*3.7)
      if(a>2.64&&a<4.26)h*=.62
      if(a>.65&&a<1.12)h*=.38
      if(behindField)h*=.21
      if(acrossRiver)h*=.42
      highRise(b,u,v,r(15,27),r(17,31),h,blend(color,'#acbed2',.5),styles[(i*7+4)%3],-3,Math.round(h/3.48),2171-i)
    }
  }
  // The stepped blue silhouette beyond the arch is a study of the published
  // reverse view. There is no correspondence to individual city buildings.
  b.box(78,-14,228,167,13.1,41,'#617064')
  for(const [x,top,z,w,d] of [
    [145,28,213,13,11],[114,35,214,12,10],[104.5,38,213,8,9],
    [101,41.8,225,12,12],[90,38,208,10,9],[84.3,37.6,221,15,15],
    [69.8,37.7,216,9,9],[59.2,25.7,209,9,10],[52.7,35.1,216,8,7],
    [42,27.7,211,8,11],[3.1,34.5,218,7,9]
  ]){
    highRise(b,x,z,w,d,top+8,'#81b8e1','grid',-8,Math.floor(top/3.4)+2,Math.floor(x))
  }
}

function bridge(parent){
  // A five-span concrete deck, intentionally compressed and detached from real coordinates.
  const A=[-237,-49],B=[-35,237]
  const L=Math.hypot(B[0]-A[0],B[1]-A[1]),theta=-Math.atan2(B[1]-A[1],B[0]-A[0])
  const b=parent.fork('远桥',[A[0],0,A[1]],theta)
  const point=[0,.139,.38,.62,.86,1].map(k=>L*k)
  const y=3.64,w=12.31
  b.box(L/2,y-.36,0,L,.72,w,'#c9c2aa')
  b.floor(L/2,y+.023,0,L,w-.46,'#6d706d')
  for(let j=0;j<point.length-1;j++){
    const first=point[j],len=point[j+1]-first
    const arch=t=>y-1.14-.58*len/70-.00085*len*len*(1-2*t)**2
    for(const sign of [-1,1]){
      for(let i=0;i<15;i++){
        const q=i/15,r=(i+1)/15
        const l=first+q*len,k=first+r*len,h=arch(q),d=arch(r)
        const side=sign*(w*.5-1.12)
        b.quad([l,h,side],[k,d,side],[k,y-.48,side],[l,y-.48,side],'#c9c5b7','both',null,[0,0,sign],[.77,.77,.97,.97])
        b.quad([l,h,0],[k,d,0],[k,d,side],[l,h,side],'#888a82','both')
      }
      const x=first
      for(const dx of [-1.27,1.27]){
        b.box(x+dx,(arch(0)+waterY)/2,sign*2.81,1.51,arch(0)-waterY+2.11,4.25,'#bcb9ac','plain',{shade:[.52,.55,1,1]})
        b.box(x+dx,arch(0)-.01,sign*2.81,2.28,2.04,5.24,'#c6beb0')
      }
      b.box(x,waterY+.39,sign*2.81,6.72,1.56,5.81,'#756b5b')
    }
  }
  for(const sign of [-1,1]){
    const z=sign*(w*.5-.04)
    b.box(L/2,y+.21,z,L,.421,.203,'#d2cdc1')
    b.box(L/2,y-.102,z+sign*.13,L,.107,.091,'#ffe6b2','lantern')
    for(let i=0;i<39;i++){
      const x=L*i/39
      b.post(x,z,y,3.37,.059,'#626769','plain',5,.039)
      b.beam([x,y+3.34,z],[x,y+3.62,z-sign*.68],.09,.101,'#6c756d')
      b.box(x,y+3.61,z-sign*.75,.5,.123,.41,'#ffd590','lantern')
    }
  }
  const random=rng(5521)
  for(let i=0;i<32;i++){
    const x=random(2,L-1.8),z=(i%2?1:-1)*random(1.1,4.82)
    const col=['#d8d5ce','#a99a8b','#855c4b','#dedfdb','#887237'][i%5]
    b.box(x,y+.31,z,1.51,.59,.65,col)
    b.box(x-.03,y+.7,z,1.06,.36,.618,'#5e676e')
  }
}

function ferry(parent){
  const b=parent.fork('江上客船',[-32,waterY,84])
  const rim=(n,r,h)=>[Math.sign(Math.cos(n))*(5.12+Math.pow(Math.abs(Math.cos(n)),.78)*3.1)*r,h,Math.sin(n)*1.73*r]
  const points=[0,.36,.84,1.35,1.52,1.62,1.83,2.4,2.79,PI,3.49,3.93,4.4,4.61,4.76,4.86,5.17,5.73,6.07,TAU]
  for(let i=1;i<points.length;i++){
    const a=points[i-1],c=points[i]
    for(const [h,r,d,k,col] of [[-.17,.91,.45,1,'#923b31'],[.45,1,.96,1.02,'#e3dbbd'],[.96,1.02,1.01,.01,'#cfbd9f']]){
      b.quad(rim(a,r,h),rim(c,r,h),rim(c,k,d),rim(a,k,d),col,'both')
    }
  }
  for(let i=0;i<2;i++){
    const y=1.019+i*1.219,w=10.56-i*3.26
    b.box(-.69,y+.556,0,w,1.12,2.56,'#e2e0ce')
    b.box(-.69,y+1.17,0,w+.76,.171,2.912,i?'#428b8d':'#e5d3b5')
    for(const s of [-1,1]){
      for(let j=0;j<(i?7:11);j++)b.box(-w/2-.12+j*.949,y+.694,s*1.31,.824,.62,.07,'#586e76')
      b.box(w/2-.68,y+.688,s*.6,.063,.62,1.08,'#607479')
    }
  }
  b.post(1.3,0,3.45,1.8,.048,'#463d39','plain',6)
  b.box(1.3,5.23,0,.12,.17,.12,'#ffe0be','lantern')
  for(const s of [-1,1]){
    for(let i=0;i<13;i++)b.beam([-8.4-i*.79,.038,s*(1.4+i*.25)],[-7.81-i*.77,.038,s*(1.21+i*.24)],.127,.036,'#b8d2ce')
  }
  return b.group
}
// A fictional continuation of the river street, with a tree-lined turn.
// Painted windows and awnings use no commercial names or photographic signs.
export function streetEnd(b){
  const pick=rng(13707)
  for(const [x,z,w,d] of [[25.2,19.58,19.8,4.46],[36.62,20.61,4.88,5.15],[36.18,32.38,5.1,4.08]]){
    b.box(x,.32,z,w,.64,d,'#92816a','base')
    b.box(x,.636,z,w+.086,.071,d+.104,'#cbb89b','grain')
    b.floor(x,.681,z,w-.36,d-.45,'#455029','grain')
    for(let i=0;i<w/1.04;i++){
      shrub(b,x-w*.5+.46+i*1.03,1.13,z+pick(-1,1),.91,pick(.57,.85),.997,'#506632',1978+i,24)
    }
  }
  for(const [i,x]of [16.97,21.61,26.61,31.18,36.72].entries()){
    const h=pick(7.73,10.78),w=pick(5.81,8.12)
    tree(b,x,.67,19.47+i*.25,i===0?3.65:i===1?4.83:h,i===0?3.5:i===1?4.7:w,i%2?'banyan':'fresh',387+i,1)
  }
  tree(b,35.46,.66,32.41,11.81,9.46,'banyan',392,2)
  // The far parapet sits beyond the end of the walkable strip.
  b.box(38.18,.57,26.1,.204,1.14,8.09,'#a09383','base')
  b.box(38.18,1.092,26.1,.344,.123,8.19,'#c9bfaf','grain')
  for(let i=0;i<8;i++){
    shrub(b,39.37,.546,22.6+i,1.27,pick(.71,1.22),1.06,'#416537',3050+i,22)
  }
  // Distant low buildings behind the first tier of foliage.
  for(let i=0;i<3;i++){
    const x=26.11+i*5.21
    highRise(b,x,10.37,5.25,10.28,7.09+2.17*(i%2),i%2?'#b5a695':'#b6aca1','row',-.21,3,799+i)
  }
}

export function streetWindows(b,x,i){
  const ink=['#87604a','#435d60','#ac7257','#50726b','#b28a62','#475061','#886d59'][i]
  const paint=['#efe0c3','#e5d1b9','#d7dacf','#eed8bf'][i%4]
  b.panel(x,1.67,38.316,5.62,2.77,'#637486','window',PI)
  for(let j=-2;j<=2;j++){
    const y=1.07+.258*(j%2)
    b.box(x+j*1.04,2.564,38.248,1.01,.043,.042,paint,'grain')
    b.box(x+j*1.04,y*.5,38.215,.823,y,.073,ink,'grain')
  }
  for(let j=0;j<14;j++){
    const u=x-3.04+(j+.5)*.434
    const tone=i%2===0&&j%2===1?paint:ink
    b.beam([u,3.5,38.426],[u,3.107,37.522],.439,.047,tone,'grain')
    b.box(u,3.032,37.509,.433,.168,.059,tone,'grain')
  }
  for(const s of [-1,1]){
    b.box(x+s*3.03,1.67,38.28,.283,3.22,.479,'#e4d7c4','stone')
    b.box(x+s*2.27,.452,37.69,.895,.39,.64,'#a2826b','base')
    shrub(b,x+s*2.27,.817,37.69,.46,.37,.392,'#5d803d',9523+i,22)
  }
  b.box(x,3.79,38.523,5.962,.064,.49,'#817065','grain')
  for(let j=-2;j<=2;j++)b.box(x+j*1.11,3.643,38.304,.49,.052,.116,'#fff1cb','lantern')
}

// A small paper boat mosaic beyond the road. An echo of graduation day,
// in place of the lettering and advertisements in the school photograph.
function paperBoat(b){
  const x=8.584
  b.box(x,3.422,37.387,9.36,3.621,.187,'#fffcf6','grain')
  b.box(x,5.26,37.387,9.47,.1,.32,'#ecece7','grain')
  b.box(x,1.607,37.387,9.47,.133,.334,'#e9eae5','grain')
  const color=['#437491','#ab6b44','#385772','#2b6373','#6498a7','#b29d68']
  const square=(x,y,w,h,c)=>b.panel(x,y,37.261,w,h,c,'plain',PI)
  for(const [i,[u,v,w]] of [[.33,3.3,.81],[1.047,3.767,.48],[1.71,3.99,.338],[2.24,4.018,.21],
    [-.64,4.152,.39],[-.4,2.471,.532],[1.32,2.653,.378],[2.41,3.18,.289]].entries()){
    square(x+u,v,w,w,color[i%6])
  }
  for(let i=0;i<3;i++)square(x-2.408+i*.26,3.705-i*.334,2.31-i*.545,.127,color[i===2?4:2])
  const v=(u,y)=>[x+1.374+u,y,37.238]
  const sail=(a,c,d,col)=>b.quad(a,c,d,d,col,'both')
  sail(v(-1.1,3.56),v(.13,3.28),v(.46,2.72),'#d06330')
  sail(v(.46,2.72),v(.13,3.28),v(1.5,3.4),'#184d73')
  sail(v(-.63,3.368),v(.113,4.025),v(.71,3.27),'#5986ae')
}

function quay(b){
  streetEnd(b)
  waterfrontCars(b)
  // A small fictional lookout beside the game island. No real street layout is reproduced.
  b.floor(1,.046,26.1,76.7,7.82,'#736f6a','grain')
  for(const v of [22.36,29.8])b.box(0,.086,v,77,.16,.219,'#b4a899','grain')
  for(let i=-10;i<10;i++)b.floor(i*3.8,.055,26.1,1.88,.123,'#dbcb9d')
  for(let i=-5;i<=5;i++)b.floor(i*.73,.062,26.12,.41,6.78,'#dddcd0','grain')
  for(let i=0;i<7;i++){
    const x=-10.8+i*6.42,h=i===1||i===5?5.61:4.96
    b.box(x,h*.5,41.31,6.42,h,5.21,'#d5d6cb','stone')
    b.box(x,h+.053,41.31,6.61,.21,5.57,'#ebede8','grain')
    b.box(x,1.7,38.53,5.57,2.85,.38,i%2?'#617476':'#76776e')
    b.box(x,3.25,38.42,6.31,.16,1.41,i%3?'#cdb595':'#927964','grain')
    b.box(x,.27,38.31,5.88,.52,.512,'#beaea2','base')
    for(let u=-2.33;u<2.6;u+=1.04)b.box(x+u,1.65,38.33,.096,2.76,.082,'#dddacf')
    streetWindows(b,x,i)
  }
  for(let i=0;i<5;i++){
    const x=-16+i*11.3
    b.box(x,.21,34.74,3.37,.42,2.71,'#998879','base')
    b.box(x,.431,34.74,3.52,.099,2.86,'#cec0aa','grain')
    tree(b,x,.496,34.74,[5.88,3.31,2.64,4.69,5.85][i],i===2?2.88:4.9,'fresh',523+i,0)
    shrub(b,x,.93,34.74,1.6,.79,1.299,'#497338',2721+i,19)
  }
  for(let i=0;i<5;i++)lamp(b,-22.8+i*13.72,0,32.18,i%2?1:-1)
  paperBoat(b)
  const deck=b.fork('江边小站')
  const x=-33.1,z=36.02
  for(let i=0;i<24;i++){
    const v=z-6.49+i*.563
    deck.box(x,.074,v,20.56,.154,.542,i%3?'#9e7853':'#a9835c','grain')
  }
  const rail=(a,c)=>{
    const [u,v]=a,[m,n]=c
    const count=Math.ceil(Math.hypot(m-u,n-v)/1.91)
    for(let i=0;i<=count;i++){
      const k=i/count,X=lerp(u,m,k),Z=lerp(v,n,k)
      deck.box(X,.65,Z,.142,1.22,.142,'#473a34','metal')
      if(i%3===1)deck.box(X,1.32,Z,.165,.25,.165,'#ffedb6','lantern')
    }
    for(const [h,w] of [[.36,.044],[.62,.044],[.85,.044],[1.21,.142]])deck.beam([u,h,v],[m,h,n],w,w,h<1?'#5b513d':'#754d32')
  }
  rail([-43.17,29.5],[-43.17,42.34]);rail([-43.17,42.34],[-23.04,42.34]);rail([-23.04,42.34],[-23.04,31.46])
  for(const X of [-40,-30.2])bench(deck,X,.154,31.13,0,2.92)
  for(const X of [-41.85,-24.48]){
    deck.box(X,.397,40.97,2.13,.51,2.02,'#736754','base')
    shrub(deck,X,.939,40.97,.976,.669,.853,'#77883e',5201+X,26)
    tinyFlowers(deck,X,1.428,40.97,1.5,1.26,'#d77a71',20)
  }
}

export function riverScene(root,light){
  const backdrop=root.fork('山城 · 远景')
  riverSurface(backdrop,light);skyline(backdrop);bridge(backdrop)
  steppedShore(backdrop,bankPoint)
  const boat=ferry(backdrop)
  quay(root.fork('北区路 · 写意'))
  return t=>{
    const s=t*.014-.25
    boat.position.set(-71+52*Math.sin(s),waterY+.049*Math.sin(t*1.29),127+13*Math.sin(.9*s))
    boat.rotation.y=-.109+.038*Math.sin(s)
    boat.rotation.z=.013*Math.cos(t*.97)
  }
}
