import * as T from 'three'
import {classify,makeDisplay,readDisplay,writeDisplay,displayOptions} from './quality.js'
import {buildWorld} from './world.js'
import {makeFestival} from './festival.js'
import {makeDrizzle} from './drizzle.js'
import {caption,takePicture,darkroom} from './prints.js'
import {makePortraitLens} from './portrait-lens.js'
import {fromPhoto,stepPhoto} from './after-photo.js'
import {SHOTS,setPlate} from './plan.js'
import {photoNotes} from './photo-notes.js'
import {courtBook} from './court-book.js'
import {SKIES} from './light.js'
import {places,placeById,ORIGIN,leafStop,artStop,modelStop,pairStop,mapStops,squareStop} from './places.js'
import {makeWalk} from './walk.js'
import {createSave,SKIES_ALLOWED} from './state.js'
import {icon,iconize} from './icons.js'
import {sheetNavigation,dismissTo} from './sheet.js'
import {activities} from './after-school.js'
import {makeGraduation} from './graduation.js'
import {yearbook} from './yearbook.js'
import {flightPage} from './flight-page.js'
import {makeStars,nightMark} from './stargaze.js'
import {bookChoice} from './loan.js'
import {makeReader} from './reader.js'
import {makeClassroom} from './classroom.js'
import {pupil} from './pupil.js'
import {dutyPage} from './duty-page.js'
import {makePractice} from './practice.js'
import {basketNotes} from './hoops.js'
import {makeCourt} from './practice-court.js'
import {makeSailing} from './sailing.js'
import {waterNotes} from './boat.js'
import {breeze} from './breeze.js'
import {makeRain} from './after-rain.js'
import {makePool} from './pool-scene.js'
import {makeReadingHall} from './reading-hall.js'
import {makeRoom} from './room.js'
import {makeBreak,benchExit} from './quiet.js'
import {paperMap} from './paper-map.js'
import {fragment} from './memory.js'
import {memoryChoice,sealStrip} from './stamps.js'
import {fieldBook} from './field-book.js'
import {rowStop} from './row-plan.js'
import {clamp} from './math.js'
import {angle} from './district.js'
import {lapLength,trackPin} from './oval.js'
import {formatSeconds,lapNotes} from './lap.js'

const $=id=>document.getElementById(id)
const canvas=$('campus'),dialog=$('sheet'),paper=$('paper'),body=document.body
const storage=createSave(),state=storage.state
let renderer,camera,world,walk,lens,quiet,display,budget,readingHall,reader,pool,showers,leaves
let lost=false,wasBusy=false,starBook=null,starsRead=false,sailing=null,boatRead=false
let classroom=null,studentView=null
let festival=null,drizzle=null,court=null,practice=null,courtRead=false
let mode='welcome',shotKey='gate',underPhoto='welcome',reading=false,changing=false
let clock=0,lastFrame=0,lastSave=0,nextFrame=0,lastUi=0
let tier='high',movingFrame=null,toastTimer,has3D=false
const media=matchMedia('(prefers-reduced-motion: reduce)')
let reduced=media.matches,room=null,deferred=false
iconize()
const sheets=sheetNavigation(dialog)
// A short fling on a canvas can consume the following native button click
// on touch browsers. Keep this local to game surfaces, never the scrollable sheet.
for(const surface of [canvas,$('stick')]){
  surface.addEventListener('touchmove',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
}
function message(text){
  $('toast').textContent=text;$('toast').hidden=false
  clearTimeout(toastTimer)
  toastTimer=setTimeout(()=>{$('toast').hidden=true},3100)
}
let clearPrint=null,exhibit=null
function releasePrint(){
  clearPrint?.()
  clearPrint=null
}
function close(){
  sheets.forget()
  exhibit=null
  releasePrint()
  if(dialog.open)dialog.close()
  if(!reading&&has3D&&mode!=='room')canvas.focus({preventScroll:true})
  lastFrame=performance.now();nextFrame=lastFrame;wasBusy=false;requestDraw()
}
function panel(chapter,title,kind){
  delete body.dataset.bookClosed
  display?.clear()
  exhibit=null
  releasePrint()
  walk?.release()
  reader?.release();studentView?.release()
  paper.replaceChildren()
  $('chapter').textContent=chapter
  $('heading').textContent=title
  dialog.dataset.kind=kind
  if(!dialog.open)dialog.showModal()
  sheets.start(dismissTo(kind,reading,has3D&&!lost))
}
function paragraph(text,cls=''){
  const p=document.createElement('p')
  p.textContent=text;p.className=cls;paper.append(p);return p
}
function row(){
  const el=document.createElement('div');el.className='row';paper.append(el);return el
}
function button(parent,label,fn,cls='line',symbol=''){
  const b=document.createElement('button');b.type='button';b.className=cls
  if(symbol)b.innerHTML=icon(symbol,18)
  b.append(label);b.addEventListener('click',fn);parent.append(b);return b
}
function option(title,sub,name,fn,right='arrow'){
  const b=document.createElement('button');b.type='button';b.className='option'
  b.innerHTML=icon(name,22)+'<span class="info"><b></b><small></small></span>'+icon(right,17)
  b.querySelector('b').textContent=title;b.querySelector('small').textContent=sub
  b.addEventListener('click',fn);paper.append(b);return b
}
function updateUI(){
  $('count').textContent=state.stamps.length
  $('start').querySelector('span').textContent=state.last?'继续散步':'走进校园'
}
function setMode(value){
  delete body.dataset.bookClosed
  const leavePlate=mode==='photo'&&value!=='photo'
  if(value!==mode)display?.clear()
  if(mode==='walk'&&value!=='walk'){showers?.clear();leaves?.clear()}
  if(mode==='photo'&&shotKey==='pool'||mode==='boat')pool?.release()
  if(festival)festival.visible=false
  if(drizzle)drizzle.group.visible=false
  if(mode==='hoops')practice?.leave()
  if(mode==='rest')quiet?.hide()
  if(mode==='library')reader?.release()
  if(mode==='classroom')studentView?.release()
  body.dataset.mode=mode=value
  if(leavePlate&&has3D&&!lost&&display.level)buffer()
  body.removeAttribute('data-clean')
  $('toast').hidden=true
  if(mode!=='walk')walk?.pause()
  if(mode!=='photo')body.dataset.ready=mode
  reading=mode==='reading'
  updateUI()
}
function visit(id,stamp=false){
  if(!Object.hasOwn(placeById,id))return
  if(!state.visited.includes(id))state.visited.push(id)
  if(stamp&&!state.stamps.includes(id))state.stamps.push(id)
  storage.save()
  updateUI()
}
function remember(){
  if(!walk||mode!=='walk')return
  state.last=walk.position;storage.save()
}
function begin(position=null){
  if(!has3D){readBook();return}
  close();setMode('walk')
  world.light.set(state.sky)
  walk.start(position||state.last||ORIGIN)
  $('direction').hidden=true
  $('hint').style.opacity='1'
  lastUi=clock
  updateNear(walk.near)
  requestDraw(true)
}
function intro(){
  if(!has3D){readBook();return}
  if(mode==='walk')remember()
  close()
  setMode('welcome')
  world.light.set('gate')
  size()
}
function photo(key){
  if(!has3D||!Object.hasOwn(SHOTS,key))return
  if(mode==='walk')remember()
  if(mode!=='photo')underPhoto=mode
  close();setMode('photo');shotKey=key
  // On a deep link, copying or reloading after turning a page should show
  // the current picture. The only variable here is an existing SHOTS key.
  if(location.hash.startsWith('#photo-')&&location.hash!=='#photo-'+key){
    try{history.replaceState(history.state,'','#photo-'+key)}catch{/* Local file viewers may disable history. */}
  }
  if(key==='festival'){
    festival??=makeFestival(world)
    festival.visible=true
  }
  if(key==='drizzle'){
    drizzle??=makeDrizzle(world)
    drizzle.group.visible=true
  }
  $('shotTitle').textContent=SHOTS[key].label
  $('readSource').setAttribute('aria-label','查看'+SHOTS[key].label+'的取景出处')
  const order=Object.keys(SHOTS)
  const prefix=key==='leaves'?'校景习作 · 地点待考':key==='zhengxin'?'校方旧照 · 2019':
    key==='zhixing'?'校方近照 · 校区待考':key==='bookFront'?'拍摄日待考':
    ['straight','bookSide'].includes(key)?'校方旧照 · 2013':key==='curve'?'校方旧照 · 2018':
    ['xuai','lantern','row','drizzle'].includes(key)?'校方图集 · 2020':key==='festival'?'临时布景 · 2023':'黄花园 · 取景'
  $('lens').textContent=prefix+'　'+String(order.indexOf(key)+1).padStart(2,'0')+' / '+order.length
  const action=fromPhoto(key)
  const enter=$('enterShot')
  enter.innerHTML=icon(action.icon,18)+'<span></span>'
  enter.querySelector('span').textContent=action.label
  for(const b of $('strip').children)b.setAttribute('aria-current',String(b.dataset.key===key))
  size();body.dataset.ready=key
}
function turnPhoto(delta){
  const keyboard=$('strip').contains(document.activeElement)
  photo(stepPhoto(shotKey,delta))
  if(keyboard)$('strip').querySelector('[aria-current=true]')?.focus({preventScroll:true})
}
function enterPhoto(){
  if(mode!=='photo'||!has3D||lost)return
  const {screen,start,dest}=fromPhoto(shotKey)
  if(screen==='boat'){enterPool();return}
  if(screen==='library'){enterLibrary();return}
  if(screen==='stand'){frameStop(exhibitFront);jumpTo(placeById.album);return}
  // Stand back from the oblique lens so the first character is in frame
  // on narrow screens. Returning from the photo still restores the walk.
  if(dest===placeById.motto){frameStop(dest);jumpTo(dest);return}
  if(screen==='stars'){begin(placeById.clock);drawStars();return}
  // Never drop the player at camera altitude or give a stamp for looking.
  // Walk on the existing surface, so movement or the stop button takes over.
  begin(start)
  remember()
  if(walk.near===dest){
    visit(dest.id)
    message('到了 · '+dest.name)
  }else if(!walk.goTo(dest))jumpTo(dest)
}
function leavePhoto(){
  if(underPhoto==='library'){setMode('library');size()}
  else if(underPhoto==='walk')begin()
  else if(underPhoto==='reading')readBook()
  else intro()
}
function updateNear(near){
  const b=$('prompt')
  b.hidden=!near
  b.replaceChildren()
  if(near){
    const glyph=near===rowStop?'leaf':near.id===squareStop.id?'camera':state.stamps.includes(near.id)?'book':'stamp'
    b.innerHTML=icon(glyph)+'<span></span><small></small><kbd>E</kbd>'
    b.querySelector('span').textContent=near.action
    b.querySelector('small').textContent=near.name
    $('hint').style.opacity='0'
  }
}
// Two viewpoints, one entry. The player may stop the short walk at any
// point. Pressing the photo's entry link always leads to the front again.
const exhibitFront=Object.freeze({...placeById.album})
function frameStop(p){
  walk.setMode(p===modelStop||p===pairStop?'eyes':'follow')
  walk.center()
}
function reachView(target){
  if(mode!=='walk')begin()
  close()
  if(reduced){
    frameStop(target)
    jumpTo(target)
  }else walk.goTo(target)
}
function arrived(p){
  if(p===modelStop||p===exhibitFront||p===pairStop||p===placeById.motto)frameStop(p)
  remember()
  visit(p.id)
  message('到了 · '+p.name)
}
function go(p){
  if(!has3D||reading){place(p);return}
  if(mode!=='walk')begin()
  close()
  if(walk.near===p)place(p)
  else walk.goTo(p)
}
function drawStars(){
  starsRead=reading||!has3D
  if(mode==='walk')remember()
  close();setMode('stars')
  $('stars').classList.toggle('paper-sky',starsRead)
  starBook??=makeStars($('stars'),{
    quit:()=>{
      if(starsRead)readBook()
      else begin()
      place(placeById.clock)
    },
    keep:key=>{state.wishes.stars=key;visit('clock',true)}
  })
  starBook.start(state.wishes.stars)
  if(!starsRead)size()
}
function enterCourt(from='track'){
  courtRead=reading||!has3D||lost
  if(mode==='walk')remember()
  close();setMode('hoops')
  if(!courtRead)court??=makeCourt(world)
  practice??=makePractice($('practice'),{
    request:()=>requestDraw(true),active:()=>mode==='hoops'&&(!lost||courtRead)&&!dialog.open,
    quit:key=>{
      if(courtRead)readBook()
      else begin(placeById[key])
      place(placeById[key])
    },
    keep:(count,key)=>{
      const best=basketNotes.findIndex(n=>n[0]===state.wishes.hoops)
      if(best<count)state.wishes.hoops=key
      visit('track')
    }
  })
  practice.start({from,scene:courtRead?null:court,note:state.wishes.hall==='ball',reduced})
}
function enterPool(){
  boatRead=reading||!has3D||lost
  if(mode==='walk')remember()
  close();setMode('boat')
  if(!boatRead)pool??=makePool(world.palette)
  sailing??=makeSailing($('sailing'),{
    request:()=>requestDraw(true),active:()=>mode==='boat'&&(!lost||boatRead)&&!dialog.open,
    quit:()=>{
      if(boatRead)readBook()
      else begin(placeById.track)
      place(placeById.track)
    },
    keep:(key,count)=>{
      if(waterNotes.findIndex(n=>n[0]===state.wishes.pool)<count)state.wishes.pool=key
      visit('track')
    }
  })
  sailing.start(boatRead?null:pool,reduced)
  if(!boatRead)size()
  else requestDraw()
}
function enterClass(){
  if(!has3D||lost){readBook();place(placeById.hall);return}
  if(mode==='walk')remember()
  close();setMode('classroom')
  classroom??=makeClassroom(world)
  studentView??=pupil(camera,classroom.scene,canvas,{
    enabled:()=>mode==='classroom'&&!lost&&!dialog.open,
    pick:openNote,quit:leaveClass,activity:region=>region==='window'?classSeat(1):duty()
  })
  classroom.weather(state.sky)
  classroom.updateBoard(state.wishes.duty)
  world.light.set(state.sky)
  world.light.focus(59,13,-167,33,true)
  classSeat(0)
  message('拖动环顾，点课桌或黑板试试。')
}
function classSeat(i){
  if(mode!=='classroom')return
  if(i===undefined)studentView.cycle()
  else studentView.start(i)
  $('toast').hidden=true
  requestDraw(true)
}
function leaveClass(){
  begin(placeById.hall)
  remember()
}
function openNote(){
  if(mode!=='classroom')return
  panel('最后一节课　/　课桌','给同桌的纸条','notes')
  paragraph('作业本下面压着三张纸条。拐角有点皱，像是被人捏着犹豫了好一会儿。')
  const record=key=>{
    state.wishes.hall=key;visit('hall',true)
    response()
  }
  memoryChoice(paper,placeById.hall,state,record)
  const actions=row()
  function response(){
    actions.replaceChildren()
    const choice=state.wishes.hall
    if(choice==='ball')button(actions,'下课，一起投三球',()=>enterCourt('hall'),'solid','basket')
    if(choice==='book')button(actions,'去还书',()=>{begin(placeById.library);enterLibrary()},'solid','book')
    if(choice==='umbrella')button(actions,'撑伞下楼',()=>{
      state.sky='shower';storage.save()
      leaveClass()
    },'solid','walker')
    button(actions,'放回桌上',close,'line','back')
  }
  response()
}
function duty(){
  panel('最后一节课　/　值日','擦黑板','duty')
  dutyPage({paper,button,chosen:state.wishes.duty,onWrite:key=>{
    state.wishes.duty=key
    visit('hall',true)
    classroom?.updateBoard(key)
    if(mode==='classroom')requestDraw(true)
  },close:()=>reading?place(placeById.hall):close()})
}
function enterLibrary(){
  if(!has3D||!walk)return
  remember()
  close();setMode('library')
  readingHall??=makeReadingHall(world.palette)
  reader??=makeReader(camera,readingHall.scene,canvas,{
    enabled:()=>mode==='library'&&!lost&&!dialog.open,
    pick:chooseBook,quit:leaveLibrary
  })
  reader.start()
  requestDraw(true)
  message('轻点桌面或书架选书，拖动画面环顾。')
}
function chooseBook(){
  panel('图书馆　/　借阅卡','书翻到一百零三页','loan')
  bookChoice(paper,state,key=>{
    state.wishes.library=key;visit('library',true)
    describe()
  })
  const clue=paragraph('','muted')
  function describe(){
    clue.textContent=state.wishes.library?'借阅卡夹进手记了。到至善楼拆开「还书」纸条，看看空白处的铅笔印。':'选一本翻翻。可以借走一本，也可以随时合上。'
  }
  describe()
  const a=row()
  button(a,'合上书',close,'solid','book')
  button(a,'去至善楼',()=>jumpTo(placeById.hall),'line','route')
}
function leaveLibrary(){
  begin(placeById.library)
  remember()
}
function breakTime(){
  if(!has3D||!walk)return
  remember()
  close();setMode('rest')
  world.light.set(state.sky)
  quiet??=makeBreak(camera,world,walk,key=>{
    state.wishes.pavilion=key;visit('pavilion',true)
  })
  quiet.start(state.wishes.pavilion)
  requestDraw(true)
  $('stand').focus({preventScroll:true})
}
function stand(){
  begin(benchExit)
  remember()
}
function startLap(){
  if(!has3D){readBook();return}
  begin(trackPin)
  $('hint').style.opacity='0'
  walk.startLap()
  requestDraw(true)
}
function lapDisplay(lap){
  const wrap=$('lap')
  if(!lap){
    body.removeAttribute('data-lap')
    wrap.hidden=true
    return
  }
  if(wrap.hidden){
    body.setAttribute('data-lap','')
    wrap.hidden=false
  }
  function label(id,s){if($(id).textContent!==s)$(id).textContent=s}
  label('runNote',lapNotes[lap.region])
  label('time',formatSeconds(lap.seconds))
  label('runWind',lap.recover?'缓一缓':lap.sprinting?'加速中':'体力')
  $('distance').style.transform='scaleX('+lap.at/lapLength+')'
  $('air').style.transform='scaleX('+lap.air+')'
  $('dash').setAttribute('aria-pressed',lap.sprinting?'true':'false')
}
function pauseLap(){
  if(!walk.lap)return
  panel('田径场　/　一圈','停下来吹吹风','lap-pause')
  paragraph('用时 '+formatSeconds(walk.lap.seconds)+'，已经跑过 '+Math.floor(walk.lap.at/lapLength*100)+'%。暂停时不计时。')
  button(row(),'接着跑',close,'solid','walker')
  button(row(),'留在这里散步',()=>{walk.endLap();remember();close()},'line','back')
}
function lapResult(lap){
  const isBest=!state.fastest||lap.seconds<state.fastest
  state.laps++
  if(isBest)state.fastest=lap.seconds
  remember();visit('track',true);updateNear(walk.near)
  panel('田径场　/　一圈','又回到了这条白线','lap-result')
  paragraph('第 '+state.laps+' 圈 · '+formatSeconds(lap.seconds)+(isBest&&state.laps>1?'　新的个人纪录':''))
  paragraph('走两步，等心跳慢下来。刚刚掠过身旁的三角梅，现在又安静地挂在远处。')
  paragraph('「一圈」已收入手记。游戏用时只供自己回看。','muted')
  const a=row()
  button(a,'继续散步',close,'solid','check')
  button(a,'再跑一圈',startLap,'line','walker')
  option('下一站 · 钟楼','看看两面的钟','route',()=>go(placeById.clock))
}
function showBoards(back){
  panel('勖艾广场　/　小展览','自然笔记','exhibit')
  exhibit=courtBook(paper,button,()=>{
    back()
    paper.querySelector('[data-boards]')?.focus()
  })
}
function boardOption(back){
  const open=option('翻看自然笔记','雨纹、叶脉、星图和山脊 · 四张原创展板','leaf',()=>showBoards(back))
  open.dataset.boards=''
}
function visitSquare(){
  panel('黄花园　/　散步途中','勖艾广场','square')
  paragraph('有人拿两只长尾夹把风吹卷的海报夹住。树上的水滴下来，正好落在纸上画的那片叶子上。')
  paragraph('校方 2020 年图集中，拱廊前的路两旁摆着一溜展板。这里办的是一场想象中的自然笔记展，散步时又能看见树下的长椅。','muted')
  boardOption(visitSquare)
  if(has3D&&!reading)button(row(),'看广场全景',()=>photo('xuai'),'solid','camera')
  option('看图笔记','勖艾广场的取景出处','book',()=>sourceNote('xuai',visitSquare))
  if(has3D&&!reading){
    option('走到勖艾亭','去红柱旁坐一会儿','route',()=>go(placeById.pavilion))
    option('去至善楼','听听下课铃','route',()=>go(placeById.hall))
  }
  button(row(),reading?'回到手记':'继续散步',reading?readBook:close,'line','back')
}
function visitTrees(){
  panel('场边梧桐 · 博物课','树下的笔记','field')
  paragraph('在画上移动放大镜，细看三处。','muted')
  fieldBook(paper)
  paragraph('风从操场吹过来。捡一片叶子夹进手记，毕业时可以和明信片一起带走。')
  paragraph('这里和拾叶坡共用「叶脉」一页，重选会换掉上一片叶子。','muted')
  memoryChoice(paper,placeById.avenue,state,key=>{
    state.wishes.avenue=key
    visit('avenue',true)
    if(walk)updateNear(walk.near)
  })
  if(has3D&&!reading){
    button(row(),'看树间的钟楼',()=>photo('row'),'solid','camera')
    option('去巴蜀长廊','绕过栏杆的尽头','route',()=>go(placeById.gallery))
    option('去田径场','从树荫里走向起跑线','route',()=>go(placeById.track))
  }
  option('看图笔记','梧桐大道的取景出处','book',()=>sourceNote('row',visitTrees))
  button(row(),reading?'回到手记':'继续散步',reading?readBook:close,'line','back')
}
function place(p){
  if(!p)return
  if(p.id===rowStop.id){visitTrees();return}
  if(p.id===squareStop.id){visitSquare();return}
  visit(p.id)
  panel('黄花园　/　'+p.stamp,p.name,'place')
  paragraph(p.intro)
  paragraph(p.detail)
  if(p.id==='hall'&&has3D&&!reading)button(row(),'走进教室 · 最后一节课',enterClass,'solid','walker')
  if(p.id==='library'&&has3D&&!reading)button(row(),'走进阅览室',enterLibrary,'solid','walker')
  if(p.id==='track'){
    if(state.laps)paragraph('跑过 '+state.laps+' 圈'+(state.fastest?'，最快一次用时 '+formatSeconds(state.fastest):'')+'。','muted')
    if(has3D&&!reading){
      button(row(),'站上起跑线 · 跑一圈',startLap,'solid','walker')
      paragraph('会自动顺着跑道前进。按住加速键或空格冲刺，松开恢复体力。左右可以换道，下方向减速。随时可以暂停或停下来散步。','muted')
    }
    const basket=fragment(state,'hoops')
    if(basket)paragraph('课间三球 · '+basket[2],'fragment')
    button(row(),reading?'纸上球场 · 投三球':'课间十分钟 · 投三球',()=>enterCourt(),'solid','basket')
    paragraph('点篮圈或拖动瞄准，松开投球。手记保留进球最多的一局。这块临时半场出自想象。','muted')
    const saved=fragment(state,'pool')
    if(saved)paragraph('纸船 · '+saved[2],'fragment')
    const actions=row()
    button(actions,reading?'纸上泳池 · 放纸船':'去游泳馆放纸船',enterPool,'solid','letter')
    if(has3D&&!reading)button(actions,'游泳馆取景',()=>photo('pool'),'line','camera')
    paragraph('点水面推船，碰碰三颗纸星。也能选“顺流漂”，看纸船慢慢过岸。手记保留星星最多的一次。','muted')
  }
  let rainAction,ballAction,artAction
  const collect=key=>{
    state.wishes[p.id]=key
    if(artAction)artAction.lastChild.nodeValue='去树下看我的画'
    if(ballAction)ballAction.hidden=key!=='ball'
    if(rainAction)rainAction.hidden=key!=='umbrella'
    visit(p.id,true)
    if(walk)updateNear(walk.near)
    updateStamp()
  }
  if(p.id==='zhixing')flightPage(paper,state,collect,reduced)
  else memoryChoice(paper,p,state,collect)
  if(p.id==='jingyuan'&&has3D&&!reading&&!lost){
    const name=state.wishes.jingyuan?'去树下看我的画':'去树下看画展'
    const artActions=row()
    artAction=button(artActions,name,()=>{
      if(!has3D||lost)return
      walk.setMode('eyes')
      jumpTo(artStop)
    },'solid','walker')
    artAction.id='seePainting'
    if(p===artStop){
      const back=button(artActions,'回到写生处',()=>{
        walk.setMode('follow')
        jumpTo(placeById.jingyuan)
      },'line','back')
      back.id='backToSketch'
    }
  }
  if(p.id==='hall'){
    if(state.wishes.duty)paragraph(fragment(state,'duty')[2],'fragment')
    button(row(),'轮到我值日 · 擦黑板',duty,'line','hand')
    ballAction=button(paper,'下课了 · 一起投三球',()=>enterCourt('hall'),'line','basket')
    ballAction.id='meetAtCourt'
    ballAction.hidden=state.wishes.hall!=='ball'
  }
  if(p.id==='hall'&&has3D&&!reading){
    rainAction=button(paper,state.sky==='shower'?'雨停了 · 收伞':'撑着蓝伞去散步',()=>{
      state.sky=state.sky==='shower'?'rain':'shower'
      storage.save()
      world.light.set(state.sky)
      close()
      message(state.sky==='shower'?'下起小雨了，伞边也挂上了一串水珠。':'伞收好了，回头看看路上的倒影。')
    },'line','walker')
    rainAction.hidden=state.wishes.hall!=='umbrella'
    rainAction.id='takeUmbrella'
  }
  if(p===placeById.avenue&&has3D&&!reading)button(row(),'走上黄叶步道',()=>jumpTo(leafStop),'solid','walker')
  if(p===placeById.avenue||p.id==='gallery'||p.id==='track'){
    option('场边梧桐',reading?'翻开树下的笔记':'沿着树列散步，翻看博物笔记','leaf',()=>go(rowStop))
  }
  if(p.id==='gate'&&has3D&&!reading)button(row(),'看门楣下的四盏灯',()=>photo('lantern'),'line','camera')
  if(p.id==='bodhi'&&has3D&&!reading)button(row(),'回到 2023 · 校庆留影',()=>photo('festival'),'line','camera')
  if(p.id==='hall'&&has3D&&!reading)button(row(),'回到 2020 · 雨后树影',()=>photo('drizzle'),'line','camera')
  if(p.id==='clock'){
    nightMark(paper,state.wishes.stars)
    button(row(),'到钟楼下画星图',drawStars,'solid','moon')
    if(has3D&&!reading)button(row(),'取景 · 钟楼夜色',()=>photo('nocturne'),'line','camera')
  }
  if(p.id==='album'&&has3D&&!reading){
    button(row(),'放大模型 · 正心楼旧影',()=>photo('zhengxin'),'line','camera')
    const side=p===modelStop
    const target=side?exhibitFront:modelStop
    button(row(),side?'回到展台前':'走到模型侧面',()=>reachView(target),'line','walker').id='walkModel'
  }
  if(p.id==='motto'){
    const side=p===pairStop,target=side?placeById.motto:pairStop
    const paperOnly=reading||!has3D||lost
    const label=side?'回到校训墙前':paperOnly?'读花台边的小事':'走到花台边看长颈鹿'
    button(row(),label,()=>paperOnly?place(target):reachView(target),'line',paperOnly?'book':'walker').id='walkPlaza'
  }
  if(p.id==='pavilion'&&has3D&&!reading)button(row(),'进亭里坐下',breakTime,'solid','sun')
  const actions=row()
  const stamp=button(actions,'',()=>{
    if(state.stamps.includes(p.id))journal()
    else{
      visit(p.id,true)
      if(walk)updateNear(walk.near)
      updateStamp()
    }
  },'solid')
  function updateStamp(){
    const collected=state.stamps.includes(p.id)
    stamp.innerHTML=icon(collected?'check':'stamp',18)
    stamp.append(collected?'已收入手记':'盖上「'+p.stamp+'」')
  }
  updateStamp()
  if(p.photo&&has3D&&p.id!=='album')button(actions,'取景',()=>photo(p.photo),'line','camera')
  if(has3D&&walk.near!==p)button(actions,'到这里',()=>jumpTo(p),'line','point')
  if(p.id==='quay')graduationOption()
  const next=places[(places.indexOf(placeById[p.id])+1)%places.length]
  option('下一站 · '+next.name,reading?'阅读下一页':'跟随路线上路','route',()=>go(next))
  button(row(),reading?'回到手记':'继续散步',reading?readBook:close,'line','back')
}
function printYearbook(){
  panel('高中岛　/　放学手记','毕业纪念页','yearbook')
  clearPrint=yearbook({paper,button,back:journal,stamps:state.stamps,wishes:state.wishes})
}
function keepsakeLink(){
  const b=option('毕业纪念页','选两段手记和一幅封面，保存为图片','photos',printYearbook)
  b.dataset.open=b.dataset.bookmark='yearbook'
}
function graduationOption(){
  const b=option('毕业日 · 明信片',state.ended?'重读、补写或去大学岛收信':'写给未来的自己，也可以跳过','letter',graduation)
  b.classList.add('hy-occasion')
  b.dataset.bookmark='graduation'
}
function toRoom(reader=false){
  const hash=reader?'#desk-read':'#desk'
  if(location.hash===hash)visitRoom(reader)
  else location.hash=hash
}
function visitRoom(reader){
  releasePrint()
  if(mode==='walk')remember()
  if(dialog.open)dialog.close()
  setMode('room')
  room??=makeRoom($('room'),{back:()=>{location.hash='read'},route:toRoom})
  room.paint(reader)
}
const graduation=makeGraduation({paper,panel,option,button,row,paragraph,journal,storage,desk:toRoom,keepsakeLink,
  walkBack:actions=>{if(has3D)button(actions,'继续散步',()=>begin(),'line','walker')}})
function activityLink(){
  const b=option('课后活动','直接去玩，也可以随时回来','plane',showActivities)
  b.dataset.open=b.dataset.bookmark='activities'
}
function showActivities(){
  const isPaper=reading||!has3D||lost
  if(isPaper&&!reading)readBook()
  panel(isPaper?'阅读版　/　课后活动':'黄花园　/　课后活动','放学后去哪？','activities')
  activities(paper,state,isPaper,(key,stop)=>{
    if(lost&&!isPaper){readBook();showActivities();return}
    if(key==='letter'){graduation();return}
    if(key==='festival'){photo('festival');return}
    const p=placeById[stop]
    if(isPaper){
      if(key==='classroom'){duty();return}
      if(!['boat','hoops','stars'].includes(key)){place(p);return}
    }else{
      if(key==='lap'){startLap();return}
      if(['plane','sketch','leaf','stars'].includes(key))begin(p)
      if(key==='classroom'){enterClass();return}
      if(key==='quiet'){breakTime();return}
      if(key==='loan'){enterLibrary();return}
    }
    if(key==='boat')enterPool()
    else if(key==='hoops')enterCourt()
    else if(key==='stars')drawStars()
    else place(p)
  })
}
function journal(){
  panel('高中岛　/　放学手记','沿途的印章','journal')
  paragraph((state.stamps.length?'已经留下 '+state.stamps.length+' 枚印章。':'走近一个地点，随时可以盖章。')+' 想去哪一页，就从哪里开始。','muted')
  sealStrip(paper,places,state,place)
  graduationOption()
  activityLink()
  keepsakeLink()
  if(reading)option('勖艾广场','走到拱廊前，翻看四张自然笔记','leaf',visitSquare).dataset.bookmark='square'
  if(reading)option('场边梧桐','用放大镜读树下的笔记','leaf',visitTrees).dataset.bookmark='trees'
  for(const p of places)option(p.name,fragment(state,p.id)?.[2]||(state.stamps.includes(p.id)?'已收集 · '+p.stamp:p.action),
    state.stamps.includes(p.id)?'check':'point',()=>place(p)).dataset.bookmark='place-'+p.id
  if(storage.status!=='ok')paragraph('当前使用临时记录，关闭页面后不会写入。','muted')
  const actions=row()
  if(has3D&&!lost)button(actions,'回到三维校园',()=>begin(),'solid','walker')
  else if(deferred)button(actions,'走进三维校园',()=>init(true),'solid','walker')
  button(actions,'关于高中岛',about,'line','info').dataset.bookmark='about'
  sheets.returnToEntry()
}
function readBook(){
  if(mode==='walk')remember()
  setMode('reading')
  journal()
}
function jumpTo(p){
  if(!has3D){place(p);return}
  visit(p.id)
  begin(p)
  remember()
  if(p!==artStop)message('到了 · '+p.name)
}
function map(){
  if(!walk||reading){journal();return}
  panel('高中岛　/　散步地图','想去哪里？','map')
  const pick=paperMap(paper,walk,state,(p,quick)=>quick?jumpTo(p):go(p))
  for(const p of mapStops)option(p.name,walk.near===p?'就在这里':p.action,'point',()=>pick(p),walk.near===p?'book':'route')
}
// Notes stay local. Only deliberate visits to the cited source open a new tab.
function photoIndex(back=journal,selected=null){
  panel('高中岛　/　看图笔记','取景出处','sources')
  paragraph('从哪一侧看，能认出哪些细节？点一幅读笔记。网页日期与照片拍摄日可能相差多年。','muted')
  button(row(),reading?'回到手记':'返回',back,'line','back')
  let previous
  for(const [key,shot] of Object.entries(SHOTS)){
    const entry=option(shot.label,photoNotes[key].author,'book',()=>sourceNote(key,back))
    entry.dataset.note=key
    if(key===selected)previous=entry
  }
  if(previous){
    previous.scrollIntoView({block:'center',behavior:'instant'})
    previous.focus({preventScroll:true})
  }
}
function sourceNote(key,back=null){
  const shot=SHOTS[key],n=photoNotes[key]
  const order=Object.keys(SHOTS)
  panel('取景出处　/　'+String(order.indexOf(key)+1).padStart(2,'0'),shot.label,'source')
  paragraph(n.seen,'source-view')
  paragraph(n.limit,'source-limit')
  const credit=document.createElement('section')
  credit.className='source-credit'
  const title=document.createElement('strong')
  title.textContent=n.author
  const when=document.createElement('p')
  when.textContent=n.when
  const links=document.createElement('div')
  const cite=(label,href)=>{
    const a=document.createElement('a')
    a.setAttribute('href',href)
    a.target='_blank';a.rel='noopener noreferrer';a.referrerPolicy='no-referrer'
    a.innerHTML=icon('external',15)
    a.prepend(label)
    a.setAttribute('aria-label',label+'，在新窗口打开')
    links.append(a)
  }
  cite(n.href.toLowerCase().endsWith('.jpg')?'打开原图':n.href.includes('91goodschool.com')?'查看转载图集':'查看校方图集',n.href)
  if(n.source)cite(n.source.includes('bashu.com.cn')?'查看校方图集':'查看报道',n.source)
  credit.append(title,when,links);paper.append(credit)
  if(key==='xuai')boardOption(()=>sourceNote(key,back))
  if(key==='row'&&back!==visitTrees&&reading)option('翻开树下的笔记','场边梧桐 · 原创博物画','leaf',visitTrees)
  const other=SHOTS[n.related].label
  if(back){
    option(other,'读另一幅笔记','book',()=>sourceNote(n.related,back))
    const controls=row()
    if(back===visitSquare)button(controls,'回到广场',visitSquare,'line','back')
    else if(back===visitTrees)button(controls,'回到树下',visitTrees,'line','back')
    else button(controls,'回到目录',()=>photoIndex(back,key),'line','back')
    if(!reading&&has3D&&!lost)button(controls,'看这幅景',()=>photo(key),'solid','camera')
  }else{
    option(other,'换个角度看','photos',()=>photo(n.related))
    const controls=row()
    button(controls,'回到取景',dismissSheet,'solid','back')
    button(controls,'全部出处',()=>photoIndex(dismissSheet,key),'line','book')
  }
}
function about(){
  panel('高中岛　/　取景说明','北区路五十一号','about')
  paragraph('取景自重庆市巴蜀中学校黄花园校区。校门、至善楼与菩提树以学校公开照片为主要参考，按多个角度估计可见的比例。')
  paragraph('尺度、高差、未见立面与连接各处的道路经过艺术处理。这里的同学、情节和对话都是虚构的。','muted')
  paragraph('取景簿里的正心楼来自学校 2019 年旧照，校区归属与原址还有待核实。在岛上散步时，它只出现在展台模型里。','muted')
  paragraph('黄叶步道是另一幅校景习作，叶色、白墙和栏杆参考校方公开照片。具体位置和拍摄日期待考，坡顶的连接为游戏虚构。','muted')
  option('取景出处','查看每幅图的来源和拍摄时间线索','book',()=>photoIndex(reading?journal:about))
  paragraph('游戏可离线运行。进度只保存在本浏览器，和其他站点、设备之间不会自动同步。','muted')
  paragraph('高中岛　·　'+document.querySelector('meta[name="island-release"]').content,'muted')
  button(row(),'返回',reading?journal:close,'solid','back')
}
function settings(){
  panel('高中岛　/　偏好','散步选项','settings')
  if(mode==='walk')option('拍下此刻','按现在的视角，保存一张校园照','camera',printView)
  activityLink()
  option('时光与天气',SKIES[state.sky].label,'sun',weather)
  option('画面与耗电',displayOptions[display.choice][0],'camera',qualityMenu)
  if(walk)option('路上的同学',walk.friends.enabled?'显示中 · 可点同学打招呼':'已隐藏 · 点此重新显示','walker',()=>{
    walk.friends.enable(!walk.friends.enabled);settings()
  })
  option('减少动态效果',reduced?'已开启':'已关闭','eye',()=>{reduced=!reduced;settings()})
  option('操作方法','步行、镜头和手记','walker',help)
  option('打开阅读版','与三维校园共用记录','book',readBook)
  option('关于取景','资料与复原边界','info',about)
}
function qualityMenu(){
  panel('高中岛　/　偏好','画面与耗电','quality')
  paragraph('切换后立即生效。停下脚步时会自动降低刷新频率。','muted')
  for(const [id,[label,sub]] of Object.entries(displayOptions)){
    const b=option(label,sub,'eye',()=>{
      display.select(id);writeDisplay(id);size();close()
      message('画面已切换为'+label)
    },display.choice===id?'check':'arrow')
    b.dataset.quality=id;b.setAttribute('aria-pressed',String(display.choice===id))
  }
  button(row(),'返回选项',settings,'line','back')
}
function weather(){
  panel('高中岛　/　天色','换一片天空','weather')
  for(const name of SKIES_ALLOWED)option(SKIES[name].label,name===state.sky?'当前天色':name==='shower'?'撑开蓝伞，踩着水花上坡':name==='rain'?'雨停了，地砖上留着倒影':'切换后回到校园',name==='blue'?'moon':name==='gold'?'sunrise':'sun',()=>{
    state.sky=name;storage.save()
    if(mode==='welcome')begin()
    else{world.light.set(name);close()}
  },name===state.sky?'check':'arrow')
}
function help(){
  panel('高中岛　/　操作','怎么散步','help')
  paragraph('用 WASD 或方向键行走，按住 Shift 跑步，按 R 切换。也可以点路面前往，手机左下角摇杆推到底会加速。')
  paragraph('拖动画面或用 I J K L 环顾，滚轮或双指缩放。C 回正，P 第一人称，G 俯视，H 挥手。遇到同学时，轻点同学或右下角的挥手图案，听听回应。')
  paragraph('M 选地点，E 或 F 互动，J 和 L 可左右看。Esc 关面板或停下。取景时用左右方向键翻页，按 H 隐藏或恢复界面，按 S 保存照片。')
  button(row(),'知道了',close,'solid','check')
}
function printView(){
  if(!has3D||lost||!['walk','photo','welcome','classroom'].includes(mode))return
  const key=mode==='photo'?shotKey:mode==='welcome'?'gate':'walk'
  const meta=caption(key,mode==='classroom'?'最后一节课':walk.near?.name)
  panel('高中岛　/　留影',meta.title,'print')
  try{
    const shot=takePicture({renderer,camera,tier,key,draw})
    clearPrint=darkroom({paper,shot,meta,button,close})
  }catch{
    paragraph('这张照片没能保存。请先回到画面，再试一次。','muted')
    button(row(),'返回',close,'solid','back')
  }
}
function album(){
  panel('高中岛　/　取景簿','沿着照片看校园','photos')
  paragraph('这里的景色在三维校园里实时绘制。点左下角的标题看取景出处。点“留影”可以保存照片。点“净画面”隐藏界面，轻点画面即可恢复。用左右箭头翻页，也可以从照片出发走到画里的地方。','muted')
  for(const k of Object.keys(SHOTS))option(SHOTS[k].label,SHOTS[k].title,'camera',()=>photo(k))
  button(row(),'取景出处',()=>photoIndex(album),'line','book')
}

function buffer(reset=false){
  const w=innerWidth,h=innerHeight
  budget=display.params(w,h,devicePixelRatio,mode==='photo')
  if(renderer.getPixelRatio()!==budget.ratio)renderer.setPixelRatio(budget.ratio)
  if(canvas.width!==Math.floor(w*budget.ratio)||canvas.height!==Math.floor(h*budget.ratio))renderer.setSize(w,h,false)
  world.light.resetShadow(budget.shadow,reset)
}
function size(){
  if(mode==='hoops')practice?.fit()
  if(!has3D||lost)return
  const w=innerWidth,h=innerHeight
  buffer()
  if(mode==='photo'){
    const strip=$('strip'),shown=strip.querySelector('[aria-current=true]')
    if(shown&&strip.scrollWidth>strip.clientWidth){
      const active=shown.getBoundingClientRect(),box=strip.getBoundingClientRect()
      strip.scrollLeft+=active.left-box.left+(active.width-box.width)/2
    }
  }
  if(mode==='stars'){
    if(starsRead)return
    const shot=SHOTS.nocturne
    camera.near=.055
    setPlate(camera,shot,w,h)
    if(w/h<.94){
      const scale=w/661
      camera.fov=2*Math.atan(h/(2*scale*shot.camera.f))*180/Math.PI
      const top=$('constellations').getBoundingClientRect().top
      const targetY=Math.max(73,Math.min((top+58)*.5,h*.268))
      camera.setViewOffset(w,h,-shot.camera.cx*scale,h*.5-targetY-16*scale-shot.camera.cy*scale,w,h)
    }else if(h<=620){
      const s=Math.min(w/shot.camera.width,h/shot.camera.height)
      camera.setViewOffset(w,h,(100-shot.camera.cx)*s-.117*w,h*.281-(16+shot.camera.cy)*s,w,h)
    }
    world.light.set(shot.sky)
    world.light.focus(...shot.focus,true)
  }
  else if(mode==='classroom')studentView.update(0)
  else if(mode==='library')reader.update(0)
  else if(mode==='walk'){
    camera.clearViewOffset();walk.update(0,clock)
  }else if(mode==='photo'||mode==='welcome'){
    const shot=mode==='photo'?SHOTS[shotKey]:SHOTS.gate
    camera.near=.055
    setPlate(camera,shot,w,h)
    if(mode==='welcome'){
      if(w/h<.92){
        camera.fov=2*Math.atan(h/(2*w*1.14))*180/Math.PI
        camera.setViewOffset(w,h,0,-h*.073,w,h)
      }else if(w/h>1.92){
        camera.fov=44.5
        camera.updateProjectionMatrix()
      }
    }
    if(!shot.interior){
      world.light.set(shot.sky,(shot.arrival?angle:0)+(shot.turn||0))
      world.light.focus(...shot.focus,true)
    }
  }
  requestDraw(true)
}
function paintingReady(failed){
  if(mode!=='walk'||lost)return
  if(failed&&walk.near===artStop)message('画暂时挂不上去，仍可在写生簿里看。')
  requestDraw(true)
}
function draw(capture=false){
  if(!has3D||lost||mode==='reading'||mode==='room')return
  if(mode==='stars'&&starsRead||mode==='hoops'&&courtRead)return
  if(mode==='classroom'){
    lens?.release()
    classroom.draw(renderer,camera,reduced||display.choice==='save'?0:clock)
    return
  }
  if(mode==='hoops')practice.view(camera)
  if(mode==='boat'){
    if(boatRead)return
    lens?.release()
    sailing.view(camera)
    pool.draw(renderer,camera,sailing.t)
    return
  }
  if(mode==='photo'&&shotKey==='pool'){
    pool??=makePool(world.palette)
    lens?.release()
    pool.draw(renderer,camera,0,true)
    return
  }
  if(mode==='library'||mode==='photo'&&SHOTS[shotKey].interior){
    readingHall??=makeReadingHall(world.palette)
    lens?.release()
    renderer.render(readingHall.scene,camera)
    return
  }
  if(mode==='rest')quiet.update(reduced?0:clock)
  world.albumScale(mode==='photo'&&shotKey==='zhengxin')
  if(world.librarySign(mode==='photo'&&shotKey==='bookSide'))renderer.shadowMap.needsUpdate=true
  world.squareView.show(mode==='photo'&&shotKey==='motto')
  if(world.gateAlbum.display(mode==='photo'&&shotKey==='lantern'))renderer.shadowMap.needsUpdate=true
  if(world.planes.display(mode==='photo'&&shotKey==='row'))renderer.shadowMap.needsUpdate=true
  const above=mode==='walk'&&walk.mode==='above'
  if(world.square.frame(mode==='photo'&&shotKey==='xuai',above?walk.position:null,camera))renderer.shadowMap.needsUpdate=true
  if(world.gallery.frame(above?walk.position:null,camera))renderer.shadowMap.needsUpdate=true
  const still=mode==='photo'||mode==='welcome'||mode==='stars'
  const wet=mode==='walk'&&['rain','shower'].includes(state.sky)
  const shortEdge=still?0:budget.detail/camera.projectionMatrix.elements[5]*2/innerHeight
  if(world.brushPast(mode==='walk'?walk.position:null,camera.position,reduced))renderer.shadowMap.needsUpdate=true
  const painting=mode==='walk'&&!capture&&Math.hypot(camera.position.x-artStop.x,camera.position.z-artStop.z)<49
    ?state.wishes.jingyuan:null
  world.update(mode==='photo'||mode==='stars'||reduced?0:clock,mode==='photo'?shotKey:'',painting,paintingReady)
  if(mode==='walk'&&!walk.lap&&!reduced&&display.choice!=='save'&&display.level<2&&tier!=='low'&&['sun','gold','blue'].includes(state.sky)){
    leaves??=breeze(world.scene,world.palette)
    leaves.paint(walk.position,clock)
  }else leaves?.clear()
  if(wet){
    showers??=makeRain(world.scene,world.palette)
    showers.apply(renderer,camera,walk,state.sky,clock,reduced,display.choice==='save'||display.level>1,world.detail,shortEdge)
  }else showers?.clear()
  world.detail(camera,shortEdge,null,mode==='walk'?renderer.shadowMap:null)
  const plate=mode==='stars'?SHOTS.nocturne:mode==='photo'?SHOTS[shotKey]:null
  if(drizzle)drizzle.water.visible=plate===SHOTS.drizzle&&!budget.softFocus
  if(plate?.lens&&budget.softFocus){
    lens??=makePortraitLens()
    lens.draw(renderer,world.scene,camera,plate,world.squareView.blades)
  }else{
    lens?.release()
    renderer.render(world.scene,camera)
  }
}
function canDraw(){
  return (has3D&&!lost)||(mode==='boat'&&boatRead)||(mode==='hoops'&&courtRead)
}
function requestDraw(now=false){
  if(!canDraw()||mode==='room'||mode==='reading')return
  if(now)draw()
  if(!movingFrame&&!document.hidden&&mode!=='photo'&&mode!=='reading'&&mode!=='stars')movingFrame=requestAnimationFrame(frame)
}
function frame(t){
  movingFrame=null
  if(document.hidden||dialog.open||!canDraw()||mode==='reading'||mode==='room'||mode==='photo'||mode==='stars')return
  const busy=mode==='walk'&&walk.busy||mode==='library'&&reader.busy||mode==='classroom'&&studentView.busy||mode==='boat'&&sailing.busy||mode==='hoops'&&practice.busy
  const indoor=mode==='library'||mode==='classroom'
  const restLimit=indoor?(reduced||display.choice==='save'?10:18):mode==='walk'?(reduced?10:20):24
  const limit=busy?(budget?.cap??60):restLimit
  if(t>=nextFrame-.7||busy&&!wasBusy){
    const elapsed=t-lastFrame,dt=clamp(elapsed*.001,0,busy&&!wasBusy?.018:.08)
    if(busy&&wasBusy&&has3D&&!lost&&mode!=='boat'&&!(mode==='hoops'&&courtRead)&&display.measure(elapsed))buffer()
    const interval=1000/limit
    nextFrame=(busy===wasBusy&&Math.abs(nextFrame-t)<interval*.78?nextFrame:t)+interval
    wasBusy=busy;lastFrame=t
    clock+=dt
    if(mode==='hoops')practice.update(dt)
    if(mode==='boat')sailing.update(dt)
    if(mode==='classroom')studentView.update(dt)
    if(mode==='library')reader.update(dt)
    if(mode==='walk'){
      walk.update(dt,clock)
      if(clock-lastSave>4){remember();lastSave=clock}
      if(clock-lastUi>7)$('hint').style.opacity='0'
    }
    draw()
  }
  if(mode==='hoops'){
    if(practice.busy)requestDraw()
  }else if(mode==='boat'){
    if(sailing.busy||!boatRead&&!reduced&&!sailing.done)requestDraw()
  }else if(mode==='walk'||mode==='library'||mode==='classroom'||!reduced)requestDraw()
}
function lostContext(event){
  event.preventDefault()
  remember()
  lost=true;walk.release();reader?.release();studentView?.release()
  // Detach the old context's render targets and buffer listeners before
  // Three creates replacement handles. The scene keeps its CPU-side data.
  lens?.dispose();lens=null
  showers?.dispose()
  readingHall?.dispose();classroom?.dispose()
  pool?.dispose()
  world.dispose()
  world.light.resetShadow(budget.shadow,true)
  $('restoring').hidden=false
  $('hud').inert=true
  if(!dialog.open&&mode!=='room')$('restore-read').focus({preventScroll:true})
}
function restoredContext(){
  lost=false
  $('restoring').hidden=true
  $('hud').inert=false
  lastFrame=nextFrame=performance.now();wasBusy=false
  display.clear()
  buffer(true)
  if(mode==='room'||mode==='reading')return
  size()
  if(!dialog.open)canvas.focus({preventScroll:true})
}
function init(launchWalk=false){
  if(!launchWalk&&['#desk','#desk-read','#read','#sources','#yearbook'].includes(location.hash)){
    deferred=true
    if(location.hash==='#read')readBook()
    else if(location.hash==='#sources'){readBook();photoIndex()}
    else if(location.hash==='#yearbook'){readBook();printYearbook()}
    else visitRoom(location.hash==='#desk-read')
    return
  }
  deferred=false
  try{
    const device={touch:innerWidth<780||matchMedia('(pointer:coarse)').matches,
      memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency}
    const choice=readDisplay(),antialias=classify(device)!=='low'
    const gl=canvas.getContext('webgl2',{antialias,alpha:false,powerPreference:choice==='save'?'low-power':'default',preserveDrawingBuffer:false})
    if(!gl)throw new Error('WebGL2 unavailable')
    tier=classify({...device,maxTexture:gl.getParameter(gl.MAX_TEXTURE_SIZE)})
    display=makeDisplay(tier,choice)
    renderer=new T.WebGLRenderer({canvas,context:gl,antialias,alpha:false})
    camera=new T.PerspectiveCamera(55,1,.055,740)
    const outdoors=launchWalk||['','#play','#walk'].includes(location.hash)
    world=buildWorld(renderer,tier,outdoors?camera:null)
    walk=makeWalk(camera,world,canvas,{
      blocked:()=>dialog.open||lost,
      // A camera switch is a discrete input. Let the next animation frame
      // place the camera and update cutaways together, even at the idle cap.
      // Multiple switches before that frame share one draw.
      viewChanged:()=>{nextFrame=0},
      reduced:()=>reduced,story:()=>state,greeting:()=>{$('toast').hidden=true},
      near:updateNear,message,lap:lapDisplay,result:lapResult,quit:pauseLap,
      mode:name=>{$('view').querySelector('span').textContent={eyes:'第一人称',above:'俯视',follow:'跟随'}[name]},
      route:dest=>{
        $('direction').hidden=!dest
        if(dest){
          $('direction').querySelector('span').innerHTML=icon('route',17)+'<b></b><small></small>'
          $('direction').querySelector('b').textContent=dest.name
        }
        $('hint').style.opacity='0'
      },
      tick:({route})=>{
        if(route){
          $('direction').querySelector('small').textContent='约 '+Math.max(1,Math.ceil(route.remaining/4.95+Math.min(4.2,route.remaining)*.19))+' 秒'
          $('prompt').hidden=true
        }else $('prompt').hidden=!walk.near
      },
      arrived
    })
    has3D=true;buffer()
    canvas.addEventListener('webglcontextlost',lostContext)
    canvas.addEventListener('webglcontextrestored',restoredContext)
    const hash=location.hash.slice(1)
    if(launchWalk)begin()
    else if(hash.startsWith('photo-')&&Object.hasOwn(SHOTS,hash.slice(6)))photo(hash.slice(6))
    else if(hash==='play'){intro();showActivities()}
    else if(hash==='classroom')enterClass()
    else if(hash==='hoops')enterCourt()
    else if(hash==='boat')enterPool()
    else if(hash==='read')readBook()
    else if(hash==='walk')begin()
    else intro()
    if(window.__ISLAND_TEST__)window.__ISLAND_TEST__={
      // View labels change on input. Projection is applied on the next
      // rendered walk frame, including under reduced motion.
      get cameraYaw(){return camera.rotation.y},
      get eyeView(){return mode==='walk'&&camera.fov>=68&&!walk.hero.model.visible},
      draw,get stats(){return {...renderer.info.render,...renderer.info.memory}},
      inspect(){
        let bytes=0,pixels=0
        const groups={},maps=new Set(),buffers=new Set()
        const frustum=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
        world.scene.traverse(o=>{
          if(!o.isMesh)return
          const g=o.geometry
          if(!buffers.has(g)){
            buffers.add(g)
            bytes+=Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)+(g.index?.array.byteLength||0)
          }
          const m=o.material.map
          if(m&&!maps.has(m)){maps.add(m);pixels+=m.image?.width*m.image?.height||0}
        })
        world.scene.traverseVisible(o=>{
          if(!o.isMesh||o.material.visible===false||o.frustumCulled&&!frustum.intersectsObject(o))return
          const g=o.geometry,key=o.name||o.parent.name||'actors'
          groups[key]=(groups[key]||0)+Math.min(g.drawRange.count,g.index?.count??g.attributes.position.count)/3
        })
        return {tier,quality:display.choice,budget,level:display.level,bytes,pixels,canvas:[canvas.width,canvas.height],groups:Object.entries(groups).sort((a,b)=>b[1]-a[1])}
      },
      get paintOnStand(){return world.scene.getObjectByName('树下 · 我的画').visible},
      get gallery(){return {cut:world.gallery.cut}},
      get square(){return {posters:world.square.show,cut:world.square.cut}},
      get gateAlbum(){return {lamps:world.gateAlbum.active,palms:world.gateAlbum.palms}},
      get tree(){
        const visible=name=>world.scene.getObjectByName(name)?.visible===true
        return {low:visible('树下 · 低枝'),frame:visible('菩提树 · 斜撑与绿篱'),flowers:visible('树下 · 九十周年红花'),sign:!!festival?.visible}
      },
      get planes(){return {panels:world.planes.active}},
      get bough(){return world.scene.getObjectByName('亭前垂枝').rotation.z},
      get track(){
        const group=name=>world.scene.getObjectByName(name)
        return {bend:group('弯道的场边器材').visible,dashes:world.palette.get('relay-lines').visible,
          stripe:group('直道的旧标记').visible,frames:group('平日的跨栏架').visible,
          offset:group('五道的起点').position.x,backlight:world.palette.leafBacklight.value}
      },
      get drizzle(){return !!drizzle?.group.visible},
      get slate(){return !!drizzle?.group.visible&&drizzle.water.visible},
      get leaves(){return leaves?.info()||{active:false,draws:0}},
      get rain(){return {...showers?.info(),canopy:!!walk.hero.model.getObjectByName('放学的伞')?.visible}},get lesson(){return studentView?{...studentView.position,windowVisible:classroom.windowVisible}:null},get boat(){return sailing?.state},get reader(){return reader?.position},get player(){return walk.position},get classmates(){return walk.friends.test},get route(){return walk.route},get angle(){return walk.yaw},
      get lap(){return walk.lap}
    }
  }catch(e){
    console.warn('三维场景未能启动，切换到阅读版。',e.message)
    has3D=false
    $('gallery').hidden=true
    if(location.hash==='#play')showActivities()
    else if(location.hash==='#boat')enterPool()
    else if(location.hash==='#classroom')enterClass()
    else if(location.hash==='#hoops')enterCourt()
    else readBook()
  }
}

for(const [key,shot] of Object.entries(SHOTS)){
  const b=button($('strip'),shot.label,()=>photo(key),'')
  b.dataset.key=key
}
$('restore-read').onclick=readBook
$('stand').onclick=stand
$('borrow').onclick=chooseBook
$('printClass').onclick=printView
$('passNote').onclick=openNote
$('changeSeat').onclick=()=>classSeat()
$('inspectBoard').onclick=duty
$('exitClass').onclick=leaveClass
$('shelf').onclick=()=>{reader.cycle();requestDraw(true)}
$('leaveLibrary').onclick=leaveLibrary
$('quietChoice').onclick=()=>{quiet.nextChoice();requestDraw(true)}
$('quietAngle').onclick=()=>{quiet.cycle();requestDraw(true)}
$('start').onclick=()=>begin()
$('activities').onclick=showActivities
$('brand').onclick=intro
$('map').onclick=map
$('diary').onclick=journal
$('view').onclick=()=>walk.cycle()
$('gallery').onclick=album
$('return').onclick=leavePhoto
$('printPicture').onclick=printView
$('priorFrame').onclick=()=>turnPhoto(-1)
$('nextFrame').onclick=()=>turnPhoto(1)
$('enterShot').onclick=enterPhoto
$('readSource').onclick=()=>sourceNote(shotKey)
$('stop').onclick=()=>walk.stopAuto()
$('pauseLap').onclick=pauseLap
$('center').onclick=()=>walk.center()
$('read').onclick=readBook
$('prompt').onclick=()=>place(walk.near)
$('more').onclick=()=>reading?journal():settings()
$('hide').onclick=()=>body.setAttribute('data-clean','')
canvas.addEventListener('click',()=>{if(mode==='photo'&&body.hasAttribute('data-clean'))body.removeAttribute('data-clean')})
function dismissSheet(){
  const kind=dialog.dataset.kind
  switch(dismissTo(kind,reading,has3D&&!lost)){
    case 'previous':exhibit?.leave();return
    case 'journal':journal();return
    case 'start':intro();$('read').focus({preventScroll:true});return
    case 'top':sheets.start('top');return
    default:
      close()
      if(mode==='photo'&&['source','sources'].includes(kind))$('readSource').focus({preventScroll:true})
  }
}
$('close').onclick=dismissSheet
dialog.addEventListener('keydown',e=>{
  if(e.defaultPrevented||e.isComposing||e.altKey||e.metaKey||e.ctrlKey)return
  // A second native dialog cancel can be non-cancelable. Handle the physical
  // key before that default action and never forward it to the game below.
  if(e.key==='Escape'){
    e.preventDefault()
    e.stopPropagation()
    if(!e.repeat)dismissSheet()
    return
  }
  if(!exhibit)return
  if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
    e.preventDefault()
    if(!e.repeat)exhibit.change(e.code==='ArrowLeft'?-1:1)
  }
})
dialog.addEventListener('cancel',e=>{
  if(!e.cancelable&&reading)return
  e.preventDefault()
  dismissSheet()
})
// An OS close request may retire the dialog independently. Leave a cover
// that can reopen the same page without forcing another modal or a reload.
dialog.addEventListener('close',()=>{
  if(reading&&!dialog.open){
    body.dataset.bookClosed=''
    $('resumeBook').focus({preventScroll:true})
  }
})
$('resumeBook').onclick=()=>{
  if(!reading||dialog.open)return
  delete body.dataset.bookClosed
  dialog.showModal()
  $('heading').focus({preventScroll:true})
}
dialog.addEventListener('click',e=>{
  if(e.target===dialog&&!reading)dismissSheet()
})
window.addEventListener('keydown',e=>{
  if(!body.dataset.ready||lost||dialog.open||e.ctrlKey||e.metaKey||e.altKey)return
  if(mode==='hoops'){
    if(practice.keydown(e))e.preventDefault()
    return
  }
  if(mode==='boat'){
    if(sailing.keydown(e))e.preventDefault()
    return
  }
  if(mode==='stars'){
    if(starBook.keydown(e))e.preventDefault()
    return
  }
  if(mode==='classroom'){
    if(e.code==='KeyF'){
      if(!e.repeat)duty()
      e.preventDefault()
    }else if(studentView.keydown(e))e.preventDefault()
    return
  }
  if(mode==='library'){
    if(reader.keydown(e))e.preventDefault()
    return
  }
  if(mode==='rest'){
    if(e.repeat)return
    if(e.code==='Escape'||e.code==='KeyE')stand()
    else if(e.code==='KeyC'){quiet.cycle();requestDraw(true)}
    else if(e.code==='KeyF'){quiet.nextChoice();requestDraw(true)}
    return
  }
  if(mode==='photo'){
    if(e.code==='ArrowLeft'||e.code==='ArrowRight'){
      e.preventDefault()
      if(!e.repeat&&!body.hasAttribute('data-clean'))turnPhoto(e.code==='ArrowLeft'?-1:1)
    }
    if(e.code==='KeyH'&&!e.repeat)body.toggleAttribute('data-clean')
    if(e.code==='KeyS'&&!e.repeat)printView()
    if(e.code==='Escape')leavePhoto()
    return
  }
  if(e.code==='KeyT'&&!e.repeat&&(mode==='welcome'||mode==='walk'&&!walk.lap)){
    e.preventDefault();showActivities();return
  }
  if(mode==='welcome'&&['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Enter'].includes(e.code)){
    if(e.code==='Enter'&&e.target.closest('button'))return
    e.preventDefault();begin()
  }
  if(mode==='walk'){
    if(walk.keydown(e))e.preventDefault()
    else if(!e.repeat&&e.code==='KeyM')map()
    else if(!e.repeat&&['KeyE','KeyF'].includes(e.code))place(walk.near)
    else if(!e.repeat&&e.code==='KeyB')journal()
  }
})
window.addEventListener('resize',size)
window.addEventListener('hashchange',()=>{
  if(!body.dataset.ready)return
  const key=location.hash.slice(7)
  if(location.hash==='#desk'||location.hash==='#desk-read')visitRoom(location.hash==='#desk-read')
  else if(location.hash==='#read')readBook()
  else if(location.hash==='#sources'){readBook();photoIndex()}
  else if(location.hash==='#yearbook'){readBook();printYearbook()}
  else if(location.hash==='#walk'){
    if(deferred)init(true)
    else begin()
  }
  else if(location.hash==='#play'){
    if(deferred)init()
    else {
      if(mode!=='welcome'&&mode!=='walk'&&has3D&&!lost)intro()
      showActivities()
    }
  }
  else if(location.hash==='#classroom'){
    if(deferred)init()
    else enterClass()
  }
  else if(location.hash==='#hoops')enterCourt()
  else if(location.hash==='#boat')enterPool()
  else if(location.hash.startsWith('#photo-')&&Object.hasOwn(SHOTS,key)){
    if(deferred)init()
    else photo(key)
  }else if(mode==='room'){
    if(deferred)init()
    else intro()
  }
})
window.addEventListener('pagehide',remember)
document.addEventListener('visibilitychange',()=>{
  display?.clear()
  if(document.hidden){remember();walk?.release();reader?.release();studentView?.release();practice?.pause()}
  else {lastFrame=performance.now();requestDraw(true)}
})
function openCampus(){
  $('hud').inert=false
  init()
}
// Let the loading illustration reach the screen before generating the meshes.
// Text and room entries can start immediately without allocating WebGL.
if(['#read','#sources','#yearbook','#desk','#desk-read'].includes(location.hash))openCampus()
else{
  $('hud').inert=true
  requestAnimationFrame(()=>requestAnimationFrame(openCampus))
}
