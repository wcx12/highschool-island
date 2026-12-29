import {high} from './district.js'
import {card} from './trees.js'
import {rng,lerp,TAU,unit} from './math.js'
import {shade,blend} from './mesh.js'

// One dark tree with a pale lower trunk and a cooler, uneven outline
// behind the amber row. Height and all hidden branches are scenic choices.
// The planter occupies the footprint of the previous tree.
export const basin=Object.freeze({w:60,x:2,half:.713})
export const tips=[
  [-.387,8.19,59.57,2.84,2.41,2.77],
  [1.21,7.23,58.65,2.41,2.11,2.53],
  [3.092,7.379,59.24,2.53,1.986,2.84],
  [4.27,7.84,60.92,1.972,2.43,2.87],
  [.59,10.24,60.82,2.91,2.32,3.124],
  [2.21,11,61.43,2.29,1.817,2.024],
  [3.78,10.37,58.96,2.27,1.916,2.34],
  [1.88,9.53,57.88,2.77,1.556,1.85],
  [2.97,12.226,60.08,.834,1.249,1.363],
  [3.756,11.57,60.56,1.11,1.447,1.36]
]
function base(b){
  const {w,x,half}=basin
  b.contact(x,high,-w,2.98,2.94,.88,true)
  b.box(x,high+.411,-w,2*half-.074,.842,2*half-.074,'#704b2c','base')
  b.floor(x,high+.843,-w,1.348,1.348,'#4c341d','grain')
  for(const sign of [-1,1]){
    const wrap=(y,offset,thick,h,tone,mat='grain')=>{
      b.box(x,high+y,-w+sign*offset,2*half,h,thick,tone,mat)
      b.box(x+sign*offset,high+y,-w,thick,h,2*offset-thick,tone,mat)
    }
    wrap(.069,.651,.116,.12,'#443830')
    wrap(.789,.643,.125,.179,'#a98a69')
    wrap(1.373,.677,.05,.032,'#d7e4df','metal')
    for(const o of [-1,1]){
      b.box(x+.631*o,high+1.107,-w+.643*sign,.089,.562,.11,'#403836','metal')
    }
    for(let i=0;i<3;i++){
      const z=-w+.651*sign,u=x+(i-1)*.384
      b.box(u,high+1.166,z,.367,.35,.037,i===1?'#4a7b8d':'#679db2','raised')
      b.box(u,high+1.289,z+.022*sign,.354,.067,.019,'#86c0d5')
    }
  }
}

function bough(b,end,index){
  const [x,h,w,rx,ry,rz]=end,low=b.palette.low,pick=rng(13153+163*index)
  const start=[2.091,high+4.11,-60.03],knee=[lerp(start[0],x,.39),high+h*.674+.56,lerp(start[2],-w,.43)]
  b.tube(start,knee,.183,.129,'#422e23','bark',7)
  b.tube(knee,[x,high+h,-w],.127,.041,'#342726','bark',6)
  const top=index>=8
  const shadeInk=index%2?'#19564d':'#163e43'
  const core=top?'#336a7d':shadeInk
  const fringe=top?'#74cfd2':index%2?'#a4cf58':'#6baa7c'
  b.orb(x,high+h,-w,rx*.852,ry*.79,rz*.823,core,'plain',7,4,.147)
  const count=top?46:63
  for(let i=0;i<count;i++){
    const t=pick(0,TAU),k=pick(-1,1),r=Math.sqrt(1-k*k),R=pick(.699,1.032)
    const u=r*Math.cos(t),v=r*Math.sin(t)
    const d=pick(.371,.807)*(top?.699:1)*(low?1.217:1)
    const q=[x+u*rx*R,high+h+k*ry*R,-w+v*rz*R]
    const right=[d*v,.071,-d*u],up=[pick(-.174,.153),d,pick(-.173,.181)]
    const beam=Math.min(1,Math.max(0,.415+(k+.12*u)*.646+pick(-.188,.406)))
    const tone=shade(blend(core,fringe,beam),pick(.92,1.914))
    if(low&&i%2===0)continue
    card(b,q,right,up,tone,i%3?'spray-mass':'spray-leaf',unit([u,.21+k*.772,v]))
  }
}
export function turningTree(b){
  base(b)
  const path=[[2,0,60,.568],[2.014,1.357,59.981,.539],[2.062,2.507,60.036,.469],
    [1.96,3.733,60.092,.579],[2.104,4.814,60.012,.584],[2.281,6.665,60.192,.472],[2.02,8.378,60.155,.182]]
  const point=([x,y,w])=>[x,y+high,-w]
  for(let i=1;i<path.length;i++){
    const a=path[i-1],q=path[i]
    b.tube(point(a),point(q),a[3],q[3],i<=2?'#ede7cf':'#311e18','bark',9,{smooth:true,height:q[1]-a[1],repeat:2.15})
  }
  b.tube([1.741,high+2.52,-59.93],[1.624,high+4.67,-59.731],.193,.263,'#473322','bark',6)
  for(const [i,end]of tips.entries())bough(b,end,i)
}
