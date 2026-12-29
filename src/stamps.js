import {fragments,fragment,leafColors} from './memory.js'
import {bookChoice,pageNote} from './loan.js'
import {icon} from './icons.js'
export function leafArt(key){
  const [fill,line]=leafColors[key]||leafColors.gold
  return '<svg viewBox="0 0 104 108" width="75" height="74" fill="none" aria-hidden="true"><path d="M52 77Q57 93 48 102" stroke="'+line+'" stroke-width="2.5"/><path d="M52 78 23 83 27 71 11 64 17 58 6 38 24 42 29 32 41 50 37 25 43 29 52 6 63 28 69 23 64 49 79 32 82 42 99 37 90 57 95 63 79 70 82 83Z" fill="'+fill+'" stroke="'+line+'" stroke-width="1.2"/><path d="M52 78V12M52 78 14 45M52 78 92 44M52 78 29 78M52 78 78 77M52 47 44 34M52 57 62 41M52 37 57 28M68 63 85 59M73 60 78 48M32 59 22 58M42 69 39 56M52 62 48 54" stroke="'+line+'" stroke-width="1.35" opacity=".77"/></svg>'
}
function clockFace(paper,state,mark){
  const area=document.createElement('div');area.className='clock-sheet'
  const saved=!!state.wishes.clock
  let minutes=saved?300:285
  area.innerHTML='<svg viewBox="0 0 108 108" class="paper-clock" role="img" aria-label="模拟钟面"><circle cx="54" cy="54" r="49" fill="#fff5d9" stroke="#824c37" stroke-width="4"/><circle cx="54" cy="54" r="42" stroke="#b99c6f" fill="none"/>'+Array.from({length:12},(_,i)=>'<path d="M54 9V15" transform="rotate('+i*30+' 54 54)" stroke="#603f36" stroke-width="2.4"/>').join('')+'<path id="hour" d="M54 58V28" stroke="#203c38" stroke-width="5"/><path id="minute" d="M54 58V18" stroke="#ab553b" stroke-width="3.5"/><circle cx="54" cy="54" r="4" fill="#203c38"/></svg>'
  const task=document.createElement('div')
  const value=document.createElement('output');value.setAttribute('aria-live','polite')
  const label=document.createElement('p');label.className='muted'
  const step=document.createElement('div');step.className='increments'
  const update=()=>{
    value.textContent='0'+Math.floor(minutes/60)+':'+String(minutes%60).padStart(2,'0')
    area.querySelector('#hour').setAttribute('transform','rotate('+minutes/2+' 54 54)')
    area.querySelector('#minute').setAttribute('transform','rotate('+minutes*6+' 54 54)')
    label.textContent=minutes===300?'对上了，正好是放学的时间。':'把这块小表调到下午五点。'
    if(minutes===300&&!state.wishes.clock)mark('five')
    if(minutes===300)step.hidden=true
    else for(const b of step.children)b.disabled=minutes+Number(b.dataset.delta)<240||minutes+Number(b.dataset.delta)>360
  }
  for(const inc of [-5,5]){
    let b=document.createElement('button');b.type='button';b.className='line'
    b.dataset.delta=String(inc);b.textContent=inc>0?'＋5 分':'－5 分'
    b.onclick=()=>{minutes+=inc;update()}
    step.append(b)
  }
  task.append(value,label,step);area.append(task);paper.append(area);update()
}
import {sketchBook} from './sketch.js'
export function memoryChoice(paper,p,state,onMark){
  if(p.id==='library'){bookChoice(paper,state,onMark);return}
  if(p.id==='jingyuan'){sketchBook(paper,state.wishes.jingyuan,onMark);return}
  if(!Object.hasOwn(fragments,p.id))return
  const area=document.createElement('section')
  area.className='memory-choice'
  const label=document.createElement('p')
  label.className='fragment';label.setAttribute('aria-live','polite')
  const choices=document.createElement('div')
  choices.className='choice-items';choices.dataset.kind=p.id
  area.append(choices,label);paper.append(area)
  const margin=document.createElement('p');margin.className='page-note'
  if(p.id==='hall')area.append(margin)
  function redraw(){
    const picked=fragment(state,p.id)
    const note=p.id==='hall'&&pageNote(state)
    margin.hidden=!note;margin.textContent=note||''
    label.hidden=!picked
    label.textContent=picked?picked[2]:''
    for(const b of choices.querySelectorAll('button[data-choice]'))b.setAttribute('aria-pressed',String(b.dataset.choice===picked?.[0]))
  }
  const choose=key=>{onMark(key);redraw()}
  if(p.id==='clock')clockFace(choices,state,choose)
  else for(const [key,name] of fragments[p.id]){
    const b=document.createElement('button');b.type='button';b.dataset.choice=key
    if(p.id==='avenue')b.innerHTML=leafArt(key)
    if(p.id==='hall')b.innerHTML=icon('letter',19)
    b.append(name);b.onclick=()=>choose(key)
    choices.append(b)
  }
  redraw()
}
export function sealStrip(paper,places,state,open){
  const nodes=document.createElement('div');nodes.className='seal-strip'
  const tilt=[-5,4,-3,6,-2,7,-5,2,-4]
  for(const [i,p] of places.entries()){
    const b=document.createElement('button'),lit=state.stamps.includes(p.id)
    b.className='seal'+(lit?' inked':'');b.type='button'
    b.dataset.bookmark='seal-'+p.id
    b.setAttribute('aria-label',p.short+' · '+(lit?'已收集':'未盖章'))
    b.style.setProperty('--twist',tilt[i%tilt.length]+'deg')
    const mark=document.createElement('span')
    mark.textContent=lit?p.stamp:p.short
    mark.dataset.count=String(mark.textContent.length)
    b.append(mark);b.onclick=()=>open(p);nodes.append(b)
  }
  paper.append(nodes)
}
