import {limeTree,easternBranches,vergeShade} from './gate-garden.js'
import {gatePot} from './gate-pots.js'
import {forecourt} from './forecourt.js'
import {shadowGarden} from './shadow-garden.js'
import {secondTree} from './second-tree.js'
import {grove,gatePlanters} from './terrace-plants.js'
import {GATE,HALL} from './plan.js'
import {foot,angle} from './district.js'
import {terrain} from './terrain.js'
export {groundAt} from './district.js'
import {rectUV} from './mesh.js'
import {rng} from './math.js'
import {tree,palm,shrub} from './trees.js'
export function ground(root){
  terrain(root)
  const b=root.fork('广场石材',foot,angle)
  for(let j=0;j<8;j++)for(let i=-6;i<=6;i++){
    b.floor(i*3.3,.008,22-j*3.2,.315,.412,'#b4aa9b','grain')
  }
  // Small warm insets and weathered flags, visible in the reverse view.
  b.floor(0,.009,-11.48,29.32,22.72,'#c9beaf','paver',rectUV(35.18,27.264))
  const inset=rng(9626)
  for(let j=0;j<11;j++)for(let i=-4;i<=4;i++){
    const x=2.51*i+.199,z=-2.04-j*1.917
    b.floor(x,.018,z,.43,.316,inset()>.24?'#988675':'#a9927d','grain')
  }
  for(let j=0;j<2;j++)b.floor(0,.013,-27.6-j*7.2,34,.17,'#8c8379','grain')
  const court=root.fork('至善楼石材')
  for(let n=0;n<6;n++){
    court.floor(HALL[0],HALL[1]+.015,HALL[2]+43-n*7.2,86,.223,'#a89b87','grain')
  }
}
export function gatewayGarden(root){
  const b=root.fork('前庭植物',GATE)
  const r=rng(37193)
  const palms=b.fork('校门 · 日常盆栽')
  for(const [x,z,size] of gatePlanters)gatePot(palms,x,z,size)
  for(let s of [-1,1]){
    b.box(s*21,1.25,-.06,17.89,2.5,.62,'#cab696','stone')
    b.box(s*21,2.55,-.06,18,.146,.812,'#aa987e','grain')
    for(let j=0;j<4;j++){
      const z=9-j*10.4,x=s*r(19.6,24.1)
      b.box(x,.313,z,8.71,.63,9.84,'#ae9d81','base')
      b.box(x,.606,z,8.9,.086,9.97,'#d2be9e','grain')
      b.floor(x,.66,z,8.43,9.58,'#576031','grain')
      for(let k=0;k<6;k++)shrub(b,x+r(-3,3),1.26,z+r(-3.42,3.44),r(.61,1.65),r(.58,.97),r(.86,1.56),'#4b6a33')
      const drop=s===1?[.33,1.756,2.8,2.8][j]:0
      // Leave sky beneath the outstretched branch on the west side.
      const scale=s<0?[1,1,.311,.388][j]:1
      tree(b,x,.615,z,(r(7,11.3)-drop)*scale,r(6.32,9.62)*Math.sqrt(scale),j%2?'banyan':'fresh',j+14+s,j<=1?2:1)
    }
  }
  limeTree(b)
  vergeShade(b)
  easternBranches(b)
  tree(b,15.81,0,-5.74,12.31,4.78,'deep',2123,2)
  forecourt(b)
  // Limestone courses and a darker plinth along the garden wall.
  b.box(13.48,2.024,-.116,2.98,4.048,.709,'#58483e','base')
  b.box(19.28,.317,-.286,9.39,.634,.412,'#45342b','grain')
  b.box(19.28,2.28,-.072,9.39,3.34,.593,'#7a6350','base')
  b.box(19.28,3.996,-.128,9.56,.13,.742,'#a88a6d','grain')
  for(let j=0;j<5;j++)for(let i=0;i<8;i++){
    const x=15.56+1.24*i-(j%2)*.56
    b.box(x,.977+j*.66,-.384,1.218,.638,.134,(i+j)%3?'#bc9577':'#c0997a','grain')
  }
  b.box(14.222,2.011,.321,4.07,4.021,.198,'#120c0e','base')
  for(let t=0;t<5;t++)b.box(12.379+.84*t,2.024,.434,.065,4.027,.068,'#151216','grain')
  shrub(b,15.175,2.761,-6.94,1.426,.935,1.048,'#305323',1207,44)
  shrub(b,16.55,4.26,1.86,2.53,1.65,1.14,'#304421',491,40)
  for(let i=0;i<8;i++)shrub(b,-14+r(-2,2),1.29,r(-.7,2.21),1.19,1.45,1.36,'#203314')
  for(let i=0;i<7;i++)shrub(b,16.78+r(-.6,1.5),1.24,r(.86,2.11),1.11,1.19,1.57,'#1c2d1b')
  shrub(b,16.86,2.05,1.88,1.63,1.81,1.49,'#16261a',101,51)
  tree(b,-4.862,1.287,-49.231,11.478,11.207,'banyan',7119,2)
  tree(b,-12.91,.4,-43.38,6.094,6.31,'fresh',3301,1)
  tree(b,-15.1,.36,-40.93,7.11,7.25,'banyan',1979,2)
  tree(b,-8.67,.05,-36.03,6.17,5.52,'banyan',2123,2)
  for(let j=0;j<4;j++)shrub(b,-17.21+r(-1.5,1.04),1.92,r(1.43,4.92),1.99,1.97,1.83,'#385632')
  for(let j=0;j<14;j++){
    const x=r(-13.8,-3.81)
    shrub(b,x,1.32,r(-40,-33),r(.83,1.25),r(.85,1.7),r(1.4,1.83),'#4b6c39')
  }
  return palms.group
}
export function terraceGarden(root){
  const b=root.fork('钟楼前庭',HALL)
  secondTree(b)
  // A distant stand past the walkable edge of the library lawn. Only the
  // canopy shape is suggested by the photographs. No campus map is inferred.
  const highTrees=root.fork('远坡 · 树影',HALL)
  tree(highTrees,96.42,0,26.02,34.014,21.54,'fresh',24671,1)
  tree(highTrees,99.06,0,34.31,35.08,22.31,'banyan',1476,1)
  tree(highTrees,96.76,0,41.16,32.61,19.21,'fresh',17292,1)
  tree(highTrees,91.71,0,22.51,19.71,14.27,'banyan',9073,0)
  shadowGarden(root)
  for(let j=0;j<2;j++)palm(b,j===0?-9.08:9.04,0,1.83,.78)
  for(const [x,z,height,width,species,seed] of grove)tree(b,x,0,z,height,width,species,seed,1)
  // The path to the folded courtyard continues between the existing right grove and the square frames.
}
