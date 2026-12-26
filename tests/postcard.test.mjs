import {test} from 'node:test'
import assert from 'node:assert/strict'
import {compose,lengthOf,parseCard,readFileCard,validateCard,serializeCard,sameCard,pocket,INBOX,OUTBOX,FILE_LIMIT,LIMIT} from '../src/postcard.js'
function fakeStore(){
  const db=new Map()
  return {db,getItem:k=>db.get(k)??null,setItem:(k,v)=>db.set(k,v),removeItem:k=>db.delete(k)}
}
const one=compose(' 一页光\r\n云边。🍃 ','green').card
const two=compose('橙色的桥。').card

test('The wire format exports exactly the volunteered text and optional leaf',()=>{
  const plain=JSON.parse(serializeCard(one))
  assert.deepEqual(plain,{version:1,from:'huanghuayuan',kind:'island.postcard',message:'一页光\n云边。🍃',leaf:'green'})
  assert.ok(sameCard(parseCard('\uFEFF'+JSON.stringify(plain)).card,one))
  assert.equal(lengthOf('🍃\r\n叶'),3)
  const short={...plain}
  delete short.leaf
  assert.equal(validateCard(short).card.leaf,null)
  assert.ok(!sameCard(one,validateCard(short).card))
  assert.throws(()=>serializeCard(null))
})
test('Blank and invisible text, overlong strings and unsupported formats are distinct',()=>{
  for(const s of ['\n  ','\t','\u200d','\ufeff',''])assert.equal(compose(s).status,'empty')
  assert.equal(compose('🍃'.repeat(LIMIT)).status,'ok')
  assert.equal(compose('🍃'.repeat(LIMIT+1)).status,'long')
  assert.equal(compose('\ud83d').status,'invalid')
  assert.equal(compose('hi\u202E!').status,'invalid')
  assert.equal(parseCard('{broken').status,'invalid')
  assert.equal(validateCard({...one,version:42}).status,'version')
  for(const s of ['{}','[]','"hi"','false','123'])assert.equal(parseCard(s).status,'invalid')
  assert.equal(parseCard('null').status,'empty')
  for(const v of [{...one,from:'elsewhere'},{...one,leaf:[]},{...one,detail:one},{...one,message:42}]){
    assert.equal(validateCard(v).status,'invalid')
  }
  assert.equal(parseCard('字'.repeat(FILE_LIMIT/2)).status,'oversize')
})
test('File import rejects invalid UTF-8 and checks byte limit before reading',async()=>{
  assert.equal((await readFileCard(null)).status,'cancel')
  assert.equal((await readFileCard(new Blob([]))).status,'empty')
  let attempted=false
  assert.equal((await readFileCard({size:FILE_LIMIT+1,arrayBuffer(){attempted=true}})).status,'oversize')
  assert.equal(attempted,false)
  assert.equal((await readFileCard(new Blob([Uint8Array.of(0xe9,0xff)]))).status,'invalid')
  assert.ok(sameCard((await readFileCard(new Blob([serializeCard(two)]))).card,two))
})
test('Both original saves and the sender copy survive repeat imports and explicit removal',()=>{
  const store=fakeStore(),get=()=>store
  const old='university-island.after-class.v1',progress='island.huanghuayuan.progress.v1'
  const previous='{"note":{"graduation":"旧记录"},"extra":42}'
  store.setItem(old,previous)
  store.setItem(progress,'{"version":1,"stamps":["gate"]}')
  const sender=pocket(OUTBOX,get),desk=pocket(INBOX,get)
  assert.equal(sender.write(one),'ok')
  assert.equal(desk.card,null)
  assert.equal(desk.write(one),'ok')
  assert.equal(desk.write(one),'repeat')
  assert.equal(desk.write(two),'confirm')
  assert.equal(desk.write(null),'confirm')
  assert.ok(sameCard(desk.card,one))
  assert.equal(desk.write(two,{replace:true}),'ok')
  assert.ok(sameCard(pocket(INBOX,get).card,two))
  assert.equal(desk.write(null,{replace:true}),'ok')
  assert.equal(pocket(INBOX,get).card,null)
  assert.ok(sameCard(pocket(OUTBOX,get).card,one))
  assert.equal(store.getItem(old),previous)
  assert.equal(store.getItem(progress),'{"version":1,"stamps":["gate"]}')
  assert.throws(()=>pocket(old,get))
})
test('Conflicts, future versions, blocked storage and a failed erase do not imply success',()=>{
  const s=fakeStore()
  const a=pocket(INBOX,()=>s),b=pocket(INBOX,()=>s)
  assert.equal(a.write(one),'ok')
  assert.equal(b.write(two,{replace:true}),'changed')
  b.reload()
  assert.ok(sameCard(b.card,one))
  for(const raw of [JSON.stringify({...one,version:3}),'{broken','{}']){
    s.setItem(INBOX,raw)
    const q=pocket(INBOX,()=>s)
    assert.equal(q.status,'protected')
    assert.equal(q.write(two,{replace:true}),'protected')
    assert.equal(q.write(null,{replace:true}),'protected')
    assert.equal(s.getItem(INBOX),raw)
  }
  s.setItem(INBOX,serializeCard(one))
  s.removeItem=()=>{throw Error('blocked')}
  const blocked=pocket(INBOX,()=>s)
  assert.equal(blocked.write(null,{replace:true}),'failed')
  assert.ok(sameCard(blocked.card,one))
  const temp=pocket(OUTBOX,()=>{throw Error('blocked')})
  assert.equal(temp.write(two),'temporary')
  assert.ok(sameCard(temp.card,two))
  assert.equal(temp.write(null,{replace:true}),'temporary')
  s.setItem=()=>{throw Error('quota')}
  assert.equal(pocket(OUTBOX,()=>s).write(two),'temporary')
})
