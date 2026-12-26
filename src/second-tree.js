import {TAU,rng,mix3,add} from './math.js'
import {shade,blend} from './mesh.js'
import {card,shrub} from './trees.js'
import {tinyFlowers} from './furniture.js'
import {smallShrubs,secondBed} from './terrace-plants.js'

// The smaller tree has a multiple stem and an asymmetric, open crown.
// The two sightlines constrain the base. Heights and twigs are invented.
export function secondTree(group){
  const {x,z,w,d}=secondBed
  const b=group.fork('长树池',[x,0,z])
  const r=rng(3162)
  b.contact(0,0,0,w+2.54,d+2.11,.74,true)
  b.box(0,.248,0,w-.17,.497,d-.18,'#867160','base',{shade:[.77,.76,1,1]})
  b.box(0,.501,0,w,.104,d,'#b3a487','grain')
  b.floor(0,.558,0,w-.44,d-.41,'#4e4d30','grain')
  for(let i=-3;i<4;i++)for(let j=0;j<2;j++){
    const dx=.736*i,dz=(j-.5)*1.066
    b.orb(dx,.936,dz,.49,.342,.63,'#553b39','plain',7,5,.08)
    shrub(b,dx,.962,dz,.549,.392,.726,i%3?'#613944':'#573738',113+i*12+j,17)
  }
  for(const [u,v]of smallShrubs)shrub(b,u,.689,v,.374,.213,.37,'#687029',undefined,9)
  for(const q of [-1,1])tinyFlowers(b,0,.762,q*(d/2-.46),w-1.02,.218,'#f14935',19)
  const branch=(a,c,w,t,white=false)=>b.tube(a,c,w,t,white?'#f1ecde':'#64523f','bark',7,{smooth:true})
  // Long whitewashed stems curve apart above the low clipped hedge.
  for(let k=0;k<13;k++){
    const a=k*TAU/13,L=r(2.11,4.26),h=r(7.62,11.21)
    const front=Math.sin(a),side=Math.cos(a)
    const end=[side*L-.66,h,front*L*.84]
    const toe=[side*.34,.58,front*.23]
    const knee=[side*r(.29,.68),r(1.78,2.19),front*.43]
    const mid=[end[0]*.41,r(4.04,6.11),end[2]*.47]
    const width=r(.071,.124)
    branch(toe,knee,width,width*.872,true);branch(knee,mid,width*.89,.069)
    branch(mid,end,.068,.026)
    for(let j=0;j<5;j++){
      const p=add(end,[r(-1.94,1.53),r(-.52,1.98),r(-1.76,1.61)])
      branch(mix3(mid,end,r(.1,.86)),p,.033,.006)
      const tint=blend('#143534','#6a8138',r(.04,.53)+.37*(p[1]-8)/6)
      for(let l=0;l<(b.palette.low?9:19);l++){
        const v=r(0,TAU),sx=r(.35,.79)
        const pos=add(p,[r(-.997,.92),r(-1.13,1.13),r(-.94,1.1)])
        const col=shade(tint,r(.74,1.61))
        card(b,pos,[sx*Math.cos(v),r(-.26,.31),sx*Math.sin(v)],[r(-.35,.38),r(.46,.84),r(-.54,.58)],col,l%3?'spray-mass':'spray-leaf')
      }
    }
  }
  branch([-2.31,.59,.76],[-1.87,3.69,.31],.034,.028)
}
