import {rng} from './math.js'
import {shade} from './mesh.js'
import {porchLetters} from './study-script.js'

// Game coordinates, in the narrow local camera study. The two rows of
// joints are offset from the joints under the canopy. Never infer a storey
// height or a plan from these pitches.
const width=28.995
export const soffit={first:.192,step:.606,depth:.927}
function underside(b,y,pick){
  const {first,step,depth}=soffit
  // A dark backing, then two rows of thin lower faces.
  b.box(0,y+.045,-1.058,width,.086,2.074,'#583923','grain')
  for(let j=-25;j<=23;j++){
    const lo=Math.max(-width/2,first+step*j),hi=Math.min(width/2,first+step*(j+1))
    if(hi-lo<.021)continue
    const x=(hi+lo)*.5,w=hi-lo-.013
    b.box(x,y+.006,-depth*.5,w,.026,depth-.002,shade('#eed0ad',pick(.927,1.046)),'grain')
    b.box(x,y+.018,-depth-.546,w,.037,1.085,shade('#aa9274',pick(.93,1.028)),'grain')
    b.box(lo,y-.003,-depth*.5,.013,.007,depth+.003,'#664832','grain')
  }
}
function columns(b,y){
  // The shaded faces seen beneath the beam. The glass is opaque.
  const face=-.942,joint=6.689
  for(const [x,w] of [[-1.329,.939],[1.518,.679]]){
    b.box(x,4.312,face-.321,w,5.9,.633,'#76604b','grain')
    for(let top=y,i=0;i<7;i++){
      const low=Math.max(1.383,joint-i*.874)
      b.box(x,(low+top)/2,face-.025,w,top-low-.009,.05,shade('#c6a889',.954+i%3*.04),'grain',{shade:i?[1.16,.99,.874,1.046]:[1.1,.89,.46,.584]})
      b.box(x,low,face-.001,w,.011,.009,'#574337')
      top=low
    }
    b.box(x+w/2+.067,4.312,face-.059,.123,5.9,.113,'#483727','grain')
    b.box(x+w/2+.209,4.312,face-.174,.156,5.9,.32,'#9c7b56','grain',{shade:[.56,.9,.8,.56]})
    b.box(x+w/2+.285,4.312,face+.01,.018,5.9,.026,'#291905','plain')
  }
  b.box(-.672,5.065,-1.148,.541,4.371,.306,'#887059','grain',{shade:[.74,1.,.83,.53]})
  const glass=-1.378
  b.panel(.389,5.621,glass,1.625,3.203,'#333539','grain')
  for(let j=0;j<3;j++){
    const x=-.527+j*.69
    b.box(x-.361,5.609,glass+.053,.061,3.191,.111,'#181519','metal')
    b.panel(x,5.592,glass+.026,.638,3.04,'#342f2a','window',0,undefined,[1.18,1.12,.67,.63])
  }
  b.box(.428,7.187,glass+.044,1.624,.151,.101,'#1c1b19','metal')
  b.box(.428,4.076,glass+.025,1.626,.079,.13,'#282323','metal')
  b.box(.429,5.734,glass+.022,1.626,.035,.081,'#201f1e','metal')
  b.box(.428,6.901,glass+.025,1.626,.067,.13,'#1b1919','metal')
}
function slab(b,lo,hi,z,first,step,pick,color){
  for(let k=-16;k<17;k++){
    const x=Math.max(-width*.5,first+k*step),r=Math.min(width*.5,first+(k+1)*step)
    if(r-x<.02)continue
    const c=shade(color,pick(.987,1.019))
    b.box((x+r)/2,(lo+hi)/2,z-.036,r-x-.011,hi-lo-.007,.072,c,'grain')
    if(k>=-5&&k<=5)b.panel(x,(lo+hi)/2,z+.0023,.014,hi-lo-.002,'#5f5149')
  }
}
export function porch(b,d){
  const l=d.sign-d.h,t=d.sign+d.h,H=l-d.lower,T=t+d.upper
  const pick=rng(1930),seam=d.sign+d.joint+.014
  b.box(0,(H+T)*.5+.046,-.978,width,T-H-.091,1.841,'#64503d','grain')
  // Window crown and the recessed string course under the three letters.
  for(const [lo,hi,z,first,w,colour]of [
    [H,H+.164,.004,-.933,1.092,'#dfd4c1'],
    [H+.164,l-.033,.003,-.917,1.094,'#ded2c0'],
    [l-.033,l+.054,.029,-.691,1.086,'#ccb290'],
    [l+.054,seam,.001,-.047,1.066,'#ede3d9'],
    [seam,t,.001,-.551,1.067,'#eee4d8'],
    [t,t+.101,.018,-.143,1.072,'#d9b793'],
    [t+.101,T-.086,.015,-.143,1.072,'#cdad87'],
    [T-.086,T,.007,-.558,1.066,'#d3c0ab']
  ])slab(b,lo,hi,z,first,w,pick,colour)
  for(const [y,z,h,col] of [
    [H+.002,.009,.012,'#614431'],[H+.166,.007,.007,'#9e8e7e'],[l-.036,.028,.016,'#4e321e'],
    [l+.056,.03,.011,'#927157'],[seam,.002,.008,'#5c534e'],
    [t-.002,.024,.017,'#452510'],[t+.102,.026,.012,'#54331c'],
    [T-.087,.017,.017,'#493422'],[T,.009,.01,'#876b58']
  ])b.box(0,y,z,width+.002,h,.011,col,'plain')
  underside(b,H,pick)
  columns(b,H)
  porchLetters(b)
}

// A tilted rectangular light, with its rim and pale mounting shoe modelled
// independently. The vertical ribs belong to the louvre behind it.
function light(b,x,y,z){
  const axis=[0,.85,.526]
  function crossbar(offset,out,start,end,width,height,c,texture='metal'){
    const Y=y+offset*.85-out*.526,Z=z+offset*.526+out*.85
    b.beam([x+start,Y,Z],[x+end,Y,Z],width,height,c,texture,axis)
  }
  const white=shade('#fffdf2',1.674)
  b.box(x,y-.167,.153,.021,.181,.027,'#ad9d87','metal')
  b.box(x,y-.175,.088,.076,.014,.176,'#efe2c8','metal')
  b.box(x,y-.047,.117,.194,.032,.135,white,'metal')
  crossbar(-.003,-.066,-.111,.128,.078,.153,'#b5a78b','raised')
  crossbar(0,-.026,-.148,.151,.049,.203,'#efebe0')
  crossbar(0,-.004,-.152,.15,.013,.202,'#593f27')
  crossbar(0,.004,-.133,.137,.01,.181,shade('#eef5e8',1.198),'grain')
  crossbar(.014,-.029,.143,.158,.061,.211,white)
  for(let j=-2;j<=2;j++)crossbar(j*.036,.009,-.125,.129,.006,.003,'#e2e1d9')
}

function louvres(b,y,d){
  const W=1.872,a=-2.607,x=a+W/2,h=d.level+y-.27
  b.box(x,h+.84,-.887,W,1.963,.344,'#473928','grain')
  b.box(x,h-.189,-.664,W,.345,.409,'#bd9976','grain')
  b.box(x,h-.974,-.795,W,1.234,.658,'#e8dbcb','stone')
  b.box(x,h-.062,-.524,W,.119,.206,'#efdfce','grain')
  for(let j=0;j<12;j++){
    const t=h+.068+j*.141
    b.box(x,t,-.455,W,.019,.042,'#50576a','metal')
    b.box(x,t+.009,-.432,W,.009,.011,'#8e98a7','metal')
  }
  for(const k of [-.493,.028,.497]){
    b.box(x+k*W,h+.813,-.442,.041,1.668,.056,'#263241','metal')
    b.box(x+k*W+.007,h+.813,-.413,.023,1.668,.008,'#52617a','metal')
  }
  for(const [X,w]of [[a-.373,.751],[a+W+.319,.637]]){
    b.box(X,y+1.955,-.754,w,3.913,.614,'#ada59a','grain')
    for(let j=0;j<5;j++){
      const mid=h-.41+j*.82
      b.box(X,mid,-.432,w-.03,.813,.047,j%2?'#efe4d4':'#f2e6d5','grain')
      b.box(X,mid-.41,-.413,w-.024,.009,.012,'#967e60')
    }
    b.box(X+w*.5+.066,y+1.968,-.632,.141,3.914,.272,'#909092','grain')
  }
  b.box(.357,y+1.964,-.774,.681,3.913,.142,'#928073','grain')
  // A slightly projecting course behind the letters catches light from above.
  for(let k=-5;k<6;k++){
    const q=-.265+k*1.116
    b.box(q+.555,y+.214,-.28,1.105,.422,.524,'#e4d4c1','grain')
    b.box(q,y+.215,-.023,.009,.423,.009,'#715c4c')
  }
}
export function upperBeam(b,d){
  const y=d.sign+d.h+d.upper
  louvres(b,y,d)
  for(const k of [-1,0,1])light(b,k*8.014,y+d.lamp,d.fixture)
}
