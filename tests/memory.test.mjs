import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {SAVE_KEY,normalize,createSave,initialState} from '../src/state.js'
import {cleanFragments,fragment} from '../src/memory.js'
import {toCampus,groundAt} from '../src/district.js'
import {free} from '../src/navigation.js'

test('Earlier stamp saves still open and only predefined keepsakes cross a reload',()=>{
  const a=normalize({version:1,stamps:['gate','gate','motto','__proto__',null],laps:3,fastest:51.28})
  assert.deepEqual(a.wishes,{})
  assert.deepEqual(a.stamps,['gate','motto'])
  assert.equal(a.fastest,51.28)
  const next=normalize({...a,wishes:{motto:'朴',avenue:'gold',hall:'umbrella',bodhi:'arbitrary text',extra:'x'}})
  assert.deepEqual(next.wishes,{motto:'朴',avenue:'gold',hall:'umbrella'})
  assert.equal(fragment(next,'avenue')[1],'深秋')
  assert.deepEqual(cleanFragments(null),{})
  assert.deepEqual(cleanFragments(Object.create({clock:'five'})),{})
})
test('A future or unreadable save is preserved without writes',()=>{
  for(const input of ['{"version":200}','{bad json','{"version":"1"}','null']){
    let written=false
    const s=createSave(()=>({getItem:()=>input,setItem:()=>{written=true}}))
    assert.notEqual(s.status,'ok')
    assert.equal(s.save(),false)
    assert.equal(written,false)
  }
})
test('Game loads if the browser refuses storage; valid records round-trip',()=>{
  const blocked=createSave(()=>{throw new Error('blocked')})
  assert.equal(blocked.status,'temporary')
  assert.deepEqual(blocked.state,initialState())
  const m=new Map(),box={getItem:k=>m.get(k),setItem:(k,v)=>m.set(k,v)}
  const first=createSave(()=>box)
  first.state.wishes.motto='诚'
  first.state.sky='blue'
  assert.equal(first.save(),true)
  assert.equal(m.has(SAVE_KEY),true)
  assert.deepEqual(createSave(()=>box).state,first.state)
})
test('The deck stays on the player plane and the planted slope remains passable',()=>{
  const deck=toCampus(-36,41.07)
  assert.ok(free(deck.x,deck.z))
  assert.equal(groundAt(deck.x,deck.z),.154)
  for(let z=-43;z>-102;z-=.25){
    const p=toCampus(-16.12,z),p2=toCampus(-16.12,z+.25)
    assert.ok(free(p.x,p.z))
    assert.ok(Math.abs(groundAt(p.x,p.z)-groundAt(p2.x,p2.z))<.045)
  }
})
