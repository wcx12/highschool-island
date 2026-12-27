import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {SAVE_KEY,initialState} from '../src/state.js'
import {places} from '../src/places.js'
import {BOOK_FILE} from '../src/yearbook-data.js'
import {INBOX,OUTBOX,compose} from '../src/postcard.js'

await exercise('yearbook',async({p,profile,tap,open,shot,dir})=>{
  const fallback=profile==='tiny'
  await p.addInitScript(({fallback,inbox,outbox})=>{
    if(fallback)HTMLCanvasElement.prototype.toBlob=function(fn){fn(null)}
    window.printChecks={mail:0,active:new Set()}
    const get=Storage.prototype.getItem
    Storage.prototype.getItem=function(k){
      if(k===inbox||k===outbox)window.printChecks.mail++
      return get.call(this,k)
    }
    const create=URL.createObjectURL,revoke=URL.revokeObjectURL
    URL.createObjectURL=function(item){
      const url=create.call(URL,item)
      if(item.type==='image/png')window.printChecks.active.add(url)
      return url
    }
    URL.revokeObjectURL=function(url){
      window.printChecks.active.delete(url)
      return revoke.call(URL,url)
    }
  },{fallback,inbox:INBOX,outbox:OUTBOX})
  const ready=async()=>{
    await p.locator('.yb[aria-busy=false] #yb-download[href]').waitFor()
    const check=await p.locator('#yb-print').evaluate(async img=>{
      await img.decode()
      const sheet=document.querySelector('#sheet')
      return {natural:[img.naturalWidth,img.naturalHeight],active:window.printChecks.active.size,
        overflow:sheet.scrollWidth>sheet.clientWidth+1||document.documentElement.scrollWidth>innerWidth+1,
        alt:img.alt,scheme:img.src.split(':')[0]}
    })
    assert.deepEqual(check.natural,[1200,1680])
    assert.equal(check.active,fallback?0:1)
    assert.equal(check.overflow,false)
    assert.equal(check.scheme,fallback?'data':'blob')
    assert.doesNotMatch(check.alt,/TEST-SAMPLE/)
    assert.equal(await p.evaluate(()=>window.__ISLAND_TEST__===true),true)
    return check.alt
  }
  const save=async(kind)=>{
    const at=dir+'/'+profile+'-yearbook-'+kind+'.png'
    const [download]=await Promise.all([p.waitForEvent('download'),tap('#yb-download')])
    assert.equal(download.suggestedFilename(),BOOK_FILE)
    await download.saveAs(at)
    const png=await readFile(at)
    assert.equal(png.subarray(1,4).toString(),'PNG')
    assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[1200,1680])
    assert.equal(png.includes(Buffer.from('TEST-SAMPLE')),false)
    return png
  }
  const chosen=()=>p.locator('[data-memory][aria-pressed=true]').evaluateAll(nodes=>nodes.map(x=>x.dataset.memory))
  const snapshot=()=>p.evaluate(()=>JSON.stringify(Object.entries(localStorage).sort()))
  await open('#yearbook')
  assert.match(await ready(),/校门插画。两行空白/)
  assert.deepEqual(await chosen(),[])
  await shot('blank')
  const gate=await save('gate')
  await tap('#close')
  await p.locator('#sheet[data-kind=journal]').waitFor()
  assert.equal(await p.evaluate(()=>window.printChecks.active.size),0)
  const game={...initialState(),stamps:places.map(x=>x.id),wishes:{avenue:'gold',hall:'book',bodhi:'birds'}}
  const fill=async suffix=>{
    const card=compose('TEST-SAMPLE-'+suffix,'green').card
    await p.evaluate(records=>{for(const [k,v] of Object.entries(records))localStorage.setItem(k,JSON.stringify(v))},
      {[SAVE_KEY]:game,[INBOX]:card,[OUTBOX]:card})
    const before=await snapshot()
    await p.reload()
    assert.match(await ready(),/已收集 14 枚印章/)
    assert.deepEqual(await chosen(),['avenue','hall'])
    await tap('[data-memory=bodhi]')
    assert.deepEqual(await chosen(),['hall','bodhi'])
    await tap('[data-memory=hall]')
    assert.deepEqual(await chosen(),['bodhi'])
    await tap('[data-memory=hall]')
    assert.equal(await p.locator('#yb-count').textContent(),'2 / 2')
    await p.evaluate(()=>{
      for(const key of ['tower','gate','tower'])document.querySelector('[data-cover='+key+']').click()
    })
    const alt=await ready()
    assert.match(alt,/钟楼插画/)
    assert.ok(alt.indexOf('树冠里')<alt.indexOf('借你的书'))
    assert.doesNotMatch(alt,/叶子黄/)
    await p.locator('[data-memory]').last().scrollIntoViewIfNeeded()
    if(suffix==='A')await shot('fragments')
    await tap('.yb-back')
    assert.equal(await p.locator('#sheet').evaluate(q=>q.scrollTop),0)
    const rect=await p.locator('#yb-print').boundingBox()
    const visible=await p.locator('#sheet').boundingBox()
    assert.ok(rect.y+rect.height<=visible.y+visible.height+1,'The full print should be in view')
    await shot(suffix==='A'?'selection':'reselected')
    const pic=await save(suffix==='A'?'tower':'control')
    assert.ok(!gate.equals(pic))
    assert.equal(await p.evaluate(()=>window.printChecks.mail),0)
    assert.equal(await snapshot(),before)
    return pic
  }
  const tower=await fill('A'),control=await fill('B')
  assert.ok(tower.equals(control),'Only changing a letter must leave every PNG byte untouched')
  await tap('.yb-save button')
  await tap('[data-open=yearbook]')
  await ready()
  await tap('#close')
  await tap(p.locator('#paper .option').filter({hasText:'毕业日 · 明信片'}))
  await tap('[data-open=yearbook]')
  await ready()
  await tap('#close')
  await tap(p.locator('#paper .option').filter({hasText:'毕业日 · 明信片'}))
  await tap(p.locator('#paper .option').filter({hasText:'不写，去下一站'}))
  await tap('[data-open=yearbook]')
  await ready()
  await p.keyboard.press('Escape')
  await p.locator('#sheet[data-kind=journal]').waitFor()
  assert.equal(await p.evaluate(()=>window.printChecks.active.size),0)
  return {size:[1200,1680],blank:gate.length,full:tower.length,fallback,mailReadsDuringPrint:0,
    identicalAcrossLetters:true,unreleasedUrls:0,routes:['hash','journal','graduation','skip']}
},['touch','tiny','desktop','short','landscape'])
