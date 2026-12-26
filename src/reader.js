import * as T from 'three'
import {thumbstick} from './joystick.js'
import {views,aisleStep,aisleTarget,lookLimit} from './reading-route.js'
import {dist} from './math.js'
const codes=new Set(['KeyW','KeyS','KeyA','KeyD','ArrowLeft','ArrowRight','ArrowUp','ArrowDown','KeyI','KeyJ','KeyK','KeyL'])
export function makeReader(camera,scene,canvas,{enabled,pick,quit}){
  const ray=new T.Raycaster(),keys=new Set(),joy=thumbstick(enabled)
  const p={},button=document.querySelector('#shelf span')
  let index=0,held=null,goal=null
  function release(){
    joy.release();held=goal=null;keys.clear()
  }
  function pose(){
    camera.clearViewOffset()
    camera.position.set(p.x,1.452,p.z)
    camera.rotation.set(p.pitch,p.yaw,0,'YXZ')
    camera.aspect=innerWidth/innerHeight
    camera.near=.037
    camera.fov=camera.aspect<.85?82:64
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld(true)
  }
  function start(i=0){
    release()
    index=i
    Object.assign(p,views[i])
    button.textContent=p.label
    pose()
  }
  const cycle=()=>start((index+1)%views.length)
  function keydown(e){
    if(codes.has(e.code)){keys.add(e.code);return true}
    if(e.repeat)return false
    switch(e.code){
      case 'Escape':quit();break
      case 'KeyC':cycle();break
      case 'KeyE':case 'KeyF':pick();break
      default:return false
    }
    return true
  }
  function update(dt){
    const k=id=>Number(keys.has(id))
    let u=k('KeyD')-k('KeyA')+k('ArrowRight')-k('ArrowLeft')+joy.x
    let v=k('KeyW')-k('KeyS')+k('ArrowUp')-k('ArrowDown')-joy.y
    p.yaw+=(k('KeyJ')-k('KeyL'))*dt*1.71
    p.pitch+=(k('KeyI')-k('KeyK'))*dt*1.19
    lookLimit(p)
    const speed=dt*2.42
    if(Math.hypot(u,v)>.06){
      goal=null
      const turn=Math.cos(p.yaw),side=Math.sin(p.yaw),step=speed/Math.max(1,Math.hypot(u,v))
      aisleStep(p,(turn*u-side*v)*step,(-turn*v-side*u)*step)
    }else if(goal){
      const distance=dist(p,goal),portion=Math.min(1,speed/Math.max(.0001,distance))
      aisleStep(p,(goal.x-p.x)*portion,(goal.z-p.z)*portion)
      if(portion>=1||distance<.01)goal=null
    }
    pose()
  }
  function tap(e){
    ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),camera)
    const hit=ray.intersectObjects(scene.children,true).find(h=>!h.object.material.transparent)
    if(!hit)return
    const {x,y,z}=hit.point
    if(y<.033)goal=aisleTarget(p,{x,z})
    else if(y<2.94&&(x<-4.96||z<-17.92||z>2.35||y<1.14))pick()
  }
  canvas.addEventListener('pointerdown',e=>{
    if(!enabled()||held)return
    held={id:e.pointerId,x:e.clientX,y:e.clientY,len:0}
    canvas.setPointerCapture(e.pointerId)
  })
  canvas.addEventListener('pointermove',e=>{
    if(!enabled()||held?.id!==e.pointerId)return
    const dx=e.clientX-held.x,dy=e.clientY-held.y
    held.len+=Math.hypot(dx,dy);held.x=e.clientX;held.y=e.clientY
    if(held.len>4){
      const rate=e.pointerType==='touch'?.0061:.0041
      p.yaw-=rate*dx;p.pitch-=.75*rate*dy;lookLimit(p)
    }
  })
  canvas.addEventListener('pointerup',e=>{
    if(held?.id!==e.pointerId)return
    const valid=held.len<7
    held=null
    if(valid&&enabled())tap(e)
  })
  for(const type of ['pointercancel','lostpointercapture'])canvas.addEventListener(type,e=>{
    if(held?.id===e.pointerId)held=null
  })
  window.addEventListener('keyup',e=>keys.delete(e.code))
  window.addEventListener('blur',release)
  return {start,update,release,cycle,keydown,get busy(){return !!(keys.size||joy.active||held||goal)},get position(){return {...p}}}
}
