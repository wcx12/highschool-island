import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3,ShapeUtils} from 'three'
import {HALL,TREE,SHOTS,setPlate} from '../src/plan.js'
import {eaveCorner,copingEdge} from '../src/hall.js'
import {hallScript} from '../src/hall-script.js'
import {outline} from '../src/plaza-script.js'
import {sign} from '../src/drizzle.js'
import {fromPhoto} from '../src/after-photo.js'
import {photoNotes} from '../src/photo-notes.js'
import {caption} from '../src/prints.js'
import {normalize,initialState,SKIES_ALLOWED} from '../src/state.js'
import {turn,dist} from '../src/math.js'
import {free,route,canCross} from '../src/navigation.js'
import {high,groundAt} from '../src/district.js'
import study from '../src/study.json' with {type:'json'}

function projection(key,w,h,width=SHOTS[key].camera.width){
  const shot=SHOTS[key],cam=new PerspectiveCamera(55,w/h,.055,740)
  setPlate(cam,shot,w,h)
  const height=width*shot.camera.height/shot.camera.width
  const scale=Math.min(w/width,h/height)
  return (pt,u,v,max)=>{
    const p=new Vector3(...pt).add(new Vector3(...HALL)).project(cam)
    assert.ok(p.z>0&&p.z<1)
    const dx=width/2+p.x*w*.5/scale-u
    const dy=height/2-p.y*h*.5/scale-v
    assert.ok(Math.hypot(dx,dy)<max,[key,w,h,u,v,dx,dy].join('/'))
  }
}

test('Three pictures agree on the same return of the long eave at different aspect ratios',()=>{
  for(const [w,h]of [[500,333],[1000,750],[320,568],[390,844],[568,320],[844,390],[1366,768]]){
    projection('bodhi',w,h)(eaveCorner,629,398,3.1)
    projection('other',w,h,600)(eaveCorner,98,131,1.8)
    projection('drizzle',w,h)(eaveCorner,248.8,143.7,1.3)
  }
})
test('One continuous coping returns the roof line to three views',()=>{
  // Distances to the projected roof line. Fit to the sky edge across
  // uncontested spans only, clear of foliage, pilasters and the clock.
  for(const [key,width,limit,anchors]of [
    ['bodhi',1000,2.6,[[763,296],[811,263],[859,227],[907,191],[955,155]]],
    ['other',1800,2.6,[[469,462],[517,480],[565,499],[613,518],[661,537],[709,556],[757,575]]],
    ['drizzle',500,1.6,[[307,106],[337,87],[367,69],[397,50],[427,31]]]
  ]){
    const shot=SHOTS[key],cam=new PerspectiveCamera(55,1,.055,740)
    const h=width*shot.camera.height/shot.camera.width
    setPlate(cam,shot,width,h)
    const project=x=>new Vector3(...copingEdge(x)).add(new Vector3(...HALL)).project(cam)
    const a=project(-27.8),b=project(6)
    for(const [u,v]of anchors){
      const t=(u*2/width-1-a.x)/(b.x-a.x)
      assert.ok(t>=0&&t<=1)
      const offset=(1-a.y-t*(b.y-a.y))*h*.5-v
      assert.ok(Math.abs(offset)<=limit,[key,u,v,offset].join('/'))
    }
  }
})
test('The rain camera shares the existing clock, trunk and columns and looks at a free standing board',()=>{
  const {towerX,towerZ,towerWidth,turn:angle,towerH,clockDrop,bay,end,project}=study.zhishan.dim
  const origin=[-bay*5.5-end+towerX,0,towerZ]
  const clock=turn([towerWidth/2,towerH-clockDrop,.111],angle,origin)
  const trunk=[TREE[0]-HALL[0],5.24,TREE[2]-HALL[2]]
  const corner=(r,h)=>turn([r*sign.w/2,h*sign.h,0],sign.angle,[sign.x,sign.y,sign.z])
  for(const [w,h]of [[500,333],[320,568],[390,844],[844,390],[1366,768]]){
    const at=projection('drizzle',w,h)
    at(clock,265.4,116.2,1)
    at(trunk,141.1,222.4,1.53)
    const lamps=[[317,247],[352.7,241.8],[397.3,237.5],[459.1,227.8]]
    for(const [index,[x,y]]of lamps.entries())at([(index-1.5)*bay,4.95,project*1.02+.212],x,y,2.3)
    at(corner(-1,1),98,237,1.17)
    at(corner(1,1),221,237,.59)
    at(corner(-1,0),98,296,1.9)
    at(corner(1,0),222,297,1.9)
  }
})
test('Every hand-drawn stroke on the tower has a valid face, without device font metrics',()=>{
  assert.equal(hallScript.map(o=>o.name).join(''),'至善楼')
  const at=projection('bodhi',1000,750)
  let total=0
  for(const [i,letter]of hallScript.entries()){
    const [u,v]=[[870.5,454.5],[912,436],[959,418]][i]
    at([letter.x,letter.y,1.939],u,v,1.9)
    for(const s of letter.ink){
      const points=outline(s,letter.w,letter.h)
      const faces=ShapeUtils.triangulateShape(points,[])
      assert.equal(faces.length,points.length-2)
      const area=faces.map(f=>ShapeUtils.area(f.map(i=>points[i])))
      assert.ok(area.every(a=>a>0))
      assert.ok(Math.abs(area.reduce((a,b)=>a+b,0)-ShapeUtils.area(points))<1e-9)
      total++
    }
  }
  assert.equal(total,31)
})
test('No extra weather, stamp or obstacle is stored for this historic view',()=>{
  assert.equal(photoNotes.drizzle.source,'https://bashu.com.cn/BsNew/9078')
  assert.match(photoNotes.drizzle.when,/2020 年 10 月 3 日/)
  assert.match(caption('drizzle').tag,/临时布景/)
  assert.ok(!SKIES_ALLOWED.includes(SHOTS.drizzle.sky))
  const demo={...initialState(),sky:'blue',stamps:['clock'],laps:5}
  assert.deepEqual(normalize(demo).stamps,['clock'])
  assert.equal(normalize(demo).sky,'blue')
  const {start,dest}=fromPhoto('drizzle')
  assert.equal(dest.id,'hall')
  const path=route(start,dest)
  assert.ok(free(start.x,start.z))
  assert.ok(path?.length)
  let p=start,walk=0
  for(const q of path){
    assert.ok(canCross(p,q))
    assert.equal(groundAt(q.x,q.z),high)
    walk+=dist(p,q);p=q
  }
  assert.ok(dist(p,dest)<.02)
  assert.ok(walk>36&&walk<49)
})
