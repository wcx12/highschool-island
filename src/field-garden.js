import {TRACK} from './oval.js'
import {shade,blend,rectUV} from './mesh.js'
import {clamp,rng,PI,unit} from './math.js'
import {card,shrub,tree} from './trees.js'

// The photographed bank has long streamers with brighter yellow-green tips.
// Group the stems by their root, rather than distributing a second row of
// identical trees across the face. Keep the clear strip below the net.
export function curtains(b,depth,elevation){
  const loose=b.palette.low,pick=rng(3521661),{y}=TRACK
  const clusters=[
    [-7.63,16.03,6.58,2],[-5.3,16,12.6,1.8],[-3.06,12.1,8.7,1.65],
    [-.32,13.8,9.5,1.93],[1.98,14.25,7,1.62],[2.61,9.6,7.8,1.96],
    [6.13,10.94,9.7,2.181],[9.13,14.81,9.86,1.751],[10.5,9.33,8.3,2.14],
    [13.86,10.9,8.02,1.79],[15.4,9.81,6.01,1.651]
  ]
  for(const [cx,top,len,r] of clusters){
    const count=loose?5:11
    for(let k=0;k<count;k++){
      const off=(k+.5)/count*2-1,base=cx+off*r
      const start=Math.min(top+pick(-.22,1.2),elevation(base)+.08)
      const span=Math.min(start-1.043,len*(1-.67*off*off)*pick(.63,1.085))
      const phase=pick(0,2*PI),z=depth(base)+5.02+Math.cos(off*2.24)*.711
      const ink=blend('#264539','#abc342',clamp((base>10?.654:.381)+pick(-.28,.23)))
      const arc=t=>[base+.157*Math.cos(t*4.2+phase)+t*off*.237,
        y+start-t*span,z+.182*Math.cos(phase+t*6)-.264*t]
      const a=arc(0),middle=arc(.56),end=arc(1)
      if(k%2===0){
        b.tube([base,a[1]-.154,depth(base)+.43],a,.046,.037,'#675139','plain',4)
        b.tube(a,middle,.038,.023,'#6d522f','plain',4)
        b.tube(middle,end,.023,.012,'#574327','plain',4)
      }
      const steps=Math.ceil(span/(loose?.688:.432))
      for(let j=0;j<steps;j++){
        const t=(j+pick(.07,.94))/steps,q=arc(t)
        const w=(loose?.75:.533)*pick(.71,1.24)*(1-.61*t)
        const slope=pick(-.16,.15)
        const normal=unit([pick(-.856,-.184),pick(.115,.86),pick(.27,.757)])
        card(b,q,[w,slope,w*.626],[-.74*slope,w*1.49,.141],
          shade(ink,pick(.47,1.39)*(1-.281*t)),j%5?'spray-leaf':'spray-mass',normal)
      }
    }
  }
  for(let j=0;j<5;j++){
    const x=8.13+j*1.224
    shrub(b,x,y+3.51+pick(0,3.1),depth(x)+6.27,pick(1.84,2.78),pick(1.74,2.919),1.91,
      j===1?'#a5af2d':'#7faa31',713+j,38)
  }
}

// Only a strip of a pale ochre upper wall is visible between the trees.
// The blank return and the distance are scenic choices, outside the walk.
export function behindGrove(root){
  const h=TRACK.y
  const b=root.fork('树隙暖檐',[141.16,h,-182.41],-PI/2)
  // Keep a shallow return. A speculative deep block hides the gap between
  // the library and the trees from the opposite side of the island.
  b.box(0,13.385,-1.108,15.49,29.985,2.216,'#d99e65','base')
  b.box(0,27.834,.154,15.9,1.46,.44,'#ffe1a9','grain')
  b.box(0,28.731,-.887,16.52,.327,3.35,'#735641','grain')
  b.box(0,28.954,-.887,16.04,.197,2.87,'#f7e3bc')
  b.panel(0,23.59,.073,15.41,6.36,'#ebb67c','city-row',0,rectUV(2,1))
  for(const u of [-6.121,-3.094,.06,3.181,6.29]){
    b.box(u,23.46,.129,.4,6.95,.24,'#ffce92')
    b.box(u,27.322,.27,2.11,.48,.46,'#4c4131')
  }
  for(let i=0;i<4;i++){
    b.box(0,20.174+i*2.246,.291,15.658,.216,.65,'#ffe8b9')
  }
  // A darker lower edge keeps the distant blocks out of the gap.
  b.box(4.037,9.811,-.673,27.6,21.289,2.547,'#504c42','base')
  b.box(3.954,19.944,.633,28.036,.847,1.14,'#74604c')
  b.box(3.19,4.573,2.83,29.51,10.63,4.68,'#24241d')
  const far=root.fork('场尾树荫')
  const pick=rng(436553)
  for(let i=0;i<6;i++){
    const z=-186.66+i*4.646,x=128.842+pick(-.76,2.168)
    tree(far,x,h,z,pick(12.34,17.96)*(i===1||i===2?.73:.96),pick(7.38,10.026),i%3===0?'banyan':'deep',76323+i,0)
    shrub(far,x,h+2.63,z,2.338,4.91,4.02,'#182c22',77315+i,17)
    shrub(far,x,h+10.05,z,2.311,5.037,4.21,i===3?'#5f7e28':'#33451e',76215+i,21)
  }
}
