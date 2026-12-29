import {galleryBarrier,sill,wallEdge,galleryCrown} from './gallery-angle.js'
import {promenade,pathLift} from './promenade.js'
import {line,interval} from './walk-line.js'
import {high,groundAt} from './district.js'
import {galleryStone} from './gallery-wall.js'

const piers=Array.from({length:7},(_,i)=>galleryCrown(i))
const pieces=galleryBarrier.map(([a,b,x])=>{
  const shelf=piers.findLast(p=>p.w+.961>=b)??piers[0]
  return [a-.123,b+.08,x,sill.right+.034,-.12,shelf.y+.046]
})
// The narrow, pale cornice projects past the last stone.
pieces.push([53.96,55.09,4.007,8.061,9.457,14.665])

// Compare the entire view segment with the stepped profile. The camera can
// be clear of the stone but still see the back of a wall instead of the hero.
export function coversGallery(p,camera){
  if(!p)return false
  const w=p.x-promenade.x,x=p.z-promenade.z
  const a=camera.x-promenade.x,b=camera.z-promenade.z
  if(Math.max(w,a)<sill.near-.41||Math.min(w,a)>sill.back+.41||
    Math.max(x,b)<3.7||Math.min(x,b)>sill.right+.41)return false
  const y=camera.y-high
  const floor=groundAt(p.x,p.z)-high,feet=floor+.061,head=floor+1.779
  if(y<=head)return false
  const ray=line(w,x,a,b),r=.266
  return pieces.some(([w0,w1,x0,x1,bottom,top])=>{
    const hit=interval(ray,w0-r,w1+r,x0-r,x1+r)
    return hit&&feet+hit[0]*(y-feet)<=top&&head+hit[1]*(y-head)>=bottom
  })
}

function ledge(b){
  const {near,far,back,right}=sill
  // A low section follows the raised paving on the inside and the lower
  // terrace outside. It still marks the solid area while the top is hidden.
  const outline=(w,x,h)=>[x,high+h,-w]
  const cuts=[near,42,48,far,back]
  for(let i=1;i<cuts.length;i++){
    const w=cuts[i-1],q=cuts[i],x=wallEdge(w),z=wallEdge(q)
    const a=pathLift(w)+.129,d=pathLift(q)+.129
    const row=(s,t,u,v,H,L,K,N,color)=>{
      b.quad(outline(w,s,H),outline(w,u,K),outline(q,v,N),outline(q,t,L),
        color,'grain',[s,w,u,w,v,q,t,q])
    }
    row(x,z,x+.29,z+.29,a,d,a,d,'#d2b58a')
    row(x+.29,z+.29,right-.2,right-.2,a,d,.114,.114,'#99816c')
    row(right-.2,right-.2,right,right,.114,.114,.114,.114,'#c8ad8a')
    for(const [x1,x2,h1,h2]of [[x,z,a,d],[right,right,.114,.114]]){
      b.quad(outline(w,x1,-.03),outline(q,x2,-.03),outline(q,x2,h2),
        outline(w,x1,h1),'#745a41','both')
    }
    if(i===1||i===cuts.length-1){
      const t=i===1?w:q,u=wallEdge(t)
      b.quad(outline(t,u,-.03),outline(t,right,-.03),outline(t,right,.114),
        outline(t,u,pathLift(t)+.129),'#80634b','both')
    }
  }
}

export function galleryViews(root,scatter){
  const wall=root.fork('长廊 · 石墙'),section=root.fork('长廊 · 俯视')
  galleryStone(wall,scatter)
  ledge(section)
  section.group.visible=false
  function frame(player,camera){
    const cut=coversGallery(player,camera.position)
    const change=section.group.visible!==cut
    section.group.visible=cut
    wall.group.visible=!cut
    return change
  }
  return {frame,get cut(){return section.group.visible}}
}
