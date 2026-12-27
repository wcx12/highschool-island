// No mailbox, raw message or profile fields. The print is a projection of
// already unlocked game text, not a save file and never an importable letter.
import {places} from './places.js'
import {fragments} from './memory.js'

const eventNames={pool:'纸船',hoops:'课间三球',stars:'星图',duty:'值日'}
const options=['avenue','pavilion','motto','zhixing','library','jingyuan','hoops','pool','clock','stars','hall','duty','bodhi']
export const coverNames=Object.freeze({gate:'校门',tower:'钟楼'})
export const BOOK_FILE='huanghuayuan.yearbook.png'

export function bookEntries(stamps=[],wishes={}){
  if(!Array.isArray(stamps))stamps=[]
  if(!wishes||typeof wishes!=='object'||Array.isArray(wishes))wishes={}
  const earned=places.filter(p=>stamps.includes(p.id))
  const items=[]
  for(const key of options){
    if(!Object.hasOwn(wishes,key))continue
    const choice=fragments[key]?.find(f=>f[0]===wishes[key])
    if(!choice)continue
    const place=places.find(p=>p.id===key)
    const label=place?.name||eventNames[key]
    items.push({key,label,title:choice[1],body:choice[2]})
  }
  // Pages with just a seal still carry a short printed line.
  for(const p of earned){
    if(items.some(item=>item.key===p.id))continue
    items.push({key:p.id,label:p.name,title:p.stamp,body:p.intro})
  }
  const seals=places.map(p=>({text:p.stamp,short:p.short,active:earned.includes(p)}))
  return {items,seals,count:earned.length}
}

export function turnMemory(items,selected,key){
  const valid=[...new Set(selected)].filter(k=>items.some(i=>i.key===k)).slice(-2)
  if(!items.some(i=>i.key===key))return valid
  if(valid.includes(key))return valid.filter(k=>k!==key)
  return [...valid,key].slice(-2)
}
export function layoutBook(book,selected,cover){
  const image=Object.hasOwn(coverNames,cover)?cover:'gate'
  const entries=[...new Set(selected)].map(k=>book.items.find(i=>i.key===k)).filter(Boolean).slice(-2)
  const detail=entries.map(x=>x.label+'，'+x.body).join(' ')
  const marks=book.seals.filter(s=>s.active).map(s=>s.text).join('、')
  return {image,entries,count:book.count,seals:book.seals,
    description:coverNames[image]+'插画。'+(detail||'两行空白，留给以后。')+
      (marks?' 已收集 '+book.count+' 枚印章。'+marks+'。':' 还没有印章。')}
}
