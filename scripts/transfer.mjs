// Explicit opt-in test. Requires network access to the published University Island.
// Uses a temporary browser, a fictional card and the real download/file-chooser UI.
import {launch} from './browser.mjs'
import {preview} from './serve.mjs'
import {CARD_NAME,parseCard,INBOX,OUTBOX} from '../src/postcard.js'
import {SAVE_KEY} from '../src/state.js'
import {universityEntrance} from '../src/university.js'
import assert from 'node:assert/strict'
import {mkdir,readFile,writeFile} from 'node:fs/promises'

const dir='output/playwright/'+(process.env.RUN||'transfer')
await mkdir(dir,{recursive:true})
const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
const url=server?.url||process.env.SMOKE_URL
const browser=await launch()
const outcomes=[],canary='EXAMPLE-HHY-319'
const words=canary+'\n那页夹着叶子的书还在吗？ 🍂'
const profiles={tiny:[320,568],touch:[390,844],desktop:[1366,800],landscape:[844,390]}
assert.equal(universityEntrance,'https://wcx12.github.io/university-island/zh/#huanghuayuan')
try{
  for(const id of process.argv.length>2?process.argv.slice(2):['touch','desktop']){
    const [width,height]=profiles[id],touch=id!=='desktop'
    const ctx=await browser.newContext({viewport:{width,height},locale:'zh-CN',acceptDownloads:true,hasTouch:touch,
      reducedMotion:'reduce',isMobile:touch&&browser.browserType().name()!=='firefox',serviceWorkers:'block'})
    ctx.setDefaultTimeout(17500)
    ctx.setDefaultNavigationTimeout(95000)
    const issues=[]
    const hit=locator=>touch?locator.tap():locator.click()
    const shot=(p,label)=>p.screenshot({path:dir+'/'+id+'-transfer-'+label+'.png',scale:'css'})
    const peek=(p,key)=>p.evaluate(k=>localStorage.getItem(k),key)
    let count=0,selected=0
    ctx.on('page',p=>{
      p.on('console',m=>{if(m.text().includes(canary))issues.push('card in console')})
      p.on('pageerror',()=>issues.push('page error'))
    })
    await ctx.route('**/*',route=>{
      const req=route.request(),target=req.url()
      if(req.method()!=='GET'||target.includes(canary)||target.includes(CARD_NAME)||target.includes(encodeURIComponent('那页夹着叶子'))){
        issues.push('card in network or non-GET')
        return route.abort()
      }
      count++
      if(req.resourceType()==='media')return route.abort()
      return route.continue()
    })
    let dest
    const sender=await ctx.newPage()
    try{
      const response=await sender.goto(url+'#read',{waitUntil:'domcontentloaded'})
      assert.equal(response.status(),200)
      assert.ok((await response.body()).equals(await readFile(process.env.EXPECTED_HTML||'dist/index.html')))
      assert.equal(await peek(sender,INBOX),null)
      await hit(sender.locator('#paper .option').filter({hasText:'梧桐大道'}))
      await hit(sender.locator('[data-choice="gold"]'))
      const button=name=>hit(sender.getByRole('button',{name}))
      await button(/回到手记/)
      await hit(sender.locator('.hy-occasion'))
      await button(/给以后写张明信片/)
      await sender.locator('#hy-writing').fill(words)
      const downloading=sender.waitForEvent('download')
      await button(/只下载/)
      const download=await downloading
      assert.equal(download.suggestedFilename(),CARD_NAME)
      const bytes=await readFile(await download.path())
      await download.delete()
      const data=parseCard(bytes.toString()).card
      assert.equal(data.message,words)
      assert.equal(data.leaf,'gold')
      assert.equal(await peek(sender,OUTBOX),null)
      const before=await peek(sender,SAVE_KEY)
      assert.ok(!before.includes(canary))
      const link=sender.locator('#paper .hy-university')
      assert.equal(await link.getAttribute('href'),universityEntrance)
      await link.scrollIntoViewIfNeeded()
      await shot(sender,'send')
      const opened=ctx.waitForEvent('page')
      await hit(link)
      dest=await opened
      await dest.waitForURL(universityEntrance,{waitUntil:'domcontentloaded',timeout:95000})
      const inbox=dest.locator('[data-hy-receiver]')
      const message=inbox.locator('.hy-message')
      const action=key=>dest.locator('[data-hy-action="'+key+'"]')
      await action('choose').waitFor({timeout:55000})
      assert.equal(await dest.evaluate(()=>document.referrer),'')
      assert.ok(await dest.evaluate(()=>window.opener===null))
      assert.equal(await peek(dest,INBOX),null)
      await shot(dest,'entry')
      const choose=async()=>{
        const pending=dest.waitForEvent('filechooser')
        await hit(action('choose'))
        await (await pending).setFiles({name:CARD_NAME,mimeType:'application/json',buffer:bytes})
        selected++
      }
      await choose()
      await action('confirm').waitFor()
      assert.equal(await message.textContent(),words)
      assert.equal(await peek(dest,INBOX),null)
      await shot(dest,'preview')
      await hit(action('cancel'))
      assert.equal(await peek(dest,INBOX),null)
      await choose()
      await hit(action('confirm'))
      await action('remove').waitFor()
      assert.deepEqual(JSON.parse(await peek(dest,INBOX)),data)
      await shot(dest,'confirmed')
      assert.equal(dest.url(),universityEntrance)
      await dest.reload({waitUntil:'domcontentloaded'})
      await message.waitFor({timeout:47000})
      assert.equal(await message.textContent(),words)
      await shot(dest,'reopen')
      await choose()
      await inbox.locator('.hy-notice').filter({hasText:/已经|already/}).waitFor()
      assert.deepEqual(JSON.parse(await peek(dest,INBOX)),data)
      assert.equal(await peek(sender,SAVE_KEY),before)
      assert.equal(await peek(sender,OUTBOX),null)
      assert.equal(sender.url(),url+'#read')
      assert.equal(dest.url(),universityEntrance)
      assert.deepEqual(issues,[])
      outcomes.push({id,width,height,selected,requests:count,download:CARD_NAME,receiver:universityEntrance,
        version:data.version,leaf:data.leaf,confirmation:true,cancel:true,reload:true,duplicate:true,issues})
      console.log(id,'public university handoff passed',selected,'selections',count,'requests')
    }catch(e){
      if(dest&&!dest.isClosed())await shot(dest,'issue').catch(()=>{})
      throw e
    }finally{await ctx.close()}
  }
}finally{
  await writeFile(dir+'/transfer.json',JSON.stringify({browser:browser.version(),outcomes},null,2)+'\n')
  await browser.close()
  await server?.close()
}
