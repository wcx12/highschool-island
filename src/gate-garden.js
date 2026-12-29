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
  const colors=['#132813','#609332','#bad757','#f2fcba'].map(c=>shade(c,3.49))
  const limbs=[
    [high,[-15.04,9.69,3.55],[-14.4,10.864,3.311],[.396,.125,.154],34],
    [high,[-15.76,9.52,3.36],[-14.842,10.524,3.179],[.591,.397,.362],59],
    [high,[-15.5,8.86,3.82],[-15.499,9.93,3.5],[.842,.883,.554],112],
    [high,[-17.14,9.31,4.36],[-16.69,10.2,4.24],[1.439,1.3,1.2],89],
    [fork,[-14.89,5.47,4.13],[-13.609,6.261,4.045],[1.357,.79,.69],172],
    [fork,[-14.32,4.614,4.041],[-12.948,6.212,3.867],[.705,.566,.423],139],
    [fork,[-14.301,5.961,3.439],[-13.46,7.161,2.718],[.671,.621,.373],146],
    [fork,[-14.34,5.411,3.384],[-12.603,6.702,2.88],[.47,.286,.211],65],
    [fork,[-14.72,4.344,4.46],[-13.553,4.22,4.73],[1.184,1.087,1.137],151],
    [fork,[-15.938,5.643,4.996],[-15.16,6.132,5.64],[1.424,.938,1.349],142],
    [fork,[-17.685,4.488,3.473],[-17.388,6.212,2.911],[2.957,1.329,2.399],116],
    [fork,[-17.99,4.12,4.63],[-18.91,5.63,6.38],[2.08,2.273,2.787],115],
    // A separate crown on the street side of the trunk. The lower
    // hanging twigs break up the edge of the shade on the limestone.
    [high,[-16.725,9.798,5.94],[-16.53,10.589,6.919],[.72,.716,.357],59],
    [high,[-16.241,9.611,5.92],[-15.798,10.556,7.024],[.665,.833,.327],91],
    [high,[-16.32,8.841,6.66],[-15.683,9.727,6.899],[.774,.913,.438],97],
    [high,[-16.201,8.488,5.477],[-15.638,8.697,6.91],[.931,.898,.467],98],
    [high,[-16.21,7.484,6.013],[-15.143,7.738,6.887],[.79,.612,.409],79],
    [high,[-14.765,7.237,6.001],[-14.422,7.909,6.91],[.636,.365,.226],68],
    [high,[-14.784,7.092,6.011],[-13.964,6.707,6.903],[.513,.437,.298],48],
    [high,[-15.38,8.34,6.484],[-14.93,9.284,6.817],[.109,.371,.099],19],
    [high,[-15.294,10.111,6.633],[-16.061,11.887,6.789],[.213,.126,.098],14]
  ]
  b.contact(a[0],0,a[2],7.66,8.91)
  b.contact(-13.53,0,4.276,10.91,12.47)
  for(const [j,[p,m,c,radii,n]] of limbs.entries()){
    const bark=p===high?'#776e5e':'#68563f'
    b.tube(p,m,.116,.062,bark,'bark',7,{smooth:true})
    b.tube(m,c,.062,.021,bark,'bark',6,{smooth:true})
    const [w,h,d]=radii
    for(let i=0;i<6;i++){
      const angle=i*TAU/6
      const start=mix3(m,c,r(.3,.9)),end=[c[0]+w*.8*Math.cos(angle),c[1]+r(-.54,.52)*h,c[2]+d*.7*Math.sin(angle)]
      b.tube(start,end,.024,.006,bark,'bark',4)
      if(i<3)leaves(b,...end,w*.237,h*.37,d*.223,r,colors,16,.118,'leaf',.95)
    }
    const base=p===high?.128:j===8?-.287:j===5?-.102:c[1]>5.8?.365:-.047
    leaves(b,...c,w,h,d,r,colors,n,base,'leaf',j>18?.531:j>=12?.763:.909)
  }
  softTips(b,limbs,fork,colors)
}

// Looser tips arch out of the dense sprays. Stems and their shadow are
// built once, so they also work from the side of the tree on the walk.
function softTips(b,limbs,fork,colors){
  const r=rng(335786)
  function stem(start,knee,end,amount,thick=1,light=.3){
    const point=t=>mix3(mix3(start,knee,t),mix3(knee,end,t),t)
    const n=b.palette.low?4:6
    let p=start
    for(let j=1;j<=n;j++){
      const s=j/n,q=point(s)
      b.tube(p,q,(.02*(1-s)+.008)*thick,(.02*(1-s)+.004)*thick,'#715a3a','bark',4)
      if(s>.24){
        const size=amount*(1.31-.51*s),v=r(.36,.79)
        const a=[q[0]+r(-.07,.07),q[1]-size*v,q[2]+r(-.09,.09)]
        leaves(b,...a,size*.65,size*v*1.44,size*.65,r,colors,9,light+r(-.15,.11),'leaf',.742)
      }
      p=q
    }
  }
  const tip=i=>limbs[i][2]
  stem(tip(0),[-13.97,11.344,3.021],[-13.728,11.046,3.149],.12)
  stem(tip(1),[-14.262,10.789,3.284],[-14.084,10.167,3.305],.133,.78,.12)
  stem(limbs[2][1],[-15.241,8.677,3.714],[-14.967,8.405,3.529],.14,.91,-.212)
  stem(tip(6),[-12.81,7.942,2.841],[-12.211,6.652,2.683],.165)
  stem(tip(6),[-13.031,7.42,2.781],[-12.201,6.776,2.93],.172,.91,.38)
  stem(tip(7),[-12.11,6.893,2.81],[-11.967,6.694,3.14],.088,.44)
  stem(tip(8),[-12.971,4.958,3.666],[-12.668,4.191,3.723],.234,1.64,-.228)
  stem(fork,[-14.21,4.621,3.731],[-12.663,3.651,3.231],.207,1.51,-.208)
  stem(fork,[-14.215,3.899,3.631],[-12.836,3.949,3.321],.21,1.73,-.232)
  // A few small branches hang over the darker hedge.
  stem(fork,[-14.464,3.368,5.447],[-13.401,.656,5.229],.427,2.23,-.214)
  stem(fork,[-13.42,2.684,4.785],[-12.682,1.582,4.922],.314,1.56,-.107)
  stem(fork,[-13.16,3.426,5.577],[-12.398,2.871,5.644],.412,1.66,-.339)
  stem(fork,[-15.268,3.092,4.934],[-14.384,1.52,4.614],.371,1.83,-.13)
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
