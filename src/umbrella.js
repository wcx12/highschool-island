import * as T from 'three'
import {Batch,shade} from './mesh.js'
import {TAU,PI} from './math.js'

const fabrics=[
  ['#28689c','#467da8','#e6e7c7'],
  ['#ad4339','#cb6250','#ffc88a'],
  ['#397569','#598779','#efda9c'],
  ['#db9344','#daa85e','#fff4d1']
]
export function umbrellaFactory(palette){
  const designs=new Map()
  return key=>{
    if(!designs.has(key)){
      const [base,fold,seam]=fabrics[key%fabrics.length]
      const b=new Batch('放学的伞',new T.Group(),palette)
      const dark='#283238'
      b.post(0,0,-.087,1.117,.011,'#aaadb1','plain',8)
      b.post(0,0,-.079,.149,.02,dark,'plain',9)
      b.post(0,0,.927,.128,.02,dark,'plain',8,.014)
      for(let j=0;j<7;j++){
        const hook=u=>[0,-.072-.045*Math.sin(u*PI/7),.045*(1-Math.cos(u*PI/7))]
        b.tube(hook(j),hook(j+1),.017,.017,dark,'plain',7)
      }
      const vertex=(i,k,t)=>{
        const a=(i+t)*TAU/8
        const r=k*(.713-.035*Math.sin(t*PI))
        return [Math.sin(a)*r,1.002-.143*k*k-.077*k+.032*k*Math.sin(t*PI),Math.cos(a)*r]
      }
      for(let i=0;i<8;i++){
        const tone=i%2?fold:base
        const rings=[.013,.297,.619,.88,.958,1]
        for(let j=0;j<rings.length-1;j++){
          const lo=rings[j],hi=rings[j+1]
          for(let t=0;t<4;t++){
            const p=t/4,q=p+.25
            const k=j===3?seam:shade(tone,t===0?.79:t===3?.88:1.06)
            b.quad(vertex(i,lo,p),vertex(i,hi,p),vertex(i,hi,q),vertex(i,lo,q),k,'both')
          }
          const a=vertex(i,lo,0),c=vertex(i,hi,0)
          b.tube([a[0],a[1]-.006,a[2]],[c[0],c[1]-.006,c[2]],.006,.006,dark,'plain',5)
        }
        b.tube([0,.63,0],vertex(i,.56,0),.004,.005,dark,'plain',5)
        b.orb(...vertex(i,1,0),.012,.011,.012,dark,'plain',6,3)
      }
      b.orb(0,1.007,0,.033,.012,.033,dark)
      const group=b.finish()
      group.traverse(o=>{o.castShadow=false})
      designs.set(key,group)
    }
    return designs.get(key).clone(true)
  }
}
// Place the shaft through the hand's current bone centre, independently of the
// forearm swing. The classmate skin and the original full-detail hands share this grip.
export function grip(model,hand,canopy,time,pace){
  const p=canopy.position.set(0,-.256,-.007)
  hand.localToWorld(p)
  model.worldToLocal(p)
  canopy.rotation.set(.14+.021*Math.sin(time*3.19)*pace,0,.147+.027*Math.sin(time*1.97))
}
