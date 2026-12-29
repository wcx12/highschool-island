import * as T from 'three'
import {thumbstick} from './joystick.js'
import {clamp,dist,angleDelta,lerp,smooth,PI} from './math.js'
import {groundAt} from './ground.js'
import {underArch} from './court-link.js'
import {makeClassmates} from './classmates.js'
import {createStudentFactory} from './student.js'
import {nearby,moveBody,route,followDistance} from './navigation.js'
import {nearestPlace,ORIGIN,artStop,modelStop,pairStop} from './places.js'
import {newLap,lapTick} from './lap.js'
import {trackPin} from './oval.js'

const modes=['follow','eyes','above']
const pitchDefault={follow:-.005,eyes:.016,above:-1.02}
const movementKeys=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown'])
const lookKeys=new Set(['KeyI','KeyJ','KeyK','KeyL'])
export function makeWalk(camera,world,canvas,hooks) {
  const {scene,palette}=world
  const makeStudent=createStudentFactory(scene,palette)
  const hero=makeStudent(0,1,true)
  const friends=makeClassmates(makeStudent,palette,camera,hooks)
  const p={...ORIGIN}
  let mode='follow',yaw=0,pitch=pitchDefault.follow
  let running=false,active=false,selected=null,stuck=0,remaining=0,waveUntil=-4,lastTime=0
  let path=[],goal=null,manualUntil=0,zoom=1
  const raycaster=new T.Raycaster()
  let near=null,lap=null,dashHeld=false
  const keys=new Set(),pointers=new Map()
  const joy=thumbstick(()=>canInput())
  const pitchLimits={eyes:[-1.31,1.39],follow:[-1.22,.48],above:[-1.39,-.58]}
  const reduce=()=>!!hooks.reduced?.()
  function limit(){pitch=clamp(pitch,...pitchLimits[mode])}
  function preferredPitch(){
    const site=nearestPlace(p,true)
    if(mode==='follow'&&dist(p,ORIGIN)<5.43)return innerHeight<480?.179:innerWidth/innerHeight<.79?.116:.141
    if(site===pairStop)return mode==='eyes'?site.pitch:mode==='follow'?.079:pitchDefault[mode]
    if(site===modelStop)return mode==='eyes'?site.pitch:mode==='follow'?.143:pitchDefault[mode]
    if(mode==='follow'&&site?.id==='xuai')return .094
    if(mode==='follow'&&site?.id==='row')return -.036
    if(mode==='follow'&&site?.id==='quay')return -.216
    if(mode==='follow'&&site?.id==='zhixing')return .124
    if(mode==='follow'&&site?.id==='library')return .18
    if(mode==='follow'&&site===artStop)return .007
    if(mode==='follow'&&site?.id==='jingyuan')return .271
    if(mode==='follow'&&['hall','clock','bodhi'].includes(site?.id))return .116
    return pitchDefault[mode]
  }
  function center(){
    pitch=preferredPitch()
    yaw=p.yaw;zoom=1;manualUntil=0
    hooks.viewChanged?.()
  }
  function setMode(next){
    if(!modes.includes(next))return
    mode=next
    pitch=pitchDefault[next]
    hero.model.visible=active&&mode!=='eyes'
    hooks.mode?.(mode);zoom=1
    hooks.viewChanged?.()
  }
  function start(pos=ORIGIN){
    active=true
    Object.assign(p,{x:pos.x,z:pos.z,yaw:pos.yaw||0})
    hero.model.visible=mode!=='eyes'
    camera.clearViewOffset()
    center();cancel();friends.start()
    near=null;waveUntil=-1
    update(0,0)
  }
  function pause(){
    if(lap)endLap()
    active=false
    hero.model.visible=false
    friends.hide()
    release()
  }
  function stopAuto(){
    if(!path.length&&!selected&&!goal)return
    path=[];selected=null;goal=null;stuck=0;remaining=0
    hooks.route?.(null)
  }
  function release(){
    dashHeld=false
    keys.clear();joy.release()
    pointers.clear()
  }
  function cancel(){stopAuto();release()}
  function startLap(){
    cancel()
    mode='follow';setMode(mode)
    Object.assign(p,trackPin)
    center()
    pitch=-.151
    lap=newLap()
    hooks.lap?.(lap)
  }
  function endLap(){
    if(!lap)return
    const result=lap
    lap=null;release()
    hooks.lap?.(null)
    if(result.done)hooks.result?.(result)
  }
  function goTo(target){
    if(lap)return false
    const via=route(p,target)
    if(!via){hooks.message?.('这里走不过去，试试旁边的路面。');return false}
    selected=target.id?target:null
    goal={x:target.x,z:target.z}
    path=via;stuck=0;manualUntil=0
    hooks.route?.(selected||{name:'所选位置'})
    return true
  }
  function arrive(){
    const item=selected
    stopAuto()
    if(item){
      p.yaw=item.yaw
      yaw=p.yaw
      pitch=preferredPitch()
      hooks.arrived?.(item)
    }
  }
  function screenWalk(x,y){
    if(friends.hit(x,y)){hooks.greeting?.();waveUntil=lastTime+1.65;return}
    raycaster.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera)
    const dir=raycaster.ray.direction,origin=raycaster.ray.origin
    let t=.1,dest=null
    while(t<145){
      const ax=origin.x+t*dir.x,az=origin.z+t*dir.z
      const dy=origin.y+t*dir.y-groundAt(ax,az)
      if(dy<=.016){dest=nearby({x:ax,z:az},2.1);break}
      t+=clamp(dy*.43,.079,2)
    }
    if(dest)return goTo(dest)
    hooks.message?.('轻点地面前往，按住画面拖动可以环顾。')
  }
  function stepAuto(dt,t){
    if(!path.length)return 0
    let next=path[0],d=dist(p,next)
    while(d<.06){
      path.shift()
      if(!path.length){arrive();return 0}
      next=path[0];d=dist(p,next)
    }
    remaining=d
    for(let i=1;i<path.length;i++)remaining+=dist(path[i-1],path[i])
    const speed=remaining>4.2?4.95:2.54
    const len=Math.min(speed*dt,d)
    const dx=(next.x-p.x)/d,dz=(next.z-p.z)/d
    const travel=moveBody(p,dx*len,dz*len)
    if(travel<len*.16&&len>.0001)stuck+=dt
    else stuck=0
    if(stuck>.47){
      if(goal){
        const alt=route(p,goal)
        if(alt){path=alt;stuck=0;return travel}
      }
      stopAuto();hooks.message?.('前面有遮挡，已停下。')
    }
    const facing=Math.atan2(-dx,-dz)
    p.yaw+=angleDelta(p.yaw,facing)*(reduce()?1:1-Math.exp(-dt*10))
    if(t>manualUntil)yaw+=angleDelta(yaw,facing)*(reduce()?1:1-Math.exp(-dt*5.23))
    if(d-travel<.026){
      path.shift()
      if(!path.length)arrive()
    }
    return travel
  }
  function placeCamera(y,dt){
    const aspect=innerWidth/innerHeight
    camera.aspect=aspect
    const first=mode==='eyes',over=mode==='above'
    const fov=first?68:over?46:55
    camera.fov=fov+(aspect<.81?9:0)
    camera.near=first?.06:.097
    const originY=y+(first?1.56:over?1.14:1.61)
    const c=Math.cos(pitch),s=Math.sin(pitch)
    let d=first?0:over?20*zoom:4.99*zoom
    const dx=Math.sin(yaw)*c,dz=Math.cos(yaw)*c
    if(!first&&!over)d=followDistance(p,originY,dx,-s,dz,d)
    camera.position.set(p.x+d*dx,originY-s*d,p.z+d*dz)
    camera.rotation.set(pitch,yaw,0,'YXZ')
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
    hero.model.visible=active&&d>.91
    world.light.focus(p.x,y+3.74,p.z,over?69:45)
  }
  function update(dt,t){
    if(!active)return
    lastTime=t
    const down=k=>Number(keys.has(k))
    let horizontal=down('KeyD')+down('ArrowRight')-down('KeyA')-down('ArrowLeft')+joy.x
    let forward=down('KeyW')+down('ArrowUp')-down('KeyS')-down('ArrowDown')-joy.y
    const magnitude=Math.hypot(horizontal,forward)
    const boost=running||keys.has('ShiftLeft')||keys.has('ShiftRight')||Math.hypot(joy.x,joy.y)>.918
    const adjustYaw=down('KeyJ')-down('KeyL'),adjustPitch=down('KeyI')-down('KeyK')
    yaw+=adjustYaw*dt*1.86;pitch+=adjustPitch*dt*1.237;limit()
    if(adjustYaw||adjustPitch)manualUntil=t+2.46
    let travel=0
    if(lap){
      const next=lapTick(lap,dt,{
        boost:dashHeld||keys.has('Space')||keys.has('ShiftLeft')||keys.has('ShiftRight')||forward>.66,
        rest:forward<-.46,across:horizontal
      })
      travel=dist(next,p)
      Object.assign(p,next)
      if(t>manualUntil)yaw+=angleDelta(yaw,p.yaw)*(reduce()?1:1-Math.exp(-dt*6.23))
      hooks.lap?.(lap)
      if(lap.done)endLap()
    }else if(magnitude>.068){
      stopAuto()
      const amount=Math.max(1,magnitude)
      const dx=(horizontal*Math.cos(yaw)-forward*Math.sin(yaw))/amount
      const dz=(-horizontal*Math.sin(yaw)-forward*Math.cos(yaw))/amount
      const step=dt*(boost?5.3:2.31)
      travel=moveBody(p,dx*step,dz*step)
      p.yaw+=angleDelta(p.yaw,Math.atan2(-dx,-dz))*(reduce()?1:1-Math.exp(-dt*16))
    }else if(path.length)travel=stepAuto(dt,t)
    const y=groundAt(p.x,p.z)
    const waving=waveUntil-t
    const wave=!reduce()&&waving>0?Math.min(smooth(0,.27,waving),smooth(1.65,1.28,waving)):0
    hero.pose({x:p.x,y,z:p.z,yaw:p.yaw,distance:travel,run:travel>dt*3.04,delta:dt,time:t,wave,rain:!lap&&hooks.story?.().sky==='shower'&&!underArch(p.x,p.z)})
    placeCamera(y,dt)
    friends.update(p,dt,t,reduce(),travel,!!lap||!!path.length)
    const next=nearestPlace(p,true)
    if(near!==next){near=next;hooks.near?.(near)}
    hooks.tick?.({p,mode,yaw,dt,t,travel,running:boost,near,route:path.length?{selected,remaining}:null})
  }

  function greet(){
    if(!active||!canInput())return
    waveUntil=lastTime+1.65
    if(!lap&&friends.talk())hooks.greeting?.()
  }
  document.getElementById('salute').onclick=greet
  function keydown(e){
    const code=e.code
    if(lap){
      if(code==='Space'){keys.add(code);return true}
      if(code==='Escape'){hooks.quit?.();return true}
      if(!movementKeys.has(code)&&!lookKeys.has(code)&&!code.startsWith('Shift')&&!['KeyC','KeyH','KeyP','KeyG'].includes(code))return true
    }
    if(movementKeys.has(code)||lookKeys.has(code)||code.startsWith('Shift')){
      keys.add(code);return true
    }
    if(e.repeat)return false
    if(code==='KeyR'){running=!running;hooks.message?.(running?'已切换跑步':'已切换步行')}
    else if(code==='KeyC')center()
    else if(code==='KeyP')setMode(mode==='eyes'?'follow':'eyes')
    else if(code==='KeyG')setMode(mode==='above'?'follow':'above')
    else if(code==='KeyH')greet()
    else if(code==='Escape'&&path.length)stopAuto()
    else return false
    return true
  }
  const canInput=()=>active&&!hooks.blocked?.()
  const gesture=()=>{const [a,b]=pointers.values();return a&&b?Math.hypot(a.x-b.x,a.y-b.y):0}
  // One gesture has one meaning. A short drag used to pan the view and
  // also send the player walking when the finger was lifted.
  const turnSlop=4
  let pinch=0
  canvas.addEventListener('contextmenu',e=>e.preventDefault())
  canvas.addEventListener('pointerdown',e=>{
    if(!canInput())return
    pointers.set(e.pointerId,{x:e.clientX,y:e.clientY,moved:0,at:e.timeStamp})
    canvas.setPointerCapture(e.pointerId)
    pinch=gesture()
    if(pointers.size>1)for(const p of pointers.values())p.moved=20
  })
  canvas.addEventListener('pointermove',e=>{
    const u=pointers.get(e.pointerId)
    if(!u||!canInput())return
    const dx=e.clientX-u.x,dy=e.clientY-u.y
    u.moved+=Math.hypot(dx,dy);u.x=e.clientX;u.y=e.clientY
    if(pointers.size>=2){
      const d=gesture()
      if(pinch>8&&d>8)zoom=clamp(zoom*pinch/d,.53,1.94)
      pinch=d;return
    }
    if(u.moved>turnSlop){
      const rate=e.pointerType==='touch'?.0061:.0041
      yaw-=dx*rate
      pitch-=dy*rate*.75
      limit();manualUntil=lastTime+2.7
    }
  })
  canvas.addEventListener('pointerup',e=>{
    const u=pointers.get(e.pointerId)
    pointers.delete(e.pointerId)
    if(lap||!u||!canInput()||e.timeStamp-u.at>=650)return
    const travel=u.moved+Math.hypot(e.clientX-u.x,e.clientY-u.y)
    if(travel<=turnSlop)screenWalk(e.clientX,e.clientY)
  })
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>pointers.delete(e.pointerId))
  canvas.addEventListener('wheel',e=>{
    if(!canInput())return
    e.preventDefault()
    zoom=clamp(zoom*Math.exp(e.deltaY*.001),.53,1.94)
  },{passive:false})
  const dash=document.getElementById('dash')
  dash.addEventListener('pointerdown',e=>{
    if(!lap||!canInput())return
    dashHeld=true;dash.setPointerCapture(e.pointerId)
  })
  for(const event of ['pointerup','pointercancel','lostpointercapture'])dash.addEventListener(event,()=>dashHeld=false)
  dash.addEventListener('contextmenu',e=>e.preventDefault())
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',release)
  return {start,pause,update,release,goTo,friends,stopAuto,center,setMode,keydown,hero,makeStudent,startLap,endLap,
    get busy(){return !!(lap||path.length||keys.size||pointers.size||joy.active||waveUntil>lastTime||manualUntil>lastTime)},
    get lap(){return lap?{...lap}:null},
    get position(){return {...p}},get near(){return near},get mode(){return mode},
    get route(){return [...path]},get yaw(){return yaw},
    cycle(){setMode(modes[(modes.indexOf(mode)+1)%modes.length])}}
}
