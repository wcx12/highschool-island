import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Float16BufferAttribute} from 'three'
import {seasonalLeaves} from '../src/leaf-colour.js'

test('the two photos retain the same leaf positions, with no cumulative tint when changing seasons',()=>{
  const a=new Float16BufferAttribute(new Uint16Array(12),3)
  a.setXYZ(0,1,.4,.01).setXYZ(1,.12,.3,.05).setXYZ(2,.7,.22,.002).setXYZ(3,.5,.56,.6)
  const amber=a.array.slice(),summer=seasonalLeaves(a)
  assert.deepEqual(a.array,amber)
  for(let n=0;n<100;n++){
    summer(true)
    assert.ok(a.getY(0)>a.getX(0))
    assert.ok(a.getY(2)>a.getX(2))
    assert.deepEqual(a.array.slice(3,6),amber.slice(3,6))
    assert.deepEqual(a.array.slice(9),amber.slice(9))
    const version=a.version
    summer(true)
    assert.equal(a.version,version)
    summer(false)
    assert.deepEqual(a.array,amber)
  }
})
