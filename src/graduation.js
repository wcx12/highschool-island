import {OUTBOX,pocket,compose,lengthOf,LIMIT,serializeCard,CARD_NAME} from './postcard.js'
import {universityLink} from './university.js'
import {letterView,postcardPrint} from './postcard-art.js'

function download(card){
  const url=URL.createObjectURL(new Blob([serializeCard(card)],{type:'application/json;charset=utf-8'}))
  try{
    const a=document.createElement('a');a.href=url;a.download=CARD_NAME;a.rel='noreferrer'
    document.body.append(a)
    try{a.click()}finally{a.remove()}
  }finally{setTimeout(()=>URL.revokeObjectURL(url),45000)}
}
// Skip, local save and export-only are separate player choices.
export function makeGraduation({paper,panel,option,button,row,paragraph,journal,storage,desk,walkBack,keepsakeLink}){
  const state=storage.state
  let out
  function open(){
    if(!out)out=pocket(OUTBOX)
    else if(out.status!=='temporary')out.reload()
    panel('高中岛　/　毕业日','最后一次放学','graduation')
    const print=document.createElement('div');print.className='hy-envelope'
    print.innerHTML=postcardPrint(state.wishes.avenue);paper.append(print)
    paragraph('教室的钟走到五点。有人抱着一摞书，腾出一只手，回头把灯关了。')
    if(state.stamps.length)paragraph('手记里有 '+state.stamps.length+' 枚印章。'+(state.wishes.avenue?'梧桐叶夹了很久，翻开书，叶尖还有一点翘。':''),'muted')
    if(out.card)option('重读毕业明信片',out.status==='temporary'?'仅在本页保留':'打开本机原件，再下载一份','letter',()=>end(out.card,'saved'))
    option(out.card?'另写一张':'给以后写张明信片','写下此刻想留住的一句话','stamp',()=>write())
    option('不写，去下一站','可以随时回来补写','route',()=>end(null,'skip'))
    keepsakeLink?.()
    button(row(),'回到手记',journal,'line','back')
  }
  function markEnd(){
    if(state.ended)return
    state.ended=true;storage.save()
  }
  function write(){
    panel('高中岛　/　毕业日','想给以后留句话吗？','writer')
    const leaf=state.wishes.avenue||null
    const print=letterView({message:'',leaf})
    const field=document.createElement('textarea')
    field.id='hy-writing'
    field.placeholder='比如，明年春天，还会一起跑步吗？'
    field.setAttribute('aria-label','写给以后的我')
    field.setAttribute('aria-describedby','hy-limit hy-privacy')
    field.rows=4
    for(const name of ['autocomplete','autocapitalize','autocorrect'])field.setAttribute(name,'off')
    field.spellcheck=false
    print.querySelector('.hy-message').replaceWith(field)
    paper.append(print)
    const meter=paragraph('','muted hy-limit');meter.id='hy-limit'
    function count(){
      const n=lengthOf(field.value.trim())
      meter.textContent=n+' / '+LIMIT+' 字'
      meter.classList.toggle('hy-long',n>LIMIT)
    }
    count()
    field.addEventListener('input',count)
    const sendLeaf=leaf?document.createElement('input'):null
    if(leaf){
      const label=document.createElement('label')
      label.className='hy-add-leaf';sendLeaf.type='checkbox';sendLeaf.checked=true
      label.append(sendLeaf,'把手记里的梧桐叶一起夹进去');paper.append(label)
      sendLeaf.addEventListener('change',()=>{
        const updated=letterView({message:'',leaf:sendLeaf.checked?leaf:null})
        for(const cls of ['.hy-print','.hy-foot'])print.querySelector(cls).replaceWith(updated.querySelector(cls))
      })
    }
    const priv=paragraph('请避开姓名、联系方式等隐私。本机和文件都以明文保存，同一网站及共用设备的使用者可能看到。文字不会上传。','muted')
    priv.id='hy-privacy'
    const note=paragraph('','hy-warn');note.setAttribute('role','status')
    field.addEventListener('input',()=>{note.textContent=''})
    const act=row()
    function send(keep){
      const r=compose(field.value,sendLeaf?.checked?leaf:null)
      if(r.status==='empty'){end(null,'skip');return}
      if(r.status!=='ok'){
        note.textContent=['long','oversize'].includes(r.status)?'超过 240 字了，删去一点再试。':'文字里有无法读取的字符，请检查后重试。'
        field.focus();return
      }
      if(keep){
        const status=out.write(r.card)
        if(status==='confirm'){
          review(r.card)
          return
        }
        if(!['repeat','ok','temporary'].includes(status)){
          note.textContent='本机已有较新、损坏或被另一页更改的卡片，已保留原样。仍可只下载本次文件。'
          return
        }
        end(r.card,'saved')
      }else{
        try{download(r.card)}
        catch{note.textContent='浏览器无法下载，请改用保存在本机。';return}
        end(r.card,'file')
      }
    }
    button(act,'留在本机',()=>send(true),'solid','stamp')
    button(act,'只下载',()=>send(false),'line','down')
    button(row(),'跳过',()=>end(null,'skip'),'line','arrow')
    button(paper.lastElementChild,'返回',open,'line','back')
  }
  function review(card){
    panel('毕业日　/　本机原件','替换上一张卡吗？','replace')
    paragraph('本机只保留一张原件。你下载过的文件和已导入的来信都不会更改。')
    paper.append(letterView(card))
    button(row(),'确认替换',()=>{
      const status=out.write(card,{replace:true})
      if(['ok','temporary','repeat'].includes(status))end(card,'saved')
      else end(card,'conflict')
    },'solid','check')
    button(paper.lastElementChild,'保留原件',open,'line','back')
  }
  function remove(){
    panel('毕业日　/　本机原件','移除这张明信片？','erase')
    paragraph('仅移除高中岛的本机原件。已导入的来信和下载的文件会继续保留。')
    const act=row()
    button(act,'保留',open,'line','back')
    button(act,'确认移除',()=>{
      const status=out.write(null,{replace:true})
      if(['ok','temporary'].includes(status))open()
      else{
        out.reload()
        open();paragraph('未能移除，浏览器阻止了写入或记录已发生变化。','hy-warn')
      }
    },'line','close')
  }
  function end(card,mode){
    markEnd()
    panel('高中岛　/　江边','船到岸了','ending')
    if(card){
      if(mode==='saved')paragraph(out.status==='temporary'?'浏览器暂时写不进去，原件仅在本页。离开前请下载文件。':'毕业明信片收在本机，随时可以回来重读。')
      if(mode==='file')paragraph('已请求下载。请在设备的下载记录里查看，未另存这张卡到高中岛。')
      if(mode==='conflict')paragraph('另一页改过原件，没有替换。请下载本次文件。')
      paper.append(letterView(card))
      const act=row()
      const feedback=paragraph('','hy-feedback muted');feedback.setAttribute('role','status')
      button(act,mode==='file'?'再次下载':'下载明信片',()=>{
        try{download(card);feedback.textContent='请在下载记录里找到 '+CARD_NAME}
        catch{feedback.textContent='浏览器未能下载。请检查下载设置。'}
      },'solid','down')
      if(mode==='saved')button(act,'移除原件',remove,'line','close')
      paragraph('去大学岛后，选取下载的 JSON 文件。预览后点“收进手记”。跳转时不会带上卡片，请保管好文件。','muted')
    }else{
      paragraph('背包很轻。到对岸以后，找一张靠窗的桌子，把这本手记放在灯下。')
      paragraph('没有写入新卡，原有进度保留。想写时，回手记找“毕业日”。','muted')
    }
    if(storage.status!=='ok')paragraph('当前浏览器无法长期保存游戏进度。','muted')
    universityLink(paper)
    option('备用 · 大学岛 · 第一间房','高中岛内的演示，可离线体验','letter',()=>desk(false))
    option('备用 · 大学手记 · 阅读版','高中岛内的演示，直接看信','book',()=>desk(true))
    keepsakeLink?.()
    const back=row()
    button(back,'回到高中手记',journal,'line','back')
    if(walkBack)walkBack(back)
  }
  return open
}
