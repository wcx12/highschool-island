import {castOff,harbour,paperStars,newSailing,paddle,stepBoat,suggest,waterNotes} from './boat.js'
import {icon} from './icons.js'
import {clamp} from './math.js'

const button=(id,label,key,symbol)=>'<button type="button" class="pill" id="'+id+'">'+(symbol?icon(symbol,17):'')+label+(key?'<kbd>'+key+'</kbd>':'')+'</button>'
function foldedPaper(){
  return '<svg aria-hidden="true" viewBox="-55 -60 110 120"><path fill="#346976" opacity=".34" d="M-37 52 -20 -26 10 -29 39 41 7 69Z"/><g stroke-linejoin="round" stroke="#79543e" stroke-width="1.45"><path d="M0 -55 31 16 0 56 -31 16Z" fill="#fff1c9"/><path d="M0 -55 0 56 -25 14Z" fill="#e7bd92"/><path d="M0 -43 24 15 1 32 -23 14Z" fill="#ffba4e"/><path d="M0 -40 0 27 22 15Z" fill="#d5452a"/><path d="M-31 16 0 56 31 16 0 31Z" fill="#fff8e0"/></g></svg>'
}
const directions={ArrowLeft:-1,KeyA:-1,ArrowRight:1,KeyD:1,ArrowUp:0,KeyW:0,Space:0}

export function makeSailing(host,{quit,keep,request,active}){
  host.innerHTML=`
    <div class="pool-book" aria-hidden="true"><div class="main-lane">
      <div class="boat-wash"></div>
      <div class="boat-art">${foldedPaper()}</div>
      <div class="pool-flags"></div>
      ${paperStars.map(()=>'<span class="paper-star">★</span>').join('')}
    </div></div>
    <div class="sail-light"></div>
    <div class="sail-top">
      ${button('leavePool','回操场','','back')}
      <div class="sail-counter"><span aria-hidden="true">★</span><b id="pickedStars"></b><span aria-hidden="true">/ 3</span>
        <div class="sail-bar"><span></span></div>
      </div>
      ${button('drift','顺流漂','','play')}
    </div>
    <div class="sail-bottom">
      <p class="sail-hint" role="status"></p>
      <div class="sail-pad">${button('leftOar','向左','A')}${button('bothOars','向前','空格')}${button('rightOar','向右','D')}</div>
    </div>
    <article class="sail-end" hidden>
      <span class="sail-overline">田径场　/　游泳馆</span>
      <h2 tabindex="-1"></h2>
      <p></p>
      <div>${button('moored','回操场','','book')}${button('replayBoat','再放一次','','play')}</div>
    </article>`
  const find=s=>host.querySelector(s)
  const bar=find('.sail-bar span'),counter=find('#pickedStars'),hint=find('.sail-hint')
  const folded=find('.boat-art'),waves=find('.boat-wash'),flags=find('.pool-flags'),stars=[...host.querySelectorAll('.paper-star')]
  const drift=find('#drift'),end=find('.sail-end'),pad=find('.sail-bottom')
  let b=newSailing(),paper=false,pool,reduced=false,follow=false,popup=0
  function auto(on){
    follow=on
    drift.setAttribute('aria-pressed',String(on))
    drift.innerHTML=on?icon('pause',17)+'自己划':icon('play',17)+'顺流漂'
  }
  function push(d,manual=true){
    if(!active()||b.done)return
    if(manual&&follow)auto(false)
    if(paddle(b,d)){
      pool?.splash(b.x-d*.37,-b.s+.41,b.elapsed)
      if(paper&&!reduced){
        waves.getAnimations().forEach(a=>a.cancel())
        waves.animate([{transform:'translate(-50%,-50%) scale(.23)',opacity:.86},{transform:'translate(-50%,-50%) scale(1.9)',opacity:0}],{duration:935})
      }
      if(manual)request()
    }
  }
  function reset(){
    b=newSailing();popup=0
    pool?.clearWake()
    auto(false)
    pad.hidden=false;end.hidden=true
    host.classList.remove('sail-finished')
    host.dataset.score='0'
    const a=paper?'纸上泳池':'泳池'
    hint.textContent=a+' · 点水面选方向，让纸船碰到星星。'
    counter.textContent='0'
    update(0)
    host.focus({preventScroll:true})
  }
  function toggle(){
    auto(!follow)
    if(follow){
      push(suggest(b),false)
      hint.textContent='看着船漂到对岸。随时可以接手。'
      request()
    }else hint.textContent='点左边或右边的水面，就能转向。'
  }
  find('#leftOar').onclick=()=>push(-1)
  find('#rightOar').onclick=()=>push(1)
  find('#bothOars').onclick=()=>push(0)
  find('#leavePool').onclick=quit
  find('#moored').onclick=quit
  find('#replayBoat').onclick=()=>{reset();request()}
  drift.onclick=toggle
  host.tabIndex=-1
  host.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary||e.target.closest('button,.sail-end,.sail-counter')||b.done)return
    const delta=2*e.clientX/innerWidth-1
    push(Math.abs(delta)<.27?0:clamp(delta*1.44,-1,1))
  })
  function finish(){
    auto(false)
    host.classList.add('sail-finished')
    end.hidden=false;pad.hidden=true
    const [key,,text]=waterNotes[b.caught]
    keep(key,b.caught)
    end.querySelector('p').textContent=text
    const h=end.querySelector('h2')
    h.textContent=b.caught?'带回了'+['零','一','两','三'][b.caught]+'颗纸星':'纸船靠岸了'
    h.focus({preventScroll:true})
  }
  function update(dt){
    const prev=b.seen,count=b.caught,arrived=b.done
    if(follow&&b.age>.697)push(suggest(b),false)
    stepBoat(b,dt)
    if(prev!==b.seen){
      if(count!==b.caught){
        counter.textContent=String(b.caught)
        host.dataset.score=String(b.caught)
        const [x,s]=paperStars[prev]
        pool?.splash(x,-s,b.elapsed)
        hint.textContent=['','第一颗写着暑假。','手心像揣着两盏小灯。','三颗都在船上了，去彩旗下！'][b.caught]
      }else hint.textContent='纸星留给下一只船吧。继续往前。'
      popup=b.elapsed+1.14
    }else if(b.strokes&&b.elapsed>popup&&!b.done&&!follow){
      let words='朝彩旗再划几下。'
      if(b.seen<paperStars.length){
        const aim=suggest(b)
        words=Math.abs(aim)<.41?'对准了，向前划。':aim<0?'下一颗在左前方。':'下一颗在右前方。'
      }
      if(hint.textContent!==words)hint.textContent=words
    }
    bar.style.transform='scaleX('+clamp((b.s-castOff)/(harbour-castOff))+')'
    if(paper){
      const position=s=>((innerHeight<=460?.51:.614)+(b.s-s)*(innerHeight<=460?.046:.088))*100+'%'
      const side=x=>(.5+x*.4)*100+'%'
      folded.style.left=waves.style.left=side(b.x)
      folded.style.transform='translate(-50%,-50%) rotate('+(reduced?0:b.vx*.23)+'rad)'
      flags.style.top=position(harbour)
      stars.forEach((el,i)=>{
        el.hidden=i<b.seen
        el.style.left=side(paperStars[i][0])
        el.style.top=position(paperStars[i][1])
      })
    }else pool.boat.move(b,reduced)
    if(!arrived&&b.done)finish()
  }
  function view(camera){
    const ratio=innerWidth/innerHeight,short=innerHeight<480
    const fov=short?52:ratio<.74?65:57
    const rise=short?1.41:ratio<.7?2.54:1.83
    const dist=short?3.22:ratio<.74?3.24:2.36
    camera.clearViewOffset()
    camera.near=.045
    camera.aspect=ratio
    camera.fov=fov
    camera.position.set(0,rise,-b.s+dist)
    const angle=Math.atan2(rise,dist)-Math.atan((short?.12:.23)*Math.tan(fov*Math.PI/360))
    camera.rotation.set(-angle,0,0,'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }
  function keydown(e){
    if(e.code==='Escape'){quit();return true}
    if(e.target.closest('button')&&['Space','Enter'].includes(e.code))return false
    if(e.code==='KeyR'&&b.done){reset();request();return true}
    if(b.done)return false
    if(e.code==='KeyF'&&!e.repeat){toggle();return true}
    if(Object.hasOwn(directions,e.code)){
      if(!e.repeat)push(directions[e.code])
      return true
    }
    return false
  }
  return {
    start(model,quiet){
      pool=model;paper=!pool;reduced=quiet
      host.classList.toggle('paper-pool',paper)
      reset()
    },
    get busy(){return !b.done&&(b.v>.005||Math.abs(b.vx)>.003||follow||b.age<3)},
    get state(){return {...b,follow,paper}},
    get t(){return b.elapsed},
    get done(){return b.done},
    update,view,keydown
  }
}
