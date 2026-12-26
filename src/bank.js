import {rng,clamp,PI} from './math.js'
import {rectUV,shade,blend} from './mesh.js'
import {tree,shrub,card} from './trees.js'
import {TRACK} from './oval.js'

// A stepped green bank behind the practice goal. The form is derived from the public
// clock/track and straight views. Fine gaps, stones and foliage are drawn procedurally.
export function fieldBank(root) {
  const {y}=TRACK
  const b=root.fork('场边绿坡')
  const rnd=rng(55186)
  const depth=x=>-210.65+clamp((x+17)/40)*8.72
  const elevation=x=>5.1+13.47*clamp((x+50)/51)-2.58*clamp((x-3)/16)
  const tone=t=>blend('#294134','#70a044',t)
  for(let i=0;i<35;i++){
    const x=-101+i*3.58,z=depth(x),h=elevation(x)
    const d=16+z-depth(x-4)
    b.box(x,y+h/2-.38,z-d/2,3.72,h+1,d,'#766b5b','base')
    b.box(x,y+.53,z+.12,3.7,1.05,.41,'#867364','base')
    b.box(x,y+1.1,z+.16,3.76,.14,.49,'#ccb899','grain')
    if(i%3===0)b.box(x,y+.61,z+.39,2.55,.81,.24,'#ada994','grain')
    if(i%6===0)b.box(x,y+.61,z+.54,2.16,.55,.13,'#ccc9bc','grain')
    for(let j=0;j<6;j++){
      const t=(j+.59)/6,xx=x+rnd(-1.23,1.23)
      const zh=z+.63*t+rnd(.05,.32)
      const c=tone(clamp(t*.41+rnd(0,.44)))
      b.orb(xx,y+h*t,zh,3.41,h*.17,1.71,shade(c,.69),'plain',7,4,.183)
      const n=b.palette.low?4:10
      for(let k=0;k<n;k++){
        const o=[xx+rnd(-2.2,2.2),y+h*t+rnd(-1.8,1.8),zh+rnd(1.05,1.92)]
        const w=rnd(.91,1.87)
        card(b,o,[w,.26,rnd(-.68,.68)],[rnd(-.66,.73),rnd(1.92,3.12),-.2],shade(c,rnd(.57,1.29)),k%3===0?'spray-leaf':'spray-mass',[.1,.32,.93])
      }
    }
    for(let j=0;j<2;j++){
      const xx=x+rnd(-1.6,1.6),zz=z+1.41
      shrub(b,xx,y+h-.3,zz,rnd(2.41,3.07),rnd(1.58,3.36),2.05,tone(rnd(.4,.88)),i*3+j,17)
    }
    if(i%2===0)shrub(b,x,y+1.61,z+1.44,rnd(2.1,3.9),rnd(1.66,3.91),1.36,tone(rnd(.1,.64)),i*24+1,19)
  }
  for(let x=-96;x<-16;x+=8.1)tree(b,x,y,-208.34,rnd(6.92,9.62),rnd(7.5,10),'banyan',Math.round(rnd(1,3511)),0)
  // Bougainvillea along the back wall, mentioned in the school's published memories.
  for(let i=0;i<29;i++){
    const x=-83.6+i*1.43
    const h=rnd(1.6,2.83)
    shrub(b,x,y+h,-207.92,1.35,.76,.84,'#3a6021',8004+i,12)
    for(let j=0;j<12;j++){
      const pt=[x+rnd(-.93,.82),y+h+rnd(.16,.74),-207.12+rnd(-.53,.3)]
      const tint=rnd()>.37?'#d14577':'#b53378'
      card(b,pt,[.35,0,.039],[.048,.31,.056],tint,'spray-flower',[0,.45,.89])
    }
  }
  for(let j=0;j<5;j++){
    const x=-7.3+j*5.5,z=depth(x)+2.84
    tree(b,x,y,z,rnd(8,13),rnd(5.2,8.33),j%2?'banyan':'fresh',39+j,1)
  }
  b.box(11.25,y+.423,-190.43,6.33,.85,3.52,'#b9aa92','base')
  b.box(11.25,y+.916,-190.43,6.54,.18,3.76,'#e1cfac','grain')
  for(let j=0;j<7;j++)shrub(b,8.81+j*.85,y+1.27,-190.22,.84,.49,1.09,j%2?'#6b892b':'#475e26')
  tree(b,11.38,y+1,-190.47,9.32,9.67,'banyan',863,2)
  tree(b,17.32,y,-194.01,11.19,8.48,'banyan',826,2)
  for(let j=0;j<7;j++)shrub(b,14.9+j*1.53,y+1.6,-192.37,1.58,rnd(1.26,2.26),1.55,'#425633')
}
