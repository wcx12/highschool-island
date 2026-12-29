import {PI} from './math.js'

const plinth='#544b48'
export function railingMat(palette){
  return palette.illustration('terrace-rail',512,128,(g,w,h)=>{
    const line=(x,y,W,H)=>{
      g.fillStyle='#4c443d';g.fillRect(x,y,W,H)
      g.fillStyle='#f3eee0';g.fillRect(x+.33,y+.33,Math.max(1,W*.27),H*.46)
    }
    for(let j=0;j<=24;j++)line(Math.round(w*j/24)-1,0,j%6===0?6:3,h)
    for(const y of [0,16,121])line(0,y,w,7)
  },{double:true})
}

// Dark opaque panes hold painted sky reflections. No interior is modelled.
export function backPlane(b,center,width,depth,height,z=-1.61,apron=.5){
  b.box(center,height/2-.14,z-depth/2,width,height-.29,depth,'#8f8372','stone')
  b.box(center,.56,z-apron,width+.09,1.21,depth+.49,plinth,'grain')
  for(let i=0;i<Math.floor(width/5);i++){
    const x=center-width/2+2.5+i*5
    b.box(x,height*.46,z-depth-.06,1.61,height*.86,.28,'#ac9b83','stone')
    b.panel(x,height*.46,z-depth-.211,.85,height*.77,'#52473f','grain',PI)
  }
}
