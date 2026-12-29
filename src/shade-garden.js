import {rng,PI} from './math.js'
import {bench,grassStrip,tinyFlowers} from './furniture.js'
import {tree,shrub} from './trees.js'
import {leafScatter} from './avenue.js'
import {high} from './district.js'
import {crossBeds,crossSeats} from './schoolrooms-plan.js'

// An imagined pause between the slope and the porch. Benches face one another
// across the path, and the two lines of trees leave a clear strip for walking.
export function shadeGarden(arrival){
  const b=arrival.fork('树下的长凳',[0,high,0]),r=rng(75193)
  for(const [i,[x,z,w,d]] of crossBeds.entries()){
    const lip=i%2?.47:.39
    b.contact(x,0,z,w+2.74,d+2.67,.49,true)
    b.box(x,lip*.5,z,w-.09,lip,d-.09,'#947c65','base',{shade:[.62,.71,1,1]})
    b.box(x,lip-.071,z,w+.04,.127,d+.04,'#d1bca2','grain')
    b.floor(x,lip+.004,z,w-.42,d-.42,'#4a5132','grain')
    grassStrip(b,x,lip,z,w-.5,d-.5,Math.round(w*d*2.9))
    const n=i===0?2:1
    for(let k=0;k<n;k++){
      const q=x+(k-.5*(n-1))*4.3
      // Pruned eastern trees leave the light wall below the clock in view.
      const h=[13.26,5.123,11.3,5.43][i]
      tree(b,q,lip,z+r(-.23,.31),h,[9.03,4.94,8.2,5.41][i],i===1?'early':'banyan',751+21*i+k,1)
    }
    const nx=Math.ceil(w/1.32),nz=Math.ceil(d/1.64)
    for(let j=0;j<nx;j++)for(const side of [-1,1]){
      const X=x+(j+.5)*w/nx-w/2,Z=z+side*(d/2-.81)
      const y=lip+r(.29,.38),color=j%4===1?'#98474a':i%2?'#506833':'#717b36'
      shrub(b,X,y,Z,.77,r(.36,.48),.73,color,i*100+28*j+433+side,13)
      if((j+side+i)%2===0)tinyFlowers(b,X,y+.35,Z,.99,.94,j%3?'#e49867':'#fde2bc',10)
    }
    for(let k=1;k<nz-1;k++)for(const s of [-1,1])shrub(b,x+s*(w/2-.73),lip+.33,z+(k+.5)*d/nz-d/2,.67,.53,.88,'#4c6737',386+24*i+k+s*3,17)
  }
  for(const [x,z,side]of crossSeats)bench(b,x,0,z,side<0?PI:0)
  for(const z of [-117.74,-111.47]){
    b.floor(11.43,.014,z,20.39,.297,'#947d67','grain')
    b.floor(11.43,.015,z+.164,20.37,.041,'#766458','base')
    for(let j=0;j<11;j++)b.floor(1.77+1.93*j,.016,z,.14,.157,'#d7c09b','grain')
  }
  for(let i=0;i<94;i++)leafScatter(b,r(-.14,20.97),.032,r(-117.69,-111.47),r(0,PI*2),r(.045,.127),i%3?'#be874d':'#94874c')
}
