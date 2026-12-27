import {icon} from './icons.js'
import {bookEntries,turnMemory,coverNames,layoutBook,BOOK_FILE} from './yearbook-data.js'
import {paintBook} from './yearbook-ink.js'

// Only named game choices reach this component. It never queries storage or
// receives a letter. A new panel, a new print and an exit all retire the URL.
export function yearbook({paper,button,back,stamps,wishes}){
  const book=bookEntries(stamps,wishes)
  let image='gate',selected=book.items.slice(0,2).map(item=>item.key)
  let revision=0,url=null
  const base=document.createElement('div')
  base.className='yb'
  base.innerHTML=`<div class="yb-proof">
    <div class="yb-frame"><img id="yb-print" width="1200" height="1680" alt="正在排印"></div>
    <p id="yb-status" role="status"></p>
  </div><div class="yb-tools">
    <div class="yb-covers" role="group" aria-label="选封面"></div>
    <div class="yb-save"><a id="yb-download" aria-disabled="true" download="${BOOK_FILE}" rel="noreferrer">${icon('export',17)}保存 PNG</a></div>
    <div class="yb-heading"><strong>选两段手记</strong><span id="yb-count"></span></div>
    <p class="yb-note"></p>
    <div class="yb-items" role="group" aria-label="放进纪念页的片段"></div>
    <p class="yb-privacy">在本机生成，只用游戏里的片段和印章。不会印出明信片正文。</p>
    </div>`
  paper.append(base)
  const get=s=>base.querySelector(s)
  const preview=get('#yb-print'),save=get('#yb-download'),status=get('#yb-status')
  const covers=get('.yb-covers'),fragments=get('.yb-items')
  function release(){
    if(url)URL.revokeObjectURL(url)
    url=null
  }
  function show(src,description){
    preview.alt=description
    preview.src=src
    save.setAttribute('href',src)
    save.removeAttribute('aria-disabled')
    base.setAttribute('aria-busy','false')
    status.textContent='1200 × 1680　·　手机也可长按图片保存'
  }
  function fail(){
    status.textContent='未能生成图片，请换一个封面重试。'
    base.setAttribute('aria-busy','false')
  }
  const canvas=document.createElement('canvas')
  function render(){
    const seq=++revision
    const data=layoutBook(book,selected,image)
    for(const b of covers.children)b.setAttribute('aria-pressed',String(b.dataset.cover===image))
    for(const b of fragments.children){
      const i=selected.indexOf(b.dataset.memory)
      b.setAttribute('aria-pressed',String(i>=0))
      b.querySelector('i').textContent=i<0?'+':String(i+1)
    }
    get('#yb-count').textContent=selected.length+' / 2'
    base.setAttribute('aria-busy','true')
    status.textContent='正在排印……'
    preview.removeAttribute('src')
    save.removeAttribute('href');save.setAttribute('aria-disabled','true')
    release()
    function fallback(){
      try{
        const src=canvas.toDataURL('image/png')
        if(!src.startsWith('data:image/png'))throw Error('no pixels')
        show(src,data.description)
      }catch{fail()}
    }
    try{
      paintBook(canvas,data)
      if(!canvas.toBlob){fallback();return}
      canvas.toBlob(blob=>{
        if(seq!==revision)return
        if(!blob){fallback();return}
        try{
          url=URL.createObjectURL(blob)
          show(url,data.description)
        }catch{fallback()}
      },'image/png')
    }catch{fail()}
  }
  for(const [key,name] of Object.entries(coverNames)){
    const b=button(covers,name,()=>{
      if(image!==key){image=key;render()}
    },'yb-choice',key==='gate'?'gate':'clock')
    b.dataset.cover=key
  }
  button(get('.yb-save'),'回到手记',back,'line','back')
  get('.yb-note').textContent=!book.items.length?'现在还是空白页。先存下来用笔写，或回到手记盖一枚章。':
    book.items.length>2?'点选中的片段能留白。再选第三段会换掉最早的一段。':'再点一次选中的片段，就能留白。'
  for(const item of book.items){
    const b=button(fragments,'',()=>{
      selected=turnMemory(book.items,selected,item.key)
      render()
    },'yb-memory')
    b.dataset.memory=item.key
    b.innerHTML='<i aria-hidden="true"></i><span><strong></strong><small></small></span>'
    b.querySelector('strong').textContent=item.label+' · '+item.title
    b.querySelector('small').textContent=item.body
  }
  if(book.items.length){
    const heading=get('.yb-heading')
    const jump=button(heading,'看成品',()=>{
      const sheet=base.closest('dialog')
      if(sheet)sheet.scrollTop=0
      preview.tabIndex=-1
      preview.focus({preventScroll:true})
    },'yb-back','eye')
    jump.setAttribute('aria-controls','yb-print')
  }else fragments.hidden=true
  render()
  return ()=>{
    revision++
    release()
    preview.removeAttribute('src');save.removeAttribute('href')
    canvas.width=canvas.height=1
  }
}
