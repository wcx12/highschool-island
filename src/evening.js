import {rng} from './math.js'
import {shade,rectUV} from './mesh.js'

function lighting(palette){
  palette.illustration('night-curtain',384,192,(g,w,h)=>{
    const r=rng(718)
    // Closed curtains, frost and the irregular illuminated part of the pane.
    const wash=g.createLinearGradient(0,0,0,h)
    wash.addColorStop(0,'#9b9aab');wash.addColorStop(.17,'#ecebf3')
    wash.addColorStop(.48,'#ffffff');wash.addColorStop(1,'#9193a2')
    g.fillStyle=wash;g.fillRect(0,0,w,h)
    for(let j=0;j<w;j+=13){
      g.fillStyle='rgba(65,46,58,'+r(.12,.44)+')'
      g.fillRect(j,4,r(2.3,4.8),h-4)
      g.fillStyle='#fff9e392';g.fillRect(j+4.4,0,2.61,h)
    }
    g.fillStyle='#1d1d2dd6'
    for(const u of [0,w*.245,w*.49,w*.735])g.fillRect(u,0,4,h)
    g.fillStyle='#5f515966';g.fillRect(0,0,w,11)
    g.fillStyle='#fffefa';g.fillRect(w*.32,15,w*.277,5)
  },{bright:true,cut:0})
  palette.illustration('lit-plaster',256,128,(g,w,h)=>{
    let light=g.createRadialGradient(w*.686,12,7,w*.686,12,153)
    light.addColorStop(0,'#fffded');light.addColorStop(.29,'#efe7d8')
    light.addColorStop(.62,'#c7b8a0');light.addColorStop(1,'#796662')
    g.fillStyle=light;g.fillRect(0,0,w,h)
  },{bright:true})
  palette.illustration('ceiling-pool',256,128,(g,w,h)=>{
    let light=g.createRadialGradient(w*.73,h*.53,.5,w*.73,h*.53,174)
    light.addColorStop(0,'#ffffff');light.addColorStop(.087,'#faf3dc')
    light.addColorStop(.23,'#e5dbce');light.addColorStop(.71,'#968076')
    light.addColorStop(1,'#67595b')
    g.fillStyle=light;g.fillRect(0,0,w,h)
    g.fillStyle='rgba(71,50,37,.44)';g.fillRect(0,h-26,w,11)
    g.fillStyle='rgba(238,222,178,.51)';g.fillRect(0,h-14,w,8)
  },{bright:true})
}
// These lights share the existing window and balcony positions. Their stories,
// switching order and colour temperature have no relation to the present school.
function studyHour(b,cell){
  const {x,y,glass,pitch,ceiling,level:k,bay:i}=cell
  const bright=k===4&&i<=2
  const light=k!==3&&k!==5&&((k*9+i*7)%4===0||bright)
  const warmth=bright&&i!==0
  const wall=warmth?'#f8c167':bright?'#d9a769':light?'#b48e64':'#363341'
  const glow=warmth?'#ecdaaf':bright?'#a09ba1':light?'#dec7a1':'#605c6a'
  const strip=bright&&i===0?'#a79d7d':'#fffbf1'
  const H=ceiling-y-.48
  b.panel(x,y+H/2,-2.805,pitch-.37,H,wall,'lit-plaster')
  // The uppermost visible surface is the *underside* of the next floor slab.
  const top=ceiling-.458,l=x-pitch*.5+.285,r=x+pitch*.5-.285
  b.quad([l,top,-2.788],[r,top,-2.788],[r,top,.09],[l,top,.09],
    glow,'ceiling-pool',rectUV(1,1),[0,-1,0],[.71,1,.69,.47])
  const lx=x+pitch*.193
  for(const pos of [-.215,.24]){
    const u=x+pitch*pos
    b.box(u,top-.106,-1.26,.089,.212,2.754,shade(glow,.44),'paint')
    b.box(u+.034,top-.218,-1.26,.136,.026,2.757,shade(glow,.78),'paint')
  }
  if(light){
    b.box(lx,top-.197,-1.29,.767,.129,.237,shade(glow,.82),'paint')
    b.box(lx,top-.264,-1.29,.743,.029,.211,strip,'paint')
    b.box(lx,top-.244,-1.158,.713,.078,.04,strip,'paint')
  }
  const tone=k===3?'#cacadb':bright?'#fffbfc':'#fff0cb'
  for(const [index,[cx,cy,cz,w,h,door]] of glass.entries()){
    const pieces=w>4?3:door?2:1,N=w-.19
    for(let j=0;j<pieces;j++){
      const edges=k===4&&i===1?[0,.174,.446,1]:null
      const start=edges?edges[j]:j/pieces,end=edges?edges[j+1]:(j+1)/pieces
      const u=cx+((start+end)*.5-.5)*N
      let strength=light?.926:.532
      if(k===4){
        if(i===0)strength=index===0?.044:.91
        if(i===1)strength=j===0?.095:j===1?1.18:.005
        if(i===2)strength=j===0?1.15:.016
        if(i===3)strength=.931
      }else if(k===3&&i===1)strength=j<=1?.94:.045
      else if(!light&&((j+k+i+index)%3===0||k===3&&i===2&&j>0))strength=.019
      const reflector=k===4&&i===1&&j===2
      b.panel(u,cy+h*.5,cz+.08,N*(end-start)-.013,h-.172,reflector?[.496,.365,.114]:shade(tone,strength),reflector?'paint':'night-curtain',0,rectUV(1,1))
    }
  }
}
export function lightHall(root,windows){
  const layer=root.fork('晚自习灯影')
  lighting(root.palette)
  const r=rng(35031)
  for(const cell of windows){
    const {level:k,bay:i}=cell
    if(k===5||k===0||k<3&&(r()<.49||i>=4&&i<=6)||k===3&&i>3&&r()<.44)continue
    studyHour(layer,cell)
  }
  layer.group.visible=false
  return layer.group
}
