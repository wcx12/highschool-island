import {test} from 'node:test'
import assert from 'node:assert/strict'
import {classViews,roomFree,roomGoal,roomStep,aisles,pairs,rows} from '../src/class-plan.js'
import {cleaning,chalkMap,BW,BH} from '../src/duty.js'
import {normalize} from '../src/state.js'

test('Every classroom viewpoint is reachable and four aisles pass all five pairs of desks',()=>{
  for(const p of classViews)assert.ok(roomFree(p.x,p.z))
  for(const x of aisles){
    const p={x,z:3.721}
    roomStep(p,0,-6.54)
    assert.ok(Math.abs(p.z+2.819)<.0001)
    roomStep(p,0,6.56)
    assert.ok(Math.abs(p.z-3.741)<.0001)
  }
  for(const x of pairs)for(const z of rows)assert.ok(!roomFree(x,z))
  for(let k=0;k<3;k++){
    const p={x:aisles[k],z:.02}
    const q=roomGoal(p,{x:aisles[k+1],z:p.z})
    assert.ok(q&&q.x<pairs[k])
    roomStep(p,8,.01)
    assert.ok(roomFree(p.x,p.z)&&p.x<pairs[k])
  }
  for(const z of [3.739,-2.746]){
    const p={x:.35,z}
    roomStep(p,6.368,0)
    assert.ok(p.x>6.692)
  }
})

test('Swept eraser strokes have no holes and overlapped chalk is counted only once',()=>{
  const chalk=new Uint8Array(BW*BH).fill(1)
  const a=cleaning(chalk),b=cleaning(chalk)
  a.wipe({x:0,y:8},{x:BW,y:8})
  const left=a.left
  for(let j=0;j<8;j++)a.wipe({x:BW,y:8},{x:0,y:8})
  assert.equal(a.left,left)
  for(let j=0;j<BW;j++)b.wipe({x:j,y:8},{x:j+1,y:8})
  assert.equal(b.left,left)
  assert.ok(b.percent>20&&b.percent<51)
  for(const y of [24,40])a.wipe({x:0,y},{x:BW,y})
  assert.ok(a.clean);assert.equal(a.left,0)
  assert.equal(a.percent,100)
  assert.ok(chalk.every(k=>k===1))
  assert.throws(()=>cleaning(new Uint8Array(0)))
  assert.equal(cleaning(new Uint8Array(BW*BH)).percent,100)
})

test('Only bright writing counts, and unfinished strokes are never added to a save',()=>{
  const w=BW*2,h=BH*2,data=new Uint8Array(w*h*4)
  for(let v=0;v<h;v++)for(let u=0;u<w;u++){
    const j=(v*w+u)*4
    data[j]=u<12?237:24;data[j+1]=u<12?169:95;data[j+2]=152;data[j+3]=255
  }
  const board=cleaning(chalkMap(data,w,h))
  assert.equal(board.left,6*BH)
  board.wipe({x:70,y:0},{x:70,y:BH})
  assert.equal(board.percent,0)
  board.wipe({x:2,y:0},{x:2,y:BH})
  assert.equal(board.percent,100)
  const saved=normalize({wishes:{duty:'again',hall:'book',ink:[1,2,3]},stamps:['hall','hall']})
  assert.deepEqual(saved.wishes,{duty:'again',hall:'book'})
  assert.deepEqual(saved.stamps,['hall'])
  assert.deepEqual(normalize({wishes:{duty:'raw',hall:'ball'}}).wishes,{hall:'ball'})
})
