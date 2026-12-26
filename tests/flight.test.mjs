import {test} from 'node:test'
import assert from 'node:assert/strict'
import {launch,positionAt,landed,folds} from '../src/glide.js'
import {normalize} from '../src/state.js'
import {classPorch,studyShots,classroom,crossBeds,crossSeats} from '../src/schoolrooms-plan.js'
import {free,obstructed,canCross,route} from '../src/navigation.js'
import {toCampus} from '../src/district.js'

for(const fold of folds){
  test(fold.key+' stays on the chart and can reach both sides of the bench at every angle',()=>{
    for(let a=-12;a<=33;a++){
      const results=new Set()
      for(let power=20;power<=100;power++){
        const f=launch(fold.key,a,power)
        assert.ok(f.duration>0&&f.duration<5)
        let x=-1
        for(const v of f.points){
          if(!(v.x>x&&v.x<=18.6&&v.y>=0&&v.y<4.1&&Number.isFinite(v.angle)))throw Error(JSON.stringify({a,power,v}))
          x=v.x
        }
        assert.equal(positionAt(f,f.duration).y,0)
        assert.equal(positionAt(f,f.duration*2).x,f.distance)
        results.add(landed(f.distance)?'hit':f.distance>14.5?'far':'near')
      }
      assert.equal(results.size,3)
    }
  })
}
test('New classroom data is optional and old stamps remain untouched',()=>{
  const old={version:1,wishes:{clock:'five'},stamps:['gate','library']}
  const s=normalize(old)
  assert.deepEqual(s.stamps,old.stamps);assert.equal(s.longest,null)
  assert.deepEqual(s.wishes,old.wishes)
  assert.equal(normalize({...old,longest:19}).longest,null)
  const newest={...old,wishes:{...old.wishes,zhixing:'glider'},longest:17.27}
  const valid=normalize(newest)
  assert.equal(valid.longest,17.27)
  assert.equal(valid.wishes.zhixing,'glider')
  for(const n of [-1,0,NaN,Infinity,21,'10.4',{}])assert.equal(normalize({...newest,longest:n}).longest,null)
})
test('Gallery views are clear of the pergola and the album stand',()=>{
  assert.ok(free(classPorch.x,classPorch.z))
  for(const {camera,base} of Object.values(studyShots)){
    const {x,z}=toCampus(base[0]+camera.x,base[2]+camera.z)
    assert.ok(!obstructed(x,z,.1,camera.y))
  }
  for(const [u,v] of [[classroom.u-7,-110],[16.57,-65],[classroom.u+1.76,-115],[classroom.u-3,-125]]){
    const {x,z}=toCampus(u,v)
    assert.equal(free(x,z),false)
  }
})
test('From the old porch stop to the new one, the central walk is clear',()=>{
  const before=toCampus(6.92,-114.45)
  assert.ok(canCross(before,classPorch))
  for(const v of [-119.48,-115,-110.24]){
    const left=toCampus(-1,v),end=route(left,classPorch)
    assert.ok(end?.length)
    let at=left
    for(const pt of end){
      assert.ok(canCross(at,pt))
      at=pt
    }
  }
})
test('Saves at new garden furniture resume alongside it with the original facing',()=>{
  for(const [u,v] of [...crossSeats,...crossBeds,[-12.5,-5],[12.79,-6]]){
    const last={...toCampus(u,v),yaw:.731}
    assert.equal(free(last.x,last.z),false)
    const state=normalize({version:1,last,stamps:['gate','zhixing'],wishes:{hall:'book'}})
    assert.ok(state.last)
    assert.ok(free(state.last.x,state.last.z))
    assert.equal(state.last.yaw,last.yaw)
    assert.ok(Math.hypot(last.x-state.last.x,last.z-state.last.z)<5.1)
    assert.deepEqual(normalize(state),state)
    assert.deepEqual(state.stamps,['gate','zhixing'])
    assert.deepEqual(state.wishes,{hall:'book'})
  }
})
