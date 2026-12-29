import {shadeBeds} from './terrace-plants.js'
import {high} from './district.js'
import {shade,blend} from './mesh.js'
import {rng,TAU} from './math.js'
import {tree,shrub} from './trees.js'

// Deep shade at the left edge of the courtyard. Neither the tree count nor
// the seating behind the tree can be inferred from the shot. The wood seats
// and layered planting are a playable interpretation, with one shared footprint.
export function shadowGarden(root){
  const pick=rng(5883)
  for(const [k,{x,z,w,d,h}] of shadeBeds.entries()){
    const b=root.fork('树荫与木座 '+k,[x,high,z])
    b.contact(0,.011,0,w*2.19,d*1.54,1.26,true)
    b.box(0,h/2,0,w-.11,h,d-.12,'#564539','base')
    b.box(0,h-.07,0,w,.109,d,'#927d67','grain')
    b.floor(-.17,h+.009,0,w-.64,d-.34,'#312719','grain')
    for(let j=0;j<4;j++){
      const u=w/2-.072-j*.121
      b.box(u,h+.007,0,.111,.071,d-.14,j%3?'#7c4c32':'#855136','grain')
      for(const s of [-1,1])b.post(u,s*(d/2-.203),h+.036,.017,.016,'#2c2623','metal',5)
    }
    for(const s of [-1,1])b.box(w/2-.23,h-.147,s*(d/2-.205),.531,.297,.083,'#403735','metal')
    const leaf=pick(.18,.43)
    for(let i=0;i<12;i++){
      const a=TAU*(i+.57)/12
      const u=(w/2-.728)*Math.sin(a)-.161,v=(d/2-.544)*Math.cos(a)
      shrub(b,u,h+.374,v,.521,pick(.424,.633),.655,blend('#113122','#254027',leaf+pick(-.123,.21)),197+k*128+i,16)
    }
    if(k===2){
      tree(b,0,0,0,10.056,7.24,'shade',8281,2)
      for(let j=-2;j<=2;j++){
        const v=j*1.14
        b.post(.228,v,h,2.04,.064,'#453f36','bark',5,.034)
        shrub(b,.228,h+1.485,v,.801,1.139,.872,j%2?'#112524':'#152422',7995+j,23)
      }
    }
    if(k===3)tree(b,0,0,0,8.653,4.33,'shade',8245,1)
    const R=[2.325,4.83,3.93,1.814][k],H=[4.515,7.37,5.26,4.307][k]
    const N=k===1?11:8
    for(let j=0;j<N;j++){
      const a=TAU*(j+pick(-.185,.26))/N
      // Prune away from the neighbouring facade, leaving the spreading
      // branches over the seating at the other side of the trunk.
      const narrow=k===0,wide=narrow&&Math.sin(a)<-.32
      const u=R*Math.cos(a)*(narrow?.482:1)+(narrow?(wide?.61:1.48):0)
      const overCourt=k===2&&Math.sin(a)>0
      const crossing=k===1&&Math.sin(a)>0&&Math.cos(a)>0
      const v=R*Math.sin(a)*(overCourt?.754:crossing?.969:k===3?1.036:narrow?(wide?.944:.71):1.144)
      const rise=H*pick(.843,1.304)
      const knee=[u*.39,rise*.723,v*.412],tip=[u,rise,v]
      b.tube([0,H*.456,0],knee,R*.034,.064,'#39342a','bark',6)
      b.tube(knee,tip,.065,.027,'#494234','bark',5)
      for(let i=0;i<3;i++){
        const p=[u+pick(-.52,.512),rise+pick(-.843,.426),v+pick(-.604,.67)]
        b.tube(knee,p,.037,.018,'#3b3329','bark',5)
      }
      shrub(b,u,rise,v,R*pick(.42,.69)*(k===0?.72:1),H*pick(.27,.384),R*(overCourt?.319:crossing?.447:narrow?(wide?.489:.306):.532),shade('#172e29',pick(.571,1.016)),2491+j+100*k,31)
    }
  }
}
