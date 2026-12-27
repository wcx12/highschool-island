import {test} from 'node:test'
import assert from 'node:assert/strict'
import {programme,hasKeepsake} from '../src/after-school.js'
import {placeById} from '../src/places.js'
import {fragments} from '../src/memory.js'
import {illustrations} from '../src/after-school-art.js'

test('The school programme only points to existing places, journal entries and local drawings',()=>{
  const all=programme(),paper=programme(true)
  assert.equal(all.length,12)
  assert.deepEqual(paper.map(e=>e[0]),all.map(e=>e[0]).filter(k=>k!=='lap'&&k!=='festival'))
  assert.equal(new Set(all.map(e=>e[0])).size,all.length)
  for(const [key,title,sub,place,memory,symbol] of all){
    assert.ok(placeById[place]&&title&&sub)
    assert.ok(!memory||Object.hasOwn(fragments,memory)||['laps','ended'].includes(memory))
    if(!symbol){
      const drawing=illustrations[key]
      assert.ok(drawing&&drawing.includes('<path'))
      assert.doesNotMatch(drawing,/image|script|foreignObject|href|https?:/i)
    }
  }
})
test('Journal checks use known choices only and never read or imply the presence of a personal letter',()=>{
  const sample=Object.freeze({wishes:Object.freeze({hoops:'one',pool:'three'}),laps:0,ended:true,
    get letter(){throw Error('the activities list should not access the card')}})
  assert.equal(hasKeepsake(sample,'laps'),false)
  assert.equal(hasKeepsake(sample,'hoops'),true)
  assert.equal(hasKeepsake(sample,'pool'),true)
  assert.equal(hasKeepsake(sample,'duty'),false)
  assert.equal(hasKeepsake(sample,null),false)
  assert.equal(hasKeepsake(sample,'ended'),true)
})
