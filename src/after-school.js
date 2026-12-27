import {illustrations} from './after-school-art.js'
import {icon} from './icons.js'

// The menu reflects only the fixed journal choices. It never reads a letter,
// issues a stamp, advances a lap, or serialises a separate checklist.
export function programme(isPaper=false){
  return [
    ['classroom',isPaper?'擦黑板':'进教室',isPaper?'值日留言':'最后一节课','hall','duty'],
    ['hoops','投三球',isPaper?'纸上球场':'课间十分钟','track','hoops'],
    ['boat','放纸船',isPaper?'纸上泳池':'捡起三颗星','track','pool'],
    ['plane','折纸飞机','知行楼','zhixing','zhixing','plane'],
    ['sketch','画一张画','静远庭院','jingyuan','jingyuan','pencil'],
    ['loan',isPaper?'选一本书':'进阅览室','图书馆','library','library','book'],
    ['stars','画星图','钟楼','clock','stars','moon'],
    ['leaf','捡一片叶','梧桐大道','avenue','avenue','leaf'],
    ['quiet',isPaper?'翻开午休那页':'坐一会儿','勖艾亭','pavilion','pavilion','sun'],
    ...isPaper?[]:[
      ['lap','跑一圈','田径场','track','laps','walker'],
      ['festival','校庆留影','菩提树下','bodhi',null,'camera']
    ],
    ['letter','毕业日 · 明信片','写给未来的自己','quay','ended','letter']
  ]
}
export function hasKeepsake(state,key){
  if(key==='ended')return state.ended
  if(key==='laps')return state.laps>0
  return !!(key&&state.wishes[key])
}
export function activities(paper,state,isPaper,onChoose){
  const lead=document.createElement('div'),list=document.createElement('div')
  lead.className='play-prints'
  list.className='play-index'
  paper.append(lead,list)
  for(const [key,label,note,stop,memory,symbol] of programme(isPaper)){
    const b=document.createElement('button'),done=hasKeepsake(state,memory)
    const picture=illustrations[key],footer=key==='letter'
    b.type='button'
    b.dataset.activity=key
    b.className=picture?'play-print':footer?'play-letter':'play-line'
    b.innerHTML=(picture?'<svg viewBox="0 0 180 120" aria-hidden="true">'+picture+'</svg>':icon(symbol,footer?26:23))+
      '<span><b></b><small></small></span>'
    b.querySelector('b').textContent=label
    b.querySelector('small').textContent=footer&&done?'重读或去大学岛收信':note
    if(done&&!footer){
      const mark=document.createElement('i')
      mark.className='play-mark'
      mark.innerHTML=icon('check',13)
      mark.title='手记里已有记录'
      b.setAttribute('aria-label',label+'，'+note+'，手记里已有记录')
      b.append(mark)
    }
    if(footer)b.insertAdjacentHTML('beforeend',icon('arrow',20))
    b.addEventListener('click',()=>onChoose(key,stop))
    const parent=picture?lead:footer?paper:list
    parent.append(b)
  }
}
