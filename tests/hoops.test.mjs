import * as T from 'three'
import {test} from 'node:test'
import assert from 'node:assert/strict'
import {basket,turns,ideal,launchVelocity,pathFor,position,basketNotes} from '../src/hoops.js'
import {shotLens} from '../src/shot-view.js'
import {createStudentFactory} from '../src/student.js'
import {createShooter,handRest} from '../src/shooting-pose.js'
import {normalize} from '../src/state.js'

test('Nominal aim is a clean descending arc and reaches the same point at any display rate',()=>{
  for(const start of turns){
    const path=pathFor(start),v=launchVelocity(start)
    assert.equal(path.kind,'swish')
    assert.equal(path.rim,null)
    assert.equal(path.board,null)
    assert.ok(path.score>=v.time-1e-7&&path.score<v.time+.00334)
    assert.ok(v.y-9.81*path.score<0)
    for(const hz of [24,30,60,90,120,144]){
      for(let t=0;t<v.time-.004;t+=1/hz){
        const a=ideal(start,0,0,t),b=position(path,t)
        assert.ok(Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)<.000016)
      }
    }
    assert.ok(path.bounce>path.score+.4)
    assert.deepEqual(position(path,100),path.points.at(-1))
  }
})
test('Rim, board, net and floor collisions stay finite over 2175 aim points',()=>{
  const seen=new Set()
  for(const p of turns)for(let x=-12;x<=12;x++)for(let y=-14;y<=14;y++){
    const path=pathFor(p,x/12,y/10)
    assert.ok(path.duration>1.41&&path.duration<3.599)
    seen.add(path.kind)
    assert.ok(path.bounce)
    if(path.score){
      const ball=position(path,path.score)
      assert.ok(ball.y<=basket.height+1e-6)
      assert.ok(Math.hypot(ball.x,ball.z)<=basket.radius-basket.wire-basket.ball+.0005)
      assert.ok(position(path,path.score-.00334).y>=basket.height-1e-5)
    }
    for(const q of path.points){
      if(!Number.isFinite(q.x+q.y+q.z)||q.y<basket.ball-.00001)assert.fail('bad point '+JSON.stringify(q))
    }
  }
  assert.deepEqual([...seen].sort(),['bank','glass','left','lip','long','right','roll','short','swish'])
})
test('The same target and ball line up across screen sizes and both court renderers',()=>{
  for(const p of turns)for(const [w,h] of [[320,568],[390,844],[568,320],[1024,768],[1440,900],[810,1080]]){
    const lens=shotLens(p,w,h)
    const cam=new T.PerspectiveCamera(lens.fov,w/h,.036,740)
    cam.position.set(lens.x,lens.y,lens.z)
    cam.rotation.set(0,lens.rotation,0,'YXZ');cam.updateMatrixWorld(true)
    assert.ok(lens.goal.y>h*.25&&lens.goal.y<h*.44)
    assert.ok(lens.hand.y<h*.78)
    for(const t of [0,.1,.4,.86,.99,1.1]){
      const q=ideal(p,.21,.19,t),a=lens.screen(q),c=new T.Vector3(q.x,q.y,q.z).project(cam)
      assert.ok(Math.abs((1+c.x)*w/2-a.x)<1e-4&&Math.abs((1-c.y)*h/2-a.y)<1e-4)
    }
  }
})
test('Both palms contact the ball at all three starting points and elbows keep fixed link lengths',()=>{
  const scene=new T.Scene(),surface=new T.MeshLambertMaterial()
  const parent=new T.Group();scene.add(parent)
  parent.rotation.y=-Math.PI/2;parent.position.set(-56,6.153,-151.04)
  const actor=createStudentFactory(parent,{get:()=>surface,isMetric:()=>false})(0,1.024,true)
  const throwPose=createShooter(actor)
  for(const p of turns)for(const t of [0,.02,.067,.23,.46,.81,1.67,0]){
    throwPose(p,t)
    for(const side of [-1,1]){
      const arm=actor.model.getObjectByName('upper arm'+side)
      const wrist=actor.model.getObjectByName('forearm'+side)
      const palm=wrist.localToWorld(new T.Vector3(0,-.256,-.007))
      const a=arm.getWorldPosition(new T.Vector3()),e=wrist.getWorldPosition(new T.Vector3())
      assert.ok(Math.abs(a.distanceTo(e)/1.024-.262)<1e-6)
      assert.ok(Math.abs(e.distanceTo(palm)/1.024-Math.hypot(.256,.007))<1e-6)
      if(!t){
        const end=handRest(side).applyAxisAngle(new T.Vector3(0,1,0),Math.atan2(p.x,p.z)).add(new T.Vector3(p.x,p.y,p.z))
        assert.ok(palm.distanceTo(parent.localToWorld(end))<.003)
      }
    }
  }
})
test('Optional basketball memories preserve laps, stamps and old paper notes',()=>{
  const old={version:1,wishes:{hall:'umbrella',pool:'three'},stamps:['library','gate'],laps:2,fastest:29.15}
  for(const [key] of [...basketNotes,['bogus'],[undefined],[null],[''],[false]]){
    const s=normalize({...old,wishes:{...old.wishes,hoops:key}})
    assert.equal(s.wishes.hoops,basketNotes.some(x=>x[0]===key)?key:undefined)
    delete s.wishes.hoops
    assert.deepEqual(s,normalize(old))
  }
})
