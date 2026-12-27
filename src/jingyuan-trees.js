import {seasonalLeaves} from './leaf-colour.js'
import {jia,courtTrees} from './jingyuan-plan.js'
import {tree,shrub} from './trees.js'
import {rng,PI,TAU,add,sub,mul,unit,cross} from './math.js'
import {shade,blend} from './mesh.js'

// Broad leaves near the low fork. Each blade is two curved halves around
// a midrib. Seeded variation keeps the same branches from all viewpoints.
function leaf(b,stem,vec,width,angle,col){
  const axis=unit(vec)
  const h=unit(cross(axis,[0,0,1]))
  const v=cross(h,axis)
  const side=add(mul(h,Math.cos(angle)),mul(v,Math.sin(angle)))
  const normal=unit(cross(axis,side))
  const P=(s,t)=>add(add(stem,mul(vec,t)),add(mul(side,width*s*Math.pow(Math.max(0,Math.sin(t*Math.PI)),.73)),
      mul(normal,width*(.36*Math.sin(Math.PI*t)-.29*Math.abs(s)+.071*Math.sin(4*t)))))
  const color=shade(col,.86)
  for(let i=0;i<4;i++){
    const a=i/4,e=(i+1)/4
    for(const s of [-1,1]){
      b.quad(P(0,a),P(s,a),P(s,e),P(0,e),s<0?col:color,'both',null,normal,[1,.87,.78,1.04])
    }
  }
}
function stem(b,profile,colors,seed,n,scale){
  const r=rng(seed)
  for(let i=0;i<profile.length-1;i++){
    const p=profile[i],q=profile[i+1],dir=sub(q,p)
    b.tube(p,q,.018-.002*i,.013-.002*i,'#4b3422','bark',5)
    for(let j=0;j<n;j++){
      const a=add(p,mul(dir,(j+r(.06,.94))/n))
      const spin=TAU*(i*.613+j*.383)+r(-.17,.17)
      const u=mul(unit([Math.cos(spin),r(-.63,.235),Math.sin(spin)]),r(.105,.276))
      const base=add(a,u)
      b.tube(a,base,.005,.0024,'#66401a','plain',4)
      for(let k=-1;k<=1;k++){
        const theta=spin+k*1.09
        const length=scale*r(.305,.517)
        const vec=mul(unit([Math.cos(theta)*.722,r(-1.41,-.23),Math.sin(theta)]),length)
        const col=blend(colors[j%2],colors[(j+1)%2],r(.07,.99))
        leaf(b,base,vec,length*r(.12,.21),r(-1.87,1.9),shade(col,r(.77,1.42)*scale*1.29))
      }
    }
  }
}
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
  const b=root.fork('静远树影',jia.base,PI)
  const pick=rng(20232),amber=b.fork('静远 · 先黄的树')
  for(const [i,[x,z,H,w]] of courtTrees.entries()){
    const W=i<2?1.34:1.83,D=i<2?1.27:1.52
    b.box(x,.19,z,W,.372,D,'#927e68','base')
    b.box(x,.396,z,W+.12,.106,D+.13,'#c9b297','grain')
    b.floor(x,.455,z,W-.084,D-.071,'#58482d','grain')
    if(i<2)slimTree(i===0?amber:b,x,z,H,w,!i,161+i)
    else tree(b,x,.322,z,H,w,i===2?'banyan':'fresh',2238+i,2)
    for(let j=0;j<4;j++)shrub(b,x+pick(-.51,.51),.584,z+pick(-.433,.433),.34,.26,.324,'#5d732f',1447+i*5+j,12)
  }
  const honey=['#ffb415','#ffcd37'],warm=['#ef9d14','#a75509'],green=['#153707','#557617']
  b.tube([-23.83,4.36,43.79],[-26.37,6.48,44.14],.071,.032,'#5f3b2d','bark',7)
  b.tube([-23.83,3.77,43.79],[-25.94,5.84,44.42],.065,.033,'#674132','bark',7)
  b.tube([-29.77,3.38,40.36],[-29.45,5.69,42.22],.069,.033,'#584022','bark',7)
  stem(b,[[-26.37,6.48,44.14],[-27.22,5.85,44.59],[-27.28,5.4,44.32],[-27.89,4.661,44.16]],honey,145,5,.94)
  stem(b,[[-27.28,5.4,44.32],[-27.66,5.01,44.26],[-28.259,4.631,44.126]],honey,109,4,1)
  stem(b,[[-26.37,6.48,44.14],[-27.73,6.23,43.76],[-28.34,6.29,43.1]],honey,472,5,.88)
  stem(b,[[-25.94,5.84,44.42],[-26.86,5.54,45.05],[-26.46,4.893,45.07],[-26.03,4.38,44.91]],warm,992,5,1.05)
  stem(b,[[-25.94,5.84,44.42],[-26.12,6.49,45.52],[-26.672,5.63,45.34]],warm,818,6,.87)
  stem(b,[[-29.45,5.69,42.22],[-30.12,5.72,42.77],[-29.76,4.76,42.82]],green,176,5,1.14)
  stem(b,[[-29.45,5.69,42.22],[-29.28,5.75,42.76],[-29.25,5.21,43]],green,241,6,1.13)
  let change
  return summer=>{
    if(!change){
      if(!summer)return
      // Only the individually curled leaves in this grove use the double-sided material.
      const leaves=b.group.children.find(mesh=>mesh.material===b.palette.get('both'))
      if(!leaves)return
      const targets=[leaves,...amber.group.children.filter(mesh=>['plain','spray-mass','spray-leaf'].some(k=>mesh.material===b.palette.get(k)))]
      const tints=targets.map(m=>seasonalLeaves(m.geometry.getAttribute('color')))
      change=summer=>{for(const set of tints)set(summer)}
    }
    change(summer)
  }
}
