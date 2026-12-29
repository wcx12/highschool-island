import {add,mix3,rng,unit} from './math.js'
import {blend,shade} from './mesh.js'
import {tree,shrub,card} from './trees.js'
import {cornerCanopy} from './plaza-canopy.js'
import {grade} from './district.js'
import {plantStatues} from './plaza-leaves.js'

// Positions in the garden local to the wall. The samples on the trunks
// constrain the horizontal rhythm only. Rear branches are freely designed.
export const pruned=[
  [-6.08,-1.396,.816],[-1.459,-1.306,1.018],
  [1.219,-1.333,1.045],[4.132,-1.446,.927],[6.716,-1.283,.842]
]
const groups=[
  [[-.697,2.473,.01,1.14],[.065,2.818,.146,1.019],[.617,2.59,.004,.919]],
  [[-.326,2.691,-.072,.748],[.277,2.484,-.156,.639],[.644,2.491,.056,.966]],
  [[-.761,2.526,.063,1.046],[-.256,2.368,.019,1.132],[.175,2.486,-.063,1.037],
    [.604,2.372,.119,1.026],[1.056,2.363,-.033,.962]],
  [[-.373,2.57,-.033,.811],[.214,2.485,.107,1.029],[.81,2.474,-.152,1.127]],
  [[-1.129,2.624,-.055,.877],[-.407,2.63,.142,1.103],[.368,2.412,.1,1.049],[.954,2.612,-.132,1.034]]
]
function fanCrown(b,tip,w,r,i){
  const sparse=i===1,low=b.palette.low,n=(low?8:14)-(sparse?3:0)
  for(let j=0;j<n;j++){
    const a=j*2.4+r(.019,.163),c=Math.cos(a),s=Math.sin(a)
    const lift=w*r(.586,1.136),span=w*r(.319,.949)
    const dir=[c*span,lift*(i>2?.76:.729),s*span],edge=add(tip,dir)
    const elbow=add(tip,[c*span*.474,lift*.22,s*span*.474])
    b.tube(tip,elbow,.018,.011,'#3b4735','bark',4)
    b.tube(elbow,edge,.013,.006,'#536243','bark',3)
    for(let m=0;m<(low?4:7);m++){
      const t=m/(low?4:7),rot=a+m*2.1
      const o=mix3(elbow,edge,t),g=r(.09,.168)*w
      o[0]+=Math.cos(rot)*g*.39
      o[1]+=g*.52
      o[2]+=Math.sin(rot)*g*.39
      const l=r(.841,2.423),ink=shade(blend('#62936a','#e8f493',.159+.727*t*t),l)
      const side=g*(low?.812:.664)
      card(b,o,[Math.sin(rot)*side,0,-Math.cos(rot)*side],
        [Math.cos(rot)*g*.411,g,Math.sin(rot)*g*.411],ink,
        m%4?'plaza-lances':'spray-leaf',unit([Math.cos(rot),.513+t*.374,Math.sin(rot)]))
    }
    const under=add(tip,[c*span*.31,.085,s*span*.359])
    card(b,under,[s*.117,0,-c*.117],[c*.194,.163,s*.194],
      shade('#426359',r(.88,1.931)),'spray-leaf',unit([c,.441,s]))
  }
}

function pollard(b,item,index,level){
  const [x,z,scale]=item,r=rng(5731+index*171)
  const root=[x,level-.053,z],base=[x+.034,level+.766*scale,z+.011]
  const elbow=[x+(index===1?.029:.067),level+1.177*scale,z+.058]
  const inks=['#dadbde','#f8f9ef','#d4dad7','#6b6558','#565a49']
  const connect=(a,d,p,q,i,n=7)=>b.tube(a,d,p,q,inks[i],'bark',n,{smooth:true})
  connect(root,base,.272*scale,.204*scale,0,11)
  connect(base,elbow,.267*scale,.191*scale,1,11)
  // An old cut and several much thinner branches emerge at different heights.
  const scar=add(elbow,[-.224,.481,.083])
  connect(elbow,scar,.137,.071,2)
  b.tube(scar,add(scar,[-.027,.062,.011]),.073,.071,'#826551','bark',8,{cap:true})
  for(const [i,[dx,h,dz,w]]of groups[index].entries()){
    const foot=mix3(base,elbow,r(.014,.982))
    const knot=add(elbow,[dx*.518,.214+r(-.166,.211),dz])
    const tip=[x+dx,level+h,z+dz]
    connect(foot,knot,.113,.068,i%3)
    const shoulder=add(knot,[dx*.211,.196+r(.03,.174),dz*.21])
    connect(knot,shoulder,.067,.031,i%2?3:2)
    connect(shoulder,tip,.031,.014,4,5)
    b.orb(...knot,.087,.129,.083,inks[2],'bark',6,3,.096)
    fanCrown(b,tip,w,rng(52642+index*429+i*742),index)
  }
  for(let j=0;j<9;j++){
    const a=r(-.32,3.36),s=Math.sin(a),c=Math.cos(a),f=r(.08,.81)
    const o=add(mix3(base,elbow,f),[c*.176,0,s*.176])
    b.orb(...o,.047,r(.062,.112),.041,j%2?'#838270':'#aaa08b','bark',5,3,.08)
  }
  shrub(b,x,level+.136,z+.431,.443,.18,.226,'#355a45',172+index,14)
}

function hedge(b,p,r){
  // The garden behind the writing has low leaves, a pair of brighter
  // clumps and a taller shrub between the clipped branches at the right.
  b.box(0,p.height+.086,-.952,p.half*2,.171,.984,'#293e32','grain')
  for(let i=0;i<41;i++){
    const x=-p.half+(i+.5)*2*p.half/41
    const o=[x,p.height+.194+r(-.068,.086),-.76+r(-.048,.049)]
    const tone=i%3?'#324e41':'#3c5532'
    b.orb(...o,.428,.14,.303,tone,'plain',5,3,.041)
    for(let j=0;j<(b.palette.low?6:14);j++){
      const v=add(o,[r(-.279,.279),r(-.049,.137),r(-.144,.332)])
      const s=r(-1,1),length=r(.124,.23)
      card(b,v,[.181,0,s*.243],[.02,length,.049],shade(j%4?'#476938':'#7f9d5d',r(.56,1.3)),
        j%5?'plaza-lances':'spray-leaf',unit([0,.716,1]))
    }
  }
  for(const x of [1.905,3.436])shrub(b,x,p.height+.293,-.847,.271,.193,.274,'#61841b',239,23)
  b.orb(-1.107,p.height+1.09,-1.048,.131,.122,.148,'#405534','plain',7,4)
  for(let j=0;j<7;j++)card(b,[-.984+r(-.11,.12),p.height+1.07+r(-.066,.076),-1.075],
    [.161,0,.062],[.029,.123,.058],'#65773c','spray-leaf',unit([.1,.75,.63]))
  for(const [i,[x,y,z,rx,ry]]of [[4.803,.719,-.838,.738,.673],[5.419,.845,-.671,.938,.957],[6.287,1.029,-.826,.805,1.076]].entries()){
    const top=[x,p.height+y,z]
    const ink=i?'#487337':'#496938'
    shrub(b,...top,rx,ry,.454,ink,19763+i,63)
    for(let j=0;j<(b.palette.low?11:31);j++){
      const a=j*2.4,c=Math.cos(a),s=Math.sin(a)
      const end=add(top,[rx*c*r(.28,1),ry*r(.327,1.186),s*.523])
      const elbow=add(top,[rx*c*.183,0,s*.166])
      b.tube(elbow,end,.019,.007,'#675e48','bark',3)
      const m=r(.184,.299)
      card(b,end,[m,0,-m*.256],[.086*c,m*.619,.22*s],
        shade(i?'#bed951':'#729749',r(.636,1.62)),'spray-leaf',unit([c,1,s]))
    }
  }
}
// A fictional planted return closes the unobserved edge of the island.
// It is outside every walkable strip and has no real-world location.
function farVerge(b,p){
  const r=rng(80671),x=22.16
  for(let j=0;j<11;j++){
    const z=4.931-4.061*j
    const y=grade(p.z+z)
    b.box(x,y+.318,z,3.44,1.384,4.08,'#917b60','base')
    b.box(x,y+1.002,z,3.532,.107,4.077,'#b6a381','grain')
    b.box(x+.386,y+1.656,z,2.126,1.766,4.108,'#324c2e','grain')
    b.contact(x-1.193,y,z,6.07,5.102,.853,true)
    for(let k=0;k<3;k++){
      const dark=k===0
      const w=r(.823,1.652),t=r(.49,1.185)
      shrub(b,x+r(-.972,.425),y+(dark?2.329:1.526),z+1.502-1.546*k,
        w,t,r(1.169,1.98),dark?'#355332':j%3?'#496a31':'#5b742c',8612+j*7+k,24)
    }
    if(j%2===0)tree(b,x+r(.752,2.589),y,z,r(7.2,11.3),r(4.942,8.162),
      j%4?'fresh':'banyan',8471+j,1)
  }
}
export function wallGarden(b,p){
  farVerge(b.fork('广场旁的绿坡'),p)
  const r=rng(97341)
  for(let x=7.2;x<15.4;x+=.49)shrub(b,x,1.049,r(-.6,.857),.561,.241,.577,'#233622',undefined,14)
  for(const [i,item] of pruned.entries())pollard(b,item,i,p.height)
  for(let i=0;i<=72;i++){
    const x=-p.half+i*(2*p.half/72)
    const thick=i%12===0
    b.box(x,p.height+1.055,-1.72,thick?.079:.038,2.11,thick?.077:.04,'#314342')
  }
  b.box(0,p.height+2.096,-1.72,2*p.half,.081,.062,'#243a3b')
  hedge(b,p,r)
  for(let i=0;i<6;i++)shrub(b,-10.73+r(-1.2,1.2),r(2.14,3.12),r(-1.4,.41),1.62,r(1.13,1.95),1.51,'#46733a')
  plantStatues(b)
  cornerCanopy(b)
  tree(b,13.54,0,-5.51,9.53,7.43,'banyan',1344,2)
  tree(b,27.85,0,-6.1,21.24,15.22,'fresh',18495,2)
  tree(b,22.91,0,-6.3,17.27,9.72,'banyan',949,1)
  tree(b,19.67,0,-5.53,11.91,8.71,'banyan',6071,1)
  tree(b,20.33,0,-4.72,18.52,9.06,'fresh',67048,2)
  tree(b,26.28,0,-3.12,10.34,9.51,'deep',818,1)
  shrub(b,22.3,3.263,-4.26,5.1,3.5,3.49,'#345b33',354,84)
  shrub(b,17.9,2.167,-1.26,2.9,2.97,2.83,'#2c4328',816,72)
}
