import {icon} from './icons.js'

// Match the control to the destination of Escape, including the lightweight
// entry where the journal itself is the whole screen and WebGL is still off.
const dismissals={
  close:['close','关闭'],
  previous:['back','返回上一页'],
  journal:['back','返回放学手记'],
  start:['back','回到开场'],
  top:['top','翻到手记开头']
}
export function dismissTo(kind,reading,canReturn){
  if(kind==='exhibit')return 'previous'
  if(kind==='yearbook')return 'journal'
  if(!reading)return 'close'
  if(kind!=='journal')return 'journal'
  return canReturn?'start':'top'
}

export function sheetNavigation(sheet){
  const header=sheet.querySelector('header'),rail=sheet.querySelector('.sheet-rail')
  const close=sheet.querySelector('#close')
  let mark=null,lastHeight=0
  function scroll(){
    sheet.toggleAttribute('data-lift',sheet.scrollTop>5)
  }
  // The rail can wrap at large text settings. Avoid a fixed scroll inset
  // that would hide the first line after a rotation or keyboard focus.
  function railSpace(){
    const h=Math.max(header.offsetHeight,rail.offsetHeight)
    if(h!==lastHeight){
      lastHeight=h
      sheet.style.setProperty('--rail-space',h+21+'px')
    }
    return h+21
  }
  function reveal(target){
    if(!sheet.open||!target?.closest?.('#paper')||!sheet.contains(target))return
    const pad=railSpace()+(parseFloat(getComputedStyle(target).scrollMarginTop)||0)
    const top=sheet.getBoundingClientRect().top
    const r=target.getBoundingClientRect()
    const low=top+sheet.clientHeight-12
    if(r.height>low-top-pad)return
    if(r.top<top+pad)sheet.scrollTop+=Math.floor(r.top-top-pad)
    else if(r.bottom>low)sheet.scrollTop+=Math.ceil(r.bottom-low)
  }
  sheet.addEventListener('scroll',scroll,{passive:true})
  sheet.addEventListener('focusin',e=>{
    const target=e.target
    if(!target.matches(':focus-visible'))return
    requestAnimationFrame(()=>{
      if(target===document.activeElement)reveal(target)
    })
  })
  if(typeof ResizeObserver!=='undefined'){
    const observer=new ResizeObserver(()=>{
      if(!sheet.open)return
      railSpace()
      reveal(document.activeElement)
    })
    for(const el of [sheet,header,rail])observer.observe(el)
  }

  // Keep only an in-memory bookmark in the journal that is currently open.
  // A place can occur twice (a seal and a line). No text or scroll position
  // is added to island saves, URLs, history or the postcard.
  sheet.addEventListener('click',e=>{
    if(sheet.dataset.kind!=='journal')return
    const node=e.target.closest('[data-bookmark]')
    mark=node?{id:node.dataset.bookmark,
      offset:node.getBoundingClientRect().top-sheet.getBoundingClientRect().top}:null
  },true)
  function returnToEntry(){
    if(!mark)return
    const entry=[...sheet.querySelectorAll('[data-bookmark]')].find(b=>b.dataset.bookmark===mark.id)
    const {offset}=mark
    mark=null
    if(!entry)return
    sheet.scrollTop+=entry.getBoundingClientRect().top-sheet.getBoundingClientRect().top-offset
    reveal(entry)
    entry.focus({preventScroll:true})
    scroll()
  }
  function start(destination){
    const [symbol,label]=dismissals[destination]
    close.setAttribute('aria-label',label)
    close.title=label
    close.innerHTML=icon(symbol)
    sheet.scrollTop=0
    scroll()
    sheet.querySelector('#heading').focus({preventScroll:true})
  }
  return {start,returnToEntry,forget(){mark=null}}
}
