import {pocket,INBOX,readFileCard,sameCard} from './postcard.js'
import {letterView} from './postcard-art.js'

// This receiver is independent of the renderer and of both games' progress stores.
export function mountMailbox(host,lang='zh',box=pocket(INBOX)){
  const t=(zh,en)=>lang==='en'?en:zh
  const holder=document.createElement('section')
  holder.className='hy-inbox'
  holder.setAttribute('aria-label',t('黄花园的明信片','Postcard from Huanghuayuan'))
  const field=document.createElement('input');field.type='file'
  field.accept='.json,application/json';field.hidden=true
  const info=document.createElement('div')
  info.setAttribute('role','status');info.className='hy-notice'
  const content=document.createElement('div')
  const buttons=document.createElement('div');buttons.className='hy-actions'
  holder.append(info,content,field,buttons)
  host.replaceChildren(holder)
  let generation=0
  function note(s){
    const p=document.createElement('p');p.textContent=s;content.append(p)
  }
  function action(label,fn,style=''){
    const b=document.createElement('button');b.type='button';b.textContent=label
    if(style)b.className=style
    b.addEventListener('click',fn);buttons.append(b);return b
  }
  function update(message=''){
    generation++
    info.textContent=message
    content.replaceChildren();buttons.replaceChildren()
  }
  function result(code){
    switch(code){
    case 'ok':return show(t('收进手记了。','Saved to the journal.'))
    case 'repeat':return show(t('这张已经在手记里了。','This card is already here.'))
    case 'temporary':return show()
    case 'protected':case 'changed':return show()
    case 'failed':return show(t('没能删除本机副本，原有记录还在。','Could not delete the local copy. It is still here.'))
    default:return show(t('没有更改来信。','No changes were made.'))
    }
  }
  function show(message=''){
    update(message)
    if(box.status==='changed'){
      note(t('另一页改过来信，请重新读取。','Another tab changed your card. Reload it to continue.'))
      action(t('重新读取','Reload card'),()=>{box.reload();show()})
      return
    }
    if(box.status==='protected'){
      note(t('本机有较新或无法识别的来信，已保留原样。','An unrecognised or newer card was left untouched.'))
      return
    }
    if(box.status==='temporary')note(t('浏览器暂时无法写入。当前卡片只能在这页查看，重新载入后以原记录为准。','Storage is unavailable. This card will last only on this page.'))
    if(box.card)content.append(letterView(box.card,lang))
    else note(t('手记里还没有来信。可以从高中岛导入一张，也可以让这一页先空着。','No postcard yet. Bring one from High School Island or leave this page blank.'))
    note(t('只读取你选择的 JSON 文件。确认后在本浏览器保存明文，同一网站和共用设备的使用者可能看到。','Only the selected JSON file is read. If you confirm, the card is stored as plain text. Others using this browser and pages on this site may see it.'))
    action(t('选取明信片文件','Choose a card file'),()=>{field.value='';field.click()},'hy-primary')
    if(box.card)action(t('移除本机来信','Remove local card'),confirmRemoval)
  }
  function confirmRemoval(){
    update(t('从手记移除这张卡？','Remove this card from your journal?'))
    note(t('高中岛的原件和已下载的文件仍会保留。','Your sender copy and downloaded file will be kept.'))
    action(t('保留','Keep it'),()=>show())
    action(t('确认移除','Remove'),()=>{
      const code=box.write(null,{replace:true})
      if(['ok','temporary'].includes(code))show(t('已移除这页的来信。','Removed from this page.'))
      else result(code)
    },'hy-danger')
  }
  async function receive(){
    const file=field.files?.[0]
    if(!file)return
    const id=++generation
    const res=await readFileCard(file)
    if(!holder.isConnected||generation!==id)return
    field.value=''
    const problems={
      empty:t('这是一张空卡，没有改动手记。','Empty file or card. Nothing changed.'),
      invalid:t('无法读取。请选高中岛导出的明信片 JSON 文件。','Choose a postcard JSON file from High School Island.'),
      version:t('这个版本暂时打不开，原来的卡还在。','Unsupported card version. Your previous card was kept.'),
      oversize:t('文件超过 12 KiB，请重新选择。','The file is larger than 12 KiB.'),
      long:t('文字超过 240 字，未导入。','Card exceeds 240 characters.')
    }
    if(res.status!=='ok')return show(problems[res.status]||'')
    if(sameCard(res.card,box.card))return result('repeat')
    update(t('先读一遍，确认后才会收下。','Preview the card before saving it.'))
    content.append(letterView(res.card,lang))
    if(box.card)note(t('手记只留一张。替换后旧卡会从这台设备的手记里移除。','Your journal holds one card. Replacing it removes the current one from this browser.'))
    const accept=box.card?t('替换原卡','Replace card'):t('收进手记','Add to journal')
    action(accept,()=>result(box.write(res.card,{replace:!!box.card})),'hy-primary')
    action(t('取消导入','Cancel import'),()=>show())
    holder.scrollIntoView({block:'nearest'})
  }
  field.addEventListener('change',receive)
  show()
  return {show,refresh(){if(box.status!=='temporary')box.reload();show()}}
}
