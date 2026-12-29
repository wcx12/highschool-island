import study from './plaza.json' with {type:'json'}
import {MURAL} from './plan.js'
import {wallPhotograph} from './plaza-view.js'
import {wallGarden} from './plaza-garden.js'
import {buildMural} from './plaza-stone.js'

const p=study.dim
// Two abstract bronze-coloured sculptures based on the silhouettes in the low-angle picture.
function giraffe(b,x,y,z,scale,angle,looking){
  const g=b.fork('鹿鸣 · 长颈鹿',[x,y,z],angle)
  const main='#c4a376',hi='#d9bf90',spot='#856348',foot='#725341'
  const v=(...a)=>a.map(q=>q*scale)
  const tube=(a,c,r,t,ink=main)=>g.tube(v(...a),v(...c),r*scale,t*scale,ink,'plain',9,{smooth:true,cap:true})
  const oval=(x,y,z,w,h,d,ink=main)=>g.orb(...v(x,y,z),w*scale,h*scale,d*scale,ink,'plain',9,6)
  oval(0,.773,0,.19,.252,.367)
  oval(0,.761,.167,.191,.232,.232,hi)
  for(const s of [-1,1])for(const direction of [-1,1]){
    const a=.11*s,z=.231*direction,kneeZ=z+direction*.056+.022*s
    tube([a,.778,z],[a*1.16,.356,kneeZ],.076,.038)
    tube([a*1.16,.356,kneeZ],[a*1.29,.045,z+.034*s],.037,.029,hi)
    oval(a*1.29,.049,z+.034*s+.013,.041,.055,.061,foot)
    oval(a*1.16,.36,kneeZ,.043,.053,.049,spot)
  }
  tube([0,.834,.189],[.044*looking,1.69,.262],.163,.085)
  tube([.044*looking,1.65,.26],[.021*looking,2.158,.347],.088,.069,hi)
  tube([0,1,.074],[.024*looking,2.161,.263],.055,.033,spot)
  const dx=.035*looking
  oval(dx,2.18,.364,.106,.137,.138,main)
  oval(dx+.081*looking,2.141,.465,.099,.084,.106,hi)
  oval(dx+.104*looking,2.139,.512,.062,.058,.067,spot)
  for(let s of [-1,1]){
    tube([dx+s*.058,2.236,.342],[dx+s*.15,2.324,.321],.042,.012,main)
    tube([dx+s*.036,2.268,.376],[dx+s*.052,2.383,.38],.024,.017,foot)
    oval(dx+s*.052,2.391,.38,.029,.033,.029,hi)
    oval(dx+s*.097,2.21,.406,.017,.019,.019,'#3e3025')
  }
  tube([0,.861,-.297],[.118,.573,-.471],.022,.019,foot)
  oval(.123,.526,-.473,.036,.095,.044,spot)
  for(let i=0;i<8;i++){
    const a=i*.907,r=.104-.008*i
    oval(.032*looking+Math.cos(a)*r,1.052+i*.128,.218+.017*i+r*Math.sin(a),.036,.041,.035,spot)
  }
  g.contact(0,0,0,.86*scale,1.3*scale,.575)
}
export function mottoWall(root){
  const b=root.fork('鹿鸣广场 · 校训墙',MURAL)
  buildMural(b,p)
  // Low raised stone and planted island shared by both sculptures.
  b.box(11.52,.57,.76,6.59,1.14,3.16,'#a79a78','base')
  b.floor(11.52,1.156,.76,6.73,3.21,'#607042','grain')
  wallGarden(b,p)
  giraffe(b,9.85,1.18,1.57,1.022,.34,1)
  giraffe(b,13.39,1.18,1.5,.88,-.15,-1)
  return wallPhotograph(b)
}
