import * as T from 'three'
import {pupils,targetAt,reply} from './school-life.js'
import {Batch} from './mesh.js'
import {dist,clamp,smooth,angleDelta} from './math.js'
import {free,canCross,obstructed} from './navigation.js'
import {groundAt} from './district.js'

// Reuse the existing character rig. Each rigid piece is bound to one joint, then all the
// parts of an outfit are packed into one skinned surface. Clones only need a bone texture.
function bindStyle(parts){
  let vertices=0
  for(const {geometry:g} of parts)vertices+=g.attributes.position.count
  const skin=new Uint8Array(4*vertices),weights=new Uint8Array(4*vertices)
  const pos=new Float32Array(3*vertices),nrm=new Int16Array(3*vertices),colors=new Uint16Array(3*vertices)
  const point=new T.Vector3(),indices=[]
  let base=0
  for(const [j,item] of parts.entries()){
    const geo=item.geometry,a=geo.attributes,n=a.position.count
    for(let i=0;i<n;i++){
      point.fromBufferAttribute(a.position,i).applyMatrix4(item.matrixWorld)
      point.toArray(pos,(base+i)*3)
      skin[4*(base+i)]=j
      weights[4*(base+i)]=255
    }
    // Articulation starts in the unrotated rest pose. Normals and colours are already packed.
    nrm.set(a.normal.array,base*3)
    colors.set(a.color.array,base*3)
    for(const i of geo.index.array)indices.push(base+i)
    base+=n
  }
  const geo=new T.BufferGeometry()
  geo.setAttribute('skinIndex',new T.BufferAttribute(skin,4))
  geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4,true))
  geo.setAttribute('position',new T.BufferAttribute(pos,3))
  geo.setAttribute('normal',new T.BufferAttribute(nrm,3,true))
  geo.setAttribute('color',new T.Float16BufferAttribute(colors,3))
  geo.setIndex(indices)
  return geo
}
export function bindClassmate(person,cache,key){
  const model=person.model,scale=model.scale.x
  model.scale.setScalar(1);model.updateMatrixWorld(true)
  const parts=[]
  model.traverse(o=>{if(o.isMesh&&o.parent!==model)parts.push(o)})
  if(!cache.has(key))cache.set(key,bindStyle(parts))
  const g=cache.get(key)
  const body=new T.SkinnedMesh(g,parts[0].material)
  body.boundingSphere=new T.Sphere(new T.Vector3(0,.98,0),1.262)
  body.receiveShadow=true
  body.name='路过的同学'
  const skeleton=new T.Skeleton(parts.map(o=>o.parent))
  for(const item of parts)item.removeFromParent()
  body.bind(skeleton,new T.Matrix4())
  model.add(body)
  model.scale.setScalar(scale)
  return body
}

const books=new Set(['climb','read','album','class','sketch'])
function carry(name,arm,palette){
  if(!books.has(name)&&name!=='shade'&&name!=='fly')return false
  const b=new Batch('课间',arm,palette,[0,-.266,-.032])
  if(books.has(name)){
    const c=name==='read'?'#965241':name==='sketch'?'#e3bd72':'#287069'
    b.box(-.052,0,-.057,.168,.238,.035,'#efe2c6')
    for(const z of [-.078,-.036])b.box(-.052,0,z,.184,.248,.007,c)
    b.box(-.141,0,-.057,.011,.25,.046,c)
    b.box(-.089,-.051,-.086,.048,.084,.003,'#dfcfab')
    b.box(-.07,.136,-.055,.017,.063,.009,'#b64729')
  }else if(name==='shade'){
    b.tube([0,0,-.168],[0,0,.059],.043,.041,'#579d94','plain',10,{cap:true})
    b.tube([0,0,-.19],[0,0,-.163],.039,.041,'#d5ccc1','plain',10,{cap:true})
    b.tube([0,0,-.144],[0,0,-.114],.044,.044,'#d6e7dd','plain',10)
  }else{
    for(const s of [-1,1]){
      const a=[0,-.216,-.062],c=[.131*s,.024,-.095],d=[.014*s,.004,-.055]
      b.quad(a,c,d,d,'#fffbe5','both')
      b.quad(a,d,[0,0,.004],[0,0,.004],'#b94430','both')
    }
  }
  b.finish()
  b.group.traverse(o=>{o.castShadow=false})
  return true
}
function clearView(cam,p,y){
  const d=Math.hypot(cam.x-p.x,cam.z-p.z)
  const count=Math.ceil(d/.34)
  for(let i=1;i<count;i++){
    const q=i/count
    const x=cam.x+(p.x-cam.x)*q,z=cam.z+(p.z-cam.z)*q
    const height=cam.y+(y-cam.y)*q-groundAt(x,z)
    if(height<0||obstructed(x,z,.036,height))return false
  }
  return true
}
// Defer mesh construction until the nearest walkers arrive. Distance culling also reduces
// per-frame animation work on phones. The paths are evaluated even when a model is hidden.
export function makeClassmates(create,palette,camera,hooks){
  const people=pupils.map((route,index)=>({route,index,time:0,spoken:0,offsetX:0,offsetZ:0}))
  const styleCache=new Map(),look=new T.Vector3()
  const salute=document.getElementById('salute'),bubble=document.getElementById('speech')
  let focus=null,current=null,enabled=true,talkLeft=0,shown=[]
  function dismiss(){
    current=null;talkLeft=0;bubble.hidden=true
  }
  function hide(){
    focus=null;shown.length=0;salute.hidden=true;dismiss()
    for(const q of people)if(q.person)q.person.model.visible=false
  }
  function start(){
    hide()
    for(const q of people){
      q.time=0;q.pos=null;q.offsetX=q.offsetZ=0
    }
  }
  function talk(q=focus){
    if(!q?.person||!shown.includes(q))return false
    const state=hooks.story?.()||{}
    const line=reply(q.route.id,state,q.spoken++)
    bubble.querySelector('b').textContent=q.route.role
    bubble.querySelector('span').textContent=line
    current=q;talkLeft=5.4
    bubble.hidden=false;salute.hidden=true
    return true
  }
  function hit(x,y){
    const closest=shown.filter(q=>Math.abs(x-q.left)<=Math.max(21,q.height*.25)&&Math.abs(y-q.top)<=Math.max(24,q.height*.55))
      .sort((a,b)=>Math.hypot(a.left-x,a.top-y)-Math.hypot(b.left-x,b.top-y))[0]
    return closest?talk(closest):false
  }
  function update(p,dt,t,reduced,travel,blocked){
    if(!enabled)return
    talkLeft-=dt
    if(current&&(talkLeft<=0||travel>dt*1.72||blocked))dismiss()
    shown.length=0
    const visible=[]
    const reach=palette.low?32:46,drizzle=hooks.story?.().sky==='shower'
    // Keep each path clear of the player without changing the player's collision surface.
    for(const a of people){
      const {route}=a
      if(!reduced&&current!==a)a.time+=dt
      const point=targetAt(route,a.time)
      if(dist(point,p)>reach){
        if(a.person)a.person.model.visible=false
        a.pos=null
        continue
      }
      if(!a.person){
        a.person=create(route.style,route.scale)
        a.body=bindClassmate(a.person,styleCache,route.style)
        a.carry=carry(route.id,a.person.model.getObjectByName('forearm1'),palette)
      }
      const x=point.x,z=point.z
      let ox=a.offsetX*Math.exp(-dt*3.17),oz=a.offsetZ*Math.exp(-dt*3.17)
      const avoid=(b,radius)=>{
        const dx=x+ox-b.x,dz=z+oz-b.z
        const d=Math.hypot(dx,dz)
        if(d>=radius)return
        const amount=radius-d
        const nx=ox+(d>.0001?dx/d:1)*amount
        const nz=oz+(d>.0001?dz/d:0)*amount
        if(free(x+nx,z+nz,.273)){ox=nx;oz=nz}
      }
      avoid(p,drizzle?1.43:.821)
      for(const o of visible)avoid(o.pos,drizzle?1.33:.717)
      if(!free(x+ox,z+oz,.25))ox=oz=0
      a.offsetX=ox;a.offsetZ=oz
      const next={x:x+ox,z:z+oz}
      const move=a.pos?dist(next,a.pos):0
      const turning=a===current?Math.atan2(next.x-p.x,next.z-p.z):point.yaw
      a.yaw=a.pos?a.yaw+angleDelta(a.yaw,turning)*(reduced?1:1-Math.exp(-dt*8.72)):turning
      a.pos=next
      const y=groundAt(next.x,next.z)
      const waving=a===current&&!reduced?smooth(5.4,5.03,talkLeft)*smooth(3.414,3.79,talkLeft):0
      const model=a.person.model
      const camDist=Math.hypot(camera.position.x-next.x,camera.position.z-next.z)
      model.visible=camDist>.674||camera.position.y-y>2.6
      a.person.pose({...next,y,yaw:a.yaw,time:reduced?0:t+a.index*.371,delta:dt,
        distance:Math.min(move,dt*4.15),run:route.runner||route.speed>1.88,wave:waving,hold:a.carry,
        rain:drizzle&&!route.runner&&!a.carry})
      visible.push(a)
      if(blocked||!model.visible||dist(next,p)>7.47)continue
      const topY=y+1.41*route.scale
      look.set(next.x,topY,next.z).project(camera)
      if(look.z>1||look.z< -1||Math.abs(look.x)>.974||Math.abs(look.y)>.919)continue
      if(!clearView(camera.position,next,topY)||!canCross(p,next,.018))continue
      a.left=(1+look.x)*innerWidth*.5
      const face=(1-look.y)*innerHeight*.5
      look.set(next.x,y+.134,next.z).project(camera)
      const shoe=(1-look.y)*innerHeight*.5
      a.height=clamp((shoe-face)*1.325,27,innerHeight*.82)
      a.top=face+(shoe-face)*.394
      a.score=dist(p,next)+1.4*Math.abs(look.x)
      shown.push(a)
    }
    shown.sort((a,b)=>a.score-b.score)
    focus=shown[0]||null
    if(current&&!shown.includes(current))dismiss()
    salute.hidden=!focus||!!current
  }
  function enable(value){enabled=value;if(!value)hide()}
  bubble.onclick=dismiss
  return {update,hide,start,talk,hit,dismiss,enable,get enabled(){return enabled},get talking(){return !!current},
    get test(){return {visible:people.filter(q=>q.person?.model.visible).length,
      actors:shown.map(a=>({id:a.route.id,x:a.left,y:a.top,d:a.height})),current:current?.route.id||null}}}
}
