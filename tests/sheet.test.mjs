import {test} from 'node:test'
import assert from 'node:assert/strict'
import {dismissTo} from '../src/sheet.js'

test('the standalone reading edition always has a destination, even without WebGL',()=>{
  assert.equal(dismissTo('journal',true,false),'top')
  assert.equal(dismissTo('journal',true,true),'start')
  for(const kind of ['field','place','sources','source','graduation','writer','yearbook','about','activities']){
    for(const active of [false,true])assert.equal(dismissTo(kind,true,active),'journal')
  }
})
test('outside the reading edition a stop closes back to the game',()=>{
  for(const kind of ['place','settings','sources','source','print','writer','journal','activities','duty']){
    assert.equal(dismissTo(kind,false,true),'close')
  }
  assert.equal(dismissTo('yearbook',false,true),'journal')
})
test('the four exhibition boards return to the page that opened them',()=>{
  for(const reading of [true,false])assert.equal(dismissTo('exhibit',reading,true),'previous')
  assert.equal(dismissTo('exhibit',true,false),'previous')
})
