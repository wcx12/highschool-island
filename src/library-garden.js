import {TAU,rng,lerp} from './math.js'
import {card,tree} from './trees.js'
import {shade} from './mesh.js'

// Bend the wood at the visible forks. Depth, root spread and species are
// artistic. Both trees are part of the walk, including their cast shadows.
const elm='#35291e',willow='#493326'
const limbs=[
  [[-13.31,.06,11.89,.207],[-13.38,1.72,11.96,.171],[-13.32,2.93,11.91,.161],[-13.29,4.26,11.77,.164],[-13.27,5.49,11.5,.126]],
  [[-12.45,.06,12.23,.175],[-12.47,2.94,12.29,.133],[-12.42,5.29,12.19,.126],[-12.38,6.59,12.24,.092]]
]
const forks=[
  [0,4,[[-13.12,5.92,11.02],[-13.07,6.07,10.59],[-13.01,7.07,9.43],[-13.1,8.22,8.35],[-13.11,8.91,7.16]],.101,.52],
  [0,4,[[-13.18,6.64,10.91],[-13.13,8,10.47],[-13.6,9.53,10.33],[-13.53,11.08,9.08]],.074,1.013],
  [0,4,[[-13.4,6.91,11.14],[-13.53,8.79,11.2],[-13.81,10.41,11.07],[-14.52,11.54,10.78]],.064,.88],
  [0,4,[[-13.36,7.08,11.62],[-13.51,8.22,11.75],[-13.75,10.32,11.87],[-14.07,11.7,11.73]],.068,.9],
  [0,3,[[-13.19,6.6,11.82],[-12.9,8.11,12.05],[-12.83,10.68,12.39],[-12.676,12.489,12.351]],.072,.77],
  [0,4,[[-12.66,7.39,11.29],[-12.38,9.22,10.63],[-12.22,11.29,9.55],[-11.72,12.38,9.16]],.048,1.38],
  [1,3,[[-12.07,8.06,12.47],[-12.14,10.11,12.92],[-12.26,11.916,13.631]],.067,1.28],
  [1,3,[[-12.31,7.17,12.41],[-12.03,8.32,13.1],[-11.7,9.75,13.97],[-11.64,10.77,14.79]],.077,1.21],
  [1,2,[[-12.6,7.41,12.25],[-12.49,8.98,12.01],[-12.67,12.233,12.22]],.069,1.15],
  [1,3,[[-12.92,7.46,12.86],[-13.16,9.66,13.95],[-12.56,11.504,14.93]],.063,.92],
  [1,2,[[-11.67,6.79,12.57],[-10.79,8.23,12.98],[-10.08,9.94,13.41],[-9.93,11.98,13.27]],.049,1],
  [0,4,[[-14.34,6.72,11.93],[-15,8.12,11.42],[-15.37,10.35,11.5]],.058,1.06],
  [2,3,[[-13.32,7.79,8.87],[-13.71,9.07,8.34],[-13.74,10.072,8.394]],.04,.825],
  [2,2,[[-13.14,7.05,10.47],[-13.35,8.32,9.78],[-13.13,9.37,9.32]],.044,.754]
]
function forkWood(b,points,color){
  for(let i=1;i<points.length;i++){
    const p=points[i-1],q=points[i]
    b.tube(p.slice(0,3),q.slice(0,3),p[3],q[3],color,'bark',p[3]>.12?9:p[3]>.042?6:4,
      {smooth:true,repeat:Math.max(.18,5*p[3]),radial:k=>k%3?1.04:.948})
  }
}

function tuft(b,p,radius,seed,dense=false){
  const r=rng(seed),n=dense?58:11
  const leaves=dense?['#526313','#242906','#727b13','#404607','#192204']:
    ['#3d471f','#61662b','#596134','#29381b','#6e6841']
  for(let i=0;i<(b.palette.low?Math.ceil(n*.68):n);i++){
    const u=TAU*(i*.618+r(-.14,.14))
    const dx=Math.cos(u),dz=Math.sin(u)
    const y=r(-.887,.936),k=radius*r(.21,.92)*Math.sqrt(1-y*y)
    const point=[p[0]+dx*k,p[1]+y*radius*.69,p[2]+dz*k]
    const a=radius*r(.214,.598)*(b.palette.low?1.1:1)
    const tone=shade(leaves[i%5],r(.54,1.3)*(.96+.37*y))
    card(b,point,[a*dz,r(-.067,.089),-a*dx],
      [dx*r(-.23,.42)*a,a*r(.7,1.14),dz*r(-.13,.32)*a],tone,
      dense&&i%3===0?'spray-mass':'spray-leaf',[dx*.572,.819,dz*.572])
  }
}
export function readingTree(b){
  const root=[-12.929,11.806]
  b.contact(root[0],0,root[1],4.89,4.27)
  b.box(root[0],.134,root[1],2.015,.27,1.851,'#927f6c','base')
  b.floor(root[0],.282,root[1],1.855,1.684,'#4a5232','grain')
  const wood=limbs.slice()
  for(const path of limbs)forkWood(b,path,elm)
  const r=rng(20131009)
  for(const [i,[a,j,points,width,spread]]of forks.entries()){
    const start=wood[a][j].slice(0,3)
    const path=[start,...points].map((p,k)=>[...p,lerp(width,.018,k/points.length)])
    wood.push(path)
    forkWood(b,path,i%3?elm:willow)
    const end=path.at(-1)
    for(let t=0;t<(i?9:6);t++){
      const cut=Math.max(1,path.length-2-t%3)
      const e=path[cut],s=path[cut-1],f=r(.63,1),p=e.map((v,k)=>lerp(s[k],v,f))
      const tip=[end[0]+r(-1,1)*spread,end[1]+r(-.937,.26)*spread,end[2]+r(-1.026,1.022)*spread]
      const mid=[lerp(p[0],tip[0],.53)+r(-.225,.233),lerp(p[1],tip[1],.527),lerp(p[2],tip[2],.56)+r(-.22,.25)]
      const branch=[...p.slice(0,3),.028]
      forkWood(b,[branch,[...mid,.019],[...tip,.006]],i%2?elm:willow)
      const scale=r(.271,.513)*Math.sqrt(spread)
      tuft(b,tip,scale,i*615+t*137)
      if(t%2===0){
        const q=[tip[0]+r(-.439,.477),tip[1]+r(-.44,.33),tip[2]+r(-.37,.476)]
        b.tube(mid,q,.014,.005,elm,'bark',3)
        tuft(b,q,scale*.664,871+i*451+t*27)
      }
    }
    tuft(b,end,.428*spread,i*317+109)
  }
  for(const [X,Z,k]of [[-11.83,11.101,1],[-13.47,10.31,0],[-14.7,12.49,0],[-11.929,12.687,1]]){
    b.tube([X,.104,Z],wood[k][k?2:3].slice(0,3),.05,.032,'#5c4836','bark',6)
  }
  for(const [i,[k,x,y,z]]of [
    [3,-13.65,12.282,11.433],[3,-13.84,12.278,11.739],
    [6,-12.46,12.85,12.539],[6,-11.83,12.527,12.563]
  ].entries()){
    const last=wood[k+2].at(-1)
    b.tube(last.slice(0,3),[x,y,z],.018,.007,elm,'bark',4)
    tuft(b,[x,y,z],.369,2687+i*121)
  }
  nearTree(b)
  edgeRail(b)
  tree(b,17.88,0,-.463,9.351,4.851,'early',842,1)
  // The walk from the opposite district continues beyond the lawn edge.
  b.box(17.58,1.434,2.437,2.452,2.868,2.37,'#d2bc8f','stone')
  b.box(17.58,2.899,2.437,2.511,.085,2.47,'#c6b493','grain')
  b.box(17.58,.38,2.437,2.488,.754,2.433,'#827365','base')
  tree(b,15.66,0,4.61,8.36,4.884,'banyan',801,1)
  tree(b,11.98,.03,6.66,8.31,4.42,'early',812,1)
}

// A short silver rail turns in the lower-left corner of the side view.
// The low plinth beneath it is scenery outside the playable strip.
function edgeRail(b){
  const wood='#44372a',metal='#d4ba8c'
  b.box(-16.94,1.026,.143,1.634,2.06,1.748,wood,'base')
  b.box(-16.94,2.082,.143,1.706,.094,1.835,'#968670','stone')
  for(let i=0;i<9;i++){
    const y=2.107-(i+1)*.152
    b.box(-16.94,y/2,-.888-i*.323,1.598,y,.33,wood,'grain')
  }
  for(const [x,z,height]of [[-17.65,-.63,3],[-17.65,.921,3],[-17.65,-2.06,2.327],[-17.65,-3.32,1.73]]){
    b.post(x,z,height-1.051,1.051,.049,metal,'metal',8)
  }
  for(const t of [0,.243,.448]){
    const radius=t===0?.054:.033
    b.tube([-17.65,3-t,.921],[-17.65,3-t,-.63],radius,radius,metal,'metal',8)
    b.tube([-17.65,3-t,-.63],[-17.65,1.703-t,-3.382],radius,radius,metal,'metal',8)
  }
}

function nearTree(b){
  const trunk=[[-22,.06,2.162,.272],[-21.94,2.85,2.173,.229],[-22.07,4.79,2.224,.175],[-22.14,7.32,2.749,.119],[-22.2,9.87,2.86,.058]]
  forkWood(b,trunk,elm)
  b.contact(-22,.047,2.162,3.71,3.84)
  const crowns=[
    [-22.2,10.87,2.907,.917],[-22.1,10.17,3.15,.952],[-22.4,9.37,3.01,.848],
    [-21.84,8.701,3.102,1.062],[-21.88,8.265,4.146,1.068],[-22.14,7.697,5.128,1.127],
    [-22.35,6.902,4.676,1.018],[-21.77,6.21,4.44,1.21],[-21.899,5.878,4.661,1.13],
    [-22.16,5.15,3.937,.863],[-22.11,4.415,4.227,.573],[-22.04,4.195,4.412,.45],
    [-22.12,6.87,3.28,1.61],[-21.78,5.769,3.32,1.412],[-22.89,6.08,3.1,1.26],
    [-21.93,7.847,3.13,1.451],[-22.41,6.394,2.11,1.35],[-22.02,5.1,2.89,1.11],
    [-20.84,7.423,2.76,1.62],[-23.21,8.108,3.07,1.31],[-22.9,9.257,2.35,1.063],
    [-23.34,5.678,4.39,1.026],[-23.04,6.14,5.084,.868],[-23.39,7.394,4.705,1.094]
  ]
  for(const [i,[x,y,z,s]]of crowns.entries()){
    const p=trunk[y>10?3:y>7.8?2:1]
    const q=[lerp(p[0],x,.32),lerp(p[1],y,.55),lerp(p[2],z,.525)]
    b.tube(p.slice(0,3),q,.056,.034,willow,'bark',5)
    b.tube(q,[x,y,z],.034,.012,willow,'bark',4)
    tuft(b,[x,y,z],s,3424+59*i,true)
  }
}
