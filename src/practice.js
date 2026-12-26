import {basket,turns,pathFor,position,basketNotes,feedback,ideal,launchVelocity} from './hoops.js'
import {shotLens,drawPaperCourt} from './shot-view.js'
import {icon} from './icons.js'
import {clamp} from './math.js'

const button=(id,label,symbol)=>'<button id="'+id+'" type="button" class="pill">'+(symbol?icon(symbol,18):'')+label+'</button>'
const ballArt='<svg aria-hidden="true" viewBox="-100 -100 200 200"><circle r="96" fill="#db6733" stroke="#552e21" stroke-width="6"/><path d="M-94 0H94M0 -94V94M-64 -70Q-12 0-64 70M64 -70Q12 0 64 70" fill="none" stroke="#502c23" stroke-width="6"/><path fill="#ffe2a7" opacity=".45" d="M-62 -52Q-38 -90 -6 -82Q-42 -66 -62 -52"/></svg>'
const phases=['ready','aim','shot','result','end']
export function makePractice(host,{quit,request,active,keep}){
  host.innerHTML=`
  <svg class="paper-court" aria-hidden="true"></svg><div class="practice-glow"></div>
  <svg id="shotGuide" aria-hidden="true"></svg><div class="paper-ball">${ballArt}</div>
  <div id="shotTarget" aria-hidden="true"></div>
  <div class="practice-top">
    ${button('leaveCourt','回手记','back')}
    <div class="attempts" aria-live="polite"><span class="shot-now"></span><span class="shot-cards"></span></div>
    ${button('centerShot','帮我投','basket')}
  </div>
  <div class="practice-bottom"><p role="status" class="shot-prompt"></p>
    <small>课间想象　·　手记里的半场</small>
    ${button('nextShot','下一球','arrow')}
  </div>
  <article class="shot-ending" hidden>
    <span>放学手记　/　约好的三球</span>
    <h2 tabindex="-1"></h2><p></p><div>
    ${button('replayShots','再来一局','basket')}${button('saveShots','回手记','book')}
    </div>
  </article>`
  const find=q=>host.querySelector(q)
  const hint=find('.shot-prompt'),target=find('#shotTarget'),guide=find('#shotGuide'),ending=find('.shot-ending')
  const ball=find('.paper-ball'),art=find('.paper-court')
  const help=find('#centerShot'),next=find('#nextShot')
  let court=null,reduced=false,results=[],start,lens,settings={},phase,caught=null
  let t=0,path=null,aimX=0,aimY=0,openWithNote=false
  function mode(name){
    phase=name
    host.dataset.phase=phases[phase]
    hint.textContent=['点篮圈投球，或拖动瞄准后松手。','松开出手','球出手了。','',''][name]
    help.disabled=phase>1
    next.hidden=phase!==3
    target.hidden=phase>=2
    if(name!==1)guide.replaceChildren()
    ending.hidden=name!==4
    host.classList.toggle('practice-end',name===4)
  }
  function status(){
    const i=Math.min(2,results.length-(phase===3||phase===4?1:0))
    find('.shot-now').textContent=(i+1)+' / 3　'+start.title
    const icons=find('.shot-cards')
    icons.innerHTML=turns.map((_,n)=>'<i class="'+(n<results.length?(results[n]?'hit':'out'):'')+'"></i>').join('')
    icons.setAttribute('aria-label','投中 '+results.filter(Boolean).length+' 球')
    host.dataset.scored=String(results.filter(Boolean).length)
    host.dataset.attempt=String(i+1)
  }
  function shift(el,x,y){el.style.left=x+'px';el.style.top=y+'px'}
  function targets(){
    const {goal,radius,w,h}=lens
    const dx=aimX/.163*radius,dy=-aimY/.198*radius
    const r=Math.max(16,radius*.83)
    shift(target,goal.x+dx,goal.y+dy)
    target.style.width=target.style.height=2*r+'px'
    if(phase!==1)return
    // The cue ends before contact. The player still has to choose the line.
    const total=launchVelocity(start,aimX,aimY).time
    let trail=''
    for(let n=1;n<=12;n++){
      const p=lens.screen(ideal(start,aimX,aimY,n*total*.064))
      if(p.x<0||p.x>w||p.y<0||p.y>h)continue
      trail+='<circle cx="'+p.x.toFixed(1)+'" cy="'+p.y.toFixed(1)+'" r="'+(4.7-n*.21).toFixed(2)+'" fill="#fff8c4" stroke="#592512" stroke-width=".7"/>'
    }
    guide.innerHTML=trail
  }
  function fit(){
    lens=shotLens(start,innerWidth,innerHeight)
    if(!court)art.innerHTML=drawPaperCourt(lens)
    targets()
    paint()
  }
  function paint(){
    const point=path?position(path,t):start
    const since=path?.score&&t>path.score?t-path.score:0
    const spin=(path?t:0)*9.23
    if(court){
      const wave=reduced?0:clamp(since*4.7)
      court.draw(point,spin,since,start,wave,t)
    }else{
      const p=lens.screen(point)
      ball.style.width=2*basket.ball*p.k+'px'
      shift(ball,p.x,p.y)
      ball.style.transform='translate(-50%,-50%) rotate('+spin+'rad)'
    }
  }
  function aim(x,y){
    const {goal,radius}=lens
    aimX=clamp((x-goal.x)*.163/radius,-1.47,1.47)
    aimY=clamp((goal.y-y)*.198/radius,-1.79,1.55)
    mode(1);targets()
  }
  function prepare(){
    t=aimX=aimY=0;path=null;caught=null
    start=turns[results.length]
    delete host.dataset.last
    mode(0)
    if(!results.length&&openWithNote)hint.textContent='对勾我看见了！点篮圈，投三个球。'
    fit();status();request()
  }
  function finish(){
    const won=Boolean(path.score)
    results.push(won)
    host.dataset.last=path.kind
    mode(3);status()
    hint.textContent=feedback[path.kind]
    next.lastChild.textContent=results.length>=3?'看手记':'下一球'
    if(results.length>=3){
      const n=results.filter(Boolean).length
      keep(n,basketNotes[n][0])
    }
    next.focus({preventScroll:true})
  }
  function send(center=false){
    if(!active()||phase>1)return
    if(center)aimX=aimY=0
    caught=null
    path=pathFor(start,aimX,aimY)
    t=0;mode(2)
    if(reduced){
      t=path.score??path.rim??path.board??launchVelocity(start).time
      paint();finish()
    }
    request()
  }
  function advance(){
    if(phase!==3||!active())return
    if(results.length<3){
      prepare()
      host.focus({preventScroll:true})
    }else{
      mode(4)
      const n=results.filter(Boolean).length
      find('.shot-ending h2').textContent=n===3?'三球全中！':n?'投进了 '+n+' 球':'铃声又响了'
      find('.shot-ending p').textContent=basketNotes[n][2]
      find('.shot-ending h2').focus({preventScroll:true})
    }
  }
  function cancel(){
    if(phase!==1)return
    caught=null;aimX=aimY=0;mode(0);targets()
  }
  host.tabIndex=-1
  host.onpointerdown=e=>{
    if(!active()||phase>1||e.target.closest('button,article')||e.button!==0||!e.isPrimary||caught!==null)return
    e.preventDefault()
    caught=e.pointerId
    host.setPointerCapture(caught)
    aim(e.clientX,e.clientY)
  }
  host.onpointermove=e=>{if(active()&&e.pointerId===caught&&phase===1)aim(e.clientX,e.clientY)}
  host.onpointerup=e=>{
    if(!active()||e.pointerId!==caught||phase!==1)return
    const {hand,w,h}=lens
    if(e.clientX<=0||e.clientY<=0||e.clientX>=w||e.clientY>=h||Math.hypot(e.clientX-hand.x,e.clientY-hand.y)<basket.ball*hand.k*1.3){cancel();return}
    aim(e.clientX,e.clientY);send()
  }
  host.onpointercancel=host.onlostpointercapture=e=>{if(e.pointerId===caught)cancel()}
  help.onclick=()=>send(true)
  next.onclick=advance
  find('#leaveCourt').onclick=find('#saveShots').onclick=()=>{if(active())quit(settings.from)}
  find('#replayShots').onclick=()=>{if(active()){results=[];prepare();host.focus({preventScroll:true})}}
  return {
    start(value){
      settings=value;court=value.scene;reduced=value.reduced;openWithNote=value.note
      const back=value.from==='hall'?'回教室':'回操场'
      find('#leaveCourt').lastChild.textContent=back
      find('#saveShots').lastChild.textContent=back
      host.classList.toggle('practice-paper',!court)
      results=[];court?.show()
      prepare();host.focus({preventScroll:true})
    },
    leave(){cancel();court?.hide()},
    pause:cancel,
    fit,
    get busy(){return phase===2},
    view:cam=>court?.view(cam,lens),
    update(dt){
      if(phase!==2)return
      t=Math.min(path.duration,t+dt)
      paint()
      if(t>=path.duration)finish()
    },
    keydown(e){
      if(e.code==='Escape'){if(phase===1)cancel();else quit(settings.from);return true}
      if(e.target.closest('button')&&['Enter','Space'].includes(e.code))return false
      if(e.code==='KeyF'&&!e.repeat){send(true);return true}
      if(e.code==='Space'||e.code==='Enter'){
        if(!e.repeat){if(phase===3)advance();else if(phase<=1)send()}
        return true
      }
      if(phase<=1){
        const pair={ArrowLeft:[-1,0],ArrowRight:[1,0],ArrowUp:[0,1],ArrowDown:[0,-1]}[e.code]
        if(pair){
          aimX=clamp(aimX+pair[0]*.045,-.83,.83)
          aimY=clamp(aimY+pair[1]*.05,-1.15,1.13)
          mode(1);targets();return true
        }
      }
      return false
    }
  }
}
