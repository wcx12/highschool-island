import {add,mul,mix3,cross,unit,rng} from './math.js'
import {shade} from './mesh.js'
import {shrub} from './trees.js'

// A folded, tapering leaf on a real twig. Both sides are visible as
// the player passes under the canopy. The tip droops below the midrib.
function blade(b,p,v,width,curl,lean,ink){
  const side=unit(cross(v,[.26,.55,1]))
  const face=unit(cross(side,v))
  const dir=add(mul(side,Math.cos(lean)),mul(face,Math.sin(lean)))
  const n=unit(cross(dir,v))
  const stem=mul(dir,width)
  let m=p,l=p,r=p
  for(const [t,w]of [[.29,.78],[.58,1],[.82,.54],[1,0]]){
    const q=add(add(p,mul(v,t)),[0,curl*t*(.49-t),0])
    const k=add(q,mul(n,-.313*width*w))
    const a=w?add(k,mul(stem,-w)):q,d=w?add(k,mul(stem,w)):q
    b.quad(m,l,a,q,ink,'both',null,null,[1,.69,.8,1.14])
    b.quad(r,m,q,d,ink,'both',null,null,[.81,1.19,1.28,.94])
    m=q;l=a;r=d
  }
}


// A thin tree pit, flush with the pavement on the hillside. Evaluate
// each corner independently instead of drawing a level disc on a slope.
export function treePit(b,x,z,height){
  function ring(r0,r1,h,c){
    function point(t,r){
      const X=x+Math.cos(t)*r
      return [X,height(X)+h,z-Math.sin(t)*r]
    }
    for(let i=0;i<16;i++){
      const a=Math.PI*i/8,d=a+Math.PI/8
      b.quad(point(a,r0),point(a,r1),point(d,r1),point(d,r0),c)
    }
  }
  ring(.032,.414,.033,'#372b1e')
  ring(.388,.492,.039,'#504535')
  ring(.486,.573,.046,'#90806a')
  ring(.565,.597,.039,'#756453')
  for(let i=0;i<5;i++){
    const a=i*2.513+.19,x1=x+Math.cos(a)*.363,z1=z+Math.sin(a)*.363
    b.tube([x,height(x)+.28,z],[x1,height(x1)+.047,z1],.093,.024,'#715136','bark',4)
  }
}

const lemon=['#cad806','#a7b405','#dafc11','#c6e514','#b6d628']
const green=['#97aa0c','#96a80c','#75890e','#5b7903','#a8bb08']
const deep=['#4d6a25','#161e08','#314908','#2c3c0e','#77872f']
const newLeaf=['#dcdd27','#fff56e','#fff99b','#e2df07','#f6e947']
const rings=[
  // branch, last joint and cast of colour: 0 dark, 1 fresh, 2 clear, 3 gold.
  [0,14.25,6.17,12.018,2],[0,14.361,6.534,12.16,2],
  [0,14.347,6.435,12.181,3],[0,13.232,6.399,11.735,3],
  [0,13.317,6.068,12.189,2],[0,13.354,5.483,11.647,2],
  [0,12.892,5.454,12.155,3],[0,12.152,5.775,11.847,2],
  [1,14.535,5.657,12.19,0],[1,13.781,5.533,12.279,0],
  [1,13.534,4.657,12.144,0],[1,14.573,4.315,11.723,0],
  [1,12.812,5.298,12.19,2],[1,12.53,4.857,12.023,2],
  [1,12.781,4.594,12.051,1],[1,12.642,4.33,11.814,1],
  [2,13.347,4.11,11.99,0],[2,14.787,3.907,12.362,0],
  [2,13.879,3.322,12.502,0],[2,13.489,3.606,11.964,0],
  [2,12.569,3.892,11.71,1],[2,12.559,3.335,11.757,0],
  [2,12.668,3.122,12.099,0],[2,12.782,2.493,12.228,0]
]
export function frameTree(b,dx,dz,ground){
  const r=rng(1357)
  const base=[dx,ground,dz],trunk=[dx+.04,1.651,dz-.124],top=[dx-.019,4.37,dz-.29]
  b.contact(dx,ground,dz,2.79,2.416)
  b.tube(base,trunk,.242,.174,'#58452c','bark',9)
  b.tube(trunk,top,.18,.113,'#4b3623','bark',7)
  const forks=[[14.611,6.264,11.982],[14.126,4.556,11.742],[14.505,3.32,11.933]]
  forks.forEach((q,i)=>{
    b.tube(i===2?trunk:top,q,.124,.049,'#423320','bark',6)
    for(let j=0;j<3;j++)shrub(b,q[0]+r(-.31,.261),q[1]+r(-.837,-.217),
      q[2]+r(-.611,-.34),.758,.795,.458,'#384118',1823+i*69+j,14)
  })
  // The back of the tree is most visible from the walking path.
  const rear=rng(2781)
  for(let i=0;i<6;i++){
    const a=i*2.4,x=dx+Math.cos(a)*.732+.69,z=dz+Math.sin(a)*.67-.296
    const joint=[x,3.58+rear(-1.011,1.97),z]
    const tip=add(joint,[.114,.823,.072])
    b.tube(mix3(trunk,top,.17),joint,.075,.048,'#514022','bark',6)
    b.tube(joint,tip,.047,.013,'#5c462d','bark',5)
    shrub(b,...tip,.986,1.112,.967,i%2?'#465c20':'#48601d',791+i,32)
  }
  const hues=[deep,green,lemon,newLeaf]
  const backlit=[
    [0,14.366,6.436,12.591,2],[0,14.584,6.434,12.467,1],
    [0,13.646,6.154,12.218,2],[0,13.271,5.975,12.203,1],
    [0,13.158,5.564,12.27,2],[1,12.596,5.315,12.117,1],
    [1,12.693,4.786,12.293,1],[1,12.472,4.359,12.116,1],
    [2,12.613,3.731,12.023,1],[2,12.511,3.489,11.768,0],
    [0,15.274,5.622,12.948,2],[0,14.813,5.503,12.966,2],
    [0,14.233,5.291,12.968,1],[0,14.127,5.653,12.926,3],
    [1,13.328,4.407,12.583,1],[1,12.883,4.321,12.513,1],
    [2,12.952,3.831,12.398,1],[2,11.959,3.452,11.873,1],
    [0,12.451,5.326,11.951,2],[1,12.556,4.461,12.104,1],
    [0,13.712,5.736,11.813,0],[0,13.986,5.849,11.822,0],
    [2,13.081,3.207,12.049,1],[2,13.992,3.986,12.366,0]
  ]
  for(const [i,x,y,z,k]of [...rings,...backlit]){
    const q=[x,y,z],p=add(mix3(forks[i],q,.639),[.022,-.071,.111])
    b.tube(forks[i],p,.041,.017,'#3a2618','bark',5)
    b.tube(p,q,.017,.008,k>1?'#b6a33c':'#61432b','bark',4)
    const n=k===0?15:k===1?12:8
    for(let j=0;j<n;j++){
      const a=mix3(p,q,(j+1)/n)
      const turn=j*2.39996+r(-.13,.18)
      const len=r(.302,.686)*(k===2?.968:k===3?.881:k===1&&i===2?.754:1)
      const v=mul(unit([Math.cos(turn)-.41,r(-.56,.593)+(k>1?.211:-.11),Math.sin(turn)]),len)
      const color=hues[k][Math.floor(r(0,5))]
      blade(b,a,v,len*r(.126,.231),r(.07,.34),r(-1.18,1.38),shade(color,r(1.086,1.679)))
    }
  }
}
