import {fragment,fragments} from './memory.js'
import {icon} from './icons.js'

// Fiction written for the island. No real borrowing records or school texts.
const leaves={
  flood:{
    paper:'#dae5da',ink:'#145452',accent:'#cb6433',series:'江河小记',
    picture:'<circle cx="71" cy="69" r="11" fill="var(--accent)"/><path d="M0 88L43 73L65 82L105 58V146H0Z" fill="currentColor" opacity=".34"/><path d="M0 72Q24 65 43 88L81 103L105 96V146H0Z" fill="currentColor"/><path d="M9 104H72M33 109H90M15 119H66M53 126H80M21 132H50" stroke="var(--page)" stroke-width="1.17"/><path fill="var(--page)" d="M55 113H78L72 117H60Z"/><path fill="var(--accent)" d="M66 100V112H56Z"/>',
    passage:'夏天最后一场雨过去，台阶露出了三级。我拿尺子去量，发现水最高的时候，正好到长椅上刻的那颗星。',
    marginal:'一百零三页的铅笔印，是一把歪歪扭扭的尺。旁边写着，明年夏天再来量一次。'
  },
  nest:{
    paper:'#ecdec2',ink:'#6f4229',accent:'#9b4f29',series:'山城博物',
    picture:'<path d="M-4 128Q52 105 90 52M37 106Q32 77 43 61M62 86Q91 90 110 64" stroke="currentColor" stroke-width="2" fill="none"/><path d="M39 83Q48 48 66 60Q56 78 39 83M54 92Q90 81 87 103Q65 104 54 92M22 109Q26 82 9 80Q5 98 22 109" fill="#637248"/><path d="M49 98Q30 136 9 99Q32 108 49 98M74 124C53 110 76 103 74 124" fill="var(--accent)"/><path d="M40 100Q22 105 24 83Q29 97 40 100M86 97Q59 115 69 131Q93 114 86 97" fill="currentColor"/>',
    passage:'有只鸟把一小截蓝线织进了窝底。风从走廊吹上去，蓝线尾巴摇呀摇，像有人在树上悄悄举手。',
    marginal:'一百零三页画了一把剪刀，又用橡皮擦掉了。底下还看得清一句，让蓝线留在树上吧。'
  },
  atlas:{
    paper:'#f1d6b3',ink:'#783329',accent:'#bd4d27',series:'街角速写',
    picture:'<path d="M10 138V80H26V93H42V69H54V136M56 139V90H85V140" fill="currentColor" opacity=".25"/><path d="M7 136V112L30 98L51 110V136M49 136V86L70 77L92 90V136" fill="var(--accent)"/><path d="M5 113L28 96L51 110M45 91L69 74L93 89" stroke="currentColor" stroke-width="4" fill="none"/><path fill="var(--page)" d="M59 90H66V101H59ZM74 90H81V101H74ZM57 107H79V117H57ZM15 112H30V122H15Z"/><path d="M105 107H91V113H80V119H69V125H58V131H47V137H35V146H105Z" fill="currentColor"/>',
    passage:'一条街两头都有卖橘子的。上坡时只看见一片橘子皮，下坡时闻见橘子香。回过头，才看见整筐的橘子。',
    marginal:'同桌把第一百零三页的空格涂成了橙色。沿着折痕往下看，原来还画了两只伸出来接橘子的手。'
  }
}
export function pageNote(state){
  const selected=fragment(state,'library')
  return selected&&state.wishes.hall==='book'?leaves[selected[0]].marginal:null
}
export function bookChoice(paper,state,onMark){
  const wrap=document.createElement('section')
  wrap.className='book-choice'
  const covers=document.createElement('div')
  covers.className='book-covers'
  const open=document.createElement('article')
  open.className='book-page';open.setAttribute('aria-live','polite')
  const take=document.createElement('button')
  take.type='button';take.className='line loan-button'
  let selected=fragment(state,'library')||fragments.library[0]
  function read(){
    const [key,title]=selected
    for(const b of covers.children)b.setAttribute('aria-pressed',String(b.dataset.choice===key))
    const saved=state.wishes.library===key
    const page=leaves[key]
    open.innerHTML='<span>'+page.series+'　/　'+title+'</span><p>'+page.passage+'</p><small>—　103　—</small>'
    take.innerHTML=icon(saved?'check':'book',17)
    take.append(saved?'《'+title+'》已夹进手记':(state.wishes.library?'改借':'借走')+'《'+title+'》')
    take.setAttribute('aria-disabled',String(saved))
  }
  for(const entry of fragments.library){
    const [key,title]=entry,page=leaves[key]
    const b=document.createElement('button')
    b.type='button';b.setAttribute('aria-label','翻开《'+title+'》')
    b.dataset.choice=key
    b.style.setProperty('--accent',page.accent)
    b.style.setProperty('--page',page.paper)
    b.style.setProperty('--print',page.ink)
    b.innerHTML='<svg viewBox="0 0 103 146" aria-hidden="true"><rect width="103" height="146" fill="var(--page)"/>'+page.picture+
      '<text x="54" y="22" font-size="7" fill="currentColor" text-anchor="middle" letter-spacing="2">'+page.series+
      '</text><text x="54" y="45" text-anchor="middle" font-size="16" font-weight="700" fill="currentColor">'+title+
      '</text><rect height="146" width="6" fill="currentColor" opacity=".16"/><path d="M6 0V146" stroke="currentColor" stroke-width="1" opacity=".38"/></svg>'
    b.onclick=()=>{selected=entry;read()}
    covers.append(b)
  }
  take.onclick=()=>{
    if(state.wishes.library!==selected[0]){onMark(selected[0]);read()}
  }
  wrap.append(covers,open,take);paper.append(wrap)
  read()
}
