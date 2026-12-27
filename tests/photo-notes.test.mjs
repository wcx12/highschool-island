import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'

test('each view cites a source, notes known details and uncertainty, and has a second view',()=>{
  assert.deepEqual(Object.keys(photoNotes).sort(),Object.keys(SHOTS).sort())
  for(const [key,n] of Object.entries(photoNotes)){
    assert.notEqual(n.related,key)
    assert.ok(Object.hasOwn(SHOTS,n.related))
    assert.ok(n.author.trim(),key)
    assert.match(n.seen,/\S+。$/u,key)
    assert.match(n.limit,/\S+。$/u,key)
    assert.notEqual(n.seen,n.limit)
    assert.match(n.when,/20\d\d 年/)
    assert.match(n.when,/拍摄|相机/)
  }
})
test('outbound sources are fixed HTTPS links without tracking or credentials',()=>{
  const unique=new Set()
  for(const {href,source} of Object.values(photoNotes)){
    for(const link of [href,source].filter(Boolean)){
      const u=new URL(link)
      assert.equal(u.protocol,'https:')
      assert.equal(u.search+u.hash+u.username+u.password+u.port,'')
      assert.ok(['bashu.com.cn','www.bashu.com.cn','cq.cnr.cn','mediabluk.cnr.cn','m.91goodschool.com'].includes(u.hostname))
      assert.equal(link,u.href)
      unique.add(link)
    }
  }
  assert.equal(unique.size,17)
})
test('press credits, secondary collections, uncertain affiliation and dating are explicit',()=>{
  const keys=pred=>Object.keys(photoNotes).filter(k=>pred(photoNotes[k])).sort()
  assert.deepEqual(keys(n=>n.source),['bodhi','gate','motto'])
  for(const k of ['gate','bodhi','motto']){
    assert.match(photoNotes[k].href,/^https:\/\/mediabluk\.cnr\.cn\//)
    assert.match(photoNotes[k].source,/\/t20230912_526417442\.shtml$/)
    assert.match(photoNotes[k].author,/巴蜀中学供图/)
  }
  assert.deepEqual(keys(n=>n.href.includes('91goodschool')),['bookFront','overlook'])
  assert.deepEqual(keys(n=>n.when.includes('二手')),['bookFront','overlook'])
  assert.match(photoNotes.leaves.when,/地点.*待考/)
  assert.match(photoNotes.zhengxin.when,/归属待考/)
  assert.match(photoNotes.festival.when,/2019.*2023.*待考/)
  assert.equal(photoNotes.festival.href,photoNotes.anniversary.href)
})
