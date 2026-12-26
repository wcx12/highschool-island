import {shade} from './mesh.js'
import {rng,PI,TAU,seedOf} from './math.js'
import {card} from './trees.js'

// All timber and cast-iron pieces share one batch with their block.
export function bench(b,x,y,z,yaw=0,wide=2.42,ink='#905d3c'){
  const c=Math.cos(yaw),s=Math.sin(yaw)
  const P=(u,h,v)=>[x+c*u+s*v,y+h,z+c*v-s*u]
  const iron='#38403b'
  for(const n of [-1,1]){
    const u=n*wide*.366
    for(const f of [-1,1]){
      b.beam(P(u,.035,f*.259),P(u,.41,f*.183),.061,.068,iron,'metal')
      b.beam(P(u-.078,.026,f*.261),P(u+.078,.026,f*.261),.097,.042,iron,'metal')
    }
    b.beam(P(u,.381,-.27),P(u,.381,.29),.08,.065,iron,'metal')
    b.beam(P(u,.355,-.2),P(u,.86,-.371),.062,.06,iron,'metal')
    b.beam(P(u,.42,.21),P(u,.635,.172),.043,.053,iron,'metal')
    b.beam(P(u,.635,.185),P(u,.63,-.26),.052,.044,iron,'metal')
  }
  for(let i=0;i<7;i++){
    const h=i<4?.437:.608+.113*(i-4),v=i<4?-.175+i*.125:-.24-(i-4)*.042
    const p=shade(ink,[1,.88,1.16,.92,.96,1.16,1.01][i])
    const w=i<4?.112:.044,d=i<4?.05:.1
    b.beam(P(-wide/2,h,v),P(wide/2,h,v),w,d,p)
    if(!b.palette.low){
      for(const n of [-1,1]){
        const u=n*wide*.366
        const [X,Y,Z]=P(u,h+(i<4?.026:0),v+(i<4?0:.023))
        b.orb(X,Y,Z,.013,.013,.013,'#5b5549','metal',4,2)
      }
    }
  }
  const swap=Math.abs(c)<.6
  b.contact(x,y,z,swap?1.3:wide*1.3,swap?wide*1.3:1.24,.83,true)
}
export function grassStrip(b,x,y,z,width,depth,count=24,seed=seedOf(x,z)){
  const r=rng(seed)
  for(let i=0;i<(b.palette.low?count*.58:count);i++){
    const u=r(-.5,.5)*width+x,v=r(-.5,.5)*depth+z
    const h=r(.08,.29),angle=r(0,TAU),w=r(.013,.036)
    const a=Math.cos(angle),d=Math.sin(angle)
    const color=i%4?'#719443':'#a9ab38'
    for(const turn of [-1,0,1]){
      const L=[u+w*d,y,v-w*a],R=[u-w*d,y,v+w*a],tip=[u+turn*h*a*.69,y+h*(turn?.71:1),v+turn*h*d*.69]
      b.quad(L,R,tip,tip,shade(color,r(.63,1.22)),'both',null,[a*.48,.88,d*.48],[.41,.4,1.22,1.22])
    }
  }
}
export function tinyFlowers(b,x,y,z,spanX,spanZ,ink='#cb3861',n=32){
  const r=rng(seedOf(x,z))
  for(let k=0;k<(b.palette.low?n/2:n);k++){
    const a=x+r(-.5,.5)*spanX,h=y+r(-.036,.11),c=z+r(-.5,.5)*spanZ
    const size=r(.046,.108),theta=r(0,TAU)
    const col=shade(ink,r(.63,1.45))
    b.orb(a,h,c,size,size*r(.51,.98),size*.91,col,'plain',4,2,.13)
    if(k%2===0)b.orb(a+.027*Math.cos(theta),h+size*.66,c+.032*Math.sin(theta),size*.39,.016,size*.27,'#eab973','plain',4,2)
  }
}
