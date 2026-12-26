import {BW,BH,ERASER,chalkMap,cleaning,dutyNotes} from './duty.js'
import {slate,inscription} from './lesson-paint.js'

function wipeChalk(g,blank,a,b){
  const k=blank.width/BW
  const angle=Math.atan2(b.y-a.y,b.x-a.x)
  g.save();g.beginPath()
  g.arc(b.x*k,b.y*k,ERASER*k,angle-Math.PI/2,angle+Math.PI/2)
  g.arc(a.x*k,a.y*k,ERASER*k,angle+Math.PI/2,angle+Math.PI*1.5)
  g.closePath();g.clip()
  g.drawImage(blank,0,0)
  g.restore()
}
function writingSurface(label){
  const c=document.createElement('canvas')
  c.width=1280;c.height=384
  c.setAttribute('aria-label',label)
  c.setAttribute('role','img')
  return c
}
export function dutyPage({paper,button,onWrite,chosen,close}){
  const root=document.createElement('section')
  root.className='dutyPage'
  const board=writingSurface('教室黑板，上面画着一道抛物线和今天的值日表')
  board.id='blackboard'
  const blank=writingSurface('擦干净的黑板')
  const {width,height}=board,g=board.getContext('2d',{willReadFrequently:true})
  let writing
  slate(blank.getContext('2d'),width,height,true)
  const info=document.createElement('div')
  info.className='chalkInfo'
  const tip=document.createElement('p')
  tip.className='muted'
  const level=document.createElement('progress')
  level.max=100
  level.setAttribute('aria-label','擦黑板进度')
  const status=document.createElement('strong')
  const feedback=document.createElement('p')
  feedback.setAttribute('role','status')
  const options=document.createElement('div')
  options.className='chalkOptions'
  const tray=document.createElement('div')
  tray.className='chalkTray'
  info.append(level,status)
  root.append(board,info,tip,options,feedback,tray);paper.append(root)
  let active=null,prev=null,round=0,ink=null,marked=''

  const help=button(tray,'擦一行',()=>{
    if(!ink||ink.clean)return
    const y=8+(round++)*16
    wipe({x:0,y},{x:BW,y})
  },'solid','hand')
  help.id='wipeRow'
  const restart=button(tray,'再值一次日',begin,'line','back')
  restart.id='resetBoard'
  button(tray,'合上值日簿',close,'line','check')
  const choices=dutyNotes.map(([key,label])=>{
    function choose(){
      if(marked===key||board.dataset.ready!=='yes')return
      mark(key);onWrite(key)
    }
    const b=button(options,label,choose,'line')
    // Some browsers drop the first synthetic click after a fast drag.
    // A contact beginning and ending on this choice is also intentional.
    let press=null
    b.onpointerdown=e=>{if(e.pointerType==='touch'&&e.isPrimary)press=e.pointerId}
    b.onpointercancel=()=>press=null
    b.onpointerup=e=>{
      if(press!==e.pointerId)return
      press=null
      if(b.contains(document.elementFromPoint(e.clientX,e.clientY)))choose()
    }
    b.dataset.chalk=key
    return b
  })
  function mark(key){
    const note=dutyNotes.find(r=>r[0]===key)
    if(!note)return
    marked=key
    inscription(g,width,height,note[1])
    board.setAttribute('aria-label','黑板留言 · '+note[1])
    feedback.textContent=note[2]
    for(const b of choices)b.setAttribute('aria-pressed',String(b.dataset.chalk===key))
    tip.textContent='这句话留在黑板上了。也可以换一句。'
  }
  function done(){
    active=null;prev=null
    board.dataset.ready='yes'
    board.setAttribute('aria-label','黑板擦干净了，选一句话写上去')
    level.value=100;status.textContent='擦好了'
    options.hidden=restart.hidden=false;help.hidden=true
    tip.textContent='粉笔盒里剩了半截白粉笔。给明天的同学留一句话。'
    feedback.textContent='擦好了，可以写字了。'
    g.drawImage(blank,0,0)
  }
  function begin(){
    slate(g,width,height)
    active=null;prev=null;round=0;marked=''
    writing??=chalkMap(g.getImageData(0,0,width,height).data,width,height)
    ink=cleaning(writing)
    level.value=0;status.textContent='0%'
    board.dataset.ready='no'
    board.setAttribute('aria-label','抛物线和今天的值日表，可以拖动擦除')
    options.hidden=restart.hidden=true;help.hidden=false
    tip.textContent='在黑板上来回擦，把粉笔字擦干净。也可以点“擦一行”。'
    feedback.textContent=''
    for(const b of choices)b.removeAttribute('aria-pressed')
  }
  function wipe(a,b){
    if(!ink||ink.clean||board.dataset.ready==='yes')return
    ink.wipe(a,b);wipeChalk(g,blank,a,b)
    level.value=ink.percent;status.textContent=level.value+'%'
    if(ink.clean)done()
  }
  const at=e=>{
    const r=board.getBoundingClientRect()
    return {x:(e.clientX-r.left)*BW/r.width,y:(e.clientY-r.top)*BH/r.height}
  }
  let sweeping=false
  board.addEventListener('touchstart',()=>{sweeping=board.dataset.ready==='no'},{passive:true})
  board.addEventListener('touchmove',e=>{
    if(e.cancelable&&sweeping)e.preventDefault()
  },{passive:false})
  board.onpointerdown=e=>{
    if(e.button!==0||!e.isPrimary||active!==null||board.dataset.ready==='yes')return
    e.preventDefault()
    active=e.pointerId
    board.setPointerCapture(active)
    prev=at(e);wipe(prev,prev)
  }
  board.onpointermove=e=>{
    if(e.pointerId!==active)return
    const q=at(e);wipe(prev,q);prev=q
  }
  board.onpointerup=e=>{
    if(e.pointerId!==active)return
    wipe(prev,at(e));active=prev=null
  }
  board.onpointercancel=board.onlostpointercapture=e=>{if(active===e.pointerId)active=prev=null}
  begin()
  if(chosen&&dutyNotes.some(n=>n[0]===chosen)){done();mark(chosen)}
}
