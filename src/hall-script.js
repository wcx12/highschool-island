import {ShapeUtils} from 'three'
import {outline} from './plaza-script.js'

// Individual paths for the enamel strokes on the stone. They are drawn at
// island scale, including the small rise at the ends of horizontal strokes.
function line(a,b,y,rise=6,w=8){
  return [[a,y],[a+(b-a)*.42,y-rise*.12,b-10,y-rise],
    [b-4,y-rise-1,b,y-rise+w*.61],[b-6,y-rise+w,b-19,y-rise+w-.3],
    [a+19,y+w,a+9,y+w+.46],[a+1,y+w,a,y]]
}
const zhi=[
  line(6,89,11,8,9),
  [[36,16],[55,10,54,19],[42,29,29,36],[50,34,68,30],[72,35,70,39],[48,40,24,47],[13,51,11,40],[23,37,36,16]],
  [[60,24],[82,28,85,37],[88,49,80,48],[74,34,60,27]],
  [[40,42],[57,39,57,48],[52,61,52,85],[42,88],[45,57,40,42]],
  line(18,77,62,9,8),line(1,98,88,9,10)
]
const shan=[
  [[23,0],[35,2,40,10],[42,19,32,18],[29,9,23,4]],
  [[64,1],[71,0,78,5],[67,14,52,18],[60,10,64,1]],
  line(17,82,17,5,6.6),line(19,79,30,4,5.5),line(10,91,41,4,6.1),
  [[43,20],[53,16,55,23],[52,41,53,57],[43,59],[46,33,43,20]],
  [[22,46],[36,47,35,55],[34,58,28,58],[24,54,22,46]],
  [[67,42],[76,44,75,48],[69,55,58,56],[64,50,67,42]],
  line(1,99,58,5,7.4),
  [[20,71],[28,70,32,74],[33,89,36,99],[26,99],[25,83,20,71]],
  [[26,73],[45,72,72,66],[84,64,82,73],[77,82,74,95],[65,95],[67,82,69,74],[40,79,28,80]],
  line(29,76,91,4,7.3)
]
const lou=[
  line(3,40,32,7,7),
  [[18,6],[28,3,32,9],[28,47,27,91],[25,102,18,95],[21,40,18,6]],
  [[17,37],[27,35,24,44],[18,59,1,76],[1,70],[12,53,17,37]],
  [[29,40],[39,40,44,50],[44,57,38,55],[31,46,29,40]],
  [[40,9],[55,13,56,20],[56,25,49,23],[44,15,40,9]],
  [[80,5],[87,3,91,12],[84,18,72,21],[78,12,80,5]],
  line(36,96,25,4,6),
  [[57,1],[68,0,69,6],[65,28,66,47],[57,48],[60,18,57,1]],
  [[54,29],[62,28,60,34],[54,42,34,51],[34,47],[46,39,54,29]],
  [[66,27],[83,37,99,39],[93,46,84,46],[71,38,66,30]],
  line(30,99,59,7,7.5),
  [[53,48],[64,46,63,54],[56,64,51,72],[73,74,91,87],[99,93,94,98],[77,84,42,78],[37,76,40,71],[49,59,53,48]],
  [[73,59],[80,57,83,63],[72,91,32,99],[31,96],[64,83,73,59]]
]
export const hallScript=[
  {name:'至',ink:zhi,x:-2.234,y:13.085,w:1.105,h:.985},
  {name:'善',ink:shan,x:.015,y:13.16,w:1.084,h:1.037},
  {name:'楼',ink:lou,x:2.286,y:13.175,w:1.095,h:1.117}
]

// A single design reads along the horizontal parapet or down the tower.
// The colours are dark bronze at the edge, with a slightly cooler face.
export function hallName(b,z,x0=0,y0=0,vertical=false){
  for(const [i,letter] of hallScript.entries()){
    const sx=vertical?1.394:letter.w,sy=vertical?1.454:letter.h
    const x=x0+(vertical?0:letter.x),y=y0+(vertical?(1-i)*1.917:letter.y)
    for(const [j,s] of letter.ink.entries()){
      const pts=outline(s,sx,sy)
      const contour=ShapeUtils.triangulateShape(pts,[])
      const at=(p,r)=>[x+p.x,y+p.y,z+r]
      const front=pts.map(p=>at(p,.067+j*.0017))
      for(const [a,c,d] of contour){
        b.quad(front[a],front[c],front[d],front[d],vertical?'#332c30':'#463137','plain',null,[0,0,1])
      }
      for(let k=0;k<pts.length;k++){
        const next=(k+1)%pts.length
        const light=pts[next].x<pts[k].x
        b.quad(at(pts[k],-.019),at(pts[next],-.019),front[next],front[k],light?'#66545c':'#281d21','plain')
      }
    }
  }
}
