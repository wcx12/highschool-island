import {PI} from './math.js'
import {courtCamera} from './court-link.js'
import {tree,shrub} from './trees.js'
import {rectUV} from './mesh.js'

// Only the short fragment at the left edge of the 2020 exhibit photograph.
// The visible fluted returns, ochre recess, name panel and parapets do not
// establish which wing, its depth or a physical junction with Zhishan.
// The full walkable studies of Jingyuan remain on their own shared terrace.
export function exhibitWing(root){
  // The sight line fixes apparent size, leaving the depth of the return
  // ambiguous. Both parts fit between the nearest stands and the end wall.
  function wing(label,scale){
    const origin=['x','y','z'].map(k=>courtCamera[k]*(1-scale))
    const wing=root.fork(label,origin)
    wing.group.scale.setScalar(scale)
    return wing
  }
  const b=wing('勖艾广场 · 图集中的侧楼',.937)
  const front=wing('勖艾广场 · 凹廊',.704)
  const limestone='#dbd2c3',cream='#ede3d3',frame='#c9af8f',cool='#485760'
  const rail='#625f59',warm='#a78a6b'
  b.box(-11.654,6.865,18.223,3.176,13.72,3.511,limestone,'stone')
  b.box(-11.875,6.922,19.99,1.782,13.904,.087,cream,'stone')
  for(const x of [-12.83,-10.963,-10.127]){
    b.box(x,6.95,19.93,.199,13.9,.276,'#fbefdd','grain')
    b.box(x+.08,6.95,20.021,.04,13.87,.081,'#aaa092','grain')
  }
  for(let i=0;i<9;i++){
    b.box(-10.562,.769+1.547*i,19.976,.681,1.532,.073,'#d1b29b','grain')
  }
  for(const y of [6.8,10.765])b.box(-10.526,y,20.01,1.161,.382,.487,cream,'stone')
  for(let j=0;j<3;j++){
    const glyph=b.palette.label('静远楼'[j],{ink:'#4b5e70',style:'kai',spacing:0,weight:400})
    b.panel(-11.9,10.94-j*.922,20.058,.566,.611,'#f7f7f7',glyph)
  }
  // Recessed ledges immediately to the left of the name panel.
  front.box(-14.42,6.57,19.99,2.274,13.578,.22,cool,'base')
  for(let i=0;i<8;i++){
    const y=1.15+i*1.701
    front.box(-14.01,y+.721,20.168,1.51,1.43,.46,'#967c59','grain')
    front.box(-14.04,y+.796,20.413,.801,.966,.113,'#aa9369','grain')
    for(let j=0;j<8;j++)front.box(-14.016,y+.189+j*.167,20.471,.138,.096,.069,'#f1be66','grain')
    front.box(-14.04,y+.559,20.717,1.538,.044,.048,'#a6916e','metal')
    front.box(-14.048,y+.107,20.469,1.91,.202,.713,'#dac4a5','grain')
    front.box(-14.048,y+.301,20.761,1.917,.187,.071,'#bbac96','grain')
  }
  const terrace=front.fork('图集 · 回廊',[-15.49,0,23.782],PI/2)
  terrace.box(-.47,8.21,-.568,7.5,16.45,.918,'#d3c6b4','stone')
  for(let i=0;i<=4;i++){
    terrace.box(-3.411+i*1.727,8.39,-.265,.195,16.81,.552,cream,'grain')
  }
  for(let k=0;k<7;k++){
    const y=1.457+k*2.261
    terrace.box(.1,y,-.106,7.07,.216,.419,limestone,'stone')
    terrace.box(.1,y+.65,-.036,7.07,.047,.057,rail,'metal')
    for(let i=0;i<4;i++)terrace.box(-2.55+i*1.727,y+1.164,-.109,1.534,2.028,.069,'#aaa592','base')
    for(let i=0;i<38;i++)terrace.box(-3.303+i*.182,y+.38,-.034,.026,.54,.03,rail,'metal')
  }
  root.box(-11.823,4.77,23.96,.707,9.53,5.093,limestone,'stone')
  const side=b.fork('图集 · 浅色侧墙',[-10.015,0,19.46],PI/2)
  side.box(7.06,6.56,-.519,14.563,13.105,1.041,limestone,'stone')
  for(let j=0;j<5;j++){
    const x=1.098+j*2.883
    side.box(x,6.608,.043,.295,13.24,.222,cream,'grain')
    side.box(x+.312,6.64,.017,.31,13.252,.063,'#c9967b','grain')
    for(let k=0;k<5;k++){
      const y=1.11+2.556*k
      side.panel(x+1.32,y+.68,.051,1.146,1.506,'#adbdc5','window',0,rectUV(1,1))
      side.box(x+1.307,y-.114,.073,1.393,.103,.227,cream,'stone')
      side.box(x+1.321,y+.648,.088,.073,1.504,.147,frame,'grain')
    }
  }
  side.box(6.982,13.169,-.163,14.652,.327,1.14,warm,'grain')
  // Only the crowns are visible above the exhibition.
  tree(root,-8.24,.08,-3.96,12.718,9.32,'banyan',33452,1)
  tree(root,9.734,.05,-7.11,13.235,7.573,'shade',96822,1)
  tree(root,10.221,0,5.663,11.971,8.54,'banyan',76521,1)
  tree(root,-11.257,0,26.997,6.284,5.754,'fresh',21322,2)
  shrub(root,-10.801,4.761,27.112,3.407,1.598,1.351,'#8e9454',972,223)
  tree(root,-9.562,.22,15.312,9.376,6.803,'banyan',79896,2)
  shrub(root,-9.217,5.612,17.914,1.857,1.131,1.126,'#265831',7169,175)
  tree(root,-6.063,0,4.359,9.813,6.996,'banyan',29851,2)
  shrub(root,-5.992,3.507,8.11,1.673,1.263,1.527,'#577c3d',9773,162)
  shrub(root,-6.606,.614,7.797,1.713,.47,1.113,'#263e32',9877,128)
  for(const s of [-1,1]){
    const x=s*(s<0?4.386:5.227)
    root.box(x,.89,7.504,.716,1.78,.768,'#c8b8a3','stone')
    root.box(x,1.803,7.493,.72,.146,.85,'#d2c2af','stone')
    root.box(x+s*1.542,.151,8.067,2.655,.286,.431,'#cbc2b0','grain')
  }
  tree(root,5.607,1.237,.427,9.737,7.334,'banyan',8497,2)
  // The pale outlines beyond the canopy carry no identifying detail.
  for(const [x,w,h] of [[-16.9,8.549,30.979],[10.835,8.545,32.299]]){
    const far=-58.33
    root.box(x,h*.5,far,w,h,4.51,'#e5e6eb','stone')
    for(let i=-2;i<=2;i++){
      const u=x+i*1.47
      root.box(u,h-6.63,far+2.285,.809,12.644,.06,'#d5d8e3','grain')
    }
    for(let i=1;i<9;i++)root.box(x,h-i*1.469,far+2.382,w,.49,.11,'#e0e9ee','grain')
  }
  for(const s of [-1,1]){
    shrub(root,7.2*s,2.69,2.413,1.68,2.548,1.73,'#304e32',985+s,161)
    shrub(root,s*8.42,5.883,1.783,2.161,2.404,1.92,'#273d37',818+s,108)
  }
}
