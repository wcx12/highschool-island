import {boards,drawBoard,inks} from './court-stands.js'

// Read four of the paper banners up close, also without WebGL.
const captions=['雨滴落在石阶前，水面上散开一圈圈细纹。','五条主叶脉从叶柄向外散开。','几颗星连成一条还没折好的小船。','太阳落山前，远远近近的山脊叠在一起。']
const hues=[0,5,10,11].map(i=>inks[i])
function element(tag,cls,holder){
  const el=document.createElement(tag)
  el.className=cls
  holder.append(el)
  return el
}
export function courtBook(paper,button,leave){
  const frame=element('figure','exhibit',paper)
  const art=element('div','exhibit-paper',frame)
  const picture=element('canvas','',art)
  picture.width=480;picture.height=1400
  picture.setAttribute('role','img')
  const g=picture.getContext('2d')
  const details=element('figcaption','',frame)
  details.setAttribute('aria-live','polite')
  details.setAttribute('aria-atomic','true')
  const count=element('div','exhibit-count',details)
  const title=element('h3','',details)
  const words=element('p','',details)
  const strip=element('div','exhibit-strip',details)
  strip.setAttribute('aria-hidden','true')
  if(g)g.scale(2,2)
  else art.hidden=true
  for(const color of hues)element('i','',strip).style.background=color
  let current=0
  function change(by){
    current=(current+by+boards.length)%boards.length
    const [name,body]=boards[current]
    for(const [i,swatch] of Array.from(strip.children).entries()){
      swatch.classList.toggle('chosen',i===current)
    }
    if(g)drawBoard(g,current,hues[current])
    picture.setAttribute('aria-label',captions[current])
    count.textContent='第 '+(current+1)+' 张　/　共 '+boards.length+' 张'
    title.textContent=name
    words.textContent=body
  }
  change(0)
  const controls=element('div','exhibit-actions',paper)
  button(controls,'上一张',()=>change(-1),'line','back')
  button(controls,'下一张',()=>change(1),'solid','arrow')
  button(controls,'合上',leave,'line')
  return {leave,change}
}
