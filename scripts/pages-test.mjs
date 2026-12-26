import {launch} from './browser.mjs'
import {preview} from './serve.mjs'
import {readFile,readdir,lstat} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
import {places} from '../src/places.js'
const base='/highschool-island/'
const expected=['index.html']
assert.deepEqual((await readdir('dist')).sort(),expected,'Unexpected file in public build')
for(const file of expected){
  const p='dist/'+file
  assert.ok((await lstat(p)).isFile())
  const text=await readFile(p,'utf8')
  assert.ok(/connect-src 'none'/.test(text))
  assert.doesNotMatch(text,/\b(?:src|href)="(?:\/|https?:|file:)/i)
  assert.doesNotMatch(text,/chatgpt\.site|[a-z]:[\\/]{1,2}Users[\\/]|raw\.githubusercontent\.com|BUILD_VERSION/i)
}
const server=await preview(0,base)
const browser=await launch()
try{
  const page=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,locale:'zh-CN'})
  const errors=[],requests=[]
  page.on('request',req=>{if(!req.url().startsWith('data:'))requests.push(req.url())})
  page.on('pageerror',e=>errors.push(e.message))
  // This path is also exercised on runners without a GPU or WebGL drivers.
  await page.addInitScript(()=>{
    const original=HTMLCanvasElement.prototype.getContext
    HTMLCanvasElement.prototype.getContext=function(kind,...args){
      if(kind==='webgl2')return null
      return original.call(this,kind,...args)
    }
  })
  const response=await page.goto(server.url)
  await page.locator('body[data-ready]').waitFor({state:'attached'})
  assert.equal(response.status(),200)
  assert.ok((await response.body()).equals(await readFile('dist/index.html')))
  assert.equal(await page.locator('body').getAttribute('data-mode'),'reading')
  await page.getByRole('button',{name:new RegExp(places[0].name)}).first().tap()
  await page.locator('#paper .solid').first().tap()
  assert.equal(await page.locator('#count').textContent(),'1')
  await page.reload()
  await page.locator('body[data-ready]').waitFor({state:'attached'})
  assert.equal(await page.locator('#count').textContent(),'1')
  assert.deepEqual(errors,[])
  assert.deepEqual(requests,[server.url,server.url])
  console.log('Project URL, no-WebGL fallback, touch stamp, persistence, standalone assets OK')
}finally{await browser.close();await server.close()}
