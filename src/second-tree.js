import {TAU,rng,mix3,add,clamp} from './math.js'
import {shade,blend} from './mesh.js'
import {card,shrub,leaves} from './trees.js'
import {limb} from './plane-bark.js'
import {tinyFlowers} from './furniture.js'
import {smallShrubs,secondBed} from './terrace-plants.js'

// The smaller tree has multiple stems and a wide asymmetric crown. Retain
// the open arcade through the centre and the lower tuft on the western side.
// Two photographs constrain the projected trunk. The branch lengths and
// the depth of the foliage are guesses, all in the tree's local frame.
const branches=[
  [-3.782,9.153,1.758,1.23],[-3.934,7.56,-2.16,1.22],[-1.681,11.025,.261,1.26],
  [-.757,9.544,3.811,1.256],[-2.12,10.124,-2.096,1.307],[-.296,8.657,-2.109,1.048],
  [1.406,9.416,2.167,1.043],[1.195,10.245,-1.012,1.108],[2.568,7.47,-2.44,.682],
  [-2.151,8.71,5.763,1.108],[-1.667,7.51,4.95,.984],[-3.51,6.982,1.986,1.021],
  [-.457,10.194,-.04,1.131],[1.853,7.898,-3.33,.857],[-2.346,6.896,4.211,.689]
]
function trim(b){
  const {w,d}=secondBed,r=rng(113873)
  for(let i=-3;i<4;i++)for(let j=0;j<2;j++){
    const x=.654*i,z=(j-.5)*.974
    const tone=blend('#482f39','#4b2e32',r())
    b.orb(x,.946,z,.452,.214,.582,shade(tone,.72),'plain',7,5,.093)
    leaves(b,x,.977,z,.458,.186,.633,r,['#312226',tone,'#603f3e','#774440'],24,.11,'mass',1.16)
  }
  for(const [u,v]of smallShrubs)shrub(b,u,.661,v,.351,.124,.343,'#6e7127',undefined,9)
  for(const q of [-1,1]){
    const u=q*(d/2-.376)
    tinyFlowers(b,0,.714,u,w-.961,.228,'#f46538',21)
    for(let i=0;i<13;i++){
      const x=(i-6)*.393
      b.orb(x,.66,u,.274,.143,.245,i%2?'#647633':'#5e6d28','plain',6,3,.22)
    }
  }
}
export function secondTree(group){
  const {x,z,w,d}=secondBed
  const b=group.fork('长树池',[x,0,z])
  const r=rng(3162)
  b.contact(0,.011,0,w+2.54,d+2.11,.91,true)
  b.box(0,.248,0,w-.12,.497,d-.129,'#776d63','base',{shade:[.49,.51,1,1]})
  b.box(0,.506,0,w,.089,d,'#bbaa87','grain')
  b.box(0,.546,0,w-.042,.027,d-.042,'#996f42','grain')
  b.floor(0,.562,0,w-.44,d-.41,'#4e4d30','grain')
  trim(b)
  for(const [k,[u,h,v,scale]]of branches.entries()){
    const a=k*TAU/branches.length
    const ux=Math.cos(a),uz=Math.sin(a),rad=r(.051,.089)
    const onSun=clamp((u+3.97)/6.17)
    const end=[u,h,v],toe=[ux*.253,.52,uz*.229]
    const knee=[ux*r(.207,.351)+u*.047,r(1.685,1.943),uz*.357+v*.061]
    const bend=r(.33,.461)
    const mid=[u*(bend-.141)+r(-.486,.281),h*r(.543,.709),v*(bend-.131)]
    const high=mix3(mid,end,.655)
    high[1]+=.388
    const ink=blend('#544337','#967245',onSun)
    b.tube(toe,knee,rad*1.222,rad*.931,'#e1e4da','bark',7,{smooth:true})
    limb(b,'bark',[[...knee,rad],[...mid,rad*.793],[...high,.057],[...end,.023]],k+346,ink,7)
    for(let j=0;j<6;j++){
      const dir=j*TAU/5+r(-.24,.24)
      const L=j===5?.126:scale*r(.64,1.052)
      const p=add(end,[Math.cos(dir)*L,j===5?.73:r(-.541,.78),Math.sin(dir)*L])
      b.tube(mix3(mid,high,r(.17,.91)),p,.033,.007,ink,'bark',5)
      const radius=scale*r(.618,1.19)
      const upper=.417*clamp((p[1]-7.34)/5.07)
      const day=upper+.349*onSun+.271*(p[2]<0?1:0)+r(-.203,.234)
      const greens=[blend('#232126','#112824',onSun),'#2b3736','#586c41','#b7bb54']
      const count=b.palette.low?12:23
      for(let l=0;l<count;l++){
        const phi=r(0,TAU),size=r(.213,.446)*(b.palette.low?1.32:1)
        const pos=add(p,[radius*r(-.839,.814),r(-.808,.79),radius*r(-.79,.813)])
        const t=clamp(day+r(-.406,.376)+.195*(pos[1]-p[1]))*2.999
        const i=Math.floor(t),col=shade(blend(greens[i],greens[i+1],t-i),r(.717,1.847))
        card(b,pos,[size*Math.cos(phi),r(-.16,.24),size*Math.sin(phi)],
          [r(-.27,.23),r(.231,.58),r(-.27,.24)],col,l%4===0?'spray-leaf':'spray-mass')
      }
    }
  }
  // Light stake in the same bed as the stems.
  b.tube([-2.38,.59,.764],[-2.09,5.92,.486],.046,.037,'#413e31','bark',6)
}
