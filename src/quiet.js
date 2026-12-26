import * as T from 'three'
import {pavilion} from './garden-plan.js'
import {yardVector,angle,high,entranceStop} from './district.js'
import {PI} from './math.js'
import {fragments} from './memory.js'

const $=id=>document.getElementById(id)
const {x:pu,z:pv,lift}=pavilion
const site=(u,h,v)=>yardVector(pu+u,high+lift+h,pv+v)
export const benchExit=entranceStop(pu,pv+.36,PI)
export function makeBreak(camera,world,walk,save){
  let view=0,memory='share'
  const student=walk.makeStudent(0,1,true)
  const guest=walk.makeStudent(1,.978,true)
  const aim=new T.Vector3()
  function hide(){
    student.model.visible=guest.model.visible=false
  }
  hide()
  const captions=[
    ['分半盒饭','等同桌','听风'],
    ['把饭盒放在中间，给你留一半。','“我去买水。帮我占个座！”','风吹得屋顶细细地响。']
  ]
  function choose(key){
    const idx=fragments.pavilion.findIndex(([k])=>k===key)
    if(idx<0)return
    memory=key
    save(key)
    $('quietWords').textContent=captions[1][idx]
    $('quietChoice').querySelector('span').textContent=captions[0][(idx+1)%3]
  }
  function start(key){
    view=0
    choose(key||'share')
    world.light.focus(...site(0,1,0),17,true)
  }
  function cycle(){view=(view+1)%3}
  function nextChoice(){
    choose(fragments.pavilion[(fragments.pavilion.findIndex(([k])=>k===memory)+1)%3][0])
  }
  function pose(who,x,y,z,yaw,time,turn,tilt,eating){
    const [X,Y,Z]=site(x,y,z)
    who.sit({x:X,y:Y,z:Z,yaw:yaw+angle,time,turn,tilt,eating})
  }
  function update(time){
    const ratio=innerWidth/innerHeight,portrait=ratio<.84
    const sharing=memory==='share'
    const breathe=.022*Math.sin(time*.56)
    const look=.29*Math.sin(time*.97)
    const tx=sharing?.365:.018
    pose(student,tx,0,-1.688,PI-.155,time,sharing?-.37+look:look,-.063-.067*Math.cos(time),sharing)
    if(sharing)pose(guest,-.364,.011,-1.692,PI+.177,time+1.47,.45-.85*look,-.127-.084*Math.cos(time+.66),false)
    else guest.model.visible=false
    let from,to,fov
    if(view===0){
      from=site(portrait?-.234:-.52,1.228+breathe,portrait?1.47:1.196)
      to=site(0,portrait?.79:.623,-1.61)
      fov=portrait?52:40.5
    }else if(view===1){
      // Look out from the seat without passing through the back of the head.
      from=site(tx,1.159+breathe,-1.387)
      to=site(.08,1.308,4.7)
      fov=portrait?79:62
    }else{
      from=site(-1.659,1.17+breathe,-.13)
      to=site(.048,.951,-1.617)
      fov=portrait?63:39
    }
    camera.aspect=ratio;camera.near=.047;camera.fov=fov
    camera.position.fromArray(from)
    camera.lookAt(aim.fromArray(to))
    camera.updateProjectionMatrix();camera.updateMatrixWorld(true)
  }
  return {start,update,cycle,nextChoice,hide}
}
