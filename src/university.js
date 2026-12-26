import {icon} from './icons.js'

// The destination is constant. A visit never carries a card or even a card ID.
export const universityEntrance='https://wcx12.github.io/university-island/zh/#huanghuayuan'
export function universityLink(parent){
  const a=document.createElement('a')
  a.className='hy-university'
  a.setAttribute('href',universityEntrance)
  a.target='_blank'
  a.rel='noopener noreferrer'
  a.referrerPolicy='no-referrer'
  a.innerHTML=icon('letter',22)+'<span>去大学岛收信<small>打开正式手记 · 新窗口</small></span>'+icon('arrow',19)
  parent.append(a)
  return a
}
