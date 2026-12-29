import {leaves,ribbedRoot} from './trees.js'
import {mix3,rng,TAU} from './math.js'
import {shade} from './mesh.js'

// A loose branch above the paving and a heavier, lower spray. The open sky
// between the two is visible in the school's published anniversary photograph.
export function limeTree(b){
  const a=[-16.71,.05,4.21],fork=[-16.377,3.56,4.29],high=[-16.66,7.38,4.69]
  ribbedRoot(b,[a,[-16.73,1.48,4.08],fork,[-16.35,5.19,4.52],high,[-16.41,9.49,4.46]],
    [.342,.28,.205,.167,.107,.046],'#6f5e48')
  const r=rng(202293)
  const colors=['#293c25','#71864b','#bed579','#f5f8cf'].map(c=>shade(c,3.49))
  const limbs=[
    [high,[-14.75,9.02,4.79],[-13.01,10.195,4.81],[.54,.249,.383],58],
    [high,[-15.5,8.86,4.67],[-14.356,9.355,4.78],[.943,.654,.6],104],
    [high,[-17.14,9.31,4.36],[-16.69,10.2,4.24],[1.439,1.3,1.2],89],
    [fork,[-14.63,5.51,4.49],[-13.06,5.77,4.73],[1.55,.876,.788],176],
    [fork,[-13.95,4.57,4.38],[-12.18,5.475,4.81],[.902,.692,.75],151],
    [fork,[-13.43,5.745,4.73],[-11.77,6.336,5.05],[.722,.574,.742],146],
    [fork,[-14.38,5.327,5.5],[-11.186,5.857,5.133],[.505,.328,.368],76],
    [fork,[-14.72,4.344,4.46],[-13.553,4.22,4.73],[1.184,1.087,1.137],151],
    [fork,[-15.938,5.643,4.996],[-15.16,6.256,5.64],[1.594,1.101,1.639],142],
    [fork,[-17.685,4.488,3.473],[-17.288,6.422,2.911],[3.15,1.404,2.665],116],
    [fork,[-17.99,4.12,4.63],[-18.91,5.63,6.38],[2.08,2.273,2.787],115]
  ]
  b.contact(a[0],0,a[2],7.66,8.91)
  b.contact(-13.53,0,4.276,10.91,12.47)
  for(const [j,[p,m,c,radii,n]] of limbs.entries()){
    const bark=j<3?'#776e5e':'#68563f'
    b.tube(p,m,.116,.062,bark,'bark',7,{smooth:true})
    b.tube(m,c,.062,.021,bark,'bark',6,{smooth:true})
    const [w,h,d]=radii
    for(let i=0;i<6;i++){
      const angle=i*TAU/6
      const start=mix3(m,c,r(.3,.9)),end=[c[0]+w*.8*Math.cos(angle),c[1]+r(-.54,.52)*h,c[2]+d*.7*Math.sin(angle)]
      b.tube(start,end,.024,.006,bark,'bark',4)
      if(i<3)leaves(b,...end,w*.237,h*.37,d*.223,r,colors,16,.118,'leaf',.95)
    }
    leaves(b,...c,w,h,d,r,colors,n,j<3?.151:j===7?-.183:.082,'leaf',.991)
  }
}

// Farther down the same planting strip, a branch reaches towards the road.
// Its shadow falls over the approach. The trunk stays outside the walking area.
export function vergeShade(b){
  const r=rng(5436)
  const colors=['#102115','#274721','#35632b','#83a035']
  const root=[-19.374,.619,12.25],joint=[-18.982,3.715,12.739]
  const fork=[-18.89,4.763,15.458],tip=[-17.86,5.515,17.745]
  ribbedRoot(b,[root,[-19.438,2.44,12.57],joint,fork,tip],[.332,.265,.221,.124,.068],'#513c2f')
  for(const [i,[x,y,z,w,h,d]] of [
    [-17.14,5.764,17.89,1.96,1.14,1.93],[-18.77,5.8,18.217,2.147,1.484,1.63],
    [-20.17,6.336,15.161,2.197,1.886,2.184],[-17.164,6.08,14.174,1.757,1.11,1.823],
    [-19.484,5.234,13.57,2.279,1.24,1.83],[-18.312,7.56,14.556,2.713,1.757,2.715]
  ].entries()){
    const point=[x,y,z],base=i<2?fork:joint,branch=mix3(base,point,.66)
    branch[1]-=.34
    b.tube(base,branch,.162,.077,'#514331','bark',7)
    b.tube(branch,point,.072,.023,'#73644f','bark',6)
    leaves(b,x,y,z,w,h,d,r,colors,143,.031)
  }
  b.contact(-13.23,0,7.83,15.61,16.36)
  b.contact(-13.755,0,7.16,13.08,13.91)
}

// A line of dark leaves over the return wall. These branches are rooted in
// the existing raised planter outside the paved loop.
export function easternBranches(b){
  const colors=['#081718','#132720','#225329','#4d7526']
  const rand=rng(129879)
  const trunk=[[17.02,.083,-6.326],[16.72,4.46,-6.533],[16.65,7.74,-6.17],
    [16.464,9.58,-5.697],[15.473,11.61,-5.278],[14.744,13.93,-4.372]]
  ribbedRoot(b,trunk,[.417,.284,.199,.155,.117,.06],'#57452c')
  const stems=[
    [trunk[2],[19.176,9.663,-6.51],[1.317,1.946,1.281]],
    [trunk[3],[18.08,11.3,-6.3],[.69,1.01,.892]],
    [[20.66,5.31,-6.57],[20.78,8.19,-6.18],[1.76,1.57,1.51]],
    [[20.66,4.7,-6.57],[20.68,6.13,-5.81],[2.2,2.15,1.73]],
    [[20.66,3.71,-6.57],[19.48,4.26,-5.71],[3.03,1.85,1.78]],
    [trunk[3],[16.97,11.73,-6.01],[1.42,1.66,1.21]],
    [trunk[3],[15.16,10.627,-4.82],[1.99,1.63,1.41]],
    [trunk[4],[15.82,12.85,-5.14],[1.71,1.571,1.17]],
    [trunk[4],[15.566,13.25,-4.445],[1.368,.698,.609]],
    [trunk[5],[15.112,14.107,-4.693],[1.128,.9,.621]],
    [trunk[4],[15.52,11.89,-6.06],[1.34,1.082,1.112]],
    [trunk[3],[17.53,11.38,-7.1],[1.122,1.33,.925]],
    [trunk[2],[18.287,8.895,-7.28],[1.633,1.57,1.42]],
    [trunk[4],[18.256,13.133,-5.96],[.574,.838,.46]],
    [trunk[4],[17.711,12.152,-5.939],[1.216,1.28,.742]]
  ]
  b.tube([20.55,.625,-6.62],stems[2][0],.229,.108,'#3e352a','bark',8)
  for(const [start,tip,s] of stems){
    const elbow=mix3(start,tip,.54)
    elbow[1]-=.49
    b.tube(start,elbow,.127,.074,'#4b4031','bark',7)
    b.tube(elbow,tip,.074,.014,'#5a503e','bark',6)
    leaves(b,...tip,...s,rand,colors,tip[1]>10?119:177,tip[1]>11?.187:.039)
  }
}
