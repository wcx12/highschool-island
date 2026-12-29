// Browser fixture for culling.mjs only. No test camera or comparison
// controls are included in the game bundle.
import * as T from 'three'
import {buildWorld} from '../src/world.js'
import {makeWalk} from '../src/walk.js'
import {initialState} from '../src/state.js'
import {makeDisplay} from '../src/quality.js'
import {makeRain} from '../src/after-rain.js'
import {mapStops,leafStop,ORIGIN} from '../src/places.js'

function compare(a,b){
  if(!a||!b||!a.length||a.length!==b.length)throw Error('incomplete buffer pair')
  let changed=0,peak=0,large=0
  for(let i=0;i<a.length;i+=4){
    const v=Math.max(Math.abs(a[i]-b[i]),Math.abs(a[i+1]-b[i+1]),
      Math.abs(a[i+2]-b[i+2]),Math.abs(a[i+3]-b[i+3]))
    if(v){
      changed++
      peak=Math.max(v,peak)
      if(v>4)large++
    }
  }
  return {pixels:a.length/4,changed,peak,large}
}

window.preparePairs=({tier,choice,sky})=>{
  const canvas=document.getElementById('campus')
  const antialias=tier!=='low'
  const renderer=new T.WebGLRenderer({canvas,antialias,alpha:false})
  const gl=renderer.getContext(),state={...initialState(),sky}
  const budget=makeDisplay(tier,choice).params(innerWidth,innerHeight,1)
  renderer.setSize(innerWidth,innerHeight,false)
  const camera=new T.PerspectiveCamera(55,1,.055,740)
  const world=buildWorld(renderer,tier)
  const walk=makeWalk(camera,world,canvas,{story:()=>state,reduced:()=>true})
  world.light.set(sky)
  world.light.resetShadow(budget.shadow)
  const rain=sky==='shower'||sky==='rain'?makeRain(world.scene,world.palette):null
  const sites=[...mapStops,{...leafStop,id:'leafLane'},{...ORIGIN,id:'start'}]
  const frame=[0,1].map(()=>new Uint8Array(canvas.width*canvas.height*4))
  const mirror=[null,null]
  let side=0,clock=0
  // Capture the actual oblique reflection target before the rain renderer
  // restores the canvas. Comparing just the composite can hide errors.
  world.scene.onAfterRender=()=>{
    const t=renderer.getRenderTarget()
    if(!t)return
    const size=t.width*t.height*4
    if(mirror[side]?.length!==size)mirror[side]=new Uint8Array(size)
    renderer.readRenderTargetPixels(t,0,0,t.width,t.height,mirror[side])
  }
  function draw(index,edge){
    side=index
    const f=frame[index],prior=rain?.info()
    const full=(cam,detail,ref)=>world.detail(cam,detail,ref)
    // Freeze the rain uniforms but advance its refresh time. Both draws
    // must actually produce a reflection at the same position if enabled.
    rain?.apply(renderer,camera,walk,sky,clock+=.25,true,choice==='save',
      index?world.detail:full,edge)
    if(renderer.shadowMap.needsUpdate)throw Error('unexpected shadow update')
    world.detail(camera,edge,null,index?renderer.shadowMap:null)
    renderer.render(world.scene,camera)
    const {calls,triangles}=renderer.info.render
    gl.readPixels(0,0,canvas.width,canvas.height,gl.RGBA,gl.UNSIGNED_BYTE,f)
    if(gl.isContextLost()||gl.getError()!==gl.NO_ERROR)throw Error('render failed')
    const stats={calls,triangles}
    const after=rain?.info()
    if(after?.reflected){
      if(after.updates!==prior.updates+1)throw Error('stale reflection')
      stats.mirror={calls:after.extraCalls-prior.extraCalls,triangles:after.extraFaces-prior.extraFaces}
    }
    return stats
  }
  window.capturePair=({index,angle,mode})=>{
    const site=sites[index]
    walk.setMode(mode)
    walk.start({...site,yaw:(site.yaw||0)+angle})
    const above=mode==='above'?walk.position:null
    if(world.square.frame(false,above,camera))renderer.shadowMap.needsUpdate=true
    if(world.gallery.frame(above,camera))renderer.shadowMap.needsUpdate=true
    world.update(0)
    const edge=budget.detail/camera.projectionMatrix.elements[5]*2/innerHeight
    if(renderer.shadowMap.needsUpdate){
      world.detail(camera,edge)
      renderer.render(world.scene,camera)
    }
    const full=draw(0,edge),trim=draw(1,edge)
    if(Boolean(full.mirror)!==Boolean(trim.mirror))throw Error('inconsistent reflection')
    let light=0,dark=765
    for(let i=0;i<frame[0].length;i+=164){
      const n=frame[0][i]+frame[0][i+1]+frame[0][i+2]
      light=Math.max(light,n);dark=Math.min(dark,n)
    }
    if(light-dark<62)throw Error('blank image')
    return {key:site.id,angle,mode,full,trim,main:compare(...frame),
      mirror:full.mirror?compare(...mirror):null}
  }
  return sites.map(s=>s.id)
}
