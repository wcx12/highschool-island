import {charts,segments,traceChart} from './star-path.js'
import {icon} from './icons.js'

function lineArt(chart,trail){
  return segments(trail).map(([u,v])=>{
    const [x,y]=chart.dots[u],[s,t]=chart.dots[v]
    return '<line x1="'+x+'" y1="'+y+'" x2="'+s+'" y2="'+t+'"/>'
  }).join('')
}
export function nightMark(paper,key){
  const chart=charts.find(q=>q.key===key)
  if(!chart)return
  const item=document.createElement('article')
  item.className='star-mark'
  item.innerHTML='<svg viewBox="0 0 100 100" aria-hidden="true">'+lineArt(chart,chart.path)+
    chart.dots.map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r="2.5"/>').join('')+
    '</svg><div><h3>晚自习 · '+chart.name+'</h3><p>'+chart.message+'</p></div>'
  paper.append(item)
}
export function makeStars(host,{quit,keep}){
  host.innerHTML='<div class="stars-head"><h2>'+icon('moon',22)+'钟楼下的星图</h2>'+
    '<button class="pill" id="leaveStars">'+icon('back',18)+'返回</button></div>'+
    '<div class="sky-panel"><div id="constellations" role="group" aria-label="选择要画的图案"></div>'+
    '<div id="starSquare"><svg aria-hidden="true" viewBox="0 0 100 100"><g id="pathsLeft"></g><g id="pathsDrawn"></g></svg>'+
    '<div id="skyDots" role="group" aria-label="星点，按数字键或点下一颗星"></div></div>'+
    '<div class="star-progress"><small></small><p role="status"></p></div>'+
    '<div id="starTools"><button id="rewind" class="pill">撤一笔</button><button id="hintStar" class="pill">提示</button>'+
    '<button id="resetStar" class="pill">重画</button><button id="keepStar" class="pill" hidden>夹进手记</button></div></div>'
  const $=s=>host.querySelector(s),dots=$('#skyDots'),menu=$('#constellations')
  const info=$('.star-progress p'),progress=$('.star-progress small')
  let chart,journey,selected,drag=null,saved='',hint=-1
  const format=n=>String(n+1)
  function paint(text=''){
    const done=journey.complete,current=journey.head()
    progress.textContent=journey.count+' / '+journey.total+' 线段'
    const answer=done?chart.message:journey.stuck?'这条路走不通了，撤一笔试试。':journey.count?
      '已连到第 '+format(current)+' 颗。每条线只能走一次。':'从亮圈出发，点相邻星星，一笔走完所有虚线。'
    info.textContent=text||answer
    $('#pathsDrawn').innerHTML=lineArt(chart,journey.path)
    for(const [i,b] of Array.from(dots.children).entries()){
      b.classList.toggle('node-on',journey.path.includes(i))
      b.classList.toggle('node-active',i===current&&!done)
      b.classList.toggle('node-hint',i===hint)
      b.setAttribute('aria-label','星点 '+format(i)+(i===current?'，当前位置':i===hint?'，提示':journey.can(i)?'，可连接':''))
      b.setAttribute('aria-disabled',String(done))
    }
    $('#hintStar').hidden=done
    $('#rewind').disabled=!journey.count
    $('#keepStar').hidden=!done
    $('#keepStar').textContent=saved===chart.key?'已收入手记':saved?'改夹这张':'夹进手记'
    $('#keepStar').setAttribute('aria-disabled',String(saved===chart.key))
    host.classList.toggle('constellation-complete',done)
  }
  function draw(n,quiet=false){
    if(journey.complete||n===journey.head())return
    if(!journey.connect(n)){
      if(!quiet)paint('沿虚线走到相邻的星星，已经亮起的线不能重复。')
      return
    }
    hint=-1
    paint()
    if(journey.complete)$('#keepStar').focus({preventScroll:true})
  }
  function undo(){
    if(!journey.undo())return
    hint=-1;paint()
  }
  function tip(){
    if(journey.complete)return
    let n=journey.suggest(),steps=0
    while(n===null&&journey.undo()){steps++;n=journey.suggest()}
    if(n===null)return
    hint=n
    paint((steps?'退回了 '+steps+' 笔。':'')+'下一笔可以去第 '+format(n)+' 颗。')
    dots.children[n].focus({preventScroll:true})
  }
  function setChart(i){
    selected=i
    chart=charts[i];journey=traceChart(chart)
    drag=null;hint=-1
    for(const [n,b] of Array.from(menu.children).entries())b.setAttribute('aria-pressed',String(i===n))
    $('#pathsLeft').innerHTML=lineArt(chart,chart.path)
    dots.replaceChildren()
    chart.dots.forEach(([x,y],n)=>{
      const b=document.createElement('button')
      b.type='button';b.dataset.star=n;b.style.left=x+'%';b.style.top=y+'%'
      b.innerHTML='<span aria-hidden="true">'+format(n)+'</span>'
      b.onclick=e=>{if(e.detail===0)draw(n)}
      dots.append(b)
    })
    paint()
  }
  for(const [i,entry] of charts.entries()){
    const b=document.createElement('button')
    b.type='button';b.dataset.chart=entry.key
    b.textContent=entry.name;b.onclick=()=>{if(i!==selected)setChart(i)}
    menu.append(b)
  }
  // Pointer capture permits a continuous one-stroke gesture across separate buttons.
  // A keyboard, switch control or any individual tap works without that gesture.
  dots.addEventListener('pointerdown',e=>{
    if(drag||journey.complete||e.button!==0)return
    const target=e.target.closest('button[data-star]')
    if(!target)return
    drag={id:e.pointerId,prev:Number(target.dataset.star)}
    dots.setPointerCapture(e.pointerId)
    draw(drag.prev)
  })
  dots.addEventListener('pointermove',e=>{
    if(e.pointerId!==drag?.id||journey.complete)return
    const at=document.elementFromPoint(e.clientX,e.clientY)?.closest('#skyDots [data-star]')
    if(!at)return
    const n=Number(at.dataset.star)
    if(n!==drag.prev){draw(n,true);drag.prev=n}
  })
  for(const ev of ['pointerup','pointercancel','lostpointercapture'])dots.addEventListener(ev,e=>{
    if(drag?.id===e.pointerId)drag=null
  })
  $('#rewind').onclick=undo;$('#hintStar').onclick=tip
  $('#resetStar').onclick=()=>{journey.restart();hint=-1;paint()}
  $('#leaveStars').onclick=quit
  const saveButton=$('#keepStar')
  // Some touch browsers suppress the click immediately following a long drag.
  // Saving is idempotent. Release over the button also counts as a deliberate tap.
  function saveMark(){
    if(!journey.complete||saved===chart.key)return
    saved=chart.key;keep(saved);paint('已经夹进钟楼那页。'+chart.message)
  }
  let pressed=null
  saveButton.addEventListener('pointerdown',e=>{
    if(e.isPrimary&&e.pointerType==='touch')pressed=e.pointerId
  })
  saveButton.addEventListener('pointercancel',()=>pressed=null)
  saveButton.addEventListener('pointerup',e=>{
    if(pressed!==e.pointerId)return
    pressed=null
    const hit=document.elementFromPoint(e.clientX,e.clientY)
    if(hit&&saveButton.contains(hit))saveMark()
  })
  saveButton.onclick=saveMark
  function keydown(e){
    if(e.repeat)return false
    if(/^Digit[1-9]$/.test(e.code)){
      const n=Number(e.code.slice(-1))-1
      if(n<chart.dots.length)draw(n)
    }else if(e.code==='Escape')quit()
    else if(e.code==='Backspace')undo()
    else if(e.code==='KeyH')tip()
    else return false
    return true
  }
  function start(value){
    saved=value||''
    setChart(Math.max(0,charts.findIndex(q=>q.key===saved)))
    menu.children[selected].focus({preventScroll:true})
  }
  return {start,keydown}
}
