import {MeshBasicMaterial,MeshLambertMaterial,DoubleSide} from 'three'
import {canvasTexture} from './paint.js'
import {rng} from './math.js'

// An invented skyline, cloud wash and tree silhouettes for five rows of
// panes. The upper half of the same texture catches the chalkier autumn sky.
// Every hinged pane can turn away from its neighbour without a new texture.
export function bayUV(i,j,left=0,right=1,bottom=0,top=1){
  const u=t=>(i+3+.034+t*.932)/6,v=t=>(j+1.044+t*.912)/10
  return [u(left),v(bottom),u(right),v(bottom),u(right),v(top),u(left),v(top)]
}
function atlas(g,size){
  const random=rng(5110)
  g.scale(size/768,size/768)
  function gradient(y,a,b){
    const wash=g.createLinearGradient(0,y,0,y+96)
    wash.addColorStop(0,a);wash.addColorStop(1,b)
    g.fillStyle=wash;g.fillRect(0,y,768,96)
  }
  function bloom(x,y,w,h,c,r=0){
    g.fillStyle=c;g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);g.fill()
  }
  function roof(x,y,w,h,dx,color){
    g.save();g.translate(x,y);g.transform(1,dx,.049,1,0,0)
    g.fillStyle=color;g.fillRect(0,0,w,h)
    for(let n=7;n<h;n+=12){
      g.fillStyle='rgba(249,254,255,.12)';g.fillRect(0,n-5,w,2)
      for(let a=3;a<w-7;a+=9){
        g.fillStyle='rgba(11,17,20,'+random(.13,.46)+')';g.fillRect(a,n,6,6)
      }
    }
    g.restore()
  }
  function sprays(x,y,r,light){
    const base=light?'rgba(127,145,141,.59)':'rgba(24,28,26,.82)'
    for(let k=0;k<27;k++){
      const a=random(0,6.283),t=r*random(.38,1),X=x+t*Math.cos(a),Y=y+t*Math.sin(a)
      g.strokeStyle=base;g.lineWidth=random(.58,2.12)
      g.beginPath();g.moveTo(x,y+r*.73);g.lineTo(X,Y);g.stroke()
      for(let j=0;j<9;j++){
        const color=light&&j%4===0?'rgba(181,186,161,.28)':j%4===0?'rgba(57,64,56,.5)':base
        bloom(X+random(-9,9),Y+random(-7,7),random(1,4),random(1,7),color,random(0,3.14))
      }
    }
  }
  for(const side of [0,1]){
    const Y=side?0:480
    g.save();g.translate(0,Y)
    gradient(0,side?'#547688':'#23517f',side?'#c6cfc6':'#76ace3')
    gradient(96,side?'#527479':'#244a68',side?'#d5deda':'#a3c9dc')
    gradient(192,side?'#245355':'#356889',side?'#8a9f89':'#b0c5c5')
    gradient(288,side?'#322828':'#466e89',side?'#2c2a23':'#c5edf0')
    for(let j=0;j<4;j++){
      const y=j*96
      g.save();g.beginPath();g.rect(0,y,768,96);g.clip()
      const wash=g.createLinearGradient(0,y,768,y)
      wash.addColorStop(0,side?'rgba(255,255,255,.57)':'rgba(207,240,251,.436)')
      wash.addColorStop(.42,side?'rgba(167,198,210,.07)':'rgba(149,198,231,.147)')
      wash.addColorStop(1,side?'rgba(22,26,23,.61)':'rgba(12,47,79,.78)')
      g.fillStyle=wash;g.fillRect(0,y,768,96)
      if(!side){
        if(j<3){
          roof(148,y+7,116,126,.28,'#475968')
          roof(241,y+32,122,88,.42,'#314a61')
          roof(319,y+75,35,64,.23,'#596773')
          if(j===1)sprays(766,y+116,55,false)
        }else{
          roof(226,y+1,118,126,.21,'#535c64')
          roof(302,y+45,132,88,-.157,'#272526')
          for(const [x,v,r]of [[16,57,92],[71,72,83],[158,31,97],[191,12,63],[211,77,69],[304,120,71],
            [387,63,43],[486,106,49],[556,46,56],[613,66,71],[710,63,81],[756,27,51]])sprays(x,y+v,r,false)
        }
      }else if(j<2){
        for(const [x,v,r]of [[351,84,38],[470,102,77],[621,43,79],[732,76,77]])sprays(x+j*12,y+v,r,true)
      }else{
        roof(223,y+57,166,112,-.05,'#223632')
        if(j===3){g.fillStyle='#27251e';g.fillRect(0,y,768,96)}
        for(let x=4;x<=768;x+=75)sprays(x,y+random(81,126),random(26,62),j===2&&x>148)
      }
      if(j===0&&side)roof(312,y+19,181,112,-.029,'#47554f')
      for(let k=0;k<116;k++){
        g.fillStyle='rgba(209,225,224,'+random(.012,.046)+')'
        g.fillRect(random(0,762),y,random(.7,6),96)
      }
      g.restore()
    }
    // The lowest glass looks into the shaded paving under the portico.
    // A continuous band across all six bays keeps the reflected ground level.
    g.save();g.beginPath();g.rect(0,384,768,96);g.clip()
    gradient(384,side?'#211b14':'#383d3c','#161514')
    roof(30,395,108,98,-.06,'#10100d')
    roof(161,396,145,88,-.05,'#242824')
    roof(331,395,221,67,.022,'#191b18')
    for(let x=0;x<796;x+=64)sprays(x,399+random(-7,3),random(13,28),false)
    g.fillStyle='#433831';g.fillRect(0,429,768,4)
    g.fillStyle='#302724';g.fillRect(0,433,768,6)
    g.fillStyle='#423d3e';g.fillRect(0,439,768,10)
    g.fillStyle='#55504e';g.fillRect(0,449,768,3)
    g.fillStyle='#73716c';g.fillRect(0,452,768,26)
    for(let i=0;i<42;i++){
      g.fillStyle='rgba(26,26,23,'+random(.12,.76)+')'
      g.fillRect(random(-12,760),384,random(.9,15),96)
    }
    g.restore()
    g.restore()
  }
}
export function defineBookGlass(palette){
  // A single falloff for the bounced light on the five shafts and the
  // paving under them. Hidden in daylight, with no extra point lights.
  const wash=canvasTexture(96,96,(g,size)=>{
    const m=size/2
    const spot=g.createRadialGradient(m,m,0,m,m,m)
    for(const [r,a] of [[0,1],[.17,.87],[.45,.46],[.71,.158],[.97,0],[1,0]]){
      spot.addColorStop(r,'rgba(255,250,231,'+a+')')
    }
    g.fillStyle=spot;g.fillRect(0,0,size,size)
  })
  palette.define('book-wash',new MeshBasicMaterial({
    map:wash,transparent:true,visible:false,depthWrite:false,vertexColors:true,
    polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1
  }),{casts:false,receives:false,order:2})
  const n=palette.low?384:768
  const map=canvasTexture(n,n*1.25,atlas)
  palette.define('book-glass',new MeshLambertMaterial({
    map,emissiveMap:map,emissive:0xa6b0bb,color:0xc7c4bb,side:DoubleSide,vertexColors:true
  }),{casts:false})
}

// Five foot shadows overlap the wider porch shadow. Combining their coverage
// in local space avoids rounding a translucent floor twice in multisampling.
export const shadeBed={width:27.18,depth:7.81,z:.125,material:'contactLibrary'}
export function porchShade(x,z,axis){
  function coverage(u,v){
    if(Math.abs(u)>=1||Math.abs(v)>=1)return 0
    const d=Math.cbrt(u**6+v**6)
    return Math.pow(Math.max(1-d,0),1.4)*131/255
  }
  const bed=coverage(x/(shadeBed.width/2),(z-shadeBed.z)/(shadeBed.depth/2))
  const pier=Math.max(-2,Math.min(2,Math.round(x/axis)))
  const foot=coverage((x-pier*axis)/1.59,(z+.187)/1.46)
  return 1-(1-bed)*(1-foot)
}
export function definePorchShade(palette,axis){
  const {width,depth,z,material}=shadeBed
  const map=canvasTexture(384,128,(g,w,h)=>{
    const img=g.createImageData(w,h)
    for(let j=0;j<h;j++)for(let i=0;i<w;i++){
      const a=porchShade(((i+.5)/w-.5)*width,z+((j+.5)/h-.5)*depth,axis)
      const k=4*(i+j*w)
      img.data[k]=16;img.data[k+1]=20;img.data[k+2]=29
      img.data[k+3]=Math.round(a*255)
    }
    g.putImageData(img,0,0)
  })
  map.anisotropy=1
  palette.define(material,new MeshBasicMaterial({map,transparent:true,depthWrite:false,vertexColors:true,
    polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1
  }),{casts:false,receives:false,order:2})
}

// Each pair is the left and right sash angle index, bottom row first.
const openings=[
  [[2,1],[0,3],[1,1],[2,2],[1,3],[0,1]],
  [[2,2],[2,1],[1,3],[0,1],[1,2],[2,1]],
  [[3,2],[0,0],[0,0],[2,2],[0,2],[1,2]],
  [[1,3],[2,1],[2,2],[1,3],[1,1],[0,2]]
]
const angles=[0,.49,.84,1.166]
export function tilt(i,j,side){
  return angles[openings[j][i+3][side>0?1:0]]
}
export function windowBay(b,x,y,z,w,h,i,j,iron){
  const left=x-w/2
  const mid=z-.053
  const face=z+.004
  const c=y+h/2
  const pewter='#4b4239'
  const a=.494,d=h-.547,m=(d+a)/2
  const u=left+.052
  const L=w*.282-.072
  const ink=j===0?['#4f4b41','#6e6241','#f9e8c8','#fbfaf6','#b1a290','#9a8c7b'][i+3]:'#fafaf9'
  const slice=(l,r,s,t)=>{
    b.panel(x+w*((l+r)/2-.5),y+(s+t)/2,mid,w*(r-l),t-s,ink,'book-glass',0,bayUV(i,j,l,r,s/h,t/h))
  }
  slice(0,1,0,a)
  slice(.282,.718,a,d)
  slice(0,1,d,h)
  for(const dx of [-.486,-.218,.218,.486]){
    b.box(x+dx*w,c,face,.072,h,.088,Math.abs(dx)>.35?pewter:iron,'metal')
  }
  for(const dy of [.047,a,d,h-.065]){
    b.box(x,y+dy,face,w-.073,.077,.099,dy===d?'#141213':iron,'metal')
  }
  for(const sign of [-1,1]){
    const turn=tilt(i,j,sign)
    const lo=sign>0?.718:0,hi=sign>0?1:.282
    if(!turn){slice(lo,hi,a,d);continue}
    b.panel(x+sign*w*.359,y+m,mid-.069,.282*w,d-a,'#282b2b','window')
    const x0=x+sign*(x-u),z0=face+.043
    const x1=x0-sign*Math.cos(turn)*L,z1=z0+Math.sin(turn)*L
    const midX=(x0+x1)/2,midZ=(z0+z1)/2
    const angle=sign*turn
    const interval=sign<0?[.01,.278]:[.722,.99]
    b.panel(midX,y+m,midZ,L,d-a,j===0?'#8f7759':'#b1c6ce','book-glass',angle,bayUV(i,j,...interval,a/h,d/h))
    for(const t of [a,d])b.beam([x0,y+t,z0],[x1,y+t,z1],.073,.076,iron,'metal')
    b.box(x1,y+m,z1,.075,d-a,.089,pewter,'metal')
  }
}
