import {test} from 'node:test'
import assert from 'node:assert/strict'
import {places} from '../src/places.js'
import {fragments} from '../src/memory.js'
import {bookEntries,turnMemory,layoutBook,BOOK_FILE} from '../src/yearbook-data.js'
import {wrapLines} from '../src/yearbook-ink.js'

test('A clean journal has two free lines and 14 empty marks',()=>{
  const clean=bookEntries()
  assert.equal(clean.count,0)
  assert.deepEqual(clean.items,[])
  assert.equal(clean.seals.length,14)
  assert.ok(clean.seals.every(s=>!s.active))
  for(const args of [[null,null],['track',{message:'custom'}],[{},Object.create({avenue:'gold'})],[['missing'],{avenue:'edited'}]]){
    assert.deepEqual(bookEntries(...args),clean)
  }
  const page=layoutBook(clean,['gate'],'__proto__')
  assert.equal(page.image,'gate')
  assert.equal(page.entries.length,0)
  assert.match(page.description,/空白/)
  assert.ok(BOOK_FILE.endsWith('.png'))
})

test('A print can contain only predetermined game lines and achievements',()=>{
  const stamps=Object.freeze(['gate','avenue','gate','not-a-memory'])
  const wishes=Object.freeze({avenue:'gold',pool:'injected text',message:'injected text',hall:'book'})
  const b=bookEntries(stamps,wishes)
  assert.equal(b.count,2)
  assert.deepEqual(b.items.map(i=>i.key),['avenue','hall','gate'])
  assert.equal(b.items[0].title,'深秋')
  assert.equal(b.items[2].body,places[0].intro)
  assert.ok(!JSON.stringify(b).includes('injected'))
  assert.deepEqual(b.seals.filter(s=>s.active).map(s=>s.text),places.filter(p=>stamps.includes(p.id)).map(p=>p.stamp))
})

test('The third selected passage replaces the oldest. Repeated taps leave a free line',()=>{
  const b=bookEntries(places.map(p=>p.id))
  let chosen=Object.freeze(['gate','avenue'])
  const update=key=>chosen=turnMemory(b.items,chosen,key)
  assert.deepEqual(update('unknown'),['gate','avenue'])
  assert.deepEqual(update('track'),['avenue','track'])
  const page=layoutBook(b,['unknown','gate',...chosen,'track'],'tower')
  assert.equal(page.image,'tower')
  assert.equal(page.count,14)
  assert.deepEqual(page.entries.map(x=>x.key),chosen)
  assert.deepEqual(update('avenue'),['track'])
  assert.deepEqual(update('track'),[])
  assert.deepEqual(layoutBook(b,chosen,'gate').entries,[])
})

test('Every activity and stamp fits the two-line typesetting and preserves punctuation',()=>{
  const bodies=places.map(p=>p.intro)
  for(const [key,lines] of Object.entries(fragments)){
    for(const [choice,title,body] of lines){
      const item=bookEntries([],{[key]:choice}).items[0]
      assert.ok(item?.label,key)
      assert.equal(item.title,title)
      assert.equal(item.body,body)
      bodies.push(body)
    }
  }
  for(const body of bodies){
    const lines=wrapLines(body)
    assert.equal(lines.join(''),body)
    assert.ok(lines.length<=2)
    for(const line of lines){
      assert.ok([...line].length<=27,line)
      assert.doesNotMatch(line,/^[，。！？、）》”」]|[（《“「]$/u)
    }
  }
})
