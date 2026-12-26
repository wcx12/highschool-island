import {universityLink} from './university.js'
import {mountMailbox} from './mailbox.js'
import {roomDrawing} from './room-art.js'
import {pocket,INBOX} from './postcard.js'
import {icon} from './icons.js'

export function makeRoom(host,{back,route}){
  let box,light=true
  function paint(journal=false){
    box??=pocket(INBOX)
    if(box.status!=='temporary')box.reload()
    host.replaceChildren()
    host.dataset.page=journal?'journal':'room'
    host.dataset.lamp=light?'on':'off'
    const item=(parent,tag,cls,title='')=>{
      const el=document.createElement(tag);el.className=cls;el.textContent=title
      parent.append(el);return el
    }
    function button(parent,cls,label,ic,action){
      const b=item(parent,'button',cls)
      b.type='button';b.innerHTML=icon(ic,19)
      item(b,'span','',label)
      b.addEventListener('click',action)
      return b
    }
    const bar=item(host,'nav','room-nav');bar.setAttribute('aria-label','联动演示')
    button(bar,'room-link','回高中岛','back',back)
    item(bar,'span','room-tag','备用演示')
    const toggle=button(bar,'room-link',journal?'第一间房':'手记',journal?'moon':'book',()=>route(!journal))
    toggle.id='room-toggle'
    if(journal){
      const main=item(host,'div','room-paper')
      item(main,'div','room-kicker','大学岛　/　第一间房')
      const title=item(main,'h1','room-heading','从黄花园寄来')
      title.tabIndex=-1
      const section=item(main,'div','room-mail')
      mountMailbox(section,'zh',box)
      item(main,'p','room-boundary','这里是高中岛的备用演示。同一网站和浏览器中，两边的手记可读到同一张已确认的来信。离线或换设备时，请重新选取文件。')
      universityLink(main)
      button(main,'line','回房间','moon',()=>route(false))
      title.focus({preventScroll:true})
      host.scrollTop=0
      return
    }
    const stage=item(host,'div','room-scene')
    const frame=item(stage,'div','room-frame')
    frame.innerHTML=roomDrawing()
    const lamp=button(frame,'room-pin room-switch',light?'关灯':'开灯','sun',()=>{
      light=!light
      host.dataset.lamp=light?'on':'off'
      lamp.querySelector('span').textContent=light?'关灯':'开灯'
      lamp.setAttribute('aria-pressed',String(light))
      tip.textContent=words()
    })
    lamp.setAttribute('aria-pressed',String(light));lamp.setAttribute('aria-label','台灯')
    const mail=button(frame,'room-pin room-letter',box.card?'拆开来信':'桌上的信封','letter',()=>route(true))
    mail.id='room-envelope'
    button(frame,'room-pin room-book','翻手记','book',()=>route(true))
    const heading=item(host,'div','room-label')
    item(heading,'div','room-kicker','大学岛　/　开学第一晚')
    const title=item(heading,'h1','room-heading','第一间房')
    title.tabIndex=-1
    const words=()=>!light?'窗外，桥上的灯一盏盏亮了。':box.card?'从黄花园寄来的字，等你拆开。':'打开信封，可以收下一张毕业明信片。'
    const tip=item(host,'p','room-tip',words())
    tip.setAttribute('role','status')
    title.focus({preventScroll:true})
    host.scrollTop=0
  }
  return {paint}
}
