import {launch} from './browser.mjs'
import {preview} from './serve.mjs'
import {SAVE_KEY,initialState} from '../src/state.js'
import {INBOX,OUTBOX,CARD_NAME,FILE_LIMIT,parseCard,compose} from '../src/postcard.js'
import {mkdir,writeFile,readFile} from 'node:fs/promises'
import assert from 'node:assert/strict'

const dir='output/playwright/'+(process.env.RUN||'tmp')
await mkdir(dir,{recursive:true})
const file=process.env.OFFLINE==='yes'
const server=file||process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=file?new URL('../高中岛.html',import.meta.url).href:server?.url||process.env.SMOKE_URL
const modes={touch:[390,844],tiny:[320,568],landscape:[844,390],desktop:[1366,768]}
const browser=await launch(),summaries=[]
const oldKey='university-island.after-class.v1'
const old=JSON.stringify({note:{graduation:'纸页'},untouched:true})
const sample='下一次来时，也一起去操场吧。\n记得在树下等我。🍃'
const canary='card-test-synthetic-9843'
try{
  const profiles=process.argv.length>2?process.argv.slice(2):Object.keys(modes)
  for(const mode of profiles){
    const [width,height]=modes[mode]
    const touch=mode!=='desktop'
    const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-CN',acceptDownloads:true})
    const errors=[],requests=[]
    p.on('pageerror',()=>errors.push('pageerror'))
    p.on('console',m=>{
      if(['error','warning'].includes(m.type())||m.text().includes(canary)||m.text().includes('下一次来时'))errors.push(m.type())
    })
    p.on('request',r=>{
      if(r.url().startsWith('data:')||r.url().startsWith('blob:'))return
      if(r.url().split('#')[0]!==url||r.method()!=='GET')requests.push(r.resourceType())
    })
    p.setDefaultTimeout(12000)
    const tap=async sel=>{
      const a=typeof sel==='string'?p.locator(sel):sel
      if(touch)await a.tap()
      else await a.click()
    }
    const btn=name=>p.getByRole('button',{name,exact:typeof name==='string'})
    const click=name=>tap(btn(name))
    const check=async()=>{
      const v=await p.evaluate(()=>{
        const sheet=document.getElementById('sheet')
        const target=sheet.open?sheet:document.getElementById('room')
        const visible=sel=>Array.from(target.querySelectorAll(sel)).filter(b=>b.offsetWidth)
        const overlaps=visible('.room-pin').some((b,i,a)=>{
          const q=b.getBoundingClientRect()
          return q.left<0||q.right>innerWidth||q.top<0||q.bottom>innerHeight||a.some((other,j)=>{
            if(i===j)return false
            const r=other.getBoundingClientRect()
            return Math.min(r.right,q.right)>Math.max(r.left,q.left)&&Math.min(r.bottom,q.bottom)>Math.max(r.top,q.top)
          })
        })
        return [target.scrollWidth,target.clientWidth,overlaps]
      })
      assert.ok(v[0]<=v[1]+1&&!v[2],mode+' layout '+v)
      assert.ok([url+'#read',url+'#desk',url+'#desk-read',url].includes(p.url()))
    }
    const shot=async label=>{
      await check()
      await p.screenshot({path:dir+'/'+mode+'-card-'+label+'.png',animations:'disabled'})
    }
    const storage=key=>p.evaluate(k=>localStorage.getItem(k),key)
    const choose=async data=>{
      const event=p.waitForEvent('filechooser')
      await click('选取明信片文件')
      const chooser=await event
      await chooser.setFiles({name:CARD_NAME,mimeType:'application/json',buffer:data})
    }
    const status=async s=>p.locator('.hy-notice').filter({hasText:s}).waitFor()
    await p.addInitScript(({key,oldKey,old,entry})=>{
      window.__gpuCalls=0
      const get=HTMLCanvasElement.prototype.getContext
      HTMLCanvasElement.prototype.getContext=function(type,...args){
        if(type==='webgl2')window.__gpuCalls++
        return get.call(this,type,...args)
      }
      if(!localStorage.getItem(oldKey)){
        localStorage.setItem(oldKey,old)
        localStorage.setItem(key,JSON.stringify(entry))
      }
    },{key:SAVE_KEY,oldKey,old,entry:{...initialState(),stamps:['track','avenue'],wishes:{avenue:'gold'}}})
    const response=await p.goto(url+'#read',{timeout:65000})
    assert.ok((await response.body()).equals(await readFile(process.env.EXPECTED_HTML||'dist/index.html')))
    await tap('.hy-occasion');await shot('intro')
    await click(/不写，去下一站/)
    assert.equal(await storage(OUTBOX),null)
    assert.equal(JSON.parse(await storage(SAVE_KEY)).ended,true)
    const destination=p.locator('#paper .hy-university')
    assert.equal(await destination.getAttribute('href'),'https://wcx12.github.io/university-island/zh/#huanghuayuan')
    assert.equal(await destination.getAttribute('rel'),'noopener noreferrer')
    await click(/备用 · 大学手记 · 阅读版/)
    await btn('选取明信片文件').waitFor()
    assert.equal(await storage(INBOX),null)
    await click('回高中岛');await tap('.hy-occasion')
    await click(/给以后写张明信片/)
    await p.locator('#hy-writing').fill('   ')
    await click('留在本机')
    assert.equal(await storage(OUTBOX),null)
    await click('回到高中手记')
    await tap('.hy-occasion');await click(/给以后写张明信片/)
    await p.locator('#hy-writing').fill('云'.repeat(241))
    await click('留在本机')
    assert.match(await p.locator('.hy-warn').textContent(),/240/)
    await p.locator('#hy-writing').fill(sample)
    await p.locator('.hy-add-leaf input').uncheck()
    await p.locator('.hy-add-leaf input').check()
    await p.locator('#sheet').evaluate(d=>d.scrollTop=0)
    await shot('write')
    await click('留在本机');await shot('sealed')
    assert.ok(parseCard(await storage(OUTBOX)).card.message===sample)
    assert.ok(!(await storage(SAVE_KEY)).includes(sample.slice(0,4)))
    const event=p.waitForEvent('download')
    await click('下载明信片')
    const download=await event
    assert.equal(download.suggestedFilename(),CARD_NAME)
    const bytes=await readFile(await download.path())
    assert.ok(parseCard(bytes.toString()).card.message===sample)
    assert.equal(parseCard(bytes.toString()).card.leaf,'gold')
    await download.delete()
    assert.equal(await destination.getAttribute('href'),'https://wcx12.github.io/university-island/zh/#huanghuayuan')
    await click(/备用 · 大学岛 · 第一间房/)
    await p.locator('#room-envelope').waitFor()
    await shot('room')
    await click('台灯')
    assert.equal(await p.locator('#room').getAttribute('data-lamp'),'off')
    await shot('dim')
    await click('台灯')
    await tap('#room-envelope')
    await btn('选取明信片文件').waitFor()
    assert.equal(await storage(INBOX),null)
    await shot('empty')
    await choose(bytes);await status('先读一遍')
    assert.equal(await storage(INBOX),null)
    await shot('preview')
    await click('取消导入')
    assert.equal(await storage(INBOX),null)
    await choose(bytes);await status('先读一遍')
    await click('收进手记');await status('收进手记了')
    const received=await storage(INBOX)
    assert.ok(parseCard(received).card.message===sample)
    await choose(bytes);await status('已经在手记')
    assert.ok((await storage(INBOX))===received)
    await p.reload()
    await p.locator('.hy-message').waitFor()
    assert.ok((await p.locator('.hy-message').innerText())===sample)
    await shot('read')
    await tap('#room-toggle');await click('翻手记')
    assert.ok((await p.locator('.hy-message').innerText())===sample)
    for(const [s,msg] of [
      [Buffer.from('{'),'无法读取'],[Buffer.alloc(0),'空卡'],[Buffer.alloc(FILE_LIMIT+1),'超过 12'],
      [Buffer.from(JSON.stringify({...compose('字').card,version:2})),'这个版本']
    ]){
      await choose(s);await status(msg)
      assert.ok((await storage(INBOX))===received)
    }
    const odd=compose(canary+' <b>山</b> & "树"').card
    await choose(Buffer.from(JSON.stringify(odd)))
    await status('先读一遍')
    assert.equal(await p.locator('.hy-message *').count(),0)
    assert.ok(await p.locator('.hy-message').evaluate((el,x)=>el.textContent===x,odd.message))
    assert.ok((await storage(INBOX))===received)
    await click('替换原卡');await status('收进手记了')
    await click('移除本机来信');await click('保留')
    assert.ok((await storage(INBOX))!==null)
    await click('移除本机来信');await click('确认移除')
    assert.equal(await storage(INBOX),null)
    await click('回高中岛');await tap('.hy-occasion')
    await click(/重读毕业明信片/)
    assert.ok((await p.locator('#paper .hy-message').innerText())===sample)
    await click('移除原件');await click('确认移除')
    assert.equal(await storage(OUTBOX),null)
    assert.equal(await storage(oldKey),old)
    assert.deepEqual(JSON.parse(await storage(SAVE_KEY)).stamps,['track','avenue'])
    assert.equal(await p.evaluate(()=>window.__gpuCalls),0)
    assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
    summaries.push({mode,width,height,transport:file?'offline':server?'preview':'public',gpuCalls:0,
      skipped:true,preview:true,reload:true,repeated:true,protectedOldSave:true,erasedBoth:true,errors,requests})
    console.log(mode,'postcard round trip OK')
    await p.close()
  }
}finally{
  await writeFile(dir+'/postcards.json',JSON.stringify(summaries,null,2)+'\n')
  await browser.close();await server?.close()
}
