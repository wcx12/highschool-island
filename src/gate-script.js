import {ShapeUtils,Vector2} from 'three'
import {shade} from './mesh.js'
import {outline} from './plaza-script.js'

// Original brush forms for the island, not a font. Each path is a separate
// piece of brass. Local x runs left to right on either side of the stone.
const ba=[
  [[3,13],[28,11,64,3],[77,0,82,9],[79,17,74,23],[70,34,68,47],[57,45],[59,27,63,15],[22,25,9,24]],
  [[29,16],[41,10,47,16],[43,27,43,42],[31,44],[35,28,29,16]],
  [[11,44],[40,38,63,36],[75,35,75,45],[63,49,18,55],[9,52]],
  [[1,14],[14,11,19,22],[14,50,17,69],[18,76,31,75],[53,71,72,77],[82,79,85,74],[89,66,92,52],[96,62,99,77],[99,98,80,97],[56,88,30,89],[12,88,11,94],[6,92,4,78],[4,51,1,14]]
]
const shu=[
  [[7,9],[16,7,21,15],[20,24,23,33],[12,36],[10,21,7,9]],
  [[10,10],[33,9,75,3],[98,0,95,12],[90,24,84,31],[76,29],[80,17,80,13],[48,14,15,20]],
  [[30,12],[42,11,43,18],[41,21,42,31],[32,30]],
  [[58,10],[68,10,67,16],[64,24,59,30],[52,31],[56,21,58,10]],
  [[15,27],[51,24,79,21],[87,24,87,30],[60,31,15,36]],
  [[20,33],[30,34,31,39],[21,46,4,54],[0,50,2,47],[12,42,20,33]],
  [[19,41],[62,36,88,31],[99,30,99,42],[95,57,91,80],[88,100,70,99],[61,95,57,90],[75,90,77,80],[81,62,83,43],[58,43,25,50]],
  [[14,54],[23,53,29,61],[26,69,25,79],[17,76,14,54]],
  [[21,55],[38,52,60,49],[74,48,71,56],[68,61,64,68],[55,68],[58,58],[23,63]],
  [[20,71],[37,67,58,64],[71,63,67,70],[39,75,24,79]],
  [[40,45],[51,45,51,51],[47,71,46,83],[35,85],[41,55,40,45]],
  [[6,84],[26,84,58,76],[65,80],[44,86,17,94],[6,95,6,84]],
  [[56,73],[68,73,73,82],[74,87,69,88],[63,83,56,73]]
]
const zhong=[
  [[2,17],[13,15,21,22],[18,37,21,54],[17,66,8,63],[6,45,2,17]],
  [[7,17],[39,14,80,4],[95,1,99,11],[99,16,92,22],[88,31,84,43],[74,43],[78,32,79,18],[36,25,12,31]],
  [[13,47],[25,45,68,36],[85,32,90,41],[86,49,76,48],[39,51,14,59]],
  [[39,6],[48,0,57,5],[59,10,55,17],[55,58,51,94],[48,101,43,98],[40,85,43,46],[44,20,39,6]]
]
const xue=[
  [[15,9],[23,6,33,20],[33,26,25,26],[18,21,15,9]],
  [[37,3],[45,0,54,12],[56,20,49,22],[42,21,37,3]],
  [[67,0],[79,0,82,7],[78,16,57,25],[64,12,67,0]],
  [[10,25],[18,25,16,39],[14,50,6,53],[0,52,1,44],[6,39,10,25]],
  [[10,31],[54,25,82,19],[96,19,99,28],[97,33,78,44],[74,42],[80,31],[47,32,16,42]],
  [[24,44],[45,39,62,37],[76,35,75,43],[69,48,51,56],[43,54],[55,46],[34,53,24,49]],
  [[39,52],[50,52,55,60],[58,76,54,89],[52,99,43,99],[31,93,28,86],[42,89,44,82],[46,62,39,52]],
  [[3,65],[34,63,71,56],[92,52,95,62],[90,68,80,67],[44,66,15,76],[5,77,3,65]]
]

export const gateScript=[
  {name:'巴',x:-3.097,y:.473,w:1.048,h:.839,ink:ba,color:'#ffc05a'},
  {name:'蜀',x:-1.054,y:.477,w:.972,h:.85,ink:shu,color:'#f4b053'},
  {name:'中',x:1.184,y:.477,w:1.018,h:.853,ink:zhong,color:'#efb965'},
  {name:'学',x:3.395,y:.501,w:1.104,h:.799,ink:xue,color:'#edb261'}
]

// Small outward lip. Clamp mitres to the length of their shorter neighbour
// to keep the tips of the brush forms sharp.
function edge(curve,i){
  const prev=curve[(i+curve.length-1)%curve.length]
  const here=curve[i],next=curve[(i+1)%curve.length]
  const a=here.clone().sub(prev),b=next.clone().sub(here)
  const width=Math.min(.012,a.length()*.26,b.length()*.26)
  const tangent=a.normalize().add(b.normalize()).normalize()
  return new Vector2(tangent.y,-tangent.x).multiplyScalar(width)
}
export function giltLetters(batch,stone,depth,ref,back){
  const side=back?-1:1
  const scale=back?stone.taper:1
  for(const [index,{ink,x,y,w,h,color}] of gateScript.entries()){
    // The inner side has tighter spacing and a shorter final scroll.
    const center=back?[-2.976,-.96,.996,3.093][index]:x
    const height=back?[.442,.466,.496,.421][index]:y
    const tint=back?['#f4c879','#f5c877','#ebc581','#ebc07a'][index]:shade(color,.765)
    const at=(u,v,amount)=>{
      const local=side*(center+u/scale)
      return [local*scale,ref+height+v,depth(local,back)+side*amount]
    }
    for(const [s,stroke] of ink.entries()){
      const points=outline(stroke,w*(back?.937:1),h*(back?.966:1)),tri=ShapeUtils.triangulateShape(points,[])
      const rise=.072+s*.0021
      const front=[],rim=[],rear=[],shadow=[],shine=[]
      for(const [i,p] of points.entries()){
        const bevel=edge(points,i),q=p.clone().add(bevel)
        front.push(at(p.x,p.y,rise))
        rim.push(at(q.x,q.y,rise-.019))
        rear.push(at(q.x,q.y,-.073))
        // Contact with the recessed bed is visible in the backlit view.
        shadow.push(at(q.x+.062,q.y-.074,-.047+s*.00072))
        shine.push(1.07+.26*p.y-.1*p.x+.055*Math.cos(s*1.75))
      }
      for(const [a,b,c] of tri){
        batch.quad(front[a],front[b],front[c],front[c],tint,'raised',null,null,
          [shine[a],shine[b],shine[c],shine[c]])
        batch.quad(shadow[a],shadow[b],shadow[c],shadow[c],'#4a291b')
      }
      for(let j=0;j<front.length;j++){
        const k=(j+1)%front.length
        const lift=points[k].x<points[j].x
        batch.quad(rear[j],rear[k],rim[k],rim[j],lift?'#bd7128':'#7c431c','raised')
        batch.quad(rim[j],rim[k],front[k],front[j],lift?'#f2d68b':shade(tint,.77),'raised')
      }
    }
  }
}
