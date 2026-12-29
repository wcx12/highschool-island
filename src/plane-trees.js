import {TAU,rng,mix3} from './math.js'
import {shade} from './mesh.js'
import {leaves,shrub} from './trees.js'
import {planeBark,limb,healedKnot} from './plane-bark.js'

// Height, sideways bend, radius, fore/aft bend. The two nearest stems
// frame both clock faces. Only the shape in the image plane is constrained.
const trunks=[
  [[.127,.026,.274],[.49,.034,.207],[1.18,.03,.191],[1.516,.016,.184],[1.77,0,.209],[2.07,-.009,.167],
   [2.241,-.016,.207],[2.52,-.039,.192],[2.741,-.071,.177],[3.043,-.124,.212],[3.23,-.173,.224],
   [3.474,-.378,.149],[3.714,-.532,.133],[4.29,-.691,.113],[5.78,-.824,.071],[6.74,-1.258,.054]],
  [[.13,.173,.25],[.704,.194,.204],[1.18,.284,.207],[1.76,.365,.193],[2.325,.401,.184],
   [2.876,.49,.191],[3.258,.476,.188],[3.886,.481,.173],[4.304,.51,.159],[4.79,.475,.165],
   [5.45,.451,.179],[6.05,.527,.149],[7,.84,.094],[7.72,.941,.059]],
  [[.12,.023,.235],[.74,.063,.167],[1.38,.063,.143],[1.87,.108,.133],[2.735,.133,.178],
   [2.984,.15,.231],[3.198,.063,.174],[3.73,-.04,.102],[5.118,-.155,.087],[6.73,-.254,.064],[7.348,-.351,.048]],
  [[.121,.157,.27],[.661,.166,.226],[1.31,.196,.202],[1.97,.148,.184],[2.65,.151,.198],
   [3.362,.181,.209],[4.08,.236,.182],[4.7,.393,.256],[4.789,.751,.144],[4.95,1.458,.11],
   [5.591,2.16,.079],[6.63,2.364,.051]]
]
const forks=[
  [[3.16,-.193,.137],[3.47,-.184,.096],[3.78,-.113,.093],[4.317,-.079,.101],[5.89,.33,.071],[7.02,.417,.054]],
  [[4.81,.415,.117],[5.34,.453,.108],[6.15,.321,.092],[7.27,-.104,.071]],
  [[2.97,.143,.127],[3.49,.163,.103],[4.59,.18,.086],[6.141,.201,.067],[7.31,.235,.052]],
  [[4.62,.42,.142],[5.16,.407,.106],[6.18,.332,.094],[7.67,.722,.046]]
]
const extra=[
  [[3.086,.144,.125],[3.41,.33,.069],[4.8,.483,.052],[6.658,.769,.037]],
  [[3.201,.156,.132],[3.45,.024,.119],[4.41,-.061,.092],[5.616,-.223,.067],[6.963,-.341,.041]]
]
const knots=[
  [[1.8,-.149,.095],[2.259,.155,.119],[2.711,-.126,.059],[3.118,.139,.082]],
  [[2.988,-.136,.121],[3.132,.172,.063],[4.35,-.137,.069]],
  [[2.938,-.26,.119],[3.03,.254,.115],[3.116,-.093,.088]],
  [[3.081,.16,.133],[3.497,-.16,.084],[4.65,-.118,.134]]
]
function profile(b,mat,grove){
  const {x,z,i}=grove
  const stem=section=>section.map(([y,d,r,u=0])=>[x+u,y,z+d,r])
  limb(b,mat,stem(trunks[i]),i+1,i<2?'#dbdfdd':shade('#fff5e5',i===2?1.31:1.67),14)
  limb(b,mat,stem(forks[i]),i+4,'#f8faf6',10)
  if(i>=2)limb(b,mat,stem(extra[i-2]),i+8,'#faf7e9',9)
  for(const [y,s,r] of knots[i]){
    const k=trunks[i].findIndex(v=>v[0]>=y)
    const a=trunks[i][k-1],d=trunks[i][k]
    const [,offset,radius]=mix3(a,d,(y-a[0])/(d[0]-a[0]))
    const dz=offset+Math.sign(s)*radius*.65
    const u=x-radius*.58
    healedKnot(b,[u,y,z+dz],[-.118,.223,s],r*.61,'#706651')
    b.orb(u,y-.031,z+dz,r*.91,r*1.21,r*.981,'#fff6dd',mat,9,6,.164)
  }
}
// Reach over the path from the sixth and seventh trunks. From the starting
// line this is the dark wedge above the steps. It sits left of the sightline
// from the amber walkway to the lettering, without hiding any tree per view.
function overhang(b,mat,joints){
  const r=rng(154295)
  const green=['#1e2e18','#364425','#698633','#b3bc52']
  for(const [i,u,h,v] of [[6,-59.67,11.59,-153.72],[5,-64.84,9.52,-154.74]]){
    const {x,z,elbow}=joints[i]
    const line=[[...elbow,.144],[x-.102,5.654,z+.363,.139],
      [x+.174,6.96,z+.431,.115],[u,h-1.02,v-.365,.089],[u,h,v,.051]]
    limb(b,mat,line,23+i,'#ece6dd',8)
    for(let j=0;j<7;j++){
      const a=TAU*j/7,dx=Math.cos(a)*r(1.12,2.71),dz=Math.sin(a)*r(.88,1.41)
      const p=[u+dx,h+r(-1.21,.66),v+dz]
      b.tube([u,h-1.02,v-.365],p,.064,.016,'#544634','bark',6,{smooth:true})
      leaves(b,...p,1.461,1.21,1.24,r,green,76,.14,'mass',1.01)
    }
    for(let j=0;j<3;j++){
      const a=[x+.174,6.91,z+.431],p=[x+r(-2.2,1.9),h-(i===6?3.975:2.69),v+r(-1.09,.91)]
      b.tube(a,p,.057,.012,'#584836','bark',5,{smooth:true})
      leaves(b,...p,1.704,1.49,1.62,r,green,104,.151,'mass')
    }
  }
  for(let i=6;i<18;i++){
    const x=-83.68+i*3.054
    shrub(b,x,1.638+r(-.051,.32),-157.193,1.861,r(.732,1.209),.46,'#284128',476+i,37)
  }
}
function cutTree(b,mat,r,g,ink,foliage){
  const {x,z,h}=g
  const tip=[x+r(-.17,.19),h-.79,z+r(-.15,.14)]
  const stem=[x+.107,h*.497,z-.077]
  limb(b,mat,[[x,.12,z,.254],[x-.04,.813,z+.07,.198],[...stem,.154],[...tip,.148]],g.i,ink,9)
  const joint=mix3(stem,tip,.63)
  for(let k=0;k<6;k++){
    const a=k*TAU/6+r(-.23,.28),d=r(.54,1.357)
    const end=[x+d*Math.cos(a),h-r(.23,.805),z+.776*d*Math.sin(a)]
    const elbow=mix3(joint,end,.63)
    elbow[1]-=.126
    b.tube(joint,elbow,.075,.047,'#655645','bark',6,{smooth:true})
    b.tube(elbow,end,.047,.021,'#594e43','bark',5,{smooth:true})
    leaves(b,...end,1.09,.657,.829,r,foliage,59,.133,'mass',.969)
  }
  leaves(b,x,h-.115,z,1.32,.729,.976,r,foliage,87,.136,'leaf')
}
export function planeTrees(b,groves){
  const mat=planeBark(b.palette)
  const joints=[]
  const sun=['#263617','#647d2d','#9eba39','#d5ee89'].map(c=>shade(c,1.38))
  const glow=['#62732c','#88983e','#b8c859','#e4ec9d'].map(c=>shade(c,2.1))
  const foot=['#1c301d','#435929','#738936','#a2ae47']
  for(const grove of groves){
    const {i,x,z,h}=grove,r=rng(77161+141*i)
    const ink=i%2?'#60574b':'#595347'
    if(h<6.5){
      cutTree(b,mat,r,grove,'#fbf5ef',foot)
      continue
    }
    if(i<4)profile(b,mat,grove)
    else{
      const p=r(-.248,.227),q=r(-.184,.191)
      const points=[[x,.128,z,.291],[x+q,.91,z+p*.5,.216],[x+q*.6,2.08,z+p,.177],
        [x+q*.77,3.343,z+p,.23],[x+q+.27,4.107,z+p+.106,.166],[x+q,5.21,z+p+.33,.119],[x+.16,h-.3,z+.151,.079]]
      limb(b,mat,points,3*i,i%2?'#ffffff':'#e1d8c7',11)
      joints[i]={x,z,lower:points[3].slice(0,3),elbow:points[4].slice(0,3)}
      healedKnot(b,[x+q-.118,3.41,z+p],[r(-.56,-.13),.381,r(-.5,.5)],.135,ink)
    }
    const top=[x+(i===3?.14:0),h-.45,z+(i<4?.397:0)]
    const core=i<4?null:mix3(joints[i].lower,joints[i].elbow,r(.02,.94))
    const central=[x+r(-.44,.35),h-1.214,z+(i===1?.834:.146)]
    const start=i===0?[x,5.69,z-.781]:i===1?[x,6.17,z+.552]:i===2?[x,5.34,z+.188]:i===3?[x,5.48,z+.389]:core
    b.tube(start,central,.091,.068,ink,'bark',7,{smooth:true})
    b.tube(central,top,.068,.035,ink,'bark',6,{smooth:true})
    const sprays=6
    for(let j=0;j<sprays;j++){
      const a=TAU*j/sprays+r(-.22,.23),d=r(1.29,2.38)
      const base=i===3&&j===1?[x,5.23,z+1.842]:mix3(start,central,r(.014,.81))
      const lead=i<4
      const offset=lead?Math.max(i===2?-.19:-.001,d*Math.sin(a)):d*Math.sin(a)
      const tip=[x+Math.cos(a)*d,h-r(.47,2.31),z+offset]
      if(i===3&&j===1){tip[1]=6.23;tip[2]=z+2.582}
      if(i===0)tip[1]=Math.max(6.88,tip[1])
      const elbow=mix3(base,tip,.419)
      elbow[1]-=.261
      b.tube(base,elbow,.067,.038,ink,'bark',6,{smooth:true})
      b.tube(elbow,tip,.038,.021,ink,'bark',5,{smooth:true})
      const size=r(.648,1.181),light=i<3?glow:i<6?sun:foot
      const tz=i===2||i===3?Math.max(z+.92,tip[2]):tip[2]
      leaves(b,tip[0],tip[1],tz,size*1.43,r(.618,1.124),size,r,light,i<6?129:76,.195,'leaf',i<5?.696:.924)
      for(let n=0;n<3;n++){
        const twig=[tip[0]+r(-.773,.711),tip[1]+r(.166,.917),tz+r(-.642,.849)]
        b.tube(mix3(elbow,tip,.63),twig,.021,.007,ink,'bark',4)
        if(n===2&&!b.palette.low)leaves(b,...twig,.372,.302,.521,r,light,21,.221,'leaf',.88)
      }
    }
    leaves(b,...top,1.841,1.038,1.402,r,sun,152,.202,'leaf',.851)
    if(i>=5){
      const a=joints[i].lower,k=[x+.383,4.538,z-1.111],d=[x+.639,h-1.19,z-1.389]
      b.tube(a,k,.117,.091,ink,'bark',7,{smooth:true})
      b.tube(k,d,.091,.052,ink,'bark',6,{smooth:true})
      leaves(b,...d,1.29,.974,1.06,r,foot,97,.141,'mass')
    }
  }
  overhang(b,mat,joints)
}
