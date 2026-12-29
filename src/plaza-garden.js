import {TAU,add,mul,mix3,rng,unit} from './math.js'
import {blend,shade} from './mesh.js'
import {tree,shrub,card} from './trees.js'

// Positions in the garden local to the wall. The samples on the trunks
// constrain the horizontal rhythm only. Rear branches are freely designed.
export const pruned=[
  [-6.08,-1.48,2.81,1.03],[-1.68,-1.37,2.97,.88],
  [1.12,-1.39,2.61,1.26],[3.71,-1.61,2.52,1.04],
  [6.58,-1.74,2.87,1.15]
]

function shoots(b,tip,scale,shadeColor,r,coarse){
  const count=coarse?14:38
  for(let i=0;i<count;i++){
    const a=i*2.4,s=Math.sin(a),c=Math.cos(a),d=r(.06,.61)
    const center=add(tip,mul([c*d,d*.44+r(-.04,.17),s*d],scale))
    const edge=scale*r(.102,.235)*(coarse?1.37:1)
    const ink=shade(shadeColor,r(.83,1.82))
    const up=mul([c*d*.94,r(.82,1.6),s*d*.94],edge)
    card(b,center,[-s*edge,0,c*edge],up,ink,i%5?'spray-leaf':'spray-mass',unit([c,.82,s]))
  }
}
function pollard(b,item,index,level){
  const [x,z,height,w]=item,r=rng(5731+index*171),low=b.palette.low
  const bottom=[x,level,z],base=[x+r(-.04,.07),level+.68,z+.023]
  const elbow=[x+r(-.12,.14),level+1.29,z+.061]
  const colors=['#c1bfb9','#a9a997','#827868','#795d42','#686747']
  const trunk=(a,d,p,q,i,n=7)=>b.tube(a,d,p,q,colors[i],'bark',n,{smooth:true})
  trunk(bottom,base,.248,.223,0,11)
  trunk(base,elbow,.222,.174,1,10)
  for(let i=0;i<4;i++){
    const a=i*TAU/4+.21*index,m=Math.cos(a),n=Math.sin(a),bent=i===1&&index===1
    const knot=add(elbow,[m*w*r(.26,.47),r(.36,.81),n*w*.28])
    const lowPoint=mix3(base,elbow,r(.1,.84))
    trunk(lowPoint,knot,.144,.095,i%2)
    const shoulder=add(knot,[m*w*.138,.25,n*w*.17])
    trunk(knot,shoulder,.094,.066,2)
    const tip=[shoulder[0]+m*w*r(.11,.24),level+height+r(-.386,.26),shoulder[2]+n*.12]
    if(bent){
      const cap=add(shoulder,[0,.114,0])
      b.tube(shoulder,cap,.073,.064,'#897055','bark',7,{cap:true})
      continue
    }
    trunk(shoulder,tip,.066,.033,3,6)
    for(let j=0;j<3;j++){
      const t=a+j*2.1
      const end=add(tip,[.28*Math.cos(t),r(.06,.31),.28*Math.sin(t)])
      trunk(mix3(shoulder,tip,.68),end,.027,.008,4,4)
    }
    shoots(b,tip,r(.91,1.37)*w,i%2?'#abce89':'#7d9e65',r,low)
  }
  shrub(b,x,level+.21,z+.42,.51,.25,.4,'#506738',172+index,18)
}
function softBamboo(b){
  const r=rng(312144),low=b.palette.low
  const root=[8.74,1.18,-.44]
  const heads=[[7,4.18,.63,1.36],[8.29,5.13,.028,1.51],[9.32,4.62,-.21,1.14],[7.94,3.16,1.24,1.24],[9.65,3.57,.6,.84]]
  for(const [x,y,z,w] of heads){
    const high=[x,y,z],bend=mix3(root,high,.63)
    bend[1]+=.47
    b.tube(root,bend,.058,.038,'#687343','bark',6)
    b.tube(bend,high,.039,.014,'#827644','bark',5)
    shrub(b,x,y-.273,z,w,.948,w*.74,'#365b32',675+Math.floor(42*y),43)
    const count=low?44:118
    for(let i=0;i<count;i++){
      const a=i*2.4,c=Math.cos(a),s=Math.sin(a),d=r(.59,1.31)
      const dy=r(.14,.7)-.78*d*d
      const center=add(high,[w*d*c,dy,.81*w*d*s])
      const dr=r(.12,.34)*(low?1.37:1)
      const ink=shade(blend('#324c2d','#788f3d',Math.max(0,dy+.85)),r(.49,1.99))
      card(b,center,[-dr*s,0,dr*c],[.134*c,-dr*r(.98,2.2),.134*s],ink,
        'spray-leaf',unit([c,.57,s]))
    }
  }
}
export function wallGarden(b,p){
  const r=rng(97341)
  for(let x=7.2;x<15.4;x+=.49)shrub(b,x,1.19,r(-.6,1.31),.77,.335,.79,'#7a903c',undefined,14)
  for(const [i,item] of pruned.entries())pollard(b,item,i,p.height)
  for(let i=0;i<=66;i++){
    const x=-p.half+i*(2*p.half/66)
    const thick=i%11===0
    b.box(x,p.height+.76,-1.72,thick?.089:.033,1.52,thick?.073:.038,'#375453')
  }
  for(const h of [1.32,1.47])b.box(0,p.height+h,-1.72,2*p.half,.061,.062,'#2e5448')
  for(let i=0;i<35;i++){
    const x=-p.half+r(0,2*p.half)
    shrub(b,x,p.height+.072,-.66,.693,.247,.58,i%4?'#537332':'#72993d',9125+i,16)
  }
  for(let i=0;i<6;i++)shrub(b,-10.73+r(-1.2,1.2),r(2.14,3.12),r(-1.4,.41),1.62,r(1.13,1.95),1.51,'#46733a')
  softBamboo(b)
  shrub(b,14.65,1.47,1.77,.835,.768,.863,'#305533',269,36)
  shrub(b,10.36,1.42,-.27,.86,.595,.71,'#52733a',956,31)
  for(let i=0;i<8;i++){
    const x=r(10.04,15.22)
    shrub(b,x,r(1.69,2.93),r(-2,-.42),1.18,r(.71,1.48),1.03,i%2?'#799547':'#487638',432+i,34)
  }
  tree(b,12.84,0,-3.66,9.51,8.79,'banyan',1344,2)
  tree(b,27.85,0,-6.1,21.24,15.22,'fresh',18495,2)
  tree(b,22.91,0,-6.3,17.27,9.72,'banyan',949,1)
  tree(b,19.67,0,-5.53,11.91,8.71,'banyan',6071,1)
  tree(b,20.33,0,-4.72,18.52,9.06,'fresh',67048,2)
  tree(b,26.28,0,-3.12,10.34,9.51,'deep',818,1)
  shrub(b,22.3,3.263,-4.26,5.1,3.5,3.49,'#345b33',354,84)
  shrub(b,17.9,2.167,-1.26,2.9,2.97,2.83,'#2c4328',816,72)
}
