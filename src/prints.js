import {rng} from './math.js'
import {setPlate,SHOTS} from './plan.js'
import {icon} from './icons.js'

// Image contents are drawn here from scene data only. A snapshot does not
// have access to the journal, mailbox, saved schoolwork or anything in the HUD.
export function printSize(width,height,tier='high'){
  if(![width,height].every(x=>Number.isFinite(x)&&x>0))throw new Error('Invalid size')
  const edge=tier==='low'?1080:tier==='mid'?1536:1800
  const cap=tier==='low'?874800:tier==='mid'?1658880:2400000
  const scale=Math.min(edge/Math.max(width,height),Math.sqrt(cap/(width*height)))
  return [Math.max(1,Math.floor(width*scale+1e-6)),Math.max(1,Math.floor(height*scale+1e-6))]
}
export function caption(key,spot){
  if(!Object.hasOwn(SHOTS,key))return {title:spot||'放学路上',tag:'我的散步',imprint:'放 学',prefix:'walk'}
  const shot=SHOTS[key]
  let imprint=String(Object.keys(SHOTS).indexOf(key)+1).padStart(2,'0')
  let tag=shot.label,title=shot.title
  if(key==='leaves'){imprint='秋 光';tag='黄叶步道 · 校景习作';title='树影在书页上'}
  if(key==='festival'){imprint='2023';tag='九十周年 · 临时布景';title='校庆那天，菩提树下'}
  if(key==='xuai'){imprint='展 览';tag='勖艾广场 · 临时布景'}
  if(key==='lantern'){imprint='灯 影';tag='校门悬灯 · 临时布景'}
  if(key==='row'){imprint='树 隙';tag='梧桐大道 · 临时布景'}
  if(key==='drizzle'){imprint='雨 后';tag='至善楼 · 临时布景'}
  if(key==='zhengxin'){imprint='2019';tag='正心楼旧影 · 模型';title='翻到这一页'}
  return {title,tag,imprint,prefix:key}
}
const song='"Songti SC",SimSun,"Noto Serif CJK SC",serif'
const kai='KaiTi,STKaiti,"楷体",'+song
function surface(w,h){
  const c=document.createElement('canvas')
  c.width=w;c.height=h
  return c
}
function printSeal(g,x,y,u,label){
  g.save()
  g.translate(x,y);g.rotate(-.157);g.scale(u,u)
  g.lineWidth=3.4;g.strokeStyle=g.fillStyle='#a03827'
  g.lineCap='round';g.lineJoin='round'
  for(const r of [55,49]){
    g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke()
    g.lineWidth=1.3
  }
  for(const n of [-1,1]){
    g.beginPath();g.moveTo(38*n,-9);g.lineTo(44*n,-9);g.stroke()
  }
  g.font='700 20px '+kai;g.textAlign='center'
  g.fillText('黄花园',0,-9)
  g.beginPath();g.moveTo(-33,0);g.lineTo(33,0);g.stroke()
  g.font='bold 23px Georgia,'+kai
  g.fillText(label,0,25,71)
  g.restore()
}
export function paperSize(width){
  return {inset:Math.round(width*.034),foot:Math.round(width*.158)}
}
function frame(image,meta){
  const w=image.width,h=image.height,{inset,foot}=paperSize(w)
  const sheet=surface(w+2*inset,h+inset+foot),g=sheet.getContext('2d')
  const tone=g.createLinearGradient(0,0,sheet.width,sheet.height)
  tone.addColorStop(0,'#fffdf6');tone.addColorStop(1,'#f6f1df')
  g.fillStyle=tone;g.fillRect(0,0,sheet.width,sheet.height)
  const pick=rng(1019)
  for(let i=0;i<w*6;i++){
    g.fillStyle=i%3?'#77663112':'#fffef9b0'
    g.fillRect(pick(0,sheet.width),pick(0,sheet.height),pick(.5,2.4),pick(.3,1.3))
  }
  g.drawImage(image,inset,inset)
  g.strokeStyle='#30251840';g.lineWidth=Math.max(1,w/1230)
  g.strokeRect(inset,inset,w,h)
  g.save()
  g.translate(inset,inset+h);g.scale(w/1200,w/1200)
  g.fillStyle='#153933';g.font='600 57px '+kai
  g.fillText(meta.title,1,85,925)
  g.fillStyle='#51695d';g.font='500 29px '+song
  g.fillText('高中岛    /    '+meta.tag+'    ·    三维取景',3,144,945)
  printSeal(g,1108,87,1.21,meta.imprint)
  g.restore()
  return sheet
}

export function takePicture({renderer,camera,tier,key,draw}){
  const previous=camera.clone(),ratio=renderer.getPixelRatio()
  const viewport=renderer.getSize({set:(width,height)=>({width,height})})
  const size=SHOTS[key]?.camera||viewport
  const [w,h]=printSize(size.width,size.height,tier)
  const picture=surface(w,h)
  try{
    renderer.setDrawingBufferSize(w,h,1)
    if(SHOTS[key])setPlate(camera,SHOTS[key],w,h)
    draw(true)
    // Capture in the drawing task. The WebGL buffer is not retained after it.
    picture.getContext('2d',{alpha:false}).drawImage(renderer.domElement,0,0)
    if(renderer.getContext().isContextLost())throw new Error('Interrupted snapshot')
    return picture
  }finally{
    camera.copy(previous)
    renderer.setDrawingBufferSize(viewport.width,viewport.height,ratio)
    draw()
  }
}
function encode(canvas){
  return new Promise((resolve,reject)=>{
    canvas.toBlob(file=>file?resolve(file):reject(new Error('Unable to encode image')),'image/png')
  })
}

export function darkroom({paper,shot,meta,button,close}){
  const section=document.createElement('div')
  section.className='proof'
  const img=document.createElement('img')
  img.id='printPreview';img.alt=meta.title+' · 游戏画面'
  const rack=document.createElement('div')
  rack.className='printTools'
  const picker=document.createElement('div')
  picker.setAttribute('aria-label','相纸样式');picker.setAttribute('role','group')
  const status=document.createElement('p')
  status.setAttribute('role','status')
  status.className='muted'
  const save=document.createElement('a')
  save.id='savePrint';save.className='solid'
  save.innerHTML=icon('export',18)+'下载 PNG'
  const note=document.createElement('p')
  note.className='muted'
  note.textContent='手机也可以长按图片保存。照片只在本机生成。'
  const view=document.createElement('figure')
  // Keep the controls under the player's finger when an encoder finishes.
  // Reserve the taller preview, even for very tall walk-mode captures.
  const slot=document.createElement('div')
  const {width:w,height:h}=shot,{inset,foot}=paperSize(w)
  slot.className='printSlot'
  slot.style.aspectRatio=String(Math.min(w/h,(w+2*inset)/(h+inset+foot)))
  slot.append(img)
  view.append(slot)
  rack.append(picker,status,save,note)
  section.append(view,rack);paper.append(section)
  const buttons=['纪念相纸','净画面'].map((name,i)=>button(picker,name,()=>show(i),'printChoice'))
  button(rack,'回去再拍一张',close,'printAgain','back')
  const store=new Map(),downloads=new Set()
  let generation=0,disposed=false
  async function show(index){
    if(disposed)return
    const serial=++generation
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(index===i)))
    save.removeAttribute('href');save.setAttribute('aria-disabled','true')
    status.textContent='正在冲印…'
    img.hidden=true
    try{
      if(!store.has(index)){
        const canvas=index===0?frame(shot,meta):shot
        const blob=await encode(canvas)
        if(disposed||serial!==generation)return
        const url=URL.createObjectURL(blob)
        store.set(index,{url,width:canvas.width,height:canvas.height})
      }
      const {url,width,height}=store.get(index)
      img.src=url;await img.decode()
      if(disposed||serial!==generation)return
      img.hidden=false
      save.download='huanghuayuan-'+meta.prefix+(index===0?'-print':'')+'.png'
      save.href=url
      save.removeAttribute('aria-disabled')
      status.textContent=width+' × '+height+' 像素'
    }catch{
      if(disposed||serial!==generation)return
      status.textContent='照片没有生成，请换一种相纸或关闭后重试。'
    }
  }
  save.onclick=()=>{if(save.href)downloads.add(save.href)}
  show(0)
  return ()=>{
    disposed=true
    for(const {url} of store.values()){
      if(downloads.has(url))setTimeout(()=>URL.revokeObjectURL(url),12000)
      else URL.revokeObjectURL(url)
    }
    section.remove()
    store.clear()
    shot.width=shot.height=1
  }
}
