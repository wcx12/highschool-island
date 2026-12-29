import {rng,clamp,PI} from './math.js'
import {rectUV,shade,blend} from './mesh.js'
import {tree,shrub,card} from './trees.js'
import {TRACK} from './oval.js'
import {curtains,behindGrove} from './field-garden.js'
import eye from './field.json' with {type:'json'}

// The straight fixes an angle, not a depth. The raised western end was
// previously hiding the distant planted ledge in the view past the bodhi.
// Recede smoothly along rays through the straight's eye. This is a static
// adjustment of the background bank shared by all views and all walks.
// Its toe stays beyond the far track boundary. Neither the oval nor the
// planted walls at the playable margin depend on this estimate.
const retreat=.475
export function slopeRay(p,n,i=0){
  const t=clamp((-p[i]-18)/31)
  if(t===0)return
  const f=1+retreat*t*t*(3-2*t),df=-6*retreat*t*(1-t)/31
  const x=p[i]-eye.x,y=p[i+1]-TRACK.y-eye.y,z=p[i+2]-eye.z
  p[i]+=(f-1)*x;p[i+1]+=(f-1)*y;p[i+2]+=(f-1)*z
  if(df===0)return
  // Inverse transpose of f I + df (x,y,z) e_x^T.
  const dot=n[i]*x+n[i+1]*y+n[i+2]*z
  const u=n[i]-df*dot/(f+df*x)
  const length=Math.hypot(u,n[i+1],n[i+2])
  if(length>0){n[i]=u/length;n[i+1]/=length;n[i+2]/=length}
}

// A stepped green bank behind the practice goal. The form is derived from the public
// clock/track and straight views. Fine gaps, stones and foliage are drawn procedurally.
function hangingGarden(b,y,depth,elevation){
  const pick=rng(34018)
  // Distinct slender sprays along the curved bank, growing from a woody stem.
  // The little foliated masses are drawn from both directions along the oval.
  const count=b.palette.low?64:142
  for(let i=0;i<count;i++){
    const x=pick(-9.44,19.61),high=elevation(x)
    const h=pick(2.64,high+.83),len=Math.min(h-.71,pick(1.03,5.98))
    const z=depth(x)+pick(2.97,4.09)
    const green=blend('#234524','#8eac37',pick(.039,.75))
    const s=pick(-.428,.429),offset=pick(-PI,PI)
    const n=Math.ceil(len/(b.palette.low?.452:.311))
    const p=(t)=>[x+s*t+.096*Math.cos(5*t+offset),y+h-len*t,z+Math.sin(3.9*t+offset)*.134+.172*t]
    const base=p(0),tip=p(1)
    b.tube([base[0]-.09,base[1]+.36,depth(x)+.28],base,.037,.027,'#564428','plain',4)
    if(!b.palette.low)b.tube(base,tip,.021,.01,'#483a27','plain',4)
    for(let j=0;j<n;j++){
      const t=(j+pick(0,.73))/n
      const point=p(t),w=pick(.284,.664)*(1-.41*t)
      const ink=shade(green,pick(.49,1.34)*(1.09-.29*t))
      card(b,point,[w,pick(-.113,.12),w*.58],[.31*w,w*pick(1.04,1.83),.12],ink,j%3?'spray-leaf':'spray-mass',[-.59,pick(-.06,.74),.652])
    }
  }
}
export function fieldBank(root) {
  const {y}=TRACK
  const b=root.fork('场边绿坡')
  // Keep the east bank's independent foliage pattern when the west end is cleared.
  const rnd=rng(b.palette.low?1355136961:3243282145)
  const depth=x=>-210.65+clamp((x+17)/40)*8.72
  const bulge=(x,c,w)=>Math.exp(-(((x-c)/w)**2))
  const elevation=x=>5.1+13.47*clamp((x+50)/51)-2.58*clamp((x-3)/16)
    +1.948*bulge(x,-7.09,2.694)-.74*bulge(x,-.19,2.14)+.673*bulge(x,6.5,3.22)
    +3.15*bulge(x,-57.6,11.37)-1.26*bulge(x,14,2.8)
    -2.046*bulge(x,-12.77,3.31)-1.844*bulge(x,-10.853,1.95)
  const tone=t=>blend('#294134','#70a044',t)
  // From the straight, the lower salmon-coloured storeys of the towers are visible
  // over a low boundary, next to a thin strip of pink. No signs are recreated.
  for(let i=0;i<13;i++){
    const x=-117.39+i*3.797
    b.box(x,y+.316,-208.5,3.824,.923,1.366,'#98715d','base')
    b.box(x,y+.826,-208.5,3.839,.121,1.432,'#eac298','grain')
    b.box(x+1.796,y+.48,-208.13,.208,1.06,.828,'#924e3d','base')
    if(i%4===2)shrub(b,x,y+.92,-208.43,1.437,.694,.514,'#536625',3719+i,16)
  }
  const margin=new Map(Array.from(b.sheets,([id,s])=>[id,12*s.quads]))
  for(let i=9;i<35;i++){
    const x=-101+i*3.58,z=depth(x),h=elevation(x)
    const d=16+z-depth(x-4)
    b.box(x,y+h/2-.38,z-d/2,3.72,h+1,d,'#766b5b','base')
    b.box(x,y+.53,z+.12,3.7,1.05,.41,'#867364','base')
    b.box(x,y+1.1,z+.16,3.76,.14,.49,'#ccb899','grain')
    if(i%3===0)b.box(x,y+.61,z+.39,2.55,.81,.24,'#ada994','grain')
    if(i%6===0)b.box(x,y+.61,z+.54,2.16,.55,.13,'#ccc9bc','grain')
    for(let j=0;j<6;j++){
      const t=(j+.59)/6,xx=x+rnd(-1.23,1.23)
      const zh=z+.63*t+rnd(.05,.32)
      const c=tone(clamp(t*.41+rnd(0,.44)))
      b.orb(xx,y+h*t,zh,3.41,h*.17,1.71,shade(c,.69),'plain',7,4,.183)
      const n=b.palette.low?4:10
      for(let k=0;k<n;k++){
        const o=[xx+rnd(-2.2,2.2),y+h*t+rnd(-1.8,1.8),zh+rnd(1.05,1.92)]
        const w=rnd(.91,1.87)
        const normal=x<-10?[-.571,.161,.788]:[-.36+.187*Math.cos(k),.322,.791]
        card(b,o,[w,.26,rnd(-.68,.68)+.427],[rnd(-.66,.73),rnd(1.92,3.12),-.2],shade(c,rnd(.57,1.29)),k%3===0?'spray-leaf':'spray-mass',normal)
      }
    }
    for(let j=0;j<2;j++){
      const xx=x+rnd(-1.6,1.6),zz=z+1.41
      shrub(b,xx,y+h-.3,zz,rnd(2.41,3.07),rnd(1.58,3.36),2.05,tone(rnd(.4,.88)),i*3+j,17)
    }
    if(i%2===0)shrub(b,x,y+1.61,z+1.44,rnd(2.1,3.9),rnd(1.66,3.91),1.36,tone(rnd(.1,.64)),i*24+1,19)
  }
  // Wrap the exposed end of the bank in vegetation, including the face seen
  // on the return leg. Put woody stems beyond the lane boundary.
  const edge=rng(82447)
  for(let i=0;i<7;i++){
    const z=-211.149-2.131*i
    for(let j=0;j<2;j++){
      const p=edge(.59,2.1)
      shrub(b,-70.46-p*.3,y+1.696+j*2.513,z,1.17+p*.49,edge(1.64,2.27),1.89,j?'#537534':'#29412a',4435+i*2+j,19)
    }
  }
  hangingGarden(b,y,depth,elevation)
  curtains(b,depth,elevation)
  for(let x=-96;x<-16;x+=8.1){
    const h=rnd(6.92,9.62),w=rnd(7.5,10),seed=Math.round(rnd(1,3511))
    if(x>-68)tree(b,x,y,x<-42?-212.491:-208.34,h,w,'banyan',seed,0)
  }
  b.box(-69.792,y+.808,-208.144,.615,1.672,.891,'#b08769','stone')
  b.box(-69.792,y+1.671,-208.144,.659,.127,.973,'#f2d6af','grain')
  b.box(-69.332,y+1.514,-207.712,.375,3.085,.597,'#bd8665','grain')
  for(let j=0;j<8;j++){
    const x=-67.941+3.18*j
    b.box(x,y+1.51,-207.712,3.17,3.04,.455,'#be9370','stone')
    b.box(x,y+2.92,-207.703,3.19,.19,.49,'#ede5bd','grain')
    b.box(x,y+2.81,-207.681,3.064,.24,.43,'#633635','base')
    b.box(x,y+.74,-207.481,3.08,1.02,.13,'#eccdb0','stone')
    b.box(x+1.514,y+1.501,-207.412,.165,3.02,.222,'#986855','grain')
  }
  // Bougainvillea along the back wall, mentioned in the school's published memories.
  for(let i=0;i<29;i++){
    const x=-69.05+i*.836
    const h=rnd(3.37,3.87)
    shrub(b,x,y+h,-207.679,.86,.698,.42,'#3a6021',8004+i,11)
    for(let k=0;k<4;k++){
      const t=edge(.24,.428)
      b.orb(x+edge(-.42,.43),y+h+edge(-.334,.395),-207.284,t,t*.978,t*.691,k%2?'#e3538b':'#c42173','plain',6,4,.24)
    }
    for(let j=0;j<12;j++){
      const pt=[x+rnd(-.64,.56),y+h+rnd(-.37,.83),-207.116+rnd(-.057,.106)]
      const tint=rnd()>.37?'#ff76af':'#d82e8e'
      card(b,pt,[.55,0,.039],[.048,.62,.056],tint,'spray-flower',[0,.45,.89])
    }
  }
  for(const [id,s] of b.sheets){
    const {p,n}=s
    for(let i=margin.get(id)??0;i<p.length;i+=3)slopeRay(p,n,i)
  }
  // A low curb still follows the raised play boundary along the straight.
  for(let i=0;i<14;i++){
    const x=-68.074+i*3.797
    b.box(x,y+.249,-208.5,3.807,.588,1.244,'#604132','base')
    b.box(x,y+.596,-208.5,3.814,.115,1.297,'#c3ac7c','grain')
  }
  for(let j=0;j<5;j++){
    const x=-7.3+j*5.5,z=depth(x)+2.84
    tree(b,x,y,z,rnd(8,13),rnd(5.2,8.33),j%2?'banyan':'fresh',39+j,1)
  }
  b.box(11.25,y+.423,-190.43,6.33,.85,3.52,'#b9aa92','base')
  b.box(11.25,y+.916,-190.43,6.54,.18,3.76,'#e1cfac','grain')
  for(let j=0;j<7;j++)shrub(b,8.81+j*.85,y+1.27,-190.22,.84,.49,1.09,j%2?'#6b892b':'#475e26')
  tree(b,11.38,y+1,-190.47,9.32,9.67,'banyan',863,2)
  tree(b,17.32,y,-194.01,11.19,8.48,'banyan',826,2)
  for(let j=0;j<7;j++)shrub(b,14.9+j*1.53,y+1.6,-192.37,1.58,rnd(1.26,2.26),1.55,'#425633')
  behindGrove(root)
}
