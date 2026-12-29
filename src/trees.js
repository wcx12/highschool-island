import * as T from 'three'
import {PI,TAU,add,mul,mix3,unit,rng,seedOf,clamp,lerp,cross} from './math.js'
import {shade,blend} from './mesh.js'
import {flowers,skirts} from './bodhi-bloom.js'
import {firstFork} from './bodhi-wood.js'
import {oldBark} from './paint.js'
import {TREE} from './plan.js'
import study from './study.json' with {type:'json'}

export function foliageMaterials(palette){
  const wind={value:0}
  const backlight=palette.leafBacklight={value:0}
  for(let variety of ['leaf','mass','palm','flower']){
    const id='spray-'+variety
    palette.illustration(id,512,512,(g,w,h)=>{
      const random=rng({leaf:43,mass:100,palm:691,flower:255}[variety])
      g.translate(w/2,h*.5)
      const grey=(level)=>{
        const a=Math.round(level)
        return 'rgb('+[a,a,a].join(',')+')'
      }
      function leaf(x,y,a,len,width,tone){
        g.save();g.translate(x,y);g.rotate(a)
        const color=g.createLinearGradient(-width,0,width,0)
        color.addColorStop(0,grey(tone*.84));color.addColorStop(.49,grey(tone))
        color.addColorStop(.51,grey(tone*.86));color.addColorStop(1,grey(tone*.83))
        g.fillStyle=color;g.beginPath()
        g.moveTo(0,0)
        g.bezierCurveTo(-width*1.3,-len*.08,-width*.82,-len*.54,0,-len)
        g.bezierCurveTo(width*.72,-len*.65,width*1.56,-len*.19,0,0)
        g.fill()
        g.strokeStyle=grey(tone)
        g.lineWidth=Math.max(.6,width*.05);g.beginPath();g.moveTo(0,0);g.lineTo(0,-len*.86);g.stroke()
        g.restore()
      }
      if(variety==='palm'){
        g.strokeStyle='#aba891';g.lineWidth=6;g.beginPath();g.moveTo(0,256);g.lineTo(2,-242);g.stroke()
        for(let i=0;i<31;i++){
          const t=i/31
          for(let s of [-1,1]){
            const len=(30+177*Math.sin(PI*Math.pow(t,.65)))*random(.84,1.04)
            leaf(0,213-t*431,s*random(.9,1.22),len,random(6,11),random(197,265))
          }
        }
        leaf(2,-199,0,57,10,240)
        return
      }
      const dense=variety==='mass'
      if(dense){
        g.fillStyle='#b6b6b6'
        g.beginPath()
        for(let i=0;i<51;i++){
          const a=TAU*i/51,r=random(84,155)
          g.lineTo(Math.cos(a)*r,Math.sin(a)*r)
        }
        g.fill()
      }
      const n=dense?148:variety==='flower'?28:61
      for(let i=0;i<n;i++){
        const a=TAU*(i*.618+.14),r=Math.sqrt(random())*(dense?193:182)
        const x=Math.sin(a)*r,y=-Math.cos(a)*r
        if(!dense&&variety!=='flower'&&i%3===1){
          g.strokeStyle='#afae9e';g.lineWidth=random(1,3)
          g.beginPath();g.moveTo(x*.24,69);g.quadraticCurveTo(x*.79,y*.63,x,y);g.stroke()
        }
        const len=random(36,77)
        leaf(x,y,a+random(-1.1,1.1),len,len*random(.22,.49),random(178,273))
      }
    },{double:true,cut:.37,casts:true})
    const src=palette.get(id)
    const mat=new T.MeshLambertMaterial({vertexColors:true,map:src.map,side:T.DoubleSide,alphaTest:.34,emissive:0x080e07})
    mat.shadowSide=T.DoubleSide
    mat.onBeforeCompile=shader=>{
      shader.uniforms.leafTime=wind
      shader.uniforms.leafBacklight=backlight
      shader.vertexShader='uniform float leafTime;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
        #include <begin_vertex>
        vec3 wp=(modelMatrix*vec4(position,1.)).xyz;
        float sway=(.018+.004*min(abs(wp.y),15.))*sin(wp.z*.51+wp.x*.8+leafTime*1.35);
        transformed.x+=sway*uv.y;
        transformed.z+=.014*cos(wp.x*3.1+leafTime*2.)*uv.y;`)
      // Morning light through thin leaves at the edge of the playing
      // field. Use the same light for the whole grove. Branches, grass
      // and stone stay in shade. Use world normals, even on a tilted view.
      shader.fragmentShader='uniform float leafBacklight;\n'+shader.fragmentShader.replace('#include <opaque_fragment>',`
        if(leafBacklight>0.){
          vec3 facing=inverseTransformDirection(normal,viewMatrix);
          float transmitted=abs(dot(facing,vec3(-.804,.58,-.129)));
          float rim=.135+.919*transmitted*transmitted;
          outgoingLight+=diffuseColor.rgb*leafBacklight*rim*vec3(1.21,1.04,.348);
        }
        #include <opaque_fragment>`)
    }
    palette.define(id,mat)
    src.dispose()
  }
  return wind
}

const species={
  bodhi:['#12395f','#205465','#62a45a','#cce554'],
  fresh:['#224632','#456c30','#77a040','#a1ae43'],
  shade:['#0b1722','#172c2a','#253728','#48522a'],
  deep:['#12231f','#1b3428','#264526','#44562c'],
  banyan:['#193e37','#2b5834','#47763a','#718838'],
  plane:['#665f25','#a27325','#cf9534','#eebc50'],
  spring:['#739244','#a4c35b','#d3e998','#f5fba5'],
  early:['#394727','#697835','#94a43e','#d7b549'],
  pine:['#1a3832','#244939','#32654b','#518460'],
  cypress:['#263e31','#365c37','#53733b','#748e48']
}
export function card(b,o,right,up,color,mat,N) {
  const e=add(o,right)
  const w=[o[0]-right[0],o[1]-right[1],o[2]-right[2]]
  b.quad([w[0]-up[0],w[1]-up[1],w[2]-up[2]],
         [e[0]-up[0],e[1]-up[1],e[2]-up[2]],add(e,up),add(w,up),color,mat,null,N,[.72,.72,1.12,1.12])
}
function spray(b,pos,radius,color,random,kind='leaf',vertical=1) {
  const phi=random(0,TAU)
  const rot=random(-1.05,1.04)
  const right=mul([Math.cos(phi),0,Math.sin(phi)],radius)
  const up=mul([-Math.sin(phi)*Math.sin(rot),Math.cos(rot),Math.cos(phi)*Math.sin(rot)],radius*vertical)
  card(b,pos,right,up,color,'spray-'+kind,unit(cross(right,up)))
}
function colorPick(colors,t){
  const i=clamp(t,.001,.999)*3,j=Math.floor(i)
  return blend(colors[j],colors[j+1],i-j)
}
export function leaves(b,x,y,z,rx,ry,rz,pick,colors,n=180,base=.1,kind='mass',density=1){
  const count=b.palette.low?Math.round(n*.54):n
  let size=Math.cbrt(Math.max(.005,rx*ry*rz/count))*2.11*density
  if(b.palette.low)size*=1.24
  for(let i=0;i<count;i++){
    const u=pick(-1,1),t=pick(0,TAU),radius=Math.cbrt(pick()),q=Math.sqrt(1-u*u)*radius
    const nx=Math.cos(t)*q,ny=u*radius,nz=Math.sin(t)*q
    const shadeFactor=base+.36+.22*ny+.13*nx+.18*nz+pick(-.22,.22)
    const tint=shade(colorPick(colors,shadeFactor),.68+radius*.55)
    const o=[x+rx*nx,y+ry*ny,z+rz*nz]
    spray(b,o,size*pick(.68,1.27),tint,pick,radius>.82&&i%2?'leaf':kind,pick(.78,1.24))
  }
}
export function shrub(b,x,y,z,rx,ry,rz,tone='#44642f',seed=seedOf(x,z),n=26){
  const pick=rng(seed)
  b.orb(x,y,z,rx*.84,ry*.78,rz*.83,shade(tone,.67),'plain',8,4,.14)
  leaves(b,x,y,z,rx,ry,rz,pick,[shade(tone,.55),tone,shade(tone,1.38),blend(tone,'#a7b34d',.45)],n)
}
function stem(b,path,widths,ink,segments=9){
  for(let i=1;i<path.length;i++){
    b.tube(path[i-1],path[i],widths[i-1],widths[i],ink,'bark',segments,{smooth:true,repeat:Math.max(.22,widths[i-1]*TAU),shade:[.76,.76,1,1]})
  }
}
export function ribbedRoot(b,profile,widths,color,white=false) {
  const curve=new T.CatmullRomCurve3(profile.map(p=>new T.Vector3(...p)))
  const segments=white&&!b.palette.low?16:12,steps=white?(b.palette.low?18:32):(b.palette.low?12:19)
  const breakAt=Math.round(.4*steps)
  // Put an actual ring at the irregular edge of the lime. Sharing those
  // vertices keeps the two materials flush under a glancing light.
  const seam=white?Array.from({length:segments},(_,i)=>{
    const h=2.75-.046*clamp((profile[1][2]-.17)*2.54)+.038*Math.cos(3.4*i+profile[1][2]*12)
    let a=.18,b=.57
    for(let j=0;j<10;j++){
      const t=(a+b)*.5
      if(curve.getPoint(t).y<h)a=t
      else b=t
    }
    return (a+b)*.5
  }):null
  const ring=(s,i)=>{
    const t=white?(s<=breakAt?seam[i]*s/breakAt:lerp(seam[i],1,(s-breakAt)/(steps-breakAt))):s/steps
    const o=curve.getPoint(t),d=curve.getTangent(t)
    const right=new T.Vector3(1,0,0).cross(d).normalize()
    const front=d.clone().cross(right)
    const a=TAU*i/segments
    const w=t*(widths.length-1),idx=Math.min(Math.floor(w),widths.length-2)
    const radius=lerp(widths[idx],widths[idx+1],w-idx)
    const n=right.multiplyScalar(Math.cos(a)).addScaledVector(front,Math.sin(a))
    const fluting=.087*Math.sin(a*4.01+t*8)+.036*Math.sin(a*2.1-t*11)
    if(white){
      // A broader foot seen edge-on, with a shallower fork in front.
      const weight=clamp((o.y-2.72)/1.44)*clamp((7.61-o.y)/1.93)
      o.x*=1-.272*weight
      o.z*=(1-.198*weight)*(1+.241*clamp((3.42-o.y)/.91))
    }
    const P=o.addScaledVector(n,radius*(1+fluting))
    return [P.toArray(),n.toArray()]
  }
  let prev=Array.from({length:segments},(_,i)=>ring(0,i))
  for(let s=1;s<=steps;s++){
    const next=Array.from({length:segments},(_,i)=>ring(s,i))
    for(let i=0;i<segments;i++){
      const k=(i+1)%segments,L=prev[i],R=prev[k],A=next[i],B=next[k]
      const washed=white&&s<=breakAt
      const flicker=.88+.15*Math.sin(i*4+s*.29)
      const ink=shade(washed?'#bdd1fd':color,flicker*(white?(washed?1.22:1.57):1))
      const material=white?(washed?'limewash':'crotch'):'bark'
      const start=white?profile[1][2]:0
      const v=white?(6.138+start*.542)/steps:.27,yr=white?profile[0][0]*.593+start*.446:0
      b.quad(L[0],R[0],B[0],A[0],ink,material,[i/segments+start,s*v+yr,(i+1)/segments+start,s*v+yr,(i+1)/segments+start,(s+1)*v+yr,i/segments+start,(s+1)*v+yr],[L[1],R[1],B[1],A[1]])
    }
    prev=next
  }
}
export function tree(b,x,y,z,height=9,width=4,variety='fresh',seed=seedOf(x,z),level=1){
  const pick=rng(seed),trunk=height*.021
  const colors=variety==='spring'?species.spring.map(c=>shade(c,3.38)):species[variety]||species.fresh
  const wood=variety==='plane'?'#9b8566':'#766044'
  const lean=pick(-.51,.51)*trunk
  const trunkPos=[[x,y,z],[x+lean,y+height*.24,z+lean],[x+lean*2,y+height*.53,z-lean],[x-lean,y+height*.78,z+lean]]
  stem(b,trunkPos,[trunk*1.33,trunk,trunk*.62,trunk*.15],wood,level>1?10:7)
  const radius=width*.51
  b.contact(x,y,z,radius*1.58,radius*1.68)
  const n=level<1?3:level>1?8:5
  for(let i=0;i<n;i++){
    const a=TAU*(i+pick(-.21,.22))/n
    const len=radius*pick(.36,.72),h=height*pick(.55,.83)
    const xx=x+Math.cos(a)*len,zz=z+Math.sin(a)*len
    const tip=[xx,y+h,zz]
    const joint=[lerp(x,xx,.55),y+h*.75,lerp(z,zz,.59)]
    stem(b,[mix3(trunkPos[1],trunkPos[2],pick(.02,.73)),joint,tip],[trunk*.47,trunk*.27,trunk*.033],wood,5)
    const size=radius*pick(.37,.65)
    leaves(b,xx,y+h,zz,size,height*pick(.127,.215),size,pick,colors,level<1?15:level>1?67:31,(h/height-.78)*.49)
  }
  leaves(b,x,y+height*.82,z,radius*.68,height*.177,radius*.63,pick,colors,level<1?19:level>1?135:55,.16)
}
export function palm(b,x,y,z,size=1){
  const west=size>1&&x<0,apricot=size<1
  const tint=apricot?'#bd6e18':west?'#2f1316':'#893f3e'
  const pot=(bottom,h,r,rim,colour,opts)=>b.post(x,z,y+bottom*size,h*size,r*size,colour,'ceramic',32,rim*size,opts)
  b.contact(x,y,z,3.25*size,3.08*size)
  b.contact(x,y,z,2.47*size,2.47*size)
  b.contact(x-.18*size,y,z+.34*size,3.31*size,2.94*size)
  pot(.008,.072,.546,.553,shade(tint,.37))
  pot(.079,.077,.584,.637,shade(tint,.81))
  pot(.153,.37,.635,.738,tint,{
    rings:[.72,.94,1,.89].map(s=>shade(tint,s)),shade:[.89,.89,.48,.48],
    radial:i=>i%4===0?.953:1
  })
  pot(.514,.042,.739,.774,shade(tint,.51))
  pot(.551,.08,.78,.775,shade(tint,1.17))
  pot(.618,.023,.748,.728,'#38281d')
  const pick=rng(seedOf(x,z))
  const clusters=5,steps=b.palette.low?3:5
  for(let j=0;j<clusters;j++){
    const centre=j===4
    const a=j*TAU/4,dd=centre?0:(apricot?.335:west?.39:.38)*size
    const cy=y+size*(centre?1.75:pick(1.23,1.51))+(apricot?0:west?-.086:.122)
    const cx=x+Math.cos(a)*dd,cz=z+Math.sin(a)*dd
    b.post(cx,cz,y+.55*size,cy-y-.5*size,.191*size,'#503a2b','bark',8,.122*size)
    // Unfurl in a spiral. Older, lower fronds hang over the rim.
    const count=(centre?42:25)*(b.palette.low?.6:1)
    for(let i=0;i<count;i++){
      const t=i/count,angle=a+i*2.399963+pick(-.08,.08)
      const reach=pick(.91,1.31)*size*(centre?1.17:1.03)*(apricot?1:west?1.075:.978)*(1.-.32*t*t)
      const lift=size*((centre?1.53:1.15)*t+pick(-.19,.21)-.91)
      const rise=pick(.27,.59)*size,dx=Math.cos(angle),dz=Math.sin(angle)
      const ink=shade(blend('#1a2d21','#809750',t*pick(.37,.85)),(west?.276:apricot?1.14:1.29)*(.21+1.07*t))
      const spread=apricot?.246:west?.369:.306
      const right=[dz*spread*size,pick(-.12,.12)*size,-dx*spread*size]
      const pos=u=>[cx+dx*reach*u,cy+lift*u+(apricot?5.24:west?4.63:4.862)*rise*u*u*(1-u),cz+dz*reach*u]
      for(let k=0;k<steps;k++){
        const v=k/steps,w=(k+1)/steps
        const l=pos(v),h=pos(w),neg=mul(right,-1)
        b.quad(add(l,neg),add(l,right),add(h,right),add(h,neg),ink,'spray-palm',
          [0,v,1,v,1,w,0,w],null,[.54+.49*v,.54+.49*v,.54+.49*w,.54+.49*w])
      }
    }
  }
}
// In the front view the flower bed and a skirt of low foliage frame the
// bleached trunk. Treat the visible arrangement as a separate seasonal state.
// A few outer shoots break the outline of the crown. Their positions use
// the trunk as origin. Height and depth have been estimated from several
// different views and should only be read as modelling coordinates.
const leaders=[
  // x, y, z, horizontal radius, vertical radius, light
  [.55,21.071,3.218,.293,.297,.11],
  [.71,18.499,5.442,.267,.392,.051],[-.121,18.761,5.087,.318,.257,.075],
  [-.182,14.756,5.68,.317,.228,.042],
  [-.396,12.333,6.254,.383,.292,-.113],
  [.463,10.571,6.416,.332,.663,-.085],[.566,10.104,6.903,.369,.32,-.118],
  [.377,9.531,6.577,.419,.322,-.12],
  [.562,9.614,5.045,1.033,1.14,-.063],[.846,8.725,4.388,.776,.66,-.078],
  [-.138,7.218,5.976,.448,.288,-.109],[.528,6.68,6.241,.434,.378,-.061],
  [.668,21.779,-3.167,.423,.32,.439],[-.09,21.583,-3.072,.396,.364,.043],
  [.473,18.583,-4.864,.327,.316,.168],[.847,16.319,-5.734,.494,.55,.201],
  [-.074,15.692,-6.791,.448,.384,.218],[-.24,14.456,-6.717,.407,.477,.243],
  [-.743,13.253,-6.876,.386,.528,.182],[-.604,11.659,-7.431,.462,.448,.043],
  [.772,9.815,-5.288,.832,1.134,.045],[.743,8.607,-6.147,.492,.581,.069],
  [.856,7.218,-4.262,.518,.622,-.112],
  [5.193,11.476,1.38,.677,1.219,.417],[4.236,11.925,2.282,.654,1.127,.387],
  [4.068,10.493,1.671,.816,.793,.406],
  [1.16,7.579,-4.726,.836,1.007,.079],[-1.48,12.685,-5.536,.734,.986,.241],
  [4.011,9.865,-.597,.642,.721,.346],[-1.67,9.453,3.416,.667,1.082,.354],
  [-1.579,10.307,1.594,.971,1.165,.376],
  [.571,6.59,-5.107,.781,.719,.125],[1.143,12.47,-6.693,.52,.338,.244]
]
function outerShoots(b){
  const r=rng(3574)
  for(const [x,y,z,u,v,k] of leaders){
    const tap=[x*.069,Math.max(4.28,y-3.351),z*.048]
    const joint=[x*.712,y-r(.136,1.043),z*.664],bud=[x,y,z]
    const elbow=[x*.261,y-r(.434,1.934),z*.326]
    stem(b,[tap,elbow,joint,bud],[.056,.042,.021,.005],'#463426',5)
    for(let i=0;i<4;i++){
      const base=mix3(joint,bud,.576+.075*i)
      const target=add(bud,[r(-.62,.62)*u,r(-.649,.594)*v,r(-.462,.547)*u])
      b.tube(base,target,.014,.003,'#423324','bark',4)
      const op=clamp((v-.543)*2)
      const tint=k>.33?['#133450','#235860','#78a945','#b9db5b']:['#192f4c','#214331','#496c37','#aec43a']
      const n=i===0?24:19
      leaves(b,...target,u*.636,v*.724,u*.628,r,tint,n,k+r(-.159,.127),i>=2||op<.43?'leaf':'mass',.568+.242*op)
    }
  }
}


// Feathery plants visible under the far arch in the front view. Only the
// outline is documented. Depth and the individual fronds are approximated.
function oldPots(b,p){
  const r=rng(83653)
  for(const [j,u]of [-17.94,-16.62,-15.17,11.616,12.811,17.907,19.314].entries()){
    const x=u-p.plantX,z=1.448-p.plantZ
    const h=r(1.645,2.26)
    b.post(x,z,.536,h-.526,.117,'#3d3123','bark',6,.068)
    const n=b.palette.low?13:26
    for(let i=0;i<n;i++){
      const a=i*2.399+j,R=r(.711,1.319),Y=h+r(-.353,.457)
      const o=[x+.436*R*Math.cos(a),Y,z+.496*R*Math.sin(a)]
      const right=mul([-Math.sin(a),0,Math.cos(a)],r(.224,.45))
      const up=[R*.706*Math.cos(a),r(-.66,.617),R*.699*Math.sin(a)]
      card(b,o,right,up,shade(blend('#0c4125','#195536',r()),r(.399,1.016)),'spray-palm')
    }
  }
  b.box(-16.57-p.plantX,.354,1.371-p.plantZ,4.743,.691,1.016,'#433d3a','base')
}
function closeBranches(root){
  const b=root.fork('树下 · 低枝'),pick=rng(6901)
  const gold=['#13311c','#315b14','#7fac36','#d4e479'].map(c=>shade(c,1.49))
  for(const side of [-1,1]){
    for(let k=0;k<5;k++){
      const x=side*pick(1.57,4.07),y=pick(4.993,5.75),z=pick(-.66,1.135)
      const start=[pick(-.32,.32),pick(4.14,4.88),pick(-.14,.32)]
      const elbow=[x*.62,y+pick(.124,.51),z*.62],end=[x,y+.58,z]
      stem(b,[start,elbow,end],[.115,.052,.016],'#544133',6)
      for(let j=0;j<3;j++){
        const t=[x+pick(-.63,.69),y+pick(-.18,.53),z+pick(-.76,.85)]
        b.tube(elbow,t,.03,.007,'#43322b','bark',5)
        leaves(b,...t,.708,pick(.465,.764),.67,pick,gold,34,pick(-.24,.1),'leaf',.569)
      }
    }
  }
  for(let j=0;j<9;j++){
    const x=(j-4)*.44
    shrub(b,x,1.01,2.031,.461,.235,.651,'#0f341b',6971+j,24)
  }
  skirts(b)
  oldPots(b,study.zhishan.dim)
  b.group.visible=false
  return b.group
}
export function heroTree(root){
  const b=root.fork('菩提树',TREE),p=study.zhishan.dim,r=rng(122),H=p.plantH
  const W=p.bedW,D=p.bedD
  const woodMap=oldBark(b.palette.low)
  b.palette.tile('crotch',woodMap,1,1.94)
  const lime=b.palette.get('crotch').clone()
  b.palette.define('limewash',lime)
  const archive=closeBranches(b)
  const red=b.fork('树下 · 九十周年红花')
  flowers(red)
  red.group.visible=false
  const timber=b.fork('菩提树 · 斜撑与绿篱')
  b.box(0,.25,0,W,.5,D,'#454f49','base')
  b.box(0,.497,0,W+.106,.098,D+.094,'#3a5041','grain')
  b.box(0,.579,0,W-.49,.157,D-.49,'#46362a','grain')
  b.contact(0,0,0,W*1.49,D*1.49,1.12,true)
  for(let i=0;i<48;i++){
    const a=TAU*i/48
    const dx=Math.cos(a)*2.31,dz=Math.sin(a)*2.31
    shrub(timber,dx,.851,dz,.621,.223,.62,i%3===0?'#304419':'#2e4419',i+100,15)
    const tx=dx*.76,tz=dz*.76
    spray(timber,[tx,1.238,tz],.207,blend('#881936','#d1375d',r(0,.59)),r,'flower')
  }
  for(let i=0;i<90;i++){
    const a=i*TAU/90
    spray(timber,[Math.cos(a)*3.03,.81,Math.sin(a)*3.03],.275,i%5?'#4c612c':'#97702d',r,'flower')
  }
  // The two pairs meet the bole at different levels. The two ends of
  // each brace sit in the planter and against a fork, respectively.
  for(const [base,tip,wood] of [
    [[-3.321,.58,3.266],[-.457,5.724,.86],'#403428'],
    [[3.313,.58,3.325],[.672,3.731,.94],'#413932'],
    [[-3.243,.58,-3.514],[-.634,5.122,-.586],'#433732'],
    [[3.147,.58,-3.431],[.748,4.991,-.725],'#533b2e']
  ]){
    timber.tube(base,tip,.068,.049,wood,'bark',8)
    for(const d of [.047,.891,.92]){
      timber.tube(mix3(base,tip,d),mix3(base,tip,d+.016),.079,.078,'#3a372f','plain',7)
    }
  }
  for(let i=-4;i<=4;i++)for(const side of [-1,1]){
    const x=i*.706
    shrub(timber,x,side>0?.749:.822,side*3.05,.536,side>0?.173:.213,.472,i%3?'#375123':'#36432e',788+i*2+side,10)
  }
  // Trimmed sides of the raised bed. Keep the gaps at the diagonal braces.
  const trim=rng(5807)
  for(const sign of [-1,1]){
    for(let j=0;j<17;j++){
      const z=(j-8)*.372,ink=blend('#103919','#23472a',trim(.12,.86))
      const x=sign*(3.026+trim(-.068,.068))
      timber.orb(x,.886,z,.425,.236,.485,shade(ink,.78),'plain',7,5,.11)
      leaves(timber,x,.899,z,.42,.183,.394,trim,[shade(ink,.58),ink,shade(ink,1.28),'#4c6924'],27,.066,'leaf',.804)
      for(let i=0;i<8;i++){
        const pos=[x+.24*sign,trim(.82,1.061),z+trim(-.22,.22)]
        card(timber,pos,[0,.03,.188],[.03,.126,.074],shade(ink,trim(.57,1.49)),'spray-mass',[sign*.8,.57,0])
      }
    }
  }
  // Flared, intertwined stems. The whitewashed zone ends in an irregular edge.
  const branches=[]
  for(let i=0;i<14;i++){
    const a=TAU*i/14+r(-.1,.1),vx=Math.cos(a),vz=Math.sin(a)
    const rr=r(.194,.37),white=r(2.53,2.98)
    const pos=(f,y,twist=0)=>[vx*f-twist*vz,y,vz*f+twist*vx]
    const twist=r(-.48,.4)
    const pt=[pos(r(.96,1.48),.66),pos(.749,1.42),pos(.648,white,twist*.2),pos(.588,r(3.38,4.55),twist),pos(r(.746,1.32),r(5.01,7.46),twist*.4),pos(r(1.1,2.36),r(8.6,10.5),twist)]
    const wood=blend('#433b32','#5d5740',r())
    ribbedRoot(b,pt,[rr*1.26,rr*1.09,rr,rr*.86,rr*.69,rr*.41],wood,true)
    for(let j=0;j<4;j++){
      const start=mix3(pt[2],pt[1],r(0,.37))
      const f=rr*.9
      start[0]+=vx*f;start[2]+=vz*f
      b.tube(start,[start[0]+vx*.09,r(1.22,2),start[2]+vz*.09],.035,.023,'#6c6a55','bark',5)
    }
    const high=H*r(.49,.797),rad=r(1.89,4.24)
    const at=pos(rad*.87,(high+10)*.5,twist*2.35)
    const end=pos(rad,high,twist*3.31)
    stem(b,[pt[5],at,end],[rr*.44,rr*.28,.043],wood,7)
    branches.push([pt[4],pt[5],at,end])
  }
  stem(b,[[0,.7,0],[0,7,0],[.111,13,.25],[-.38,18,.7],[.11,H-2.56,.38]],[.65,.57,.345,.211,.025],'#5a4834',11)
  // Separate the two ascending branches near the tip.
  // Keep the lower limbs at the seed positions shared by the courtyard shots.
  const splitTip=(z,h,x)=>{
    const f=clamp((h-18.28)/3.58),middle=.94+.175*x
    const u=z-middle
    return z+Math.sign(u)*.821*f*clamp(1-Math.abs(u)/2.81)
  }
  // Several tapered tiers make the silhouette taller than it is wide.
  for(let i=0;i<107;i++){
    const division=i%14,t=(i+.41)/107
    const a=TAU*i*.618+r(-.1,.1)
    const f=6.16*Math.pow(Math.sin(PI*(t*.819+.111)),.57)*r(.34,1.14)
    const rad=f*(t>.77?1.02-(t-.77)*2.3:1)
    const h=H*(.27+t*.602)
    const breadth=1.11-.32*Math.min(1,t*1.92)
    const x=Math.cos(a)*rad*(.95-.14*t)
    const reach=Math.sin(a)*rad*breadth+.58*t
    // The path side spreads at shoulder height, with a gap before the tip.
    // The opposite side is a little narrower low down and forks high up.
    const spread=reach<0?1.103-.571*clamp((h-15.68)/2.43):.857+.174*clamp((h-16.4)/3.27)
    const inner=x>2&&h>14.6&&h<16.2&&reach<0?.172:0
    // Rounding at the shoulders, and an open notch under each of the
    // long outer shoots. Keep the same joint and centre for stems and leaves.
    const notch=(reach<0?.149*clamp(1-Math.abs(h-9.62)/1.741):
      .093*clamp(1-Math.abs(h-10.875)/1.629))*clamp(Math.abs(reach)-3.113)
    const upper=reach<0&&x>2?.145*clamp(1-Math.abs(h-17.273)/1.351):0
    const taper=.083*clamp((h-20.675)*1.69)
    const z=splitTip(reach*(spread-inner-notch-upper-taper),h,x)
    const joint=branches[division][t<.27?1:t<.62?2:3]
    const start=t<.23?joint:[0,h-r(2.06,5.1),.24]
    const middle=[x*.78,h-r(.54,1.68),z*.67]
    const finish=[x,h,z]
    stem(b,[start,middle,finish],[.084,.043,.013],'#504635',5)
    for(let m=0;m<3;m++){
      const tip=add(finish,[r(-1.23,1.26),r(-.17,1.62),r(-1.22,1.34)])
      b.tube(middle,tip,.037,.009,'#655339','plain',4)
    }
    const q=r(1.25,2.05)*(.977-.165*t)
    const tint=.024+.314*t+.117*x/5-.319*z/5
    const light=1+.486*clamp((1.72-z)*.51)*clamp((h-7.52)/3.91)
    const spring=clamp((h-12.9)/6.6)*clamp((z+6.3)/3.8)
    const colors=species.bodhi.map((ink,i)=>{
      const fresh=shade(ink,light)
      return blend(fresh,['#063561','#135167','#458459','#b3cb60'][i],spring*.57)
    })
    leaves(b,x,h,z,q,r(1.14,2.05),q*(.97-.192*t),r,colors,66,tint,'leaf',.416-.081*clamp((h-18.12)/3.1))
  }
  for(let i=0;i<9;i++){
    const a=TAU*i/9
    const x=Math.cos(a)*r(.51,1.8)-.52,h=H-r(2.58,3.94),z=Math.sin(a)*r(.31,1.68)+.58
    leaves(b,x,h,splitTip(z,h,x),1.05,1.55,.801,r,species.bodhi,62,.204,'leaf',.266)
  }
  const tips=[
    [.03,H-1.32,.254,.413,.267],[.81,22.09,2.92,.93,.59],
    [-.31,21.02,3.36,.72,.53],[.24,18.54,4.98,.68,.65],
    [-.08,17.382,4.831,.565,.406],[1.04,21.27,-2.15,.89,.6],
    [1.35,18.63,-2.84,.71,.55],[.68,16.63,-4.07,.63,.46],
    [1.31,12.16,5.413,.74,.453],[1.06,9.23,-6.14,.71,.51],
    [.95,21.61,2.64,1.16,.61],[-.9,17.699,5.061,.716,.486],
    [.49,12.22,5.67,.49,.397],[-.83,8.49,5.329,.624,.671],
    [1.72,16.47,-3.77,.83,.53],[-.35,16.18,-6.21,.79,.47],
    [1.27,14.56,-5.88,.82,.34],[1.05,12.77,-5.63,.95,.48],
    [.82,19.32,4.39,.71,.44],[-.3,9.561,5.887,.65,.459],
    [-.92,14.82,5.337,.467,.392],[1.03,21.43,-2.132,.604,.387],
    [-.11,20.22,4.25,.72,.47],[1.31,15.29,-5.15,.72,.49]
  ]
  for(const [x,h,z,ry,rx] of tips){
    const middle=[x*.68,h-1.28,z*.82],tip=[x,h,z]
    stem(b,[[.11,h-4.37,.1],middle,tip],[.059,.036,.006],'#624e3b',5)
    for(let i=0;i<3;i++){
      const p=add(tip,[r(-rx,rx),r(-ry*.93,ry*.38),r(-rx,rx)])
      b.tube(middle,p,.018,.004,'#69563b','plain',4)
      leaves(b,...p,rx*.61,ry*.84,rx*.68,r,species.bodhi,13,.32-z*.045,'leaf',.49)
    }
  }
  outerShoots(b)
  firstFork(b)
  return key=>{
    const festive=key==='festival',close=key==='anniversary'||festive
    const showFrame=!close&&key!=='drizzle'
    if(archive.visible===close&&red.group.visible===festive&&timber.group.visible===showFrame)return false
    archive.visible=close
    red.group.visible=festive
    timber.group.visible=showFrame
    return true
  }
}
