import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {views,aisleFree,aisleStep,aisleTarget,middle} from '../src/reading-route.js'
import {pageNote} from '../src/loan.js'
import {normalize} from '../src/state.js'
import {fragment} from '../src/memory.js'

test('All library views are clear. A walking step cannot jump across the desks',()=>{
  for(const {x,z} of views)assert.ok(aisleFree(x,z))
  assert.ok(!aisleFree(-2.81,-6))
  assert.ok(!aisleFree(.315,-4))
  const p={x:middle,z:0}
  aisleStep(p,0,-17)
  assert.ok(p.z<-16.7)
  const back=aisleTarget(p,{x:middle,z:1.94})
  assert.ok(back.z>1.89)
  const t=aisleTarget({x:0,z:0},{x:0,z:-12})
  assert.ok(t.z>-2.64&&t.z<-2.49)
  const q={x:0,z:0}
  aisleStep(q,0,-15)
  assert.ok(q.z>-2.64)
})
test('Page 103 follows the borrowed book only after opening its matching classroom note',()=>{
  const lines=new Set()
  for(const library of ['nest','atlas','flood']){
    const s=normalize({wishes:{library}})
    assert.equal(fragment(s,'library')[0],library)
    assert.equal(pageNote(s),null)
    s.wishes.hall='book'
    lines.add(pageNote(s))
  }
  assert.equal(lines.size,3)
  for(const library of ['__proto__','other',13,'','<b>']){
    const s=normalize({wishes:{hall:'book',library}})
    assert.equal(pageNote(s),null)
    assert.deepEqual(s.wishes,{hall:'book'})
  }
})
