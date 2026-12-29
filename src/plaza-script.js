import {ShapeUtils,Vector2} from 'three'
import {shade} from './mesh.js'

// Original outlines, drawn on a 100 by 100 writing square. A point pair makes
// a line, two pairs make a quadratic. The study records the bounding boxes,
// not a font or a scan of the inscription. Side faces matter from the slope.
const gong=[
  [[30,10],[35,11,40,24],[37,30,21,45],[11,53,4,49],[5,46,10,41],[22,26,30,10]],
  [[63,3],[72,6,78,14],[80,12],[95,18,94,31],[92,39,82,36],[75,32,71,20]],
  [[49,39],[55,44,56,51],[50,55,38,72],[34,83,38,83],[55,81,72,70],[73,74],[54,89,30,92],[21,94,24,83],[30,78,36,65],[48,48,49,39]],
  [[61,63],[71,65,84,79],[91,89,84,95],[78,98,70,85],[64,78,61,63]]
]
const zheng=[
  [[14,15],[29,18,55,11],[63,4,74,9],[84,13,75,22],[71,27,48,29],[37,26,26,26],[17,22,14,15]],
  [[44,23],[59,23,57,34],[54,48,54,82],[42,82],[45,43,42,29]],
  [[53,49],[67,43,74,47],[81,51,77,54],[70,58,53,57]],
  [[18,49],[28,49,30,55],[30,69,33,82],[20,83],[18,73,18,49]],
  [[6,77],[28,80,60,77],[87,74,96,82],[96,86,81,87],[47,87,14,91],[6,92,6,86]]
]
const cheng=[
  [[23,10],[32,10,36,22],[31,26],[27,20,21,17]],
  [[2,36],[17,34,31,24],[37,22,32,29],[14,42,7,43],[2,42]],
  [[24,34],[33,35,32,38],[29,43,23,38]],
  [[23,43],[31,42,29,47],[27,50,21,47]],
  [[14,54],[24,55,34,52],[31,66,25,77],[21,73],[25,58],[19,59],[24,71,22,76],[17,77,14,66]],
  [[40,39],[50,41,51,43],[45,60,43,76],[39,73,39,66]],
  [[43,40],[61,27,78,29],[81,33,69,34],[57,35,45,45]],
  [[47,54],[55,43,65,44],[63,61,55,65],[49,62,49,56],[56,57],[58,49],[49,57]],
  [[58,4],[64,6,65,14],[73,55,91,86],[92,82],[96,99],[88,92,81,81],[70,63,61,23],[55,9]],
  [[81,46],[88,43,88,50],[77,69,61,82],[55,86,51,83],[66,76,81,46]],
  [[78,15],[87,18,88,26],[85,29,80,25]]
]
const pu=[
  [[20,21],[30,19,30,29],[25,44,27,89],[21,83,20,70]],
  [[3,34],[18,37,36,27],[42,26,39,34],[12,45,6,40]],
  [[22,40],[27,44],[9,75,0,76],[2,71,22,40]],
  [[25,44],[42,41,45,49],[43,55,38,54],[28,47]],
  [[49,13],[53,13,57,25],[53,27],[47,20]],
  [[59,6],[67,5,67,11],[65,20,65,34],[59,34]],
  [[71,8],[77,7,78,12],[75,25,74,32],[70,34]],
  [[88,11],[93,12,89,18],[83,27,78,26]],
  [[38,40],[57,35,85,33],[96,31,98,38],[79,40,41,47],[36,44]],
  [[54,48],[70,50,82,43],[83,49,68,57],[59,58]],
  [[61,56],[69,55,70,59],[65,75,55,87],[47,96,44,91],[57,77,61,56]],
  [[41,69],[58,69,77,61],[82,60,83,66],[63,73,44,75]],
  [[66,69],[72,70,78,76],[89,87,99,92],[97,98,87,95],[74,87,66,69]]
]
export const wallScript=[
  {name:'公',ink:gong,w:1.431,h:1.405,dx:-.02,dy:-.037,tint:'#e8ebd9'},
  {name:'正',ink:zheng,w:1.042,h:1.256,dx:-.022,dy:-.026,tint:'#f7f4ed'},
  {name:'诚',ink:cheng,w:1.52,h:1.49,dx:-.022,dy:-.018,tint:'#e8e2db'},
  {name:'朴',ink:pu,w:1.285,h:1.439,dx:.028,dy:-.028,tint:'#9f9c94'}
]
export function outline(path,w,h){
  const cur=[]
  const place=(x,y)=>cur.push(new Vector2(w*(.01*x-.5),h*(.5-.01*y)))
  let [x,y]=path[0]
  place(x,y)
  for(let i=1;i<path.length;i++){
    const [u,v,s,t]=path[i]
    if(s===undefined){place(u,v);x=u;y=v;continue}
    const samples=Math.hypot(x-s,y-t)>24?5:3
    for(let j=1;j<=samples;j++){
      const r=j/samples,l=1-r
      place(l*l*x+2*l*r*u+r*r*s,l*l*y+2*l*r*v+r*r*t)
    }
    x=s;y=t
  }
  if(cur.at(-1).distanceTo(cur[0])<.00001)cur.pop()
  if(ShapeUtils.isClockWise(cur))cur.reverse()
  return cur
}
export function polishedLetters(b,p,mid){
  const mat='raised'
  const shadow='#43232c',side='#736265'
  for(const [i,letter] of wallScript.entries()){
    const x=p.mid+(i-1.5)*p.spacing+letter.dx
    const y=mid+letter.dy
    const colors=letter.tint
    for(const [j,stroke] of letter.ink.entries()){
      const contour=outline(stroke,letter.w,letter.h)
      const faces=ShapeUtils.triangulateShape(contour,[])
      const front=contour.map(q=>[x+q.x,y+q.y,.116+j*.0012])
      const back=contour.map(q=>[x+q.x,y+q.y,.012])
      const projected=contour.map(q=>[x+q.x-.061,y+q.y-.087,.022+j*.00046])
      for(const [a,c,d] of faces){
        const shine=k=>.873+(i===0?.153:.43)*contour[k].y-.177*contour[k].x
        b.quad(front[a],front[c],front[d],front[d],colors,mat,undefined,[0,0,1],[shine(a),shine(c),shine(d),shine(d)])
        b.quad(projected[a],projected[c],projected[d],projected[d],shadow)
      }
      for(let k=0;k<contour.length;k++){
        const next=(k+1)%contour.length
        const brightness=contour[next].x<contour[k].x?1.6:.78
        b.quad(back[k],back[next],front[next],front[k],shade(side,brightness),mat)
      }
    }
  }
}
