import {clamp,TAU,rng,unit,cross} from './math.js'
import {rectUV,shade,blend} from './mesh.js'
import {shrub,card} from './trees.js'
import {canvasTexture} from './paint.js'
import {yiTrees} from './jingyuan-plan.js'

// [lean of crown, horizontal radius, depth, skirt, tip, tint]. Heights and
// depths describe the cut of these game trees, not a botanical survey.
export const cuts=[
  [-.717,1.58,1.64,4.824,6.717,'#60804c'],
  [.297,3.537,3.056,3.443,7.735,'#548350'],
  [.086,3.489,2.988,3.421,7.76,'#557c56'],
  [.511,3.168,2.826,3.706,7.782,'#486854'],
  [.405,3.632,3.259,3.708,7.64,'#496654'],
  [.568,4.264,3.415,3.551,7.911,'#324744']
]
const rings=[
  // A flat, uneven skirt and broad shoulders below a rounded top.
  [0,0,-1],[.011,.792,-.91],[.069,.983,-.47],[.264,.99,.041],
  [.514,.944,.37],[.743,.779,.62],[.916,.492,.86],[1,0,1]
]
function layer(palette){
  // A continuous leaf texture gives the dark interior some depth up close.
  // The sprays outside it retain holes and move with the outdoor breeze.
  const tile=canvasTexture(384,384,(g,w,h)=>{
    const pick=rng(29167)
    g.fillStyle='#6e776c';g.fillRect(0,0,w,h)
    for(let i=0;i<950;i++){
      const cx=pick(-12,w+12),cy=pick(-12,h+12),v=pick(42,232)
      const t=pick(0,TAU)
      for(let j=0;j<8;j++){
        const a=t+pick(-1.84,1.84),d=pick(0,12.6)
        const k=Math.floor(clamp(v+pick(-105,99),17,255))
        g.fillStyle='rgb('+k+','+k+','+Math.max(22,k-13)+')'
        g.beginPath()
        g.ellipse(cx+d*Math.cos(a),cy+d*Math.sin(a),pick(3.8,8.1),pick(1.7,3.6),a,0,TAU)
        g.fill()
      }
    }
  },true)
  return palette.tile('round-leaves',tile,1,1,palette.low?{}:{roughness:1})
}
function foliage(b,i,x,z,material){
  const [lean,r,d,lower,top,tone]=cuts[i]
  const pick=rng(1859+i*431)
  const growth=pick(0,TAU)
  const count=b.palette.low?14:21
  const crown=(a,t,w,drift=0)=>{
    const S=Math.sin(a),C=Math.cos(a)
    const shape=1+.061*Math.sin(3*a+growth)+.043*Math.cos(5*a)+.03*Math.sin(8*a+3*t+growth)
    return [x+lean+S*(r*w*shape+drift),
      lower+(top-lower)*t+w*(.116*Math.sin(5*a+6*t+growth)+.067*Math.cos(3*a-2*t)),
      z+C*(d*w*shape+drift)]
  }
  const tip=['#c8bd65','#c0ab72','#b1b07c','#9b9c86','#7f8a7e','#8f917e'][i]
  const ink=(a,t)=>{
    const light=(.71+.623*t+.199*Math.sin(3*a+growth+t))*(1+Math.pow(t,2)*[.11,.284,.266,.327,.155,.655][i])
    const rim=clamp((t+.124*Math.cos(a*5+.53)+.187*Math.sin(a*2.091)-.286)*1.85,0,1)
    return shade(blend(tone,tip,rim*[.33,.65,.511,.237,.148,.178][i]),light)
  }
  const rows=rings.map(([t,w,ny])=>{
    const pole=crown(0,t,w)
    return Array.from({length:count},(_,k)=>{
      const a=TAU*k/count
      return {p:w?crown(a,t,w):pole,n:unit([Math.sin(a)*w,ny,Math.cos(a)*w])}
    })
  })
  for(let k=1;k<rows.length;k++)for(let j=0;j<count;j++){
    const next=(j+1)%count
    const [a,e,f,h]=[rows[k-1][j],rows[k-1][next],rows[k][next],rows[k][j]]
    const color=ink(j*TAU/count,rings[k][0])
    b.quad(a.p,e.p,f.p,h.p,shade(color,1.273),material,
      rectUV(2/count,.21,j*2/count,k*.21),[a.n,e.n,f.n,h.n])
  }
  // A loose layer of branches just beyond the sheared surface. The lower
  // tier keeps the same solid profile with fewer leaf sprays.
  const low=b.palette.low
  for(let k=2;k<rings.length;k++){
    const [lo,w0]=rings[k-1],[hi,w1]=rings[k]
    const count=Math.ceil((low?28:61)*(w0+w1)*.66*r/3.67)
    for(let j=0;j<count;j++){
      const a=TAU*(j+pick(-.4,.4))/count,u=pick(),t=lo+u*(hi-lo),w=w0+(w1-w0)*u
      const p=crown(a,t,w,pick(.11,.306))
      const angle=a+pick(-.68,.68),size=pick(.133,.439)*(low?1.193:1)
      const right=[size*Math.cos(angle),pick(-.092,.092),-size*Math.sin(angle)]
      const pitch=.34-t*1.17
      const up=[size*Math.sin(a)*pitch,size*Math.cos(pitch)*.792,size*Math.cos(a)*pitch]
      card(b,p,right,up,shade(ink(a,t),j%6===0?pick(2.11,4.44):pick(.29,1.863)),j%3?'spray-mass':'spray-leaf',unit(cross(right,up)))
    }
  }
}
function planter(b,i,x,z){
  const pale=['#73716d','#787571','#888985','#817f75','#828078','#4f4f50'][i]
  const leaf=['#6d8f27','#607123','#5d890c','#568514','#4c7614','#38462a'][i]
  b.contact(x,.001,z,5.413,3.45,1.08,true)
  b.box(x,.292,z,4.043,.577,2.149,pale,'grain')
  b.box(x,.081,z,4.061,.139,2.16,shade(pale,.81),'base')
  b.box(x,.558,z,4.082,.072,2.176,'#464441','grain')
  b.box(x,.631,z,4.159,.114,2.247,shade(pale,1.1),'grain')
  b.floor(x,.695,z,3.889,2.007,'#514b33','grain')
  const rand=rng(1119+i*63)
  for(let j=0;j<8;j++){
    const a=j*TAU/8
    shrub(b,x+1.117*Math.cos(a),.877+rand(-.06,.11),z+.49*Math.sin(a),
      .569,rand(.346,.474),.412,shade(leaf,j%2?.83:1.21),2588+i*31+j,8)
  }
}
export function clippedTrees(b){
  const tile=layer(b.palette)
  for(const [i,[x,z]]of yiTrees.entries()){
    planter(b,i,x,z)
    const [lean,r,d,lower]=cuts[i],h=lower-.623
    const turn=i===1?.12:.048,rand=rng(531+i)
    const top=[x+turn,h,z+.052]
    b.tube([x,.677,z],top,.119,.096,'#51433c','bark',8,{smooth:true})
    const white=Math.min(h-.193,i===3?2.471:2.33)
    b.tube([x,.68,z],[x+turn*(white-.68)/(h-.68),white,z+.052*(white-.68)/(h-.68)],
      .128,.121,i===3?'#e3dad9':'#dadad0','grain',9,{smooth:true})
    for(let j=0;j<6;j++){
      const a=j*TAU/6+rand(-.273,.273)
      const joint=[x+turn+lean*.37+Math.sin(a)*r*.121,h+rand(.246,.432),z+Math.cos(a)*d*.116]
      const tip=[x+lean+Math.sin(a)*r*.56,lower+rand(.651,1.23),z+Math.cos(a)*d*.44]
      b.tube(top,joint,.076,.059,'#584a3b','bark',6)
      b.tube(joint,tip,.059,.025,'#493d35','bark',6)
    }
    foliage(b,i,x,z,tile)
  }
}
