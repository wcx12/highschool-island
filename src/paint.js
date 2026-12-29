import * as T from 'three'
import {clamp,rng,TAU} from './math.js'

export function canvasTexture(width,height,paint,repeat=false) {
  const c=document.createElement('canvas')
  c.width=width;c.height=height
  const g=c.getContext('2d')
  paint(g,width,height)
  const map=new T.CanvasTexture(c)
  map.colorSpace=T.SRGBColorSpace
  if(repeat)map.wrapS=map.wrapT=T.RepeatWrapping
  map.anisotropy=4
  return map
}

function grain(g,w,h,amplitude,seed=6) {
  const pick=rng(seed),img=g.getImageData(0,0,w,h),d=img.data
  for(let n=0;n<d.length;n+=4) {
    const v=pick(-amplitude,amplitude)+pick(-amplitude*.35,amplitude*.35)
    d[n]+=v;d[n+1]+=v;d[n+2]+=v
  }
  g.putImageData(img,0,0)
}

// Neutral-valued colour maps take their final stone or paving colours from vertex tints.
export function stoneTex({cols=5,rows=5,stagger=0,seam=1.6,noise=7,shift=7,wash=3,pore=.004,size=512,seed=67}={}) {
  return canvasTexture(size,size,(g,w,h)=>{
    const r=rng(seed)
    const u=w/cols,v=h/rows
    g.fillStyle='#e9e8e6';g.fillRect(0,0,w,h)
    for(let j=0;j<rows;j++) for(let i=-1;i<cols;i++){
      const x=(i+(j%2)*stagger)*u,y=j*v
      const k=245+r(-shift,shift)
      const m=r(-wash,wash)
      const grey=(value,hot)=>'rgb('+[value+hot,value,value-hot*.8].join(',')+')'
      const grad=g.createLinearGradient(x,y,x+u,y+v)
      grad.addColorStop(0,grey(k+4,m));grad.addColorStop(1,grey(k-2,m))
      g.fillStyle=grad;g.fillRect(x-.3,y-.3,u+.6,v+.6)
      if(seam>0){
        g.fillStyle='rgba(40,32,21,.42)'
        g.fillRect(x,y,u,seam);g.fillRect(x,y,seam,v)
        g.fillStyle='rgba(95,82,59,.12)'
        g.fillRect(x,y+seam,u,seam*.55);g.fillRect(x+seam,y,seam*.4,v)
        g.fillStyle='rgba(255,255,248,.78)'
        g.fillRect(x+.3,y+v-seam*.73,u,seam*.73);g.fillRect(x+u-seam*.7,y,seam*.7,v)
      }
    }
    for(let i=0;i<w*h*pore;i++){
      const a=r(0,.17)
      g.fillStyle='rgba(70,63,55,'+a+')';g.fillRect(r(0,w),r(0,h),r(.5,3.1),r(.3,1.8))
    }
    grain(g,w,h,noise)
  },true)
}
// Cracked lime and the dark green, knotted bark at the first fork share one
// seamless scale. The texture is generated from a seed and repeats around the
// actual flutes of the tree. The lower, whitewashed part is tinted separately.
export function oldBark(low=false){
  const side=low?256:512
  return canvasTexture(side,side,(g,w,h)=>{
    g.scale(w/512,h/512)
    const r=rng(59373)
    g.fillStyle='#cdc8b5'
    g.fillRect(0,0,512,512)
    for(let j=0;j<77;j++){
      const x=r(-16,528),y=r(-70,490),dx=r(-18,18),dy=r(60,280)
      const width=r(5,22)
      for(const [off,ink] of [[-2,'#fff5cb7d'],[2,'#36241f72'],[0,'#6e665052']]){
        g.strokeStyle=ink;g.lineWidth=width*.61;g.beginPath()
        g.moveTo(x+off,y);g.bezierCurveTo(x+off+dx,y+dy*.29,x+off-dx,y+dy*.84,x+off,y+dy);g.stroke()
      }
    }
    for(let j=0;j<105;j++){
      const x=r(-50,550),y=r(-10,522),a=r(.3,1)
      g.fillStyle=['#6d7f3764','#797a4851','#2934226b','#ebe4b552','#33241784'][j%5]
      for(let i=0;i<23;i++){
        g.beginPath()
        g.ellipse(x+r(-16,16)*a,y+r(-23,23)*a,r(1.3,11)*a,r(2,19)*a,r(-.66,.66),0,TAU)
        g.fill()
      }
    }
    for(let j=0;j<1240;j++){
      const x=r(0,512),y=r(-51,521),l=r(4,76),a=r(-5.5,5.5)
      g.lineWidth=r(.7,3)
      g.strokeStyle=['#44393366','#fff8db8c','#ffe4c060','#15172166'][j%4]
      g.beginPath();g.moveTo(x,y);g.lineTo(x+a,y+l*.55);g.lineTo(x+a*.54,y+l)
      g.stroke()
    }
    // Irregular cracks and lifted scales run across the vertical folds.
    // Wrap each small island around the cylinder at both texture seams.
    for(let j=0;j<595;j++){
      const x=r(0,512),y=r(0,512),a=r(2,13),s=r(.79,2.37)
      const n=Math.floor(r(6,11)),edges=[]
      for(let i=0;i<n;i++){
        const t=TAU*i/n,q=a*r(.63,1.22)
        edges.push([q*Math.cos(t),q*s*Math.sin(t)])
      }
      g.fillStyle=['#68645751','#eae9da70','#d5d5c668','#38482748','#161b144f','#ebebcd53'][j%6]
      const weight=r(.5,2.5)
      for(const u of [x,x<18?x+512:x-512])for(const v of [y,y<38?y+512:y-512]){
        if(u< -18||u>530||v< -38||v>550)continue
        g.beginPath()
        for(const [dx,dy]of edges)g.lineTo(u+dx,v+dy)
        g.closePath();g.fill()
        g.strokeStyle='#251e1b51';g.lineWidth=.65;g.stroke()
        g.beginPath()
        for(const [dx,dy]of edges.slice(2,5))g.lineTo(u+dx,v+dy)
        g.strokeStyle='#ffffeedb';g.lineWidth=weight;g.stroke()
        g.beginPath()
        for(const [dx,dy]of edges.slice(-4))g.lineTo(u+dx,v+dy)
        g.strokeStyle=j%3?'#2e2920a5':'#212a1965';g.lineWidth=weight*.87;g.stroke()
      }
    }
    grain(g,w,h,41,23496)
  },true)
}
function barkTex(){
  return canvasTexture(256,512,(g,w,h)=>{
    const r=rng(212)
    g.fillStyle='#d9d5c9';g.fillRect(0,0,w,h)
    for(let k=0;k<840;k++){
      const x=r(0,w),y=r(-100,h),d=r(6,170),s=r(-6,6)
      g.strokeStyle=r()>.38?'rgba(59,49,37,.25)':'rgba(255,254,248,.26)'
      g.lineWidth=r(.5,5)
      g.beginPath();g.moveTo(x,y)
      g.bezierCurveTo(x+s,y+d/3,x-s*2,y+d*.7,x+s,y+d);g.stroke()
    }
    for(let i=0;i<110;i++){
      g.fillStyle=i%3?'rgba(154,160,108,.24)':'rgba(231,224,190,.45)'
      g.beginPath();g.ellipse(r(0,w),r(0,h),r(1,6),r(2,9),r(-.5,.5),0,TAU);g.fill()
    }
    grain(g,w,h,21)
  },true)
}
function shadowTex(rect) {
  return canvasTexture(128,128,(g,w,h)=>{
    const img=g.getImageData(0,0,w,h)
    for(let y=0;y<h;y++)for(let x=0;x<w;x++){
      const a=Math.abs(x-63.5)/64,b=Math.abs(y-63.5)/64
      const d=rect?Math.pow(a**6+b**6,1/6):Math.hypot(a,b)
      const alpha=clamp(1-d*d)
      const at=4*(y*w+x)
      img.data[at]=16;img.data[at+1]=20;img.data[at+2]=29
      img.data[at+3]=Math.round(131*alpha**(rect?1.4:2.35))
    }
    g.putImageData(img,0,0)
  })
}
function reflectionTex(){
  return canvasTexture(256,256,(g,w,h)=>{
    const grad=g.createLinearGradient(0,0,0,h)
    grad.addColorStop(0,'#8aa7ba');grad.addColorStop(.6,'#cfddd5')
    grad.addColorStop(.67,'#acb7af');grad.addColorStop(1,'#646a66')
    g.fillStyle=grad;g.fillRect(0,0,w,h)
    const r=rng(5542)
    for(let i=0;i<35;i++){
      const x=r(0,w),m=r(8,50)
      g.fillStyle='rgba(255,255,255,'+r(.01,.13)+')'
      g.beginPath();g.moveTo(x,h);g.lineTo(x+m,h);g.lineTo(x+m+40,0);g.lineTo(x+40,0);g.fill()
    }
    for(let i=0;i<40;i++){
      g.fillStyle='rgba(30,46,41,.17)'
      g.fillRect(r(-20,w),r(h*.45,h*.82),r(6,21),h)
    }
  })
}
export class Palette {
  constructor(low=false){
    this.low=low
    this.store=new Map()
    this.metric=new Set()
    this.maps=new Set()
    this.lit=[]
    this.make()
  }
  define(id,mat,extra={}){
    mat.name=id
    Object.assign(mat.userData,extra)
    if(mat.map)this.maps.add(mat.map)
    this.store.set(id,mat)
    return id
  }
  get(id='plain'){
    const mat=this.store.get(id)
    if(!mat)throw new Error('Unknown surface '+id)
    return mat
  }
  isMetric(id){return this.metric.has(id)}
  tile(id,map,u,v,config={}){
    map.repeat.set(1/u,1/v)
    this.metric.add(id)
    const params={map,vertexColors:true,...config}
    const mat=this.low?new T.MeshLambertMaterial(params):new T.MeshStandardMaterial({...params,roughness:.88})
    return this.define(id,mat)
  }
  make(){
    this.define('plain',new T.MeshLambertMaterial({vertexColors:true}))
    this.define('both',new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
    this.define('paint',new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide}),{casts:false})
    this.define('metal',new T.MeshStandardMaterial({vertexColors:true,roughness:.39,metalness:.19}))
    this.define('window',new T.MeshStandardMaterial({vertexColors:true,map:reflectionTex(),roughness:.27,metalness:.12,emissive:0x17232d}),{casts:false})
    this.define('ceramic',new T.MeshStandardMaterial({vertexColors:true,roughness:.44,metalness:.04}))
    this.define('lantern',new T.MeshLambertMaterial({vertexColors:true,emissive:0x99774b}),{casts:false})
    this.define('raised',new T.MeshStandardMaterial({vertexColors:true,metalness:.13,roughness:.46}))
    this.tile('grain',stoneTex({seam:0,shift:2,noise:11,pore:.012}),3.2,3.2)
    this.tile('stone',stoneTex({cols:4,rows:6,seam:1.5,noise:8,shift:6}),4.7,3.84)
    this.tile('base',stoneTex({cols:4,rows:5,seam:1.9,noise:15,stagger:.5,shift:11}),3.6,2.75)
    this.tile('paver',stoneTex({cols:7,rows:8,seam:1.6,noise:11,shift:11,pore:.012,size:1024}),7.7,6.4)
    this.tile('bark',barkTex(),1,1.9)
    for(let rect of [false,true]){
      this.define(rect?'contactBox':'contact',new T.MeshBasicMaterial({
        map:shadowTex(rect),vertexColors:true,transparent:true,depthWrite:false,
        polygonOffset:true,polygonOffsetUnits:-2,polygonOffsetFactor:-1
      }),{casts:false,receives:false,order:2})
    }
  }
  illustration(id,width,height,paint,{bright=false,transparent=false,casts=false,double=false,cut=.32,rough=.74}={}){
    if(this.store.has(id))return id
    const tex=canvasTexture(width,height,paint)
    const opts={map:tex,vertexColors:true,alphaTest:cut,transparent,depthWrite:!transparent,side:double?T.DoubleSide:T.FrontSide}
    const mat=bright?new T.MeshBasicMaterial(opts):new T.MeshStandardMaterial({...opts,roughness:rough})
    return this.define(id,mat,{casts})
  }
  // Canvas text is generated with local system fonts. No webfonts or remote imagery.
  label(text,{ink='#362923',paper='',orientation='horizontal',style='brush',spacing=.12,edge='',weight=700,shadow=false,bright=false}={}){
    const id=['text',text,ink,paper,orientation,style,spacing,edge,weight,shadow,bright].join(':')
    if(this.store.has(id))return id
    const vertical=orientation==='vertical',n=[...text].length
    const size=Math.min(192,Math.floor(2048/(n*(1+spacing))))
    const len=Math.ceil((n*(1+spacing)+.06)*size),cross=Math.round(1.22*size)
    const font={brush:'STXingkai, 华文行楷, KaiTi, STKaiti, 楷体, serif',kai:'KaiTi, 楷体, STKaiti, serif',song:'SimSun, 宋体, serif',sans:'"Microsoft YaHei", "PingFang SC", sans-serif'}[style]||style
    return this.illustration(id,vertical?cross:len,vertical?len:cross,(g,w,h)=>{
      if(paper){g.fillStyle=paper;g.fillRect(0,0,w,h)}
      g.textAlign='center';g.textBaseline='middle';g.font=weight+' '+size+'px '+font
      if(shadow){g.shadowColor='rgba(25,16,11,.82)';g.shadowOffsetX=size*.026;g.shadowOffsetY=size*.07;g.shadowBlur=size*.022}
      g.fillStyle=ink
      if(edge){g.strokeStyle=edge;g.lineJoin='round';g.lineWidth=Math.max(2,size*.038)}
      ;[...text].forEach((ch,i)=>{
        const p=(i+.5)*size*(1+spacing)+size*.03
        const x=vertical?w/2:p,y=(vertical?p:h/2)+size*.049
        if(edge)g.strokeText(ch,x,y)
        g.fillText(ch,x,y)
      })
    },{bright,cut:.225})
  }
  dispose(){
    for(const mat of this.store.values())mat.dispose()
    for(const map of this.maps)map.dispose()
  }
}
