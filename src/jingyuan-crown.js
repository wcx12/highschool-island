import {jia,courtTrees,bentTrunk} from './jingyuan-plan.js'
import {rng,PI,TAU,mix3} from './math.js'
import {leaves} from './trees.js'

// A low lateral crown in front of the ochre leaves. Its depth is a choice,
// and the strongest highlights are on the upper surfaces of the sprays.
const olive=['#142514','#183a1e','#25531b','#61942a']
const sun=['#092a1d','#236b1d','#6ba620','#c8df26']
const light=['#17431e','#47a015','#9abd36','#c0df2d']
const deep=['#0e2b1e','#0a4224','#306529','#77881f']
const green=['#17381c','#2f6d1e','#498422','#87b923']
function limb(b,points,radii){
  for(let i=1;i<points.length;i++){
    b.tube(points[i-1],points[i],radii[i-1],radii[i],'#423027','bark',radii[i-1]>.047?7:5,
      {smooth:true,repeat:.354,shade:[.49,.71,.87,1.06]})
  }
}
function spray(b,seed,tip,scale,colors,fill=31) {
  const [x,y,z]=tip
  leaves(b,x,y,z,scale*.904,scale*(scale<.29?.46:.661),scale*.783,rng(seed),colors,fill,.171,'leaf',scale<.29?.476:.698)
}
function tier(b,seed,joint,bend,end,scale,clusters,colors,angle=0){
  const random=rng(seed)
  limb(b,[joint,bend,end],[.049*scale,.023*scale,.0057*scale])
  for(let i=0;i<clusters;i++){
    const t=(.86+i)/clusters
    const a=mix3(bend,end,t),phase=i*TAU*.381+angle
    const extent=random(.073,.221)*scale*(1.14-.36*t)
    const q=[a[0]+Math.cos(phase)*extent,a[1]+random(-.101,.134)*scale,a[2]+Math.sin(phase)*extent]
    b.tube(a,q,.0093*scale,.0031*scale,'#67512a','bark',4)
    spray(b,seed+87+i,q,random(.073,.169)*scale,colors[i%colors.length],26)
    if(i%3!==1)spray(b,seed+432+i,mix3(a,q,.73),random(.078,.145)*scale,colors[(i+1)%colors.length],17)
    if(i%3===1)spray(b,seed+273+i,[q[0]+scale*.036,q[1]+scale*.083,q[2]-.025*scale],.069*scale,colors[1],16)
  }
}

// The photo crops the base of this wing. A shallow planted strip completes
// the extra space visible in portrait and on foot. Remain behind the existing
// edge of the promenade, with no new barriers on any walking route.
function terrace(b){
  const r=rng(1047)
  for(const [i,[x,z,w]]of [[-7.14,5.06,10.21],[4.53,7.51,12.75],[18.92,7.329,15.836]].entries()){
    b.box(x,.311,z,w,.611,2.477,'#63554a','base')
    b.box(x,.683,z,w+.169,.142,2.703,'#c3b69e','grain')
    b.box(x,.771,z,w-.188,.053,2.254,'#304329','grain')
    b.contact(x,.007,z,w+3.51,6.788,.871,true)
    const count=Math.ceil(w/.762)
    for(let j=0;j<count;j++){
      const X=x+w*((j+.5)/count-.5)
      const peak=.927+.248*Math.cos(j*1.837+i)
      const h=peak+r(.204,.449)
      leaves(b,X,h,z-.369,.804,h-.663,.793,rng(2835+i*71+j),[deep,green,olive][(j+i)%3],32,.096)
      const k=r()>.679
      leaves(b,X,.923,z+.832,.456,.188,.339,rng(3982+i*76+j),k?['#851b25','#c72d26','#e97c2f','#f3b44a']:olive,k?13:8,.193,k?'flower':'leaf')
    }
  }
  // A scatter of hand-folded dry leaves at the base of the trees.
  for(let i=0;i<119;i++){
    const [x,z]=courtTrees[i%courtTrees.length]
    const a=r(0,TAU),d=r(1.4,5.24),l=r(.091,.192)
    const X=x+d*Math.sin(a),Z=z+d*Math.cos(a)
    const angle=r(0,TAU),u=Math.sin(angle)*l,v=Math.cos(angle)*l
    const start=[X-u*.51,.018,Z-v*.51],tip=[X+u*.51,.029,Z+v*.51]
    const ink=r()<.66?'#d09a2c':'#92582b'
    const edge=[X-u*.064,.033,Z-v*.064]
    for(const s of [-1,1]){
      const side=[X+v*s*.243,.016,Z-u*s*.243]
      b.quad(edge,start,side,tip,ink,'both',null,[0,1,0],[1.044,.68,s===1?.49:.851,1.184])
    }
  }
}

export function courtyardCrown(root){
  const b=root.fork('静远 · 绿荫',jia.base,PI)
  terrace(b)
  const t=bentTrunk
  limb(b,t,[.124,.101,.084,.072,.056,.038,.019])
  const bright=[green,sun,light,olive,sun],dark=[olive,deep,green,deep]
  // Three irregular shelves with the bare lower fork visible between them.
  tier(b,233,t[2],[-24.664,3.53,43.414],[-25.369,3.75,42.641],.638,9,[sun,olive,green])
  tier(b,523,t[2],[-24.575,3.716,43.44],[-24.55,4.117,43.32],.904,8,dark)
  tier(b,726,t[3],[-24.664,4.385,42.7],[-24.693,3.988,41.863],.61,9,bright)
  tier(b,624,t[3],[-24.239,4.329,42.764],[-24.891,4.418,42.336],.853,13,bright)
  tier(b,186,t[3],[-23.893,4.057,43.48],[-23.431,4.613,43.471],1.146,11,dark)
  tier(b,157,t[4],[-24.852,5.155,42.572],[-26.123,5.128,42.273],.435,11,bright)
  tier(b,766,t[4],[-24.616,5.44,42.623],[-25.321,5.128,42.175],.516,12,bright)
  tier(b,170,t[4],[-24.414,5.365,42.844],[-24.982,5.577,42.56],.796,10,[olive,sun,green])
  tier(b,29,t[5],[-23.711,6.29,42.674],[-23.664,6.622,42.721],.987,9,[olive,sun,green])
  tier(b,97,t[5],[-23.941,6.053,42.766],[-24.456,5.791,42.642],.853,7,dark)
  tier(b,822,t[3],[-24.716,4.539,42.397],[-25.661,4.332,42.382],.501,16,[sun,olive,green,light])
  tier(b,871,t[3],[-23.883,4.139,42.955],[-24.549,4.349,42.364],1.298,11,bright)
  tier(b,442,t[2],[-24.124,3.96,43.098],[-24.777,3.663,42.735],.442,8,bright)
  tier(b,679,t[3],[-24.431,4.851,43.19],[-24.758,4.704,43.298],.617,11,[olive,green,light])
  tier(b,675,t[4],[-24.615,5.066,43.012],[-24.623,5.626,43.101],.873,10,bright)
  tier(b,764,t[5],[-23.446,6.548,42.906],[-22.68,6.872,42.618],1.29,10,[olive,green,light])
  tier(b,374,t[3],[-23.752,4.466,43.352],[-23.581,4.992,43.143],.719,11,bright)
  // Fine sprays interrupt the heavier crown, leaving open air just over
  // the two low branches. The bright ends face the gap in the canopy.
  tier(b,711,t[3],[-24.272,4.632,43.151],[-25.194,4.721,43.235],.713,15,[green,olive,sun,deep])
  tier(b,912,t[3],[-24.677,4.636,43.259],[-25.386,4.563,43.106],.44,8,[light,green,olive])
  tier(b,951,t[2],[-24.624,3.559,43.36],[-25.617,3.511,43.187],.557,11,[olive,sun,green])
  tier(b,198,t[2],[-24.544,3.583,43.276],[-25.029,3.46,43.192],.676,9,dark)
  tier(b,371,t[3],[-24.217,4.194,42.744],[-25.435,3.955,42.525],.554,10,bright)
  tier(b,504,t[3],[-25.353,4.472,42.4],[-26.12,3.999,42.431],.333,9,bright)
  tier(b,398,t[4],[-24.903,5.011,42.546],[-25.642,4.806,42.307],.476,11,dark)
  tier(b,102,t[4],[-25.566,5.218,42.468],[-26.307,4.949,42.38],.451,13,[green,sun,sun,light])
  limb(b,[t[2],[-24.561,3.616,43.436],[-25.139,4.464,43.337],[-25.546,4.588,43.36]],[.029,.02,.012,.006])
  // A larger, more distant tree of the same grove, with two lit tips.
  const [x,z,h]=courtTrees[2]
  const a=[x,h*.61,z]
  tier(b,511,a,[-24.514,10.981,29.822],[-21.834,10.598,29.863],2.029,16,bright)
  tier(b,806,a,[-24.319,10.578,30.274],[-23.338,12.109,29.871],2.642,13,[green,sun,deep])
  tier(b,89,a,[-25.849,10.262,30.994],[-23.855,8.842,30.659],2.251,9,[green,olive,deep])
  tier(b,492,a,[-24.61,10.652,30.17],[-22.429,11.713,29.756],2.369,15,[sun,green,light,green])
  tier(b,481,a,[-25.468,9.224,30.66],[-23.934,9.189,30.515],2.627,13,[sun,green,deep])
  tier(b,319,a,[-24.417,9.725,30.389],[-23.623,8.987,30.086],2.459,12,[olive,green,deep])
  tier(b,239,a,[-25.318,9.681,31.132],[-25.168,11.294,31.087],2.195,14,[olive,green,deep])
  tier(b,129,a,[-24.259,7.982,29.989],[-23.209,7.516,29.938],2.887,16,[deep,olive,green])
  tier(b,441,a,[-23.511,10.84,30.077],[-22.461,10.236,30.197],2.321,13,[deep,sun,green,light])
  tier(b,304,a,[-23.905,10.184,30.426],[-22.908,10.535,30.083],2.386,13,bright)
  tier(b,5237,a,[-24.719,8.868,30.178],[-23.649,8.479,30.326],2.192,14,[green,sun,deep])
  const [X,Z,H]=courtTrees[3]
  tier(b,56,[X,H*.502,Z],[-21.361,7.067,24.265],[-21.526,7.582,28.364],2.629,17,[deep,olive,green])
  tier(b,758,[x,h*.498,z],[-22.773,7.163,28.745],[-20.761,6.747,28.087],2.447,17,[deep,olive,green])
}
