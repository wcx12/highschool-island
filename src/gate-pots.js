import {add,mul,mix3,rng,seedOf,TAU} from './math.js'
import {shade,blend} from './mesh.js'
import {leaves} from './trees.js'

// Sweep a closed section. Foot, raised ribs, lip and soil share their
// edges around the whole circumference, including at the recessed ribs.
function bowl(b,at,neck,tint){
  const count=40
  let foot=Array(count).fill(at(0,.003,0))
  for(const [height,radius,tone,cut=0] of [
    [.003,.79,.13],[.057,.807,.26],[.066,.904,.5],[.092,.916,.75],
    [.107,.916,.834,.055],[.431,1,1,.07],[.458,.994,.433,.052],
    [.466,1.025,.665],[.504,1.035,1.17],[.526,.998,1.29],
    [.525,.936,.68],[.491,.912,.352],[.529,0,0]
  ]){
    const ring=radius?Array.from({length:count},(_,i)=>{
      const r=radius*neck*(i%4?1:1-cut),a=i*TAU/count
      return at(r*Math.cos(a),height,-r*Math.sin(a))
    }):Array(count).fill(at(0,height,0))
    for(let j=0;j<count;j++){
      const k=(j+1)%count,v=cut?[.645,1,1.087,.732][j%4]:1
      const ink=radius?shade(tint,v*tone):'#291709'
      const light=height===.431?[.553,.553,1.118,1.118]:null
      b.quad(foot[j],foot[k],ring[k],ring[j],ink,'ceramic',null,null,light)
    }
    foot=ring
  }
}

// The two pots differ in profile, leaf spread and light. This is a botanical
// interpretation of the exterior photos. No identification of species.
export function gatePot(b,x,z,s){
  const west=x<0,low=b.palette.low
  const r=rng(seedOf(x,z)),at=(u,y,v)=>[x+s*u,s*y,z+s*v]
  const tint=west?'#260d13':'#943b33'
  const neck=west?.708:.639
  b.contact(x,0,z,3.41*s,3.27*s)
  b.contact(x,0,z+.21*s,(west?6.51:4.74)*s,4.42*s)
  if(west)b.contact(x-.47,0,z-.29,6.61*s,6.51*s)
  b.contact(x,0,z,2.48*s,2.31*s)
  b.contact(x-.19*s,0,z+.34*s,3.24*s,2.99*s)
  bowl(b,at,neck,tint)

  // Older fronds fold downwards. A curved midrib and two sloped sides
  // catch a broken highlight even when the leaves are seen edge on.
  function rosette(u,y,v,spread,count,az,central=false){
    const foot=at(.61*u,.482,.567*v),c=at(u,y,v)
    const h=central?.192:.128,ink=west?'#463528':'#825034'
    b.tube(foot,c,h*s,h*s*.846,ink,'bark',10,{smooth:true})
    for(const p of [.57,.72,.89]){
      const a=mix3(foot,c,p),d=mix3(foot,c,p+.13)
      b.tube(a,d,h*s*.865,h*s*1.14,shade(ink,p*1.52),'bark',10)
    }
    const brush=rng(417+Math.round(u*1017))
    const core=west?['#041310','#061717','#142319','#425237']:['#08150c','#142319','#2e451c','#657c38']
    leaves(b,...c,spread*s*.402,spread*s*.467,spread*s*.391,brush,core,25,-.034,'leaf',1.05)
    for(let i=0;i<count;i++){
      const t=(i+.5)/count,a=az+i*2.399963+r(-.147,.147)
      const dx=Math.cos(a),dz=Math.sin(a)
      const length=spread*r(.878,1.094)*(1-.334*t**5)
      const lift=spread*((central?-.892:west?-.785:-.542)+(central?1.38:west?1.25:.971)*t+r(-.1,.116))
      const arch=spread*r(1.786,2.284)*(1-.281*t)
      const width=(central?spread:Math.max(1.128,spread))*r(.196,.264)*(1-.281*t**4),bank=r(-.43,.39)
      const phase=r(-.072,.087)
      // Warm reflected light falls on the side facing the open plaza.
      const light=Math.max(0,u+.613*dx+.686*dz)
      const glint=i%7===2||i%9===4
      const bounce=west?.06+light**2*(glint?5.123:.765):glint?1.74:.961
      const ink=shade(blend('#09251a','#88974e',r(.144,.776)),bounce*(.491+.773*t))
      if(low&&i%3===1)continue
      function row(k){
        const crown=k*(1-k),side=phase*Math.sin(k*Math.PI)
        const mid=at(u+length*k*dx-side*dz,y+lift*k+arch*crown,v+length*k*dz+side*dx)
        const half=s*width*(.748+.941*crown)
        const offset=j=>add(mid,mul([-j*dz,j*bank-.246,j*dx],half))
        return [offset(-1),mid,offset(1)]
      }
      const steps=low?3:5
      let prev=row(0)
      for(let j=0;j<steps;j++){
        const lo=j/steps,hi=(j+1)/steps,next=row(hi)
        const wing=(i,j)=>{
          const a=.461+.612*lo,d=.461+.612*hi
          b.quad(prev[i],prev[j],next[j],next[i],ink,'spray-palm',
            [i*.5,lo,j*.5,lo,j*.5,hi,i*.5,hi],null,[a,a,d,d])
        }
        if(low)wing(0,2)
        else{wing(0,1);wing(1,2)}
        prev=next
      }
    }
  }
  rosette(west?-.142:-.036,west?1.467:1.731,-.036,west?1.382:1.244,49,.184,true)
  rosette(west?-.592:-.616,west?1.227:1.207,west?.213:-.222,west?1.21:.742,26,-.372)
  rosette(west?.607:.492,west?1.245:1.367,west?-.162:.041,west?1.235:.836,24,1.44)
  rosette(.111,west?1.321:1.032,.414,west?1.262:.562,16,1.913)
  const greens=(west?['#0c1609','#223716','#3a5018','#61823f']:['#081a0b','#16461b','#546d28','#799459'])
  for(let i=0;i<8;i++){
    const a=TAU*i/8
    leaves(b,...at(.452*Math.cos(a),.587+r(-.02,.099),.489*Math.sin(a)),
      .186*s,.097*s,.179*s,r,greens,9,.15,'leaf',.88)
  }
}
