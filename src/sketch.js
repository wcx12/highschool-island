import {rng,TAU} from './math.js'
import {washes} from './art-colors.js'
import {icon} from './icons.js'

const stock='#faf2db',ink='#51463b'
function block(x,y,w,h,color,r=0,misc=''){
  return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+color+'" '+misc+'/>'
}
function path(d,color,misc=''){
  return '<path d="'+d+'" fill="'+color+'" '+misc+'/>'
}
function tint(input,amount){
  const channels=[1,3,5].map(x=>parseInt(input.substring(x,x+2),16))
  return '#'+channels.map(x=>Math.max(0,Math.min(255,Math.round(amount<0?x*(1+amount):x+(255-x)*amount))).toString(16).padStart(2,'0')).join('')
}
function handmade(seed){
  const r=rng(seed)
  const point=(x,y)=>Math.round(x)+' '+Math.round(y)
  return (x,y,rx,ry,rough=.071,n=24)=>{
    let d=''
    for(let i=0;i<n;i++){
      const t=i/n*TAU,scale=r(1-rough,1+rough)
      d+=(i?'L':'M')+point(x+rx*scale*Math.cos(t),y+ry*scale*Math.sin(t))
    }
    return d+'Z'
  }
}
function granite(wall,bright){
  const glass=bright?'#68888c':'#e7ad5b',recess=tint(wall,-.51),shadow=tint(wall,-.29)
  const tint1=tint(wall,.36),tint2=tint(wall,-.12)
  let q=block(8,73,464,164,wall)
  q+=block(0,56,480,8,ink)+block(0,62,480,5,shadow)
  for(let i=0;i<8;i++)q+=block(7+i*64,66,4,12,recess)
  q+=block(0,77,480,6,tint(wall,.28))
  for(let i=-4;i<=4;i++){
    const x=240+i*62
    if(i%2===0){
      q+=block(x-47,72,94,171,wall)+block(x-44,73,88,166,tint2)
      q+=block(x-42,75,84,166,wall)+block(x-40,77,80,162,tint1)+block(x-39,79,78,162,wall)
      for(let j=0;j<12;j++)q+=block(x-39,88+j*13,78,.64,shadow,0,'opacity=".54"')
      for(const s of [-1,1])q+=block(x+s*31,103,2,9,ink)
    }
    const width=i%2===0?42:29
    q+=block(x-width/2,97,width,140,recess)
    for(let j=0;j<6;j++){
      const y=101+j*23
      q+=block(x-width*.5+2,y,width-4,15,glass)
      q+=block(x-width*.5+2,y+1,width-4,2.5,bright?'#9faea5':'#ffda99')
      q+=block(x-width/2,y+16,width,3,wall)
      q+=block(x-width/2,y+10,width,1,ink)
    }
    q+=block(x-6,98,12,140,'#926c4d')
    for(let j=0;j<28;j++)q+=block(x-6,100+5*j,12,1.4,'#d5a96a')
    if(i%2===0)for(const y of [143,201])q+=block(x-21,y,42,8,tint1)+block(x-20,y+3,41,5,tint2)
  }
  q+=block(0,239,480,10,ink)
  q+=path('M208 246L480 96V251Z','#2c3444','opacity=".19"')
  q+='<text x="240" y="93" text-anchor="middle" font-size="12" letter-spacing="1.2" fill="'+ink+'" font-weight="bold">静远楼乙</text>'
  return q
}
export function courtyardArt(code,framed=false){
  const r=rng(1922),blob=handmade(13),skyDark=code[0]==='2'
  const color=washes.map((bank,i)=>bank.options[code[i]]?.[1]||stock)
  const [sky,wall,leaf]=color
  const w=framed?516:480,h=framed?362:271
  let q='<svg xmlns="http://www.w3.org/2000/svg" font-family="STKaiti,KaiTi,serif" viewBox="0 0 '+w+' '+h+'" width="'+(framed?1548:w)+'" height="'+(framed?1086:h)+'" role="img" aria-label="静远楼前写生，一排圆树的树影落在墙上">'
  if(framed)q+=block(0,0,w,h,stock)+'<g transform="translate(18 18)">'
  q+='<defs><clipPath id="wash-edge">'+block(0,0,480,271,'white',3)+'</clipPath></defs><g clip-path="url(#wash-edge)">'
  q+='<g data-wash-part="0">'+block(0,0,480,271,sky)
  q+=path(blob(384,34,20,20,.031),'#fff4c8','opacity=".91"')
  for(let i=0;i<9;i++)q+=path(blob(r(0,480),r(12,75),r(24,66),r(3,12),.25),'#fff9e7','opacity=".33"')
  for(let i=0;i<4;i++){
    const x=Math.floor(r(92,241)),y=Math.floor(r(21,42))
    q+=path('M'+x+' '+y+'q4 -1 7 3q1 -5 6 -6','none','stroke="#4b4346" stroke-width="1.3" stroke-linecap="round"')
  }
  q+='</g><g data-wash-part="1">'+granite(wall,!skyDark)+'</g>'
  q+=block(0,249,480,23,tint(wall,-.131))
  q+='<g data-wash-part="2">'
  for(let i=0;i<6;i++){
    const x=25+88*i,y=197+Math.round(r(-3,3))
    q+=path(blob(x-10,254,47,4,.36),'#51452e','opacity=".31"')
    q+=block(x-20,243,40,12,tint(wall,-.31),2)+block(x-24,242,48,4,tint(wall,-.56),1)
    q+=path('M'+x+' 242l-2 -25-12 -13m12 13 11 -17','none','stroke="'+ink+'" stroke-width="3"')
    q+=block(x-2,228,3,13,'#ebe0c7')
    q+=path(blob(x,y,37,24,.14,36),tint(leaf,-.33))
    for(let j=0;j<9;j++){
      const a=j*TAU/9
      q+=path(blob(x+Math.cos(a)*17,y-4+Math.sin(a)*8,19,12,.17),tint(leaf,r(-.166,.173)))
    }
    for(let j=0;j<37;j++){
      q+=path(blob(x+r(-23,24),y+r(-18,5),r(.9,3.18),r(.6,1.73),.14,6),tint(leaf,r(.23,.47)))
    }
    q+=path(blob(x,240,18,4,.34),tint(leaf,-.07))
  }
  q+='</g><g pointer-events="none">'
  for(let i=0;i<545;i++){
    const x=Math.round(r(0,480)),y=Math.round(r(0,271))
    q+=block(x,y,Math.round(r(1,5)),.76,i%3?'#fffbed':'#423720',0,'opacity=".18"')
  }
  q+='</g></g>'
  if(framed){
    q+='</g><path d="M18 289h480" stroke="#ba9c71"/>'
    q+='<text x="24" y="330" font-size="21" font-weight="bold" fill="#22483e">黄花园　·　静远树影</text>'
    q+='<text x="435" y="327" font-size="12" text-anchor="end" fill="#896f50">高中岛　写生簿</text>'
    q+=block(453,302,36,36,'#a2412d',4)+'<text x="471" y="327" text-anchor="middle" font-size="19" fill="#fff5d3">秋</text>'
  }
  return q+'</svg>'
}
export async function sketchImage(code,framed=false){
  const img=new Image()
  const url=URL.createObjectURL(new Blob([courtyardArt(code,framed)],{type:'image/svg+xml;charset=utf-8'}))
  try{
    img.src=url
    await img.decode()
    return img
  }finally{URL.revokeObjectURL(url)}
}
async function picture(code){
  const img=await sketchImage(code,true)
  const canvas=document.createElement('canvas')
  canvas.width=img.naturalWidth;canvas.height=img.naturalHeight
  const g=canvas.getContext('2d')
  g.drawImage(img,0,0)
  const png=await new Promise(done=>canvas.toBlob(done,'image/png'))
  if(!png)throw new Error('PNG')
  const a=document.createElement('a')
  a.href=URL.createObjectURL(png);a.download='huanghuayuan-sketch.png'
  document.body.append(a);a.click();a.remove()
  setTimeout(()=>URL.revokeObjectURL(a.href),30000)
}
export function sketchBook(parent,saved,onMark){
  const part=document.createElement('section')
  part.className='sketchbook';part.setAttribute('aria-label','庭院写生')
  part.innerHTML='<div class="wash-preview"></div><div class="wash-tabs"></div><div class="wash-swatches"></div><div class="wash-footer"></div><p role="status"></p>'
  parent.append(part)
  const [preview,tabs,colors,footer,note]=part.children
  let code=saved||'---',index=0,finished=!!saved
  function button(row,name,fn,key){
    const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn
    if(key)b.dataset.paint=key
    row.append(b);return b
  }
  function draw(){
    preview.innerHTML=courtyardArt(code)
    preview.onclick=e=>{
      const el=e.target.closest('[data-wash-part]')
      if(!finished&&el){index=Number(el.dataset.washPart);draw()}
    }
    tabs.hidden=colors.hidden=finished
    footer.replaceChildren()
    tabs.replaceChildren();colors.replaceChildren()
    note.textContent=''
    if(finished){
      button(footer,'换一套颜色',()=>{finished=false;draw()},'edit')
      const dl=button(footer,'存为图片',async()=>{
        try{await picture(code)}
        catch{note.textContent='浏览器无法导出图片，也可以截图留念。'}
      },'png')
      dl.insertAdjacentHTML('afterbegin',icon('photos',17))
      return
    }
    for(const [i,w] of washes.entries()){
      const change=button(tabs,w.name,()=>{index=i;draw();tabs.children[i]?.focus({preventScroll:true})},'part'+i)
      change.setAttribute('aria-pressed',String(i===index))
      if(code[i]!=='-')change.insertAdjacentHTML('beforeend',icon('check',14))
    }
    for(const [i,[label,color]] of washes[index].options.entries()){
      const b=button(colors,label,()=>{
        code=code.substring(0,index)+i+code.substring(index+1)
        const next=code.indexOf('-')
        index=next<0?(index+1)%3:next
        draw()
        ;(next<0?footer.lastChild:colors.firstChild).focus({preventScroll:true})
      },'color'+i)
      b.style.setProperty('--swatch',color);b.setAttribute('aria-pressed',String(code[index]===String(i)))
    }
    button(footer,saved?'保留原画':'重来',()=>{
      code=saved||'---';index=0;finished=!!saved;draw()
    },'undo')
    const save=button(footer,'夹进手记',()=>{
      if(code.includes('-'))return
      saved=code;finished=true;onMark(code);draw()
      note.textContent='画已夹进手记。'
      footer.lastChild.focus({preventScroll:true})
    },'finish')
    save.disabled=code.includes('-')
    note.textContent=save.disabled?'选一种'+washes[index].name+'的颜色。':'画好了。可以再调一笔，也可以收起来。'
  }
  draw()
}
