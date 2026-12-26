// One visible pad, with only the current scene accepting gestures.
export function thumbstick(enabled){
  const stick=document.getElementById('stick')
  const knob=stick.querySelector('span')
  let id=null
  const joy={x:0,y:0,release,get active(){return id!==null}}
  function release(){
    if(id===null)return
    id=null;joy.x=joy.y=0
    knob.style.transform=''
  }
  function move(e){
    if(e.pointerId!==id||!enabled())return
    const r=stick.getBoundingClientRect()
    const dx=(e.clientX-r.left-r.width*.5)/(r.width*.38)
    const dy=(e.clientY-r.top-r.height*.5)/(r.height*.38)
    const n=Math.max(1,Math.hypot(dx,dy))
    joy.x=dx/n;joy.y=dy/n
    knob.style.transform='translate('+joy.x*r.width*.3+'px,'+joy.y*r.height*.3+'px)'
  }
  stick.addEventListener('pointerdown',e=>{
    if(!enabled()||id!==null)return
    id=e.pointerId;stick.setPointerCapture(id);move(e)
  })
  stick.addEventListener('pointermove',move)
  for(const type of ['pointerup','pointercancel','lostpointercapture'])stick.addEventListener(type,e=>{
    if(e.pointerId===id)release()
  })
  return joy
}
