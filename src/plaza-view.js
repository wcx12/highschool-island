import {RAD,rng,mix3,unit} from './math.js'
import {rectUV,shade} from './mesh.js'
import {tree} from './trees.js'
import study from './plaza.json' with {type:'json'}

// Two skyline fragments from an independently exposed, low-angle picture.
// The shared square, writing, ornaments and garden are always part of the walk.
// The cut-off distant silhouettes disagree with the sky through the gate.
// Keep the extra skyline in this photographic study only, beyond the island.
export const windowsAtWall=[
  {x:-7.49,z:-64.22,width:25.49,depth:24.59,yaw:38.417,band:43.94},
  {x:38.78,z:-44.59,width:24.56,depth:20.99,yaw:9.972,band:46.85}
]

function wallCity(root,c,p,k){
  const {x,z,width:w,depth:d,yaw,band}=p
  const b=root.fork('取景中的窗列 '+(k+1),[x-c.x,-c.y,z-c.z],yaw*RAD)
  const pitch=3.16,n=k===0?34:31,h=n*pitch,base=band-16*pitch
  const y=base+.5*h,cream=k?'#e1e9df':'#e2ded3'
  b.box(0,y,-d*.5,w,h,d,'#b3b5b6')
  b.panel(0,y,-d-.06,w,h,'#d0d2d4','city-row',Math.PI,rectUV(2,n/4))
  for(const s of [-1,1]){
    b.panel(s*(.5*w+.08),y,-.5*d,d,h,'#b0c0cf','city-ledger',s*Math.PI/2,rectUV(2,n/4))
    for(let j=0;j<=4;j++){
      b.box(s*(.5*w+.08),y,-j*d*.25,.33,h,.59,'#d1d3db')
    }
    for(let j=0;j<n;j++){
      b.box(s*(w*.5+.294),base+j*pitch,-d*.5,.63,.241,d,cream)
    }
  }
  const cells=k?[.019,.139,.19,.261,.319,.339,.583,.606,.811,.839,.98]:
    [.02,.22,.28,.338,.385,.452,.651,.688,.769,.831,.98]
  const inks=['#d8c9ac','#d2d5d7','#647989','#c3cbd5','#565568']
  for(let j=0;j<cells.length-1;j++){
    const u=cells[j],v=cells[j+1],xx=w*((u+v)*.5-.5),size=(v-u)*w
    let color=cream,style=''
    if(k===0){
      if([0,9].includes(j)){style='row';color=inks[1]}
      if([2,7].includes(j)){style='ledger';color=inks[1]}
      if(j===5){style='grid';color='#c3d5da'}
    }else{
      if([1,9].includes(j)){style='row';color=inks[1]}
      if([5,7].includes(j)){style='ledger';color=inks[0]}
      if([3,8].includes(j)){style='grid';color='#b0c1c7'}
    }
    b.box(xx,y,.167,size,h,.439,style?'#c6c7c8':color)
    if(style)b.panel(xx,y,.395,size-.032,h,color,'city-'+style,0,rectUV(Math.max(.25,Math.round(size/3.55)/4),n/4))
    if(!style||j===0||j===9)b.box(w*(u-.5),y,.283,.26,h,.69,color)
  }
  for(let j=0;j<=n;j++){
    const h=base+j*pitch
    if(j%2===0)b.box(k?.06*w:.05*w,h,.62,w*(k?.501:.246),.414,.635,cream)
    b.box(0,h,.215,w+.45,.164,.51,'#e7dfc9')
  }
  b.box(0,base+h-.235,-d/2,w+.97,.51,d+.68,cream)
}

function edgeLeaves(b){
  // Very close leaf blades are optional for the soft-focus lens. Their depth
  // is sampled from the same buffer as the wall, so the blur follows the leaf.
  const c=study.camera,skew=b.fork('镜头前的枝梢',[c.x,c.y,c.z])
  skew.group.rotation.set(c.pitch*RAD,c.yaw*RAD,c.roll*RAD,'YXZ')
  skew.group.scale.setScalar(.543)
  const random=rng(6049)
  const roots=[
    [[-.663,.312,-.53],[-.545,.46,-.51],[-.421,.456,-.58]],
    [[-.543,.138,-.466],[-.415,.227,-.454],[-.337,.148,-.508]],
    [[-.533,.016,-.438],[-.421,.087,-.436],[-.299,.068,-.471]],
    [[-.49,-.203,-.43],[-.416,-.16,-.415],[-.291,-.201,-.396]],
    [[-.514,.312,-.55],[-.374,.287,-.581],[-.284,.118,-.586]]
  ]
  for(const [i,[a,m,t]] of roots.entries()){
    const color=['#416735','#71995a','#527935','#719745','#c4ccae'][i]
    for(const [p,q] of [[a,m],[m,t]]){
      skew.tube(p,q,.004,.003,'#82a26c','paint',4)
      for(let j=0;j<4;j++){
        const o=mix3(p,q,j/4)
        const up=j%2===0?-1:1
        const len=random(.068,.19),width=random(.016,.039)
        const tip=[o[0]+len*.81,o[1]+len*up*.63-.093,o[2]+random(-.03,.067)]
        const ink=shade(color,random(.31,1.32))
        const n=unit([.4,.36,.94])
        const edge=(k,s)=>{
          const f=k/9,bend=Math.sin(f*Math.PI)
          const a=mix3(o,tip,f)
          a[0]+=s*bend*width*(up>0?.38:1.24)
          a[1]+=bend*(.041+s*width*(up>0?1.21:.44))
          a[2]+=(.01+s*.006)*bend
          return a
        }
        for(let k=0;k<9;k++){
          const a=edge(k,-1),p=edge(k+1,-1),q=edge(k+1,1),d=edge(k,1)
          skew.quad(a,p,q,d,ink,'paint',undefined,n,[.93,.96,.87,.72])
        }
      }
    }
  }
  return skew.group
}
export function wallPhotograph(b){
  const c=study.camera
  const scape=b.fork('校训墙取景 · 远楼',[c.x,c.y,c.z])
  // Increase range without changing the projection. No geometry is placed
  // on the playable surface and none of these windows is a gameplay target.
  scape.group.scale.setScalar(3.16)
  for(const [k,p] of windowsAtWall.entries())wallCity(scape,c,p,k)
  const fringe=scape.fork('树后灰蓝色天际线')
  fringe.box(13,16,-97,30,49,17,'#b3bac1')
  fringe.panel(13,16,-88.31,29,48,'#bfc1cb','city-row',0,rectUV(2.5,4))
  fringe.box(5,15,-134,66,71,16,'#c3b8b4')
  for(let i=0;i<12;i++){
    const r=rng(3815+37*i)
    tree(fringe,-14+i*3.68,-.58,r(-56,-41),r(12.18,18.12),r(5.91,11.84),i%3?'banyan':'fresh',231+i,0)
  }
  tree(fringe,21.57,0,-34.91,20.2,11.84,'banyan',1761,1)
  tree(fringe,27.88,0,-32.1,24.88,11.2,'deep',6721,1)
  tree(fringe,12.97,0,-34.88,20.84,12.4,'fresh',902,1)
  const blades=edgeLeaves(b)
  scape.group.visible=blades.visible=false
  return {blades,show(shown){scape.group.visible=shown}}
}
