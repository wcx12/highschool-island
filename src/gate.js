import study from './study.json' with {type:'json'}
import {rng,TAU,lerp} from './math.js'
import {giltLetters} from './gate-script.js'
import {shade,blend,rectUV} from './mesh.js'
import {GATE} from './plan.js'

const p=study.gate.dim
const a=p.lintel,b=a+p.tier,c=b+p.step,d=c+p.title,e=d+p.rim
const limestone='#e7ddc8', reveal='#4d352d', greyRose='#b99891'
const flare=(x,back=false)=>back?x*p.taper:x
function depth(x,rear=false){
  return (rear?p.rearSag:p.sag)*(x/12)**2-(rear?p.depth:0)
}
function column(b,x,z){
  const rear=z< -1.3
  const radius=.51,stone=rear?(x<0?'#e7cfc1':'#e5d1c5'):x<0?'#bcb3ad':'#d4c9c4'
  const weather=rear?(x<0?1.11:.995):(x<0?.583:.667)
  b.contact(x,0,z,2.74,2.52)
  // Deeper shade on the hemisphere beneath the centre of the canopy.
  const inward=(i,n)=>rear?0:Math.max(0,Math.sin(TAU*(i+.5)/n))
  // The recess is more visible on the right-hand flutes, away from
  // the broad opening to the daylight on the street side.
  function shaftLight(i,n){
    if(rear)return 1
    const side=Math.max(0,Math.cos(TAU*(i+.5)/n))
    const strength=x<0?1.227:1.034
    return Math.max(.254,strength-.964*side-.476*side*side)*(1-.338*inward(i,n))
  }
  const interior=(n,t)=>rear?undefined:Array.from({length:n},(_,i)=>shade(t,1-.52*inward(i,n)))
  const ring=(y,h,r,col,to=r)=>b.post(x,z,y,h,r,shade(col,weather),'grain',40,to,{cap:true,smooth:true,rings:interior(40,shade(col,weather))})
  ring(0,.075,.65,'#927467')
  ring(.075,.29,.629,'#ac8673')
  ring(.365,.062,.636,'#926855')
  const key=b.palette.illustration('post-key',1024,200,(g,w,h)=>{
    g.fillStyle='#eee9da';g.fillRect(0,0,w,h)
    const k=w/8
    for(let n=0;n<8;n++){
      let x=k*n
      g.fillStyle='#9c7060';g.fillRect(x,0,k,8);g.fillRect(x,h-8,k,8)
      g.strokeStyle='#956f5a';g.lineWidth=11;g.lineJoin='miter'
      g.beginPath();g.moveTo(x,h-28);g.lineTo(x+22,h-28);g.lineTo(x+22,40);g.lineTo(x+96,40)
      g.lineTo(x+96,h-67);g.lineTo(x+61,h-67);g.lineTo(x+61,82);g.stroke()
      g.fillStyle='#efcfb0';g.fillRect(x+35,8,k-45,8)
    }
  })
  b.post(x,z,.427,.534,.617,shade('#f5f5fc',weather),key,48,.617,{smooth:true,height:1,rings:interior(48,shade('#f5f5fc',weather))})
  ring(.961,.083,.648,'#926651')
  ring(1.044,.23,.633,'#b38b73',.609)
  ring(1.274,.096,.586,'#ae8777',.54)
  const flutes=b.palette.low?22:32
  // The grooves have relief, with a fine recess repeated around the shaft.
  b.post(x,z,p.base,a-.61-p.base,radius,stone,'grain',flutes*4,radius*.974,{
    radial:i=>[.944,.986,1,.995][i%4],
    rings:Array.from({length:flutes*4},(_,i)=>shade(stone,(rear?[.70,.91,1.1,.88]:[.524,.947,1.342,.884])[i%4]*shaftLight(i,flutes*4))),
    repeat:1,shade:[.86,.86,1,1]
  })
  ring(a-.62,.07,.51,'#977868',.538)
  ring(a-.55,.106,.61,'#bd9b8c',.575)
  ring(a-.444,.244,.566,'#d0ab9b',.58)
  ring(a-.2,.13,.61,'#b28d7a',.674)
  ring(a-.07,.09,.697,'#84614f')
}

export function buildGate(root){
  const g=root.fork('校门',GATE)
  const rand=rng(933)
  function strip(back,l,r,y0,y1,z,ink,mat='plain',steps=1,ao=null) {
    const sign=back?-1:1
    for(let i=0;i<steps;i++){
      const u=lerp(l,r,i/steps),v=lerp(l,r,(i+1)/steps)
      const left=back?v:u,right=back?u:v
      const za=depth(left,back)+z*sign,zb=depth(right,back)+z*sign
      const x0=flare(left,back),x1=flare(right,back)
      g.quad([x0,y0,za],[x1,y0,zb],[x1,y1,zb],[x0,y1,za],ink,mat,
        rectUV(v-u,y1-y0),null,ao)
    }
  }
  function horizontal(l,r,y,lo,hi,col,back=false,top=true,steps=28){
    for(let i=0;i<steps;i++){
      const j=lerp(l,r,i/steps),k=lerp(l,r,(i+1)/steps)
      const x1=top?j:k,x2=top?k:j
      const z1=depth(x1,back),z2=depth(x2,back)
      const u=flare(x1,back),v=flare(x2,back)
      g.quad([u,y,z1+hi],[v,y,z2+hi],[v,y,z2+lo],[u,y,z1+lo],col)
    }
  }
  // Lay out joints by surface distance on the parabolic lintel. Equal
  // chords on the plan would stretch the outermost slabs on both faces.
  function stoneX(back,l,r){
    const k=2*(back?p.rearSag/p.taper:p.sag)/(12*12)
    const arc=x=>(x*Math.hypot(1,k*x)+Math.asinh(k*x)/k)*.5
    const left=arc(l),span=arc(r)-left
    return t=>{
      const distance=left+span*t
      let x=lerp(l,r,t)
      for(let j=0;j<3;j++)x-=(arc(x)-distance)/Math.hypot(1,k*x)
      return x
    }
  }
  // Fractional periods cut the two stones at the ends of a curved run.
  // Phase is measured relative to its centre, in widths of one slab.
  function tiles(back,l,r,y0,y1,nx,ny,z,col,phases=[0]){
    const seam=back?.024:.025,h=(y1-y0)/ny
    const at=stoneX(back,l,r)
    strip(back,l,r,y0,y1,z-.024,shade(col,back?.297:.237),'plain',Math.ceil(nx*2))
    for(let j=0;j<ny;j++){
      const cuts=[l],phase=phases[j%phases.length]
      for(let i=-Math.ceil(nx/2);i<=Math.ceil(nx/2);i++){
        const u=at(.5+(i+phase)/nx)
        if(u>l+.066&&u<r-.066)cuts.push(u)
      }
      cuts.push(r)
      for(let i=0;i<cuts.length-1;i++){
        const left=cuts[i]+seam*.5,right=cuts[i+1]-seam*.5
        const bottom=y0+h*j+seam*.5,top=y0+h*(j+1)-seam*.5
        const center=(left+right)*.5
        let age=1
        if(back){
          if(y0>=a&&y0<c)age+=.27*Math.max(0,center/12)
        }else if(y0>=d)age=.766+.265*(center/10+.51)
        else if(y0>=c)age=.73+.144*Math.tanh((center+4)*.71)
        else if(y0>=b)age=.685+.19*Math.tanh((center+3)*.45)
        else if(y0>=a)age=.831+.117*Math.tanh((center+5)*.45)
        const tone=shade(blend(col,'#b78d6a',rand(0,.067)),age*rand(.917,1.063))
        let ao=bottom<.8?[.74,.74,.97,.97]:null
        if(!back&&center< -p.opening&&y0<a){
          // Ambient occlusion under the canopy and reflected light from
          // the opening. Directional leaf shadows still use the real sun.
          const wall=(x,y)=>{
            const open=.933-.386/(1+Math.exp((x+10.037)*3.33))/(1+Math.exp((y-7.48)*1.98))
            return open*(1-.878/(1+Math.exp((y-1.415)*3.68)))
          }
          ao=[wall(left,bottom),wall(right,bottom),wall(right,top),wall(left,top)]
        }
        strip(back,left,right,bottom,top,z,tone,'grain',1,ao)
        strip(back,left,right,top-.019,top,z+.002,shade(tone,1.101),'plain',1,ao)
        if(y0>=a){
          strip(back,left,right,bottom,bottom+.039,z+.002,shade(tone,.74),'plain')
          strip(back,left,left+.032,bottom+.039,top-.019,z+.002,shade(tone,.824),'plain')
        }
      }
    }
  }
  for(const side of [-1,1]){
    const l=side<0?-12:p.opening,r=side<0?-p.opening:12
    // The joints alternate at the top of the two elevations. A narrow
    // plinth completes the bottom course instead of stretching every row.
    for(const back of [false,true]){
      const ink=back?'#e9d3b7':limestone,foot=back?.102:side<0?.15:.225
      const cut=side*(back?-.062:.047)
      strip(back,l,r,0,foot,-.004,shade(ink,!back&&side<0?.064:.64),'grain',7)
      tiles(back,l,r,foot,a+.09,7,11,0,ink,back?[.5+cut,cut]:[cut,.5+cut])
    }
    const x=side*12,k=side*p.opening
    function cheek(x,y0,y1,right,mat,col){
      const za=depth(x,right),zb=depth(x,!right)
      const A=flare(x,right),B=flare(x,!right)
      g.quad([A,y0,za],[B,y0,zb],[B,y1,zb],[A,y1,za],col,mat,rectUV(Math.abs(zb-za),y1-y0))
    }
    cheek(x,0,d,side<0,'stone',shade(limestone,.77))
    cheek(k,0,a,side>0,'stone',shade(limestone,.76))
    // A narrow bronze-coloured architectural joint, independent of any hardware.
    g.box(k*(1+p.taper)*.5-side*.016,a/2,(depth(k)+depth(k,true))*.5,.038,a,.32,'#544538','metal')
    g.contact((l+r)/2,0,(depth(l)+depth(r))/2-p.depth*.5,6.5,8.5,.95,true)
  }
  for(const back of [false,true]){
    const s=back?-1:1
    const half=back?p.rearInset:p.nameHalf
    strip(back,-12,12,a,d,-.135,'#503730','plain',48)
    strip(back,-p.opening,p.opening,a,a+.09,.004,reveal,'plain',28)
    tiles(back,-12,12,a+.09,b-.06,back?42.65:41.85,1,.015,back?'#f6dfc8':limestone,[back?.49:.044])
    strip(back,-12,12,b-.058,b+.076,-.045,shade(reveal,.61),'plain',48)
    // Narrow reveal at the two ledges. This also closes the return when
    // looking up from underneath the arch.
    const section=(l,r,y,start,end,top,col)=>{
      const [lo,hi]=back?[-end,-start]:[start,end]
      horizontal(l,r,y,lo,hi,col,back,top,Math.ceil((r-l)*2))
    }
    section(-12,12,b-.059,-.051,.015,true,'#937258')
    section(-12,12,b+.076,-.051,.08,false,'#816450')
    tiles(back,-12,12,b+.076,c-.044,back?42.7:41.9,1,.08,'#dbccb2',[back?-.089:-.42])
    strip(back,-12,12,c-.04,c+.086,-.059,shade(reveal,.65),'plain',48)
    section(-12,12,c-.044,-.066,.08,true,'#ae8c71')
    for(const [x1,x2] of [[-12,-half],[half,12]]){
      tiles(back,x1,x2,c+.086,d,back?12.2:13,2,.12,limestone,back?[-.185,.307]:x1<0?[-.392,.128]:[.407,-.112])
      section(x1,x2,c+.086,-.078,.12,false,'#816450')
      horizontal(x1,x2,d,back?-.12:-.25,back?.25:.12,limestone,back)
    }
    tiles(back,-half,half,c-.027,d-.13,12,1,-.065,greyRose)
    strip(back,-half,half,d-.13,d,.018,'#5d4035','plain',26)
    tiles(back,-p.crownHalf,p.crownHalf,d,e,back?24.58:22.6,1,-p.bevel,'#b59d99',[back?-.011:.176])
    for(const u of [-1,1]){
      g.box(flare(u*half,back),(c+d)*.5,depth(u*half,back),.063,d-c,.32,'#967364')
    }
    giltLetters(g,p,depth,c,back)
  }
  for(let i=0;i<48;i++){
    const x=-12+i*.5,y=x+.5
    g.quad([x,d-.005,depth(x)],[y,d-.005,depth(y)],[flare(y,true),d-.005,depth(y,true)],[flare(x,true),d-.005,depth(x,true)],'#cdb7a0')
  }
  // Soffit, deep square reveal and the narrow stepped top.
  for(const [l,r,y] of [[-p.crownHalf,p.crownHalf,e],[-p.opening,p.opening,a]]){
    for(let i=0;i<40;i++){
      const x1=lerp(l,r,i/40),x2=lerp(l,r,(i+1)/40)
      const u=y===a?x2:x1,v=y===a?x1:x2
      g.quad([u,y,depth(u)],[v,y,depth(v)],[flare(v,true),y,depth(v,true)],[flare(u,true),y,depth(u,true)],y===a?'#4a4142':'#bea492','grain',rectUV(x2-x1,p.depth))
    }
  }
  for(const side of [-1,1]){
    const x=side*p.crownHalf
    // The top band terminates in a thin return on each side.
    g.beam([x,d+(e-d)*.5,depth(x)-.11],[flare(x,true),d+(e-d)*.5,depth(x,true)+.11],.063,e-d,'#ac9385','grain')
  }
  g.box(0,a-.056,-2.11,15.42,.108,1.75,'#413432','base')
  for(let k=0;k<3;k++){
    const w=7.58-.074*k
    for(let i=-12;i<12;i++){
      const x=i*w/12,u=(i+1)*w/12,z=-.36-.51*k
      g.beam([x,a-.081,depth(x)+z],[u,a-.081,depth(u)+z],.114,.154,k?'#57463e':'#685450','base')
    }
  }
  g.contact(0,.004,-1.47,24.76,10.2,.8,true)
  g.contact(-10.86,.004,2.21,8.92,6.31,1,true)
  for(let i=-3;i<=3;i++)g.post(i*1.95,-2.5,a-.115,.026,.066,'#605e61','lantern',12)
  for(const x of [-p.post,p.post])for(const back of [false,true]){
    const actualX=back?Math.sign(x)*p.rearPost:x
    column(g,actualX,depth(back?actualX/p.taper:x,back)+(back?1:-1)*p.setback)
  }
  return g
}
