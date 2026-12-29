import {rng,TAU} from './math.js'
import {shade,blend} from './mesh.js'
import {leaves,card} from './trees.js'

// In both the straight and the side portrait a pale lip, a dark recess,
// planted skyline and ochre end wall sit under the salmon towers. One low
// volume bridges the existing background towers. Its identity, depth, and
// unobserved faces are guesses. All distances refer to the game only.
export function roofGarden(b){
  const r=rng(74701)
  // The high edge is continuous. The two recesses are cut by the pale
  // projecting bands seen below it from the field.
  b.box(-1.46,3.122,9.677,33.74,6.509,4.65,'#f49370','base')
  b.box(-1.31,7.112,9.34,33.66,1.252,5.496,'#623d37','grain')
  b.box(-1.64,7.44,10.62,34.47,.461,4.991,'#f1ebd7','grain')
  b.box(-1.416,7.981,9.979,33.92,.87,4.27,'#523d30','base')
  b.box(-1.423,8.736,10.441,34.516,.618,4.139,'#30272b','grain')
  b.box(-1.372,9.118,10.387,34.239,.147,4.571,'#b79476','grain')
  b.box(-16.32,3.669,10.16,10.672,6.74,4.186,'#d17633','base')
  b.box(-16.362,1.319,12.237,10.8,2.342,.221,'#e0cbad','grain')
  b.box(-16.213,5.976,12.281,10.75,.518,.086,'#e2cdc4','grain')
  for(let i=0;i<2;i++){
    const x=-4.624+i*13.115
    b.box(x,4.363,12.048,7.589,4.015,.328,'#3e2431','base')
    b.box(x,4.313,12.254,7.13,3.82,.15,'#4d3e47','plain')
    for(let j=-4;j<=4;j++){
      b.box(x+.83*j,4.274,12.37,.105,3.76,.13,'#daad87')
    }
    for(let j=0;j<2;j++){
      b.box(x,3.378+j*1.67,12.391,7.195,.117,.139,'#a6866c')
    }
    b.box(x-.174,1.432,12.19,8.765,1.96,.66,'#ffcdb5','base')
    b.box(x+4.439,3.021,12.119,1.476,6,.468,'#d37e55','grain')
    b.box(x-4.594,3.021,12.111,2.014,6,.489,'#de8a5e','grain')
    b.box(x+2.951,6.982,12.913,13.53,.353,.254,'#391c13','base')
  }
  // A stepped grove. Use the shared foliage texture. No images of real
  // residents, room features or signs enter this mesh.
  for(let i=-11;i<=10;i++){
    const x=i*1.978-.29,z=r(10.355,12.192)
    const h=11.055+Math.sin(i*1.487)*.97+r(-.453,1.279),scale=r(.83,1.243)
    const shadeSide=i>6?-.281:i> -7?.02:-.139
    const palette=['#2f3922','#374719','#657c1c','#a6b339']
    const tone=palette[i%3===0?1:2]
    b.tube([x,8.95,z],[x+.531,h+.583,z+.06],.209,.096,'#503b24','plain',5)
    b.orb(x,h-.287,z,2.31*scale,2.491*scale,1.892*scale,shade(tone,.619),'plain',6,4,.224)
    leaves(b,x,h,z,2.683*scale,2.555*scale,1.826*scale,r,palette,39,shadeSide,'mass',.927)
    if(!b.palette.low)for(let j=0;j<14;j++){
      const a=r(0,TAU),tint=blend('#364720','#9ca434',r())
      const o=[x+2.375*scale*Math.sin(a),h+2.355*scale*Math.cos(a),z+r(.42,1.168)]
      card(b,o,[r(.51,1.02),r(-.286,.314),0],[.16,.723,.29],tint,'spray-leaf')
    }
  }
}
