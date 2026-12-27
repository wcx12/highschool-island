import {TAU,add,mix3,mul,rng} from './math.js'
import {card} from './trees.js'
import {shade,blend} from './mesh.js'

// World-space joints back-projected from visible forks using assumed ranges.
// The near amber bough and the green bough behind it have separate origins.
const branches=[[[2.4157,0.3211,-6.39],[2.2613,1.249,-6.3],[2.0397,1.5427,-6.28],[1.8928,1.9099,-6.25],[1.7446,2.223,-6.22],[1.6932,2.5009,-6.18],[1.4779,2.9041,-6.09],[1.3611,3.2621,-6.11],[1.29,3.6528,-6.21]],
[[1.6932,2.5009,-6.18],[1.824,2.4146,-6.08],[2.0131,2.15,-6.01],[2.0552,2.1082,-5.92]],
[[1.7446,2.223,-6.22],[1.6717,2.1589,-6.25],[1.6561,2.1927,-6.22]],
[[1.6932,2.5009,-6.18],[1.6985,2.7768,-6.35],[1.6806,3.0206,-6.48],[1.6951,3.4143,-6.64],[1.6278,4.0312,-6.73]],
[[1.4779,2.9041,-6.09],[1.3342,2.9352,-5.84],[0.9056,2.8742,-5.64],[0.5708,2.8231,-5.38],[0.4308,2.8263,-5.22]],
[[1.3611,3.2621,-6.11],[1.1082,3.3544,-6.34],[0.8007,3.4127,-6.61],[0.278,3.3198,-6.84],[0.0804,2.9947,-7.06]],
[[1.3611,3.2621,-6.11],[1.4256,3.3725,-6.24],[1.636,3.4643,-6.46],[1.9803,3.6975,-6.61],[2.2198,3.9022,-6.75]],
[[1.6806,3.0206,-6.48],[1.9562,3.0901,-6.74],[2.1703,3.2832,-6.81],[2.3782,3.4877,-6.94]],
[[1.3342,2.9352,-5.84],[1.2178,2.7345,-5.75],[0.934,2.5647,-5.55],[0.7871,2.2728,-5.47],[0.6677,2.0338,-5.35],[0.5708,1.6062,-5.22]],
[[0.9056,2.8742,-5.64],[0.7045,2.7898,-5.72],[0.3949,2.4927,-5.52],[0.2286,2.1201,-5.46]],
[[0.8007,3.4127,-6.61],[0.212,3.3997,-6.52],[-0.224,2.9662,-6.64],[-0.4313,2.5761,-6.47],[-0.727,2.4443,-6.41],[-1.0678,2.3319,-6.36]],
[[1.6951,3.4143,-6.64],[1.4108,3.5778,-6.7],[0.6958,3.6318,-6.66],[0.2889,3.8364,-6.58]],
[[-2.6492,3.5567,-9.8],[-1.6725,4.0762,-9.48],[-0.9027,4.2354,-9.41],[-0.0869,3.5747,-9.29],[0.0786,2.6153,-9.21],[0.1547,2.0413,-9.06]],
[[-2.0452,3.9335,-9.62],[-1.1587,3.8032,-9.63],[-0.5813,3.2148,-9.47],[-0.6818,2.4555,-9.37],[-0.9007,2.0961,-9.31]],
[[-1.6725,4.0762,-9.48],[-1.1681,4.4339,-9.24],[-0.8761,4.6617,-9.33],[-0.6585,4.7672,-9.1]],
[[-0.0869,3.5747,-9.29],[0.5424,3.4632,-9.33],[0.4471,3.0896,-9.32],[0.5443,2.6125,-9.43]],
[[-2.6492,3.5567,-9.8],[-2.3891,4.1501,-9.27],[-1.8059,4.8348,-9.16]],
[[-2.6492,3.5567,-9.8],[-2.3178,2.8326,-9.44],[-1.9874,2.6288,-9.33],[-1.7724,2.0012,-9.16]]]
function silk(palette){
  return palette.illustration('silk-leaf',128,288,(g,w,h)=>{
    g.translate(64,0)
    g.beginPath();g.moveTo(0,8)
    g.bezierCurveTo(-51,21,-84,116,-26,216);g.quadraticCurveTo(-10,251,2,284)
    g.bezierCurveTo(2,222,102,75,2,8);g.closePath()
    const wash=g.createLinearGradient(-56,0,49,0)
    for(const [u,t]of [[0,'#c5bc9e'],[.27,'#ebe4c6'],[.51,'#fdfbd8'],[.55,'#d6d1b2'],[1,'#fffced']])wash.addColorStop(u,t)
    g.fillStyle=wash;g.fill()
    g.save();g.clip()
    g.lineWidth=1.4
    for(let i=1;i<22;i++){
      const y=8+i*10.5
      g.strokeStyle=i%4?'#adad916d':'#fffff0a9';g.beginPath()
      g.moveTo(-61,y+55);g.quadraticCurveTo(-13,y+26,2,y);g.quadraticCurveTo(17,y+23,61,y+38);g.stroke()
    }
    g.restore();g.beginPath();g.moveTo(0,0);g.quadraticCurveTo(4,100,1,264)
    g.strokeStyle='#aba277';g.lineWidth=3;g.stroke()
  },{double:true,casts:true,cut:.41})
}
export function canopy(b,core){
  const mat=silk(b.palette),r=rng(16802),low=b.palette.low
  function leaf(a,side,layer,lit){
    const tilt=r(-1.23,1.39),q=r(.65,1.4)*(low?1.073:1)
    const dx=side*Math.sin(tilt),dy=-Math.cos(tilt)
    const end=add(a,mul([dx,dy,r(-.53,.51)],q*.089))
    const l=r(-.66,.73)
    const width=mul([dy*Math.cos(l),-dx*Math.cos(l),Math.sin(l)],.023*q)
    const shadeLeaf=lit?blend('#d5a626','#f2df56',r(.1,1)):blend('#17442e','#538032',r(.07,.9))
    const ink=shade(shadeLeaf,r(.56,1.51)*(layer?.96:1.19))
    const neg=mul(width,-1)
    b.quad(add(end,neg),add(end,width),add(a,width),add(a,neg),ink,mat,null,null,[1.22,.97,.84,.91])
  }
  function burst(pos,side,lit){
    const count=low?5:9
    for(let j=0;j<count;j++){
      const a=j/count*TAU,k=r(.032,.168)
      const tip=add(pos,[Math.cos(a)*k,side*k*r(-.38,.79),Math.sin(a)*k])
      const amber=lit?r()>.031:r()>.968
      b.tube(pos,tip,.003,.001,lit?'#4c3826':'#3c3728','plain',3)
      for(let i=0;i<(low?4:6);i++)leaf(mix3(pos,tip,r(.21,1)),i%2?1:-1,j%3,amber)
    }
  }
  // Rear fork: smaller, paler leaves catch the light through the foreground.
  const root=branches[0][6]
  for(let i=0;i<7;i++){
    const p=add(root,[-1.32+i*.27,r(.18,.94),r(-1.14,-.81)])
    b.tube(root,p,.018,.007,'#564529','bark',6)
    for(let j=0;j<(low?4:9);j++){
      const q=add(p,[r(-.39,.361),r(-.427,.367),r(-.44,.46)])
      b.tube(p,q,.005,.002,'#55432c','plain',4)
      burst(q,j%2?1:-1,i>1)
    }
  }
  const roots=branches[0],sw=branches[12]
  // An upper fork, visible while approaching the wall from either side.
  const knuckle=roots.at(-1),sprout=rng(57117)
  const above=[1.39,4.17,-6.46]
  core.tube(knuckle,above,.049,.033,'#443629','bark',6)
  for(let i=0;i<8;i++){
    const ang=i/8*TAU,a=sprout(.53,1.16)
    const p=add(above,[Math.cos(ang)*a,sprout(.21,1.09),Math.sin(ang)*a])
    core.tube(above,p,.024,.009,'#4c3725','bark',5)
    for(let j=0;j<(low?3:6);j++){
      const q=add(p,[sprout(-.38,.47),sprout(-.29,.39),sprout(-.34,.41)])
      core.tube(p,q,.009,.003,'#4c3725','plain',4)
      crown(q,j%2?1:-1)
      // Keep grouped sprays and the trunk when the individual leaves are culled.
      const clump=rng(9912+i*31+j)
      for(let k=0;k<(low?15:32);k++){
        const t=clump(0,TAU),u=clump(-1,1),a=Math.sqrt(1-u*u)
        const normal=[Math.sin(t)*a,u,Math.cos(t)*a]
        const point=add(q,mul(normal,clump(.13,.436)))
        const w=clump(.13,.276),ink=shade(blend('#bc8c23','#ffda39',clump(0,1)),1+.17*u)
        card(core,point,[w*Math.cos(t),.036,-w*Math.sin(t)],[clump(-.12,.1),w,clump(-.08,.11)],ink,'spray-leaf',normal)
      }
    }
  }
  function crown(pos,s){
    // Reuse the branch material at a coarser scale for this distant layer.
    for(let i=0;i<(low?9:17);i++){
      const a=sprout(0,TAU),h=sprout(-.29,.22),w=sprout(.049,.109)
      const q=add(pos,[Math.sin(a)*.192,h,Math.cos(a)*.162])
      const end=add(q,[Math.sin(a)*.092,-.126,.065*s])
      const v=[w*Math.cos(a),0,w*Math.sin(a)],l=mul(v,-1)
      const ink=shade(blend('#ac8724','#dbb838',sprout(.1,1)),sprout(.63,1.4))
      b.quad(add(end,l),add(end,v),add(q,v),add(q,l),ink,mat)
    }
  }
  core.tube([2.39,.016,-6.39],roots[0],.18,.147,'#403025','bark',9,{smooth:true})
  core.tube([-4.55,2.39,-10.6],sw[0],.095,.073,'#574b33','bark',9,{smooth:true})
  for(const [index,path]of branches.entries()){
    const yellow=index<12&&index!==10
    const width=[.126,.057,.042,.043,.019,.023,.022,.021,.016,.016,.018,.013,.061,.036,.047,.024,.039,.026][index]
    let start=path[0],rad=width
    for(let j=1;j<path.length;j++){
      const end=path[j],t=j/(path.length-1),next=width*(1-t*.78)
      const colour=yellow?'#37261d':'#4b412e'
      core.tube(start,end,rad,next,colour,'bark',index<4?8:5,{smooth:true,cap:true,repeat:.72})
      if(index<4)core.orb(...end,next*.989,next*1.137,next,colour,'bark',7,4,.09)
      if(index===0&&j>=5||index>=3&&(t>.28||index>9)){
        const n=index<4?2:3
        for(let k=0;k<n;k++){
          const joint=mix3(start,end,(k+r(.2,.98))/n),s=k%2?1:-1
          const tip=add(joint,[r(.081,.396)*s,r(-.31,.21)+(index===0?.19:0),r(-.37,.34)])
          b.tube(joint,tip,.0074,.003,colour,'plain',4)
          burst(tip,s,index===10&&r()<.42||yellow)
          if(index>4&&t>.41)burst(joint,-s,yellow)
        }
      }
      start=end;rad=next
    }
  }
}
