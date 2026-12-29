import {rng,TAU,mix3,unit,clamp} from './math.js'
import {blend,shade} from './mesh.js'
import {card} from './trees.js'

// All crowns use the same leaf material as the rest of the island. The
// outline, their forks and local shade remain visible from the stone steps.
export function twig(b,path,widths,rings=6){
  for(let i=1;i<path.length;i++){
    b.tube(path[i-1],path[i],widths[i-1],widths[i],'#51402a','bark',rings,
      {smooth:true,height:1,repeat:Math.max(.216,widths[i-1]*TAU),shade:[.73,.73,1,1]})
  }
}
export function leaf(b,r,p,q,ink,kind='leaf'){
  const a=r(-1.384,1.474),s=Math.sin(a),c=Math.cos(a),t=r(-.469,.532)
  const tilt=r(-.42,.45)
  card(b,p,[c*q,q*t,s*q],[q*t*-.46,q*.96,q*tilt],ink,'spray-'+kind,unit([s,.82-tilt,c]))
}
// A deeper layer of small leaves behind the moving edge. The nearer
// sprigs break its silhouette. No billboard faces the camera.
function leafUndercoat(b){
  return b.palette.illustration('garden-clipping',416,192,(g,w,h)=>{
    const r=rng(99623)
    g.fillStyle='#112413';g.fillRect(0,0,w,h)
    const inks=['#0f271a','#153527','#344821','#4b751d','#539345','#89b42a','#c2e274','#f0f5c4']
    for(let i=0;i<4486;i++){
      const x=r(-9,w+9),y=r(-9,h+9),a=r(-.966,.903)
      const q=r(3.7,8.3),t=r(.35,.735)*q
      const level=clamp(1-y/h+r(-.584,.46),0,.999)
      const index=Math.floor(level*inks.length)
      g.fillStyle=inks[index]
      g.beginPath();g.ellipse(x,y,q,t,a,0,TAU);g.fill()
      if(i%2===0){
        g.fillStyle=inks[Math.min(7,index+2)]
        g.beginPath();g.ellipse(x-.4,y-t*.54,.758*q,t*.36,a,0,TAU);g.fill()
      }
    }
  },{casts:true,cut:0})
}
function clipped(b,r,x,y,z,w,h,d,base='#234724',lit='#91c142'){
  b.orb(x,y,z,w*.947,h*.935,d*.934,[2.131,1.85,1.416],'garden-clipping',12,7,.032)
  const count=Math.round(w*h*(b.palette.low?276:614))
  for(let i=0;i<count;i++){
    const v=(i+.5)/count*2-1,a=i*2.39996
    const ring=Math.sqrt(1-v*v),u=ring*Math.sin(a),f=ring*Math.cos(a)
    const dist=r(.951,1.025)
    const p=[x+u*w*dist,y+v*h*dist,z+f*d*dist]
    let ink=blend(base,lit,clamp(.391+.69*v-.062*u+r(-.312,.394),0,1))
    if(r()<.165+.085*v)ink=blend(ink,'#e3f3d9',r(.094,.803))
    const size=r(.076,.137)*(b.palette.low?1.41:1)
    leaf(b,r,p,size,shade(ink,r(.961,3.282)),i%5?'leaf':'mass')
  }
}
function topiary(b){
  const r=rng(71593)
  twig(b,[[3.97,-.21,-4.28],[4.027,2.74,-4.33],[4.28,4.52,-4.19],[3.882,5.704,-4.171],[4.02,6.379,-4.204]],
    [.173,.122,.09,.067,.04],9)
  for(const [p,tip] of [
    [[3.933,5.744,-4.178],[3.316,5.61,-4.25]],
    [[4.166,4.096,-4.23],[4.667,5.085,-4.22]],
    [[4.251,4.478,-4.196],[4.861,4.367,-4.321]],
    [[4.087,3.243,-4.251],[3.832,4.729,-4.15]]
  ])twig(b,[p,tip],[.078,.028])
  clipped(b,r,4.018,6.317,-4.211,.545,.406,.541,'#263d2a','#9ec543')
  clipped(b,r,3.312,5.607,-4.253,.437,.347,.451)
  clipped(b,r,4.676,5.632,-4.206,.553,.375,.564)
  clipped(b,r,4.753,5.058,-4.194,.503,.381,.497)
  clipped(b,r,3.929,5.153,-3.977,.693,.499,.719,'#213d24','#9bbf55')
  clipped(b,r,4.891,4.46,-4.312,.624,.486,.603)
  clipped(b,r,4.159,3.971,-4.204,.445,.295,.352)
  for(let i=0;i<11;i++){
    const x=r(3.219,3.775)
    twig(b,[[x-.073,1.982,-4.11],[x,3.115,-4.006],[x+r(-.316,.163),4.248,-4.258]],
      [.117,.072,.043],6)
  }
  // A slender dark branch behind the knuckle on the ridge, framed by
  // sunlit vegetation. The heights behind the pavilion are compositional.
  twig(b,[[1.144,-.209,-6.593],[1.291,4.05,-6.413],[1.605,6.123,-6.032],[1.697,6.866,-5.928],
    [1.609,7.309,-5.922],[1.834,7.928,-5.964],[2.024,8.371,-6.147]],[.221,.164,.112,.071,.066,.049,.031],8)
  twig(b,[[1.604,7.317,-5.924],[1.333,7.411,-5.914],[1.097,7.486,-5.914]],[.031,.026,.009])
  twig(b,[[1.436,7.369,-5.916],[1.271,7.524,-5.87],[1.193,7.653,-5.914]],[.021,.011,.006])
  const screen=rng(7721)
  for(let i=0;i<106;i++){
    const pos=[screen(.687,2.06),screen(6.129,6.702),screen(-6.265,-5.533)]
    leaf(b,screen,pos,screen(.099,.199),shade('#91b422',screen(1.045,1.941)),'mass')
  }
  const sprig=rng(13109)
  for(let i=0;i<533;i++){
    const x=sprig(-.621,3.299),y=sprig(6.65,8.745),z=sprig(-6.968,-6.172)
    const near=y<7.08&&x>1.125
    const ink=blend('#608828','#c5de2c',sprig(.036,.731))
    const height=.336*Math.sin(x*2.411)
    const p=[x,y+height*.812,near?z+.734:z]
    leaf(b,sprig,p,sprig(.176,.288),shade(ink,sprig(.868,1.96)),i%3?'mass':'leaf')
  }
  for(let i=0;i<1026;i++){
    let x=r(-.59,7.341),y=r(4.256,9.463),z=r(-10.813,-8.527)
    const right=x>3.42
    if(right&&r()<.127)continue
    const ink=right?blend('#b1d658','#ffecc2',r(.043,.782)):blend('#69912a','#b6d335',r(.031,.938))
    if(i%4===1&&y<7.621&&x<2.713)z=r(-7.3,-6.25)
    leaf(b,r,[x,y,z],r(.192,.426),shade(ink,r(1.031,2.936)),i%3?'leaf':'mass')
  }
}
function hedge(b){
  const r=rng(82355)
  for(let i=0;i<5;i++){
    const x=2.434+.692*i,y=2.46+.119*Math.sin(i*.751)
    b.orb(x,y,-3.396,.675,.572,.454,[1.08,1,.914],'garden-clipping',12,7,.04)
  }
  for(let i=0;i<921;i++){
    const x=r(1.935,5.841),v=r(0,1)
    const y=1.987+1.072*v+.053*Math.sin(6.4*x)-.08*Math.cos(x*3.423)
    const z=r(-3.035,-2.724)-1.182*(v-.497)**2
    const tone=blend('#061808','#91c556',clamp(1.073*v+r(-.488,.298),0,1))
    const col=i%9?tone:blend(tone,'#e4ffb8',v*r(.031,.831))
    leaf(b,r,[x,y,z],r(.083,.156),shade(col,r(.74,2.296)),i%5?'leaf':'mass')
  }
}

// A sparse flowering bush screens the corner of the wall behind the
// unshaded finial. Seeded shoots and berries are independent of the view.
function flower(b,[x,y,z],size,petals){
  for(let j=0;j<5;j++){
    const a=TAU*j/5
    const dx=Math.cos(a),dy=Math.sin(a)
    const t=[x+dx*size,y+dy*size,z-size*.334]
    const half=[-dy*size*.519,dx*size*.519,size*.18]
    const k=[t[0]-dx*size*.434,t[1]-dy*size*.434,z+size*.131]
    b.quad([x,y,z],k.map((v,i)=>v-half[i]),t,k.map((v,i)=>v+half[i]),petals,
      'both',null,[0,.537,.841],[.612,1,1.426,.79])
  }
  b.orb(x,y,z+size*.16,size*.244,size*.213,size*.255,'#ffc66d','plain',5,3)
}
function berryBush(b){
  const r=rng(7916)
  const base=[3.177,-.15,2.579]
  const fork=[2.933,1.09,2.469]
  const top=[2.927,1.542,2.394]
  twig(b,[base,[3.185,.72,2.522],fork,top],[.049,.035,.021,.013])
  for(let i=0;i<32;i++){
    const end=[r(2.254,3.492),r(.786,2.242),r(2.213,2.439)]
    end[1]=Math.min(end[1],1.695+(end[0]-2.261)*1.543)
    const start=mix3(fork,top,r(.025,.95))
    const p=mix3(start,end,.554)
    p[0]+=r(-.057,.073);p[1]+=r(-.057,.096);p[2]+=r(-.082,.061)
    twig(b,[start,p,end],[.01,.006,.002],4)
    for(let j=0;j<9;j++){
      const loc=mix3(p,end,r(-.156,1.083))
      loc[1]+=r(-.059,.084)
      const green=blend('#152d10','#81b841',clamp(.87*(loc[1]-1.148)+r(-.176,.273),.021,1))
      const ink=j===3||j===7?blend(green,'#d9ef7f',r(.01,.287)):green
      leaf(b,r,loc,r(.077,.126),shade(ink,r(.56,1.853)))
    }
    if(i%8===1)flower(b,end,.019,'#e42011')
  }
  for(const p of [[2.396,1.547,2.413],[2.624,2.239,2.42],[2.847,2.062,2.413],[2.775,1.69,2.398]]){
    const bend=mix3(top,p,.642)
    bend[0]-=.035
    twig(b,[top,bend,p],[.005,.003,.002],4)
    for(let j=0;j<6;j++)leaf(b,r,mix3(bend,p,j/6),.13,shade('#7fbc37',r(.611,1.433)))
    leaf(b,r,p,.086,'#7baa33')
    flower(b,p,.021,'#f32211')
  }
}

function spear(b,r,x,y,z,height,ink){
  const a=r(0,TAU),d=Math.cos(a),f=Math.sin(a)
  const bend=r(.036,.316),w=r(.023,.056)
  const origin=[x,y,z],rows=[[origin,origin,origin]]
  for(const t of [.329,.687,.842,1]){
    const q=Math.sin(3.14159265*Math.pow(t,1.45))*w
    const v=height*t-bend*t**3
    const reach=.211*t+1.37*bend*t*t
    const mid=[x+d*reach,y+v,z+f*reach]
    const left=[mid[0]-f*q,mid[1]-.275*q,mid[2]+d*q]
    const right=[mid[0]+f*q,mid[1]-.275*q,mid[2]-d*q]
    rows.push(t===1?[mid,mid,mid]:[left,mid,right])
  }
  for(let i=1;i<rows.length;i++){
    const a=rows[i-1],c=rows[i]
    for(let j=0;j<2;j++){
      b.quad(a[j],a[j+1],c[j+1],c[j],shade(ink,j?.77:1.39),'both',null,null,
        [.24+i*.19,.33+i*.16,.45+i*.26,.36+i*.26])
    }
  }
}
function herbs(b){
  const r=rng(1446)
  for(const [x,z,n] of [[-1.8,4.664,96],[-1.905,5.353,52],[3.123,4.582,91],[3.069,5.469,64]]){
    for(let j=0;j<(b.palette.low?Math.ceil(n*.541):n);j++){
      const u=x+r(-.15,.199),v=z+r(-.547,.547)
      const ink=blend('#122711','#679447',r(.073,.74)**2)
      spear(b,r,u,-.208,v,r(.642,.881),shade(ink,r(.823,1.51)))
    }
  }
  for(const [x,y,z] of [[-1.751,.389,4.732],[-1.834,.416,4.626],[3.057,.364,4.842]]){
    twig(b,[[x+.038,-.192,z-.113],[x,y,z]],[.007,.003],4)
    flower(b,[x,y,z],.033,'#da1e58')
  }
}


// The picture has two distances of foliage on the left. A bowed shoot
// hangs above the visitor. Its lower wisps only descend beside the bed.
// A pair of folded leaves breaks the flatter texture of the small sprays.
// Their tips vary with gravity; the lowest shoots stay on the bed side.
export function blade(b,p,ink,a,len,w){
  const c=Math.cos(a),s=Math.sin(a),d=[c*len,s*len,len*.417]
  const edge=[-s*w,c*w,-.29*w]
  const tip=p.map((v,i)=>v+d[i])
  const heart=mix3(p,tip,.54)
  const vein=[heart[0],heart[1]+.31*w,heart[2]+.314*w]
  const rim=heart.map((v,j)=>v+edge[j])
  const below=heart.map((v,j)=>v-edge[j])
  b.quad(p,below,tip,vein,ink,'both',null,[.14,.72,.68],[.76,.67,.997,1.27])
  b.quad(p,vein,tip,rim,ink,'both',null,[.09,.6,.79],[.76,1.27,1.124,1.81])
}
function bough(b,r,path,width,style){
  const count=path.length
  const widths=path.map((_,i)=>width*(1-.909*i/(count-1)))
  twig(b,path,widths,width<.021?4:6)
  for(let i=1;i<count;i++){
    const a=path[i-1],c=path[i]
    const n=Math.ceil(Math.hypot(...c.map((v,k)=>v-a[k]))/(style===0?.049:.067))
    for(let j=0;j<n;j++){
      const p=mix3(a,c,(j+r(.24,.97))/n)
      const [x,y,z]=p
      const sun=clamp(.118+(y-.3)*.631+(style===0?.108:.041)+r(-.154,.163),.12,.982)
      const green=blend('#1d3a20',style===0?'#96c032':'#8cb934',sun**1.51)
      const tone=shade(j%6?green:blend(green,'#e5ff9e',.17*sun),r(.517,1.94)*(style===0&&x< -1.32?.74:1))
      const tip=[x+r(-.132,.101),y+r(-.129,.066),z+r(-.157,.114)]
      const size=style===0?r(.129,.252):r(.079,.117)
      if(tip[0]>-1.216)tip[1]=Math.max(1.354+r(0,.096),tip[1])
      if(!b.palette.low||j%3!==1)leaf(b,r,tip,size,tone,style===0&&j%2?'mass':'leaf')
      if(j%2)continue
      const end=[tip[0]+r(-.03,.108),tip[1]+r(-.078,.127),tip[2]+r(-.026,.064)]
      if(end[0]>-1.128)end[1]=Math.max(1.292,end[1])
      twig(b,[p,tip,end],[.0049,.003,.001],4)
      leaf(b,r,end,size*.841,shade(tone,r(.86,1.78)))
      blade(b,end,shade(tone,1.23),r(-.981,1.42),size*.807,size*.227)
      blade(b,tip,shade(tone,.796),r(1.603,3.39),size*.73,size*.194)
    }
  }
}

function overhang(b){
  const r=rng(481301)
  const base=[-2.65,-.224,5.287],fork=[-2.36,.955,5.319]
  const crotch=[-2.194,1.446,5.259],arm=[-1.79,1.994,5.047]
  const elbow=[-1.222,2.357,4.829]
  twig(b,[base,[-2.519,.302,5.272],fork,crotch,arm,elbow],[.112,.091,.072,.059,.038,.033],8)
  const green=[-.606,2.462,4.802],sun=[-.237,2.467,4.74]
  bough(b,r,[elbow,[-.907,2.486,4.85],green,sun,[.023,2.399,4.763],[.259,2.322,4.71]],.026,1)
  bough(b,r,[green,[-.326,2.55,4.801],[-.139,2.54,4.816],[-.073,2.477,4.84]],.014,1)
  bough(b,r,[sun,[-.091,2.316,4.827],[.063,2.243,4.742]],.009,1)
  const low=[-1.463,1.743,4.916],arc=[-.844,1.69,4.889]
  const tip=[-.359,1.571,4.916]
  bough(b,r,[crotch,[-1.812,1.634,5.038],low,[-1.176,1.822,4.911],arc,[-.592,1.643,4.918],tip,
    [-.143,1.476,4.904],[.058,1.272,4.946]],.035,1)
  bough(b,r,[arc,[-.788,1.383,4.758],[-.657,1.264,4.855],[-.539,1.258,4.971]],.018,1)
  bough(b,r,[tip,[-.256,1.566,4.938],[-.081,1.553,4.941]],.012,1)
  bough(b,r,[low,[-1.37,1.29,4.944],[-1.265,1.096,4.966],[-1.289,.864,4.943]],.019,1)
  bough(b,r,[low,[-1.283,1.449,4.792],[-.974,1.314,4.797],[-.916,1.171,4.679]],.017,1)
  bough(b,r,[low,[-1.121,1.635,5.101],[-.752,1.453,5.166],[-.561,1.33,5.18]],.019,1)
  // Finer shoots near the viewer catch more light above the path.
  const near=[-1.946,1.775,5.805]
  const split=[-1.37,2.081,6.258],side=[-1.502,1.549,6.335]
  twig(b,[fork,[-2.17,1.423,5.572],near,split],[.052,.043,.031,.021])
  bough(b,r,[near,[-1.656,1.687,6.218],side,[-1.293,1.374,6.574],[-1.199,1.145,6.58]],.026,0)
  bough(b,r,[side,[-1.408,1.194,6.451],[-1.365,.789,6.397],[-1.553,.649,6.41]],.023,0)
  bough(b,r,[side,[-1.657,1.51,6.768],[-1.612,1.223,7.092],[-1.713,.669,7.332]],.027,0)
  bough(b,r,[split,[-1.103,2.228,6.255],[-.829,2.271,6.213],[-.565,2.112,6.216]],.02,0)
  bough(b,r,[split,[-1.115,1.793,6.209],[-.898,1.677,6.416],[-.675,1.395,6.363]],.019,0)
  bough(b,r,[arm,[-1.649,2.563,5.505],[-1.254,2.78,5.996],[-.831,2.79,6.328]],.032,0)
  bough(b,r,[crotch,[-1.931,1.417,4.534],[-1.703,.987,4.292],[-1.483,.715,4.171]],.029,1)
  bough(b,r,[near,[-1.943,1.453,5.961],[-1.893,.872,6.04],[-1.946,.69,6.051]],.019,0)
  bough(b,r,[split,[-1.108,2.472,6.143],[-.685,2.575,6.19],[-.471,2.447,6.257]],.023,0)
  bough(b,r,[split,[-.995,1.962,5.915],[-.641,1.846,5.821],[-.572,1.632,5.903]],.029,0)
  bough(b,r,[side,[-1.166,1.675,6.342],[-.902,1.39,6.153],[-.648,1.281,6.095]],.021,0)
  bough(b,r,[arc,[-.673,1.312,4.744],[-.408,1.261,4.695]],.013,1)
  for(let i=0;i<9;i++){
    const p=i<3?near:split
    const end=[r(-1.56,-.795),r(1.428,2.924),r(6.042,6.632)]
    const mid=mix3(p,end,.63)
    mid[1]+=r(.067,.22);mid[2]+=.184
    bough(b,r,[p,mid,end],.021,0)
  }
}

export function gardenTrees(b){
  leafUndercoat(b)
  topiary(b)
  hedge(b)
  berryBush(b)
  herbs(b)
  overhang(b)
}
