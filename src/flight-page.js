import {RAD,clamp,rng} from './math.js'
import {folds,launch,positionAt,landed} from './glide.js'

const X=x=>38+26*x,Y=y=>187-34*y
function sheetArt(){
  const r=rng(128)
  let trees=''
  for(const x of [6,26,57,241,269,307,461,489,517,548]){
    const y=r(83,146),a=r(15,25)
    trees+='<path d="M'+x+' '+y+'v'+(187-y)+'" stroke="#46604f" stroke-width="4"/>'
    for(let i=0;i<5;i++)trees+='<circle cx="'+(x+r(-12,12))+'" cy="'+(y+r(-12,17))+'" r="'+(a*r(.66,1.26))+'" fill="'+['#5c8768','#5c8768','#94ad63','#759252','#a7b765'][i]+'"/>'
  }
  let ruler='',school=''
  for(let i=0;i<=18;i++){
    const x=X(i),long=i%5===0
    ruler+='<path d="M'+x+' 191v'+(long?11:5)+'" stroke="#5f7460" stroke-width="1.6"/>'
    if(long)ruler+='<text x="'+x+'" y="221" text-anchor="middle" font-size="18" font-weight="600" fill="#3b5b51">'+i+'</text>'
  }
  for(let j=0;j<3;j++){
    const y=89+j*25
    for(let i=0;i<8;i++)school+='<path d="M'+(129+22*i)+' '+y+'h15v15h-15Z" fill="#6c8886"/>'
    school+='<path d="M119 '+(y+14)+'h190v7h-190Z" fill="#ceb38b"/>'
  }
  return '<svg viewBox="0 0 548 232" aria-hidden="true">'+
    '<defs><linearGradient id="class-sky" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#a3cdd2"/><stop offset="1" stop-color="#fff1d2"/></linearGradient>'+
    '<pattern id="class-ruled" width="25" height="25" patternUnits="userSpaceOnUse"><path d="M0 25H25V0" stroke="#184b50" stroke-width="1.1" fill="none"/></pattern></defs>'+
    '<rect width="548" height="231" fill="url(#class-sky)"/><circle fill="#fff5c4" cx="429" cy="47" r="27"/>'+
    '<g stroke-linecap="round" fill="none" stroke="#fff9df" stroke-width="6"><path d="M33 50h68m-31-9h49m212 6h72m-14-12h44M182 26h50"/></g>'+
    '<path fill="#97b8ad" d="M0 156Q67 134 117 108T182 96Q262 145 349 108T550 67V191H0Z"/>'+
    '<g opacity=".82"><path fill="#efdcaf" d="M121 82H309V184H121Z"/><path d="M115 77H314V84H115Z" fill="#845f45"/>'+school+
    '<path d="M92 61H126V171H92Z" fill="#e9cba5"/><path d="M89 55H129V64H89Z" fill="#715446"/>'+
    '<circle cx="109" cy="81" r="12" fill="#fff6cd" stroke="#705f4f" stroke-width="3"/><path d="M110 73V81L116 85" stroke="#765741" fill="none" stroke-width="2"/></g>'+
    '<path d="M0 182Q45 162 117 159T330 171T555 153V191H0Z" fill="#92a25f"/>'+trees+
    '<path d="M0 185Q88 165 204 176T543 167L552 192H0Z" fill="#6d8b57"/>'+
    '<path stroke="#855530" stroke-width="6" d="M369 182v-27h41v27m-48-16h54"/>'+
    '<path d="M429 184V120" stroke-width="3" stroke="#523f33"/><path d="M429 120l-26 9 26 9Z" fill="#ab4234"/>'+
    '<rect y="187" width="550" height="46" fill="#f3e4bd"/>'+
    '<path d="M0 187H550" stroke="#626d4d" stroke-width="3"/><rect x="'+X(12.5)+'" y="183" width="52" height="12" rx="4" fill="#ad3826"/>'+ruler+
    '<rect width="550" height="232" fill="url(#class-ruled)" opacity=".15"/>'+
    '<path class="former" stroke="#143e3d" stroke-dasharray="1 8" stroke-width="3" stroke-linecap="round" fill="none" opacity=".4"/>'+
    '<path class="trail" stroke="#fffbed" stroke-dasharray="3 7" stroke-width="4" stroke-linecap="round" fill="none"/>'+
    '<ellipse class="plane-shadow" cy="185" rx="16" ry="3" fill="#433e20" opacity=".36"/><g class="craft"></g></svg>'
}
function wingArt(f){
  const a=f.key==='swift'?-21:f.key==='glider'?-11:-25
  const tip=f.key==='kite'?-26:f.key==='swift'?-13:-23
  return '<g stroke="#4a4d43" stroke-width="1.6" stroke-linejoin="round">'+
    '<path fill="#fff8e2" d="M26 0L'+a+' -14 -13 0 '+tip+' 10Z"/>'+
    '<path fill="'+f.color+'" d="M26 0L-12 0 -18 6 26 0Z"/>'+
    '<path fill="#f1ddae" d="M26 0L'+tip+' 10 -11 1Z"/>'+
    (f.key==='glider'?'<path d="M-10 -13L-23 -10L-13 0L26 0Z" fill="#fff8e2"/>':'')+'</g>'
}
function line(points){
  return points.map(({x,y},i)=>(i?'L':'M')+X(x).toFixed(2)+' '+Y(y).toFixed(2)).join('')
}
export function flightPage(paper,state,onMark,reduced){
  const page=document.createElement('section')
  page.className='glide'
  page.innerHTML='<div class="folds" aria-label="选一种折法" role="group"></div>'+
    '<div class="glide-scene" aria-label="试飞图，向右划出手，也可以用下方滑块和试飞按钮">'+sheetArt()+'</div>'+
    '<div class="flight-tools"><div class="gauges">'+
    '<label>角度<input id="launchAngle" type="range" min="-12" max="33" value="9" step="1"><output for="launchAngle"></output></label>'+
    '<label>力度<input id="launchPower" type="range" min="20" max="100" value="65" step="1"><output for="launchPower"></output></label>'+
    '</div><button id="toss" type="button">试飞</button></div>'+
    '<p class="flight-result" role="status"></p><p class="best-line"></p>'
  paper.append(page)
  const $=sel=>page.querySelector(sel)
  const result=$('.flight-result'),best=$('.best-line'),scene=$('.glide-scene'),plane=$('.craft')
  const angle=$('#launchAngle'),power=$('#launchPower'),fly=$('#toss'),old=$('.former'),trail=$('.trail')
  let key=state.wishes.zhixing||'swift',running=false,hold=null,last=''
  const selected=()=>folds.find(q=>q.key===key)||folds[0]
  function draw(p,atRest=false){
    const x=X(p.x),y=atRest?181:Y(p.y)
    plane.setAttribute('transform','translate('+x+' '+y+') rotate('+(atRest?0:-p.angle/RAD)+')')
    $('.plane-shadow').setAttribute('cx',x)
    $('.plane-shadow').setAttribute('opacity',String(.46-p.y*.086))
  }
  function stats(){
    const saved=folds.find(f=>f.key===state.wishes.zhixing)
    best.hidden=!saved
    if(saved)best.textContent=(state.longest?'最远 '+state.longest.toFixed(2)+' 米　':'')+saved.memory
  }
  function update(){
    const f=selected()
    for(const b of $('.folds').children)b.setAttribute('aria-pressed',String(b.dataset.fold===f.key))
    angle.nextElementSibling.textContent=angle.value+'°'
    power.nextElementSibling.textContent=power.value+'%'
    plane.innerHTML=wingArt(f)
    draw({x:0,y:1.55,angle:Number(angle.value)*RAD})
    old.setAttribute('d',last)
    trail.setAttribute('d','')
    result.textContent='向右划或点「试飞」，让飞机落在长凳前的红线。'
    page.dataset.phase='ready'
  }
  function lock(locked){
    running=locked
    for(const b of page.querySelectorAll('input,button[data-fold]'))b.disabled=locked
    fly.textContent=locked?'看落点':'试飞'
  }
  let finish=null
  function toss(){
    if(running){finish?.();return}
    hold=null
    const flight=launch(key,angle.valueAsNumber,power.valueAsNumber)
    lock(true)
    old.setAttribute('d',last)
    const start=performance.now()
    page.dataset.phase='air'
    result.textContent=flight.fold.label+'纸飞机飞出去了。'
    const end=()=>{
      if(finish!==end||!page.isConnected||!page.closest('dialog')?.open)return
      finish=null
      const {distance,points}=flight
      const hit=landed(distance)
      draw(points[points.length-1],true)
      last=line(points.filter((q,i)=>i%5===0||i===points.length-1))
      trail.setAttribute('d',last)
      page.dataset.phase=hit?'bullseye':'land'
      lock(false)
      const tip=hit?'正好停在长凳前。下一次，试着飞得更远。':distance<12.5?'还差一点，再加点力。':'飞过长凳了，收一点力试试。'
      result.textContent=distance.toFixed(2)+' 米 · '+tip
      state.longest=Math.max(state.longest||0,Math.round(distance*100)/100)
      onMark(flight.fold.key)
      stats()
    }
    finish=end
    function frame(now){
      if(finish!==end||!page.isConnected||!page.closest('dialog')?.open)return
      const t=Math.min((now-start)*.0014,flight.duration)
      if(t>=flight.duration){end();return}
      const at=positionAt(flight,t)
      draw(at)
      trail.setAttribute('d',line(flight.points.filter((p,i)=>i%5===0&&p.x<=at.x)))
      requestAnimationFrame(frame)
    }
    if(reduced)end()
    else requestAnimationFrame(frame)
  }
  for(const f of folds){
    const b=document.createElement('button')
    b.type='button';b.dataset.fold=f.key
    b.innerHTML='<svg viewBox="-29 -18 58 36" aria-hidden="true">'+wingArt(f)+'</svg>'+f.label
    b.onclick=()=>{key=f.key;update()}
    $('.folds').append(b)
  }
  function adjust(e){
    if(!hold||e.pointerId!==hold.id)return false
    const dx=e.clientX-hold.x,dy=hold.y-e.clientY
    if(dx<20)return false
    angle.value=String(Math.round(Math.atan2(dy,dx)/RAD))
    power.value=String(Math.round(164*Math.hypot(dx,dy)/scene.clientWidth))
    update()
    return true
  }
  scene.onpointerdown=e=>{
    if(!e.isPrimary||running||e.button!==0)return
    hold={id:e.pointerId,x:e.clientX,y:e.clientY}
    scene.setPointerCapture(e.pointerId)
  }
  scene.onpointermove=adjust
  scene.onpointerup=e=>{
    if(hold?.id!==e.pointerId)return
    const valid=adjust(e)
    hold=null
    if(valid)toss()
  }
  scene.onlostpointercapture=scene.onpointercancel=e=>{if(hold?.id===e.pointerId)hold=null}
  angle.oninput=power.oninput=update
  fly.onclick=toss
  stats();update()
}
