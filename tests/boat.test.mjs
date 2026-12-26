import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {castOff,harbour,paperStars,newSailing,paddle,stepBoat,suggest,waterNotes} from '../src/boat.js'
import {reply} from '../src/school-life.js'
import {normalize} from '../src/state.js'

test('One tap causes a decaying glide and a second simultaneous input is ignored',()=>{
  const b=newSailing()
  assert.ok(!paddle(b,NaN))
  assert.ok(paddle(b,-1))
  assert.ok(!paddle(b,1))
  stepBoat(b,.21)
  assert.ok(b.x<0&&b.s>castOff)
  for(let i=0;i<100;i++)stepBoat(b,.1)
  assert.equal(b.v,0)
  assert.ok(!b.done)
  const old={...b}
  for(const t of [0,-4,Infinity,NaN])stepBoat(b,t)
  assert.deepEqual(b,old)
})
test('Assist safely docks with all three stars across frame rates and initial directions',()=>{
  for(const h of [13,15,20,24,25,30,35,45,50,60,75,90,120,144])for(const d of [-1,0,1]){
    const b=newSailing()
    paddle(b,d)
    for(let t=0;t<20*h&&!b.done;t++){
      if(b.age>.697)paddle(b,suggest(b))
      stepBoat(b,1/h)
      assert.ok(Math.abs(b.x)<=.974)
    }
    assert.equal(b.s,harbour)
    assert.equal(b.caught,paperStars.length,h+' fps '+d+' start')
    assert.ok(b.strokes<=15)
    const end={...b}
    assert.equal(paddle(b),false)
    stepBoat(b,1)
    assert.deepEqual(b,end)
  }
})
test('Lane markers constrain manual trajectories even at irregular intervals',()=>{
  for(let mask=0;mask<243;mask++){
    const b=newSailing()
    for(let n=0;n<1000&&!b.done;n++){
      if(b.age>.35)paddle(b,Math.floor(mask/(3**(b.strokes%5)))%3-1)
      stepBoat(b,[.05,.079,.09,.006,.021][n%5])
      assert.ok(Math.abs(b.x)<=.974&&b.s>=castOff&&b.s<=harbour)
      assert.ok(0<=b.caught&&b.caught<=b.seen&&b.seen<=3)
    }
    assert.ok(b.done)
  }
})
test('Only a predefined pool memory crosses a reload, without a lap or stamp',()=>{
  const empty=normalize({wishes:{pool:'future'}})
  assert.equal(empty.wishes.pool,undefined)
  for(const [key] of waterNotes){
    const kept=normalize({version:1,wishes:{pool:key}})
    assert.equal(kept.wishes.pool,key)
    assert.equal(kept.laps,0)
    assert.equal(kept.stamps.length,0)
    assert.notEqual(reply('quay',kept),reply('quay',empty))
  }
})
