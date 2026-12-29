import {Batch,shade,blend} from './mesh.js'
import {TAU,rng,unit} from './math.js'
import {foot,angle} from './district.js'
import study from './study.json' with {type:'json'}
import {albumSetting} from './lantern-setting.js'

// Positions are in the local frame of the shared masonry. Only the four
// silhouettes are photographed. Their depth and the cords are estimates.
export const suspensions=[
  [-3.541,6.883,-1.01],[-1.282,6.863,-1.075],[.921,6.838,-1.075],[3.15,6.827,-1.01]
]
const radius=.896,cap=.273,height=.49
export const silkRadius=radius
export const silkHeight=height
const top=study.gate.dim.lintel
const tassel='#b08631'

function lamp(b,[x,y,z],j){
  const low=b.palette.low
  const gold='#ffc341',brass='#965321'
  b.post(x,z,y+.564,top-y-.56,.024,'#863526','plain',7)
  b.post(x,z,y+.458,.119,cap,brass,'metal',18,cap*.825)
  b.post(x,z,y+.475,.047,cap+.004,gold,'plain',18)
  b.post(x,z,y-.559,.104,cap*.926,'#c46f23','metal',18,cap*1.054)
  b.post(x,z,y-.565,.044,cap,gold,'plain',18)
  // Latitude rings follow a squat silk surface. A scalloped perimeter catches
  // highlights where the cloth is stretched over the bamboo strips.
  const profile=[[-1,.318],[-.864,.637],[-.641,.838],[-.364,.969],
    [0,1],[.358,.959],[.644,.848],[.876,.611],[1,.318]]
  const ribs=low?12:16,n=ribs*4
  const point=(u,v)=>{
    const a=TAU*u/n+.049*j,s=Math.sin(a),c=Math.cos(a)
    const [h,r]=profile[v],depth=radius*r*(u%4===0?.969:1)
    const norm=unit([s*r,h*1.51,c*r])
    const tint=(.883+.192*h-.16*h*h)*(u%4===0?.73:1)
    return {p:[x+s*depth,y+h*height,z+c*depth],normal:norm,tint}
  }
  const ring=Array.from({length:n},(_,i)=>profile.map((_,k)=>point(i,k)))
  for(let i=0;i<n;i++)for(let k=1;k<profile.length;k++){
    const u=ring[i],v=ring[(i+1)%n]
    const faces=[u[k-1],v[k-1],v[k],u[k]]
    const color=blend('#930b11','#f22e32',k*.125)
    b.quad(...faces.map(q=>q.p),color,'plain',null,faces.map(q=>q.normal),faces.map(q=>q.tint))
  }
  b.post(x,z,y-1.066,.53,.151,'#b07628','plain',18,.133)
  const random=rng(31993+j)
  for(let i=0;i<(low?12:27);i++){
    const phi=TAU*i/(low?12:27),s=Math.sin(phi),c=Math.cos(phi)
    const length=random(.498,.59),spread=random(.145,.178)
    b.tube([x+s*.119,y-.553,z+c*.119],[x+s*spread,y-.553-length,z+c*spread],.027,.017,
      shade(tassel,random(.77,1.29)),'plain',4)
  }
  b.post(x,z,y-.728,.043,.163,'#dfb14d','metal',16,.172)
}

export const banners=[
  {x:-9.238,z:1.784,yaw:-.071,w:1.886,h:7.29,words:'上学路过一场雨',side:-1},
  {x:9.246,z:2.105,yaw:-.155,w:1.79,h:7.34,words:'放学捎回一片晴',side:1}
]
function poem(b,sign){
  // The illustration, short lines and envelope are original island artwork.
  // No emblems, sponsors, contact information or lettering from a photograph.
  const {x,z,w,h,yaw,words,side}=sign
  const page=b.fork('灯下 · '+words,[x,0,z],yaw)
  const key=page.palette.illustration('after-rain-'+side,256,1024,(g,w,h)=>{
    const red=g.createLinearGradient(0,0,w,0)
    red.addColorStop(0,'#bf292a');red.addColorStop(.24,'#d43733')
    red.addColorStop(.72,'#e43a34');red.addColorStop(1,'#cd2930')
    g.fillStyle=red;g.fillRect(0,0,w,h)
    g.save();g.translate(w/2,141);g.rotate(-.27)
    g.fillStyle='#fff8e4';g.fillRect(-45,-25,90,52)
    g.strokeStyle='#de4037';g.lineWidth=4;g.beginPath()
    g.moveTo(-45,-25);g.lineTo(0,6);g.lineTo(45,-25);g.stroke()
    g.restore()
    g.strokeStyle='#ffe6bf';g.lineWidth=2.8
    for(const s of [-1,1]){
      g.beginPath()
      g.moveTo(128+s*62,264);g.lineTo(128+s*62,803);g.stroke()
      g.fillStyle='#ffdb83';g.fillRect(124+s*62,249,8,8);g.fillRect(124+s*62,810,8,8)
    }
    g.fillStyle='#ffecac';g.font='500 54px "KaiTi","SimSun",serif'
    g.textAlign='center';g.textBaseline='middle'
    for(const [i,letter] of [...words].entries())g.fillText(letter,128,305+76*i)
    for(let i=0;i<4;i++){
      g.beginPath()
      g.moveTo(52,918+12*i);g.bezierCurveTo(106,885+i*12,133,939+i*12,201,902+i*12);g.stroke()
    }
  })
  page.box(0,h/2,0,w,h,.445,'#bb1425')
  page.panel(0,h/2,.227,w,h,side>0?'#e3dbe7':'#f9f1ed',key)
  page.box(0,h+.022,0,w+.044,.041,.47,'#e83125')
  page.contact(0,0,0,w+1.7,1.05,.76,true)
  const r=rng(1834+side)
  const terracotta=['#254746','#486856','#276168','#254f54']
  for(let row=0;row<2;row++)for(let i=0;i<15;i++){
    const u=(i-7)*.233,v=.437+row*.236+r(-.022,.022)
    const place=[u,.352+r(-.028,.048)+(side<0?.115:-.064),v]
    page.post(u,v,0,place[1]-.045,.096,terracotta[i%4],'plain',8,.139)
    page.orb(...place,.184,.114,.18,'#233824','plain',6,4,.125)
    const n=b.palette.low?3:6
    for(let k=0;k<n;k++){
      const a=TAU*k/n,drift=r(.045,.145)
      const X=u+Math.cos(a)*drift,Z=v+Math.sin(a)*drift
      page.orb(X,place[1]+r(.058,.142),Z,.085,r(.071,.139),.095,
        r()<.42?'#e11e30':'#b41824','plain',5,3,.15)
    }
  }
  page.contact(0,0,.554,4.57,1.4,.92,true)
}
export function hangingLamps(b){
  for(const [j,p] of suspensions.entries())lamp(b,p,j)
  for(const banner of banners)poem(b,banner)
}

export function makeGateAlbum(scene,palette,palms){
  let study=null
  return {
    get active(){return study?.visible===true},
    get palms(){return palms.visible},
    display(value){
      if(value===this.active)return false
      if(value&&!study){
        const b=new Batch('校门 · 悬灯',scene,palette,foot,angle)
        hangingLamps(b)
        albumSetting(b)
        study=b.finish()
      }
      study.visible=value
      palms.visible=!value
      return true
    }
  }
}
