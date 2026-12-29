import {forecourtBeds} from './terrace-plants.js'
import {rng,TAU,mix3} from './math.js'
import {blend,shade} from './mesh.js'
import {shrub,tree,card,ribbedRoot} from './trees.js'

// The low planters and pruned layers seen in the reverse photograph.
// Trunk heights, hidden roots and the paving pattern are illustrative.
function basin(b,item,j){
  const [x,v,w,d,h]=item
  const r=rng(3196+j)
  b.contact(x,0,v,w+1.6,d+1.38,.84,true)
  b.box(x,h*.44,v,w-.066,h*.88,d-.066,'#cea77f','grain')
  b.box(x,h*.83,v,w+.081,.068,d+.081,'#907652','base')
  b.box(x,h-.04,v,w+.135,.082,d+.135,'#e0c39d','grain')
  b.floor(x,h+.004,v,w-.35,d-.35,'#3f4224','grain')
  b.floor(x,h+.008,v,w-.42,d-.43,'#46502c','paver')
  const n=j===0?37:28
  for(let k=0;k<n;k++){
    const xx=x+r(-.5,.5)*(w-.69),z=v+r(-.5,.5)*(d-.68)
    shrub(b,xx,h+.063,z,r(.162,.319),r(.104,.176),r(.138,.29),k%3?'#5e852f':'#8daa39',931+j*102+k,11)
  }
}

function clippedCrown(b,pos,rs,j){
  const [x,y,z]=pos,[w,h,d]=rs
  const pick=rng(50430+j)
  b.orb(x,y,z,w*.917,h*.84,d*.906,'#1b2913','plain',10,7,.134)
  const count=b.palette.low?104:269
  for(let k=0;k<count;k++){
    const a=pick(0,TAU),ny=pick(-1,1),s=Math.sqrt(1-ny**2)
    const nx=Math.cos(a)*s,nz=Math.sin(a)*s
    const q=pick(.94,1.024)
    const p=[x+w*nx*q,y+h*ny*q,z+d*nz*q]
    const size=pick(.066,.146)*(b.palette.low?1.51:1)
    const green=blend('#112908','#93b821',.29+ny*.47+pick(-.24,.25))
    const ink=shade(green,pick(.41,1.91)*(.96+.47*ny)*(j<=4?1.87:1.075))
    card(b,p,[size*Math.sin(a),.019,-size*Math.cos(a)],[pick(-.087,.083),size*.82,pick(-.057,.07)],ink,k%4?'spray-leaf':'spray-mass',[nx,ny,nz])
  }
}

function oldTrunk(b){
  // Centre line in island units. Each tier grows from a separate branch.
  const p=[[-12.03,.52,-12.25],[-12.27,1.01,-12.2],[-12.24,1.49,-12.2],[-12.12,2.19,-12.03],
    [-12.11,2.54,-12.1],[-12.5,3.48,-12.1],[-12.17,4.59,-11.97],[-11.81,5.59,-12.18]]
  ribbedRoot(b,p,[.53,.487,.421,.363,.314,.238,.127,.036],'#715638')
  const r=rng(83699)
  for(let i=0;i<10;i++){
    const a=TAU*i/10,s=Math.sin(a),c=Math.cos(a)
    const q=r(.78,1.18)
    const path=[[-12.03+q*s,.57,-12.25+q*c],[-12.03+s*.51,.76,-12.25+c*.51],
      [-12.37+s*.432,1.28,-12.13+c*.41],[-12.27+s*.313,1.9,-12.16+c*.32],
      [-12.12+s*.208,2.48,-12.07+c*.159]]
    ribbedRoot(b,path,[.053,.127,.104,.076,.031],i%2?'#a78560':'#564336')
  }
  const clumps=[
    [2,-10.989,2.068,-12.44,.938,.416,.65],[3,-10.832,1.827,-12.534,.532,.229,.5],
    [3,-11.482,2.68,-12.84,1.093,.365,.76],[3,-12.7,2.73,-12.1,.803,.524,.78],
    [4,-11.044,3.223,-12.582,.734,.341,.565],[4,-12.3,3.22,-11,.68,.53,.71],
    [5,-11.39,3.91,-12.72,.793,.37,.696],[6,-11.69,4.91,-12.66,.836,.523,.55],
    [6,-13.03,4.99,-11.65,.697,.381,.7],[7,-12.02,5.47,-12.1,.785,.428,.644],
    [6,-12.75,5.6,-11.7,.69,.4,.68],[5,-12.95,4.11,-11.1,.63,.44,.66]
  ]
  for(const [i,[j,x,y,z,w,h,d]] of clumps.entries()){
    const tip=[x,y,z],a=p[j],mid=mix3(a,tip,.53)
    mid[0]+=r(-.16,.15);mid[1]-=.197;mid[2]+=r(-.14,.1)
    b.tube(a,mid,.112,.074,'#735638','bark',8,{smooth:true})
    b.tube(mid,tip,.08,.036,'#846a46','bark',7,{smooth:true})
    for(let k=0;k<3;k++){
      b.tube(mid,[x+r(-.36,.36),y,z+r(-.31,.31)],.031,.011,'#725336','bark',5)
    }
    clippedCrown(b,tip,[w,h,d],i)
  }
}

export function forecourt(b){
  forecourtBeds.forEach((item,j)=>basin(b,item,j))
  oldTrunk(b)
  tree(b,-12.76,.507,-5.27,3.85,2.59,'fresh',311,2)
  tree(b,12.88,.52,-6,7.13,4.03,'banyan',314,2)
  tree(b,14.77,.52,-6.69,10.67,4.46,'banyan',7314,2)
}
