import {rng} from './math.js'
import {shade} from './mesh.js'

// The frame is open around every pane. Thin stiles and a real diamond grille
// let the clock tower and tree colours show through the verticals.
export function ironwork(b,x,H,z,y,frame,k,dark){
  const base=H+y,side=.184,h=frame*k
  for(const s of [-1,1]){
    b.box(x,H+(y+h)*.502,z+side*s,.042,y+h-.029,.048,dark,'metal')
    b.box(x+.018,base+.469*k,z+.136*s,.019,.92*k,.019,dark,'metal')
    for(let j=0;j<3;j++){
      const low=base+(.18+.197*j)*k
      const dz=j%2?-.128:.128
      b.beam([x+.035,low,z+s*dz],[x+.035,low+.196*k,z-s*dz],.018,.023,dark)
    }
  }
  for(const t of [.044,.179,.778,.939]){
    b.box(x+.019,base+t*k,z,.033,.027,.35,dark,'metal')
  }
  b.box(x+.021,base+.5*k,z,.019,.91*k,.016,dark,'metal')
  b.box(x,base+h-.091*k,z,.038,.165*k,.04,dark,'metal')
}
export function stoneBand(palette){
  return palette.illustration('gallery-kerb',512,88,(g,w,h)=>{
    const r=rng(4665)
    const ramp=g.createLinearGradient(0,0,0,h)
    ramp.addColorStop(0,'#6b4833')
    ramp.addColorStop(.09,'#bf9168')
    ramp.addColorStop(.73,'#946747')
    ramp.addColorStop(1,'#503a29')
    g.fillStyle=ramp;g.fillRect(0,0,w,h)
    for(let i=0;i<6;i++){
      const x=w*i/6
      g.fillStyle=i%2?'#ffe2b32b':'#e1c28c04'
      g.fillRect(x+2,0,w/6-3,h)
      g.fillStyle='#594034'
      g.fillRect(x,0,3.3,h)
      g.fillStyle='#fdd699bb';g.fillRect(x+3,0,2.4,h)
    }
    for(let j=0;j<12000;j++){
      g.fillStyle=j%3?'#38251654':'#ffedc891'
      g.fillRect(r(0,w),r(0,h),r(.7,2.74),r(.51,3.07))
    }
  },{double:true,rough:1})
}

export function galleryLantern(b,x,y,z,lift){
  const graphite='#3d3433',trim='#6f5339',head=y+4.44
  b.post(x,z,y-lift,.743+lift,.107,graphite,'metal',7,.081)
  b.post(x,z,y,4.63,.057,graphite,'metal',8,.047)
  for(const k of [3.58,4.21,4.56])b.post(x,z,y+k,.062,.077,trim,'metal',7)
  b.post(x,z,head+.184,.124,.089,graphite,'metal',6,.026)
  b.beam([x,head,z],[x+.466,head,z],.06,.048,graphite,'metal')
  b.beam([x,head-.218,z],[x+.231,head,z],.028,.027,graphite)
  const c=x+.311
  b.box(c,head+.193,z,.273,.325,.276,shade('#e7ecff',.918),'lantern')
  b.box(c,head+.021,z,.341,.062,.35,graphite,'metal')
  b.box(c,head+.359,z,.389,.046,.397,graphite,'metal')
  b.post(c,z,head+.377,.09,.261,graphite,'metal',4,.052,{offset:Math.PI*.25})
  for(const a of [-.147,.147]){
    for(const d of [-.15,.15])b.box(c+a,head+.191,z+d,.025,.348,.025,graphite)
    b.beam([c-.147,head+.057,z+a],[c+.147,head+.36,z+a],.011,.017,trim)
    b.beam([c+.147,head+.057,z+a],[c-.147,head+.36,z+a],.011,.017,trim)
  }
}
