import {courtyardCrown} from './jingyuan-crown.js'
import {seasonalLeaves} from './leaf-colour.js'
import {jia,courtTrees} from './jingyuan-plan.js'
import {tree,shrub} from './trees.js'
import {rng,PI,TAU} from './math.js'
import {inAutumn} from './jingyuan-autumn.js'

function slimTree(b,x,z,H,width,tint,seed){
  b.contact(x,0,z,5.17,4.15,.94)
  b.post(x,z,0,H*.72,.129,'#664330','bark',8,.067)
  const r=rng(seed),c=tint?'#b57a19':'#294819'
  for(let i=0;i<6;i++){
    const a=TAU*i/6
    const X=x+width*Math.sin(a)*.29,Z=z+width*Math.cos(a)*.26,y=H*r(.71,.88)
    b.tube([x,H*.54,z],[X,y,Z],.063,.021,'#6e432b','bark',6)
    shrub(b,X,y,Z,width*.212,1.33,width*.21,c,seed+10*i,32)
  }
  shrub(b,x,H*.904,z,1.35,1.38,1.19,c,seed+4,57)
}
export function autumnGrove(root){
  courtyardCrown(root)
  const b=root.fork('静远树影',jia.base,PI)
  const pick=rng(20232),amber=b.fork('静远 · 先黄的树')
  for(const [i,[x,z,H,w]] of courtTrees.entries()){
    const W=i<2?1.34:1.83,D=i<2?1.27:1.52
    b.box(x,.19,z,W,.372,D,'#927e68','base')
    b.box(x,.396,z,W+.12,.106,D+.13,'#c9b297','grain')
    b.floor(x,.455,z,W-.084,D-.071,'#58482d','grain')
    if(i<2)slimTree(i===0?amber:b,x,z,H+(i?.917:1.17),w*(i?.396:.651),!i,161+i)
    else tree(b,x,.322,z,H,i===2?w*.749:i===5?w*.629:w,i===2?'banyan':'fresh',2238+i,2)
    for(let j=0;j<4;j++)shrub(b,x+pick(-.51,.51),.584,z+pick(-.433,.433),.34,.26,.324,'#5d732f',1447+i*5+j,12)
  }
  inAutumn(b)
  let change
  return summer=>{
    if(!change){
      if(!summer)return
      // Only the individually curled leaves in this grove use the double-sided material.
      const leaves=b.group.children.find(mesh=>mesh.material===b.palette.get('both'))
      if(!leaves)return
      const targets=[leaves,...amber.group.children.filter(mesh=>['plain','spray-mass','spray-leaf'].some(k=>mesh.material===b.palette.get(k)))]
      const tints=targets.map(m=>seasonalLeaves(m,b.palette))
      change=summer=>{for(const set of tints)set(summer)}
    }
    change(summer)
  }
}
