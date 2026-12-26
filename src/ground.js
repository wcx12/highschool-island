import {GATE,HALL} from './plan.js'
import {foot,angle} from './district.js'
import {terrain} from './terrain.js'
export {groundAt} from './district.js'
import {rng} from './math.js'
import {tree,palm,shrub} from './trees.js'
export function ground(root){
  terrain(root)
  const b=root.fork('广场石材',foot,angle)
  for(let j=0;j<8;j++)for(let i=-6;i<=6;i++){
    b.floor(i*3.3,.008,22-j*3.2,.315,.412,'#b4aa9b','grain')
  }
  for(let j=0;j<4;j++)b.floor(0,.013,-13.2-j*7.2,34,.17,'#8c8379','grain')
  const court=root.fork('至善楼石材')
  for(let n=0;n<6;n++){
    court.floor(HALL[0],HALL[1]+.015,HALL[2]+43-n*7.2,86,.223,'#a89b87','grain')
  }
}
export function gatewayGarden(root){
  const b=root.fork('前庭植物',GATE)
  const r=rng(37193)
  for(let s of [-1,1]){
    palm(b,s*9.46,0,2.69,s>0?1.255:1.19)
    b.box(s*21,1.25,-.06,17.89,2.5,.62,'#cab696','stone')
    b.box(s*21,2.55,-.06,18,.146,.812,'#aa987e','grain')
    for(let j=0;j<4;j++){
      const z=9-j*10.4,x=s*r(19.6,24.1)
      b.box(x,.313,z,8.71,.63,9.84,'#ae9d81','base')
      b.box(x,.606,z,8.9,.086,9.97,'#d2be9e','grain')
      b.floor(x,.66,z,8.43,9.58,'#576031','grain')
      for(let k=0;k<6;k++)shrub(b,x+r(-3,3),1.26,z+r(-3.42,3.44),r(.61,1.65),r(.58,.97),r(.86,1.56),'#4b6a33')
      tree(b,x,.615,z,r(8,14),r(7,13),j%2?'banyan':'fresh',j+14+s,j<=1?2:1)
    }
  }
  tree(b,-16.73,0,4.16,9.38,8.64,'fresh',2022,2)
  tree(b,17.11,0,-1.42,13.74,10.86,'banyan',2123,2)
  tree(b,-12.5,0,-5,7,6.2,'banyan',311)
  tree(b,11.88,0,-6,8.21,6.88,'fresh',314)
  for(let i=0;i<8;i++)shrub(b,-14+r(-2,2),1.57,r(-.7,3.55),1.78,1.79,1.77,'#436733')
  for(let i=0;i<7;i++)shrub(b,15+r(-1,1.5),1.65,r(-1,1),1.49,1.74,1.83,'#3d6032')
  tree(b,-4.96,.16,-43.41,12.44,9.23,'banyan',7119,2)
  tree(b,-12.45,.4,-43.38,9.15,7.1,'fresh',3301,1)
  tree(b,-15.1,.36,-40.93,8.55,8.15,'banyan',1979,2)
  tree(b,-8.67,.05,-36.03,7.83,6.16,'banyan',2123,2)
  for(let j=0;j<14;j++){
    const x=r(-13.8,-3.81)
    shrub(b,x,1.32,r(-40,-33),r(.83,1.25),r(.85,1.7),r(1.4,1.83),'#4b6c39')
  }
}
export function terraceGarden(root){
  const b=root.fork('钟楼前庭',HALL),r=rng(1872)
  const x=-22.69,z=3.93
  b.box(x,.212,z,5.7,.43,3.4,'#9e947c','base')
  b.box(x,.449,z,5.8,.085,3.48,'#b5ac97','grain')
  for(let i=0;i<9;i++){
    shrub(b,x+r(-2.18,2.12),.798,z+r(-1.03,1.12),.63,.413,.634,i%2?'#627436':'#432923')
  }
  tree(b,x,.51,z,12.11,7.62,'banyan',1222,2)
  tree(b,-45.276,0,-9.264,20.737,10.77,'banyan',3385,1)
  for(let j=0;j<2;j++)palm(b,j===0?-9.08:9.04,0,1.83,.78)
  for(let i=0;i<4;i++){
    const x=-53+r(-3,3),z=-11-i*6
    tree(b,x,0,z,r(9,17),r(8,14),'banyan',518+i,1)
  }
  for(let i=0;i<5;i++){
    const x=32.84+r(0,4.13),z=47+i*3.99
    tree(b,x,0,z,r(8,13),r(6.73,9.2),'fresh',351+i,1)
  }
  // The path to the folded courtyard continues between the existing right grove and the square frames.
}
