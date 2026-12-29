import * as T from 'three'
import {roofGarden} from './roof-garden.js'
import field from './field.json' with {type:'json'}
import {high} from './district.js'
import {rng,PI,TAU} from './math.js'
import {rectUV,shade,blend} from './mesh.js'

// Window ribbons are procedural. No aerial imagery, photos or external resources are embedded.
export function cityMaterials(palette){
  for(const type of ['row','ledger','grid']){
    const key=palette.illustration('city-'+type,512,512,(g,w,h)=>{
      const rand=rng(1872+type.length*11)
      const line=(ink,x,y,dx,dy)=>{g.fillStyle=ink;g.fillRect(x,y,dx,dy)}
      line('#efe9dc',0,0,w,h)
      for(let j=0;j<4;j++){
        const v=128*j
        line('#b3a696',0,v,w,7);line('#cbc0b6',0,v+7,w,11)
        for(let i=0;i<4;i++){
          const u=i*128,wide=type==='ledger'?122:type==='grid'?105:93
          const high=type==='grid'?108:type==='ledger'?72:87
          const left=u+(128-wide)/2,top=v+20
          line('#fff9ee',left-2,top-3,wide+5,high+7)
          line('#4a4d4e',left,top,wide,high)
          const colors=['#41494e','#445969','#667078','#95a3a4','#8d735c','#58747d','#43515c','#b7b2a2','#a0b3b4']
          const nx=i%2===0?2:3
          for(let k=0;k<nx;k++){
            const width=(wide-6)/nx
            line(colors[Math.floor(rand(0,colors.length))],left+3+k*width,top+4,width-3,high-8)
          }
          line('#40474a',left,top+21,wide,4)
          line('rgba(18,26,39,.32)',left+2,top+3,wide-5,14)
          if(type==='ledger'||rand()>.68){
            line('#444345',left-2,top+high-25,wide+4,4)
            for(let k=0;k<11;k++)line('#595957',left+k*wide/11,top+high-24,2,26)
            line('#f6e6cc',left-5,top+high+1,wide+10,9)
          }
          if(type==='ledger'){
            line('#a89885',u,v+102,128,14);line('#d0bfac',u,v+105,128,8)
            if(rand()>.53){
              line('#ece6d7',u+64,v+92,46,27)
              g.fillStyle='#858889';g.beginPath();g.arc(u+91,v+106,11,0,TAU);g.fill()
            }
          }
        }
      }
    })
    const old=palette.get(key)
    old.map.wrapS=old.map.wrapT=T.RepeatWrapping
    old.map.anisotropy=4
    palette.define(key,new T.MeshLambertMaterial({map:old.map,vertexColors:true,emissive:0x0a0e14}),{casts:false})
    old.dispose()
  }
}
// A single shell per building, with separate piers, crown, window rows and low-rise podium.
export function highRise(b,x,z,w,d,h,ink,style='row',base=-4,layers=Math.round(h/3.2),seed=17){
  const rand=rng(seed)
  const y=base+h/2
  b.box(x,y,z,w,h,d,ink)
  const glass=style==='grid'?'#526474':'#d6dbe0'
  for(let side=0;side<4;side++){
    const angle=side*PI/2,a=Math.sin(angle),c=Math.cos(angle)
    const half=(side%2?w:d)*.5,ww=side%2?d:w
    const n=Math.max(2,Math.round(ww/3.06))
    const px=x+a*(half+.052),pz=z+c*(half+.052)
    b.panel(px,y,pz,ww-.83,h-.6,blend(ink,glass,style==='grid'?.72:.23),'city-'+style,angle,rectUV(n/4,layers/4,side*.25,seed%4*.25),[.57,.57,1.05,1.05])
    if(ww>12.5){
      const bands=Math.min(4,Math.round(ww/9))
      for(let i=1;i<bands;i++){
        const l=ww*(i/bands-.5)
        b.box(px+c*l,y,pz-a*l,side%2?.41:.84,h+.31,side%2?.84:.41,shade(ink,1.04))
      }
    }
  }
  b.box(x,base+h-.31,z,w+.67,.66,d+.64,shade(ink,1.1))
  b.box(x+rand(-.21,.19)*w,base+h+.96,z,w*.51,1.95,d*.61,shade(ink,.85))
  if(seed%2)b.box(x,base+h+.15,z,w+.05,.36,d+.08,'#697277')
}

function roundedTower(root,x,z,h,n,angle,k,lamps,scale=1){
  // The sports camera constrains the angular size of the skyline and not its
  // depth. Preserve its silhouette as we resolve the parallax from the gate.
  const base=[field.x+scale*(x-field.x),high+field.y*(1-scale),field.z+scale*(z-field.z)]
  const b=root.fork('运动场背后的高层 '+k,base,angle)
  const windows=lamps.fork('山城零星灯光',base,angle),scatter=rng(k*3131)
  b.group.scale.setScalar(scale)
  windows.group.scale.setScalar(scale)
  const salmon='#f29878',cream='#ffe3c8',dark='#43393c',shale='#475562'
  const sill=7.73,top=h-3,dy=(top-sill)/n
  b.box(0,3.8,0,23.6,7.61,21.7,'#d59274','base')
  b.box(0,6.16,0,24.33,.66,22.44,dark,'grain')
  b.box(0,7.28,0,24.23,.57,22.52,shale)
  b.box(0,6.69,0,22.8,.59,22.14,'#536f4b')
  b.box(0,3.16,10.91,17.4,4.69,.18,'#e1a48a','base')
  for(const s of [-1,1]){
    b.panel(s*6.7,2.99,11.13,4.5,3.85,'#c9c4be','city-ledger',0,rectUV(.58,.3))
    b.box(s*10.66,3.05,10.9,.7,6,.7,cream)
  }
  if(k===1)roofGarden(b)
  b.box(0,(top+sill)/2,-1.1,18.5,top-sill,16.5,salmon)
  b.box(0,(top+sill)/2,-4.11,23.24,top-sill,8.43,'#c98061')
  for(const s of [-1,1]){
    b.panel(s*10.34,(top+sill)/2,.16,2.6,top-sill,'#e7c9ad','city-grid',0,rectUV(.33,n/4))
    b.panel(s*11.719,(top+sill)/2,-4.12,6.69,top-sill,'#f0c29d','city-ledger',s*PI/2,rectUV(.74,n/4))
    b.panel(s*9.31,(top+sill)/2,3.58,6.95,top-sill,'#ebc6af','city-row',s*PI/2,rectUV(.73,n/4))
    b.panel(s*6.58,(top+sill)/2,7.24,5.47,top-sill,'#e0bb9e','city-ledger',0,rectUV(.72,n/4))
    for(const [dx,dz,w,ink] of [[11.54,.44,.67,cream],[9.44,.01,.64,salmon],[8.58,7.31,1.03,salmon],[4.42,7.53,.77,cream],[3.46,9.52,.63,cream]]){
      b.box(s*dx,(h+sill)/2,dz,w,h-sill,.94,ink)
    }
    b.box(s*9.15,h-1.9,-.8,4.86,1.26,15.7,cream)
    b.box(s*9.75,h-1.12,-.8,4.16,.38,15.35,shale)
  }
  // The sunlit rounded balconies are wider than the windows beside
  // them. A darker return, a light cap and an offset fin separate the
  // two silhouettes. Depth, storey count and hidden faces are estimates.
  const width=k===1?1.67:k===2?1.215:1
  const arc=(t,rad,Y)=>[Math.sin(t)*rad*width,Y,6.93+Math.cos(t)*rad]
  const count=k===1?14:10
  if(k!==3){
    const left=k===1?-16.679:-12.371,edge=k===1?8.521:6.953
    const inner=k===1?-9.4:-8.058
    const len=inner-left,mid=(left+inner)*.5
    const crown=k===1?h+1.897:h+1.003
    b.box(mid,(top+sill)*.5,1.274,len+.136,top-sill,11.502,'#c67859')
    b.panel(mid,(top+sill)*.5,7.043,len-.15,top-sill,'#fac298','city-ledger',0,rectUV(.654,n/4))
    b.box(left,(crown+sill)/2,edge-.569,.736,crown-sill,1.4,'#fff6e5')
    b.box(left+.598,(crown+sill)/2,edge-.837,.548,crown-sill,1.22,'#896754')
    b.box(left+1.533,(top+sill)/2,edge-2.133,1.639,top-sill,3.566,'#fd8b56')
    b.box(mid,crown-.473,edge-.109,len+1.559,.356,.984,'#393e40')
    b.box(mid,crown-.191,edge-.114,len+2.629,.273,1.146,'#b1b9b5')
    b.box(mid,top+.057,7.36,len+.469,.622,.535,'#5f524d')
    if(k===1){
      b.box(left-1.983,(top+sill)*.5-3.38,1.134,3.925,top-sill-6.76,8.567,'#de6748')
      b.box(left-3.198,(top+sill)*.5-3.42,5.419,.483,top-sill-6.84,.367,'#a05238')
      b.box(6.775,h-.853,8.241,.576,4.542,.761,'#504138')
      b.box(6.775,h+1.358,8.243,1.199,.354,1.897,'#394656')
    }
  }
  for(let i=0;i<count;i++){
    const a=(i/count-.5)*PI,d=((i+1)/count-.5)*PI
    const A=arc(a,4.12,sill),C=arc(d,4.12,sill)
    b.quad(A,C,arc(d,4.12,top),arc(a,4.12,top),k===3?'#e4c6a5':'#cec1b2','city-ledger',rectUV(.207,n/4,i*.207,0))
    if(i%2===0){
      const [x,y,z]=arc(a,4.29,sill)
      b.box(x,(top+sill)/2,z,.27,top-sill,.27,cream)
    }
    for(let j=0;j<=n;j++){
      const y=sill+dy*j,t=j===n
      b.quad(arc(a,4.59,y-.423),arc(d,4.59,y-.423),arc(d,4.59,y+.11),arc(a,4.59,y+.11),t?shale:cream)
      if(k!==3&&!b.palette.low){
        b.quad(arc(a,4.22,y-.847),arc(d,4.22,y-.847),arc(d,4.22,y-.437),arc(a,4.22,y-.437),dark)
      }
      b.quad(arc(a,4.58,y+.061),arc(d,4.58,y+.061),arc(d,4.06,y+.061),arc(a,4.06,y+.061),dark)
    }
    for(let k=0;k<2;k++){
      const y=top+1.97+k*.36
      b.quad(arc(a,4.96,y),arc(d,4.96,y),arc(d,4.96,y+.39),arc(a,4.96,y+.39),k?shale:'#9c5e42')
    }
  }
  for(let i=0;i<n;i++){
    const y=sill+(i+.61)*dy
    for(const side of [-1,1]){
      if(scatter()>.84){
        const left=side*(5.74+scatter(0,.83))
        const colour=i%2===0?'#f9a45d':'#fff3cc'
        windows.panel(left,y,7.32,.712,.89,colour,'paint')
        windows.panel(left+.74,y,7.32,.647,.85,shade(colour,.57),'paint')
      }
    }
  }
  b.box(0,top+.64,0,13.92,1.37,13.75,dark)
  b.box(0,h-1,0,14.2,.35,13.88,shale)
  b.box(0,h-1.85,7.19,7.99,2.13,.66,dark)
  for(let i=0;i<n;i++){
    const y=sill+i*dy
    for(const s of [-1,1]){
      b.box(s*6.81,y,7.318,4.42,.253,.536,cream)
      b.box(s*10.52,y,.41,2.56,.29,.55,cream)
      if(i%3===0)b.box(s*8.67,y+.68,7.9,1.23,1.19,.68,'#cec2af')
    }
  }
}
export function cityWest(root){
  // Exterior silhouette after the school sports photograph. Distant volume spacing is invented.
  const lamps=root.fork('山城夜灯')
  lamps.group.visible=false
  roundedTower(root,-118.21,-226.61,101.98,30,1.09,1,lamps,1.14)
  roundedTower(root,-147.25,-206.26,84.94,25,1.26,2,lamps,1.34)
  roundedTower(root,-130.762,-240.337,114.16,33,1.117,3,lamps)
  const b=root.fork('层层楼影')
  // Move the three invented middle blocks along the sports photograph's
  // sight lines. They must not break the swathe of sky over the gate.
  const scale=.821
  const near=root.fork('远坡 · 中景',[field.x,high+field.y,field.z].map(x=>x*(1-scale)))
  near.group.scale.setScalar(scale)
  for(const [i,v] of [
    [-108,-267,19,20,58,'#ddceb3','row'],[-86,-276,15,22,58,'#b9b7b1','row'],
    [-75,-284,16,23,63,'#cec6b1','grid'],[-57,-265,24,28,50.9,'#ddccb3','row'],
    [-42,-279,21,19,54.47,'#9baeb0','grid'],[-21,-284,17,22,41.1,'#b9bfbc','grid'],
    [-126,-289,15,18,52,'#dfd2c0','row']
  ].entries())highRise(i>=3&&i<=5?near:b,...v,-4,18,i*11+57)
  return lamps.group
}
