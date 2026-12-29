import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'
import {printSize,paperSize} from '../src/prints.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {dist} from '../src/math.js'
import {placeById} from '../src/places.js'

await exercise('lanterns',async({profile,p,dir,open,tap,shot,state,bounds,touch})=>{
  const eco=process.env.ECO==='yes',gate=placeById.gate
  if(eco)await p.addInitScript(key=>{
    localStorage.setItem(key,'save')
    Object.defineProperty(navigator,'deviceMemory',{value:2})
  },DISPLAY_KEY)
  const ready=key=>p.locator('body[data-ready="'+key+'"]').waitFor({state:'attached'})
  const action=name=>p.locator('#paper').getByRole('button',{name,exact:true})
  const afterFrame=()=>p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
  const season=async(key,flags=true)=>{
    await ready(key);await afterFrame()
    const x=await p.evaluate(()=>window.__ISLAND_TEST__.gateAlbum)
    assert.deepEqual(x,{lamps:key==='lantern',palms:key!=='lantern'})
    if(key==='walk')return
    assert.equal(await p.locator('#strip [aria-current=true]').getAttribute('data-key'),key)
    if(flags)assert.equal(new URL(p.url()).hash,'#photo-'+key)
    const result=await p.locator('#strip [aria-current=true]').evaluate(b=>{
      const r=b.getBoundingClientRect(),s=b.parentElement.getBoundingClientRect()
      return r.left>=s.left-1&&r.right<=s.right+1
    })
    assert.ok(result,profile+' visible selection '+key)
    await bounds('#priorFrame,#nextFrame,#strip,#return,#brand,#printPicture,#hide,#enterShot,#readSource')
  }
  const study=async()=>{
    await tap('#readSource')
    await p.locator('#sheet[open][data-kind=source]').waitFor()
    const note=photoNotes.lantern
    assert.deepEqual(await p.locator('.source-credit a').evaluateAll(xs=>xs.map(x=>x.href)),[note.href,note.source])
    assert.equal(await p.locator('.source-limit').innerText(),note.limit)
    await shot('note')
  }
  await open('#photo-lantern')
  await season('lantern')
  const start=await state()
  await shot('scene')
  await study()
  await tap(p.locator('#paper .option').filter({hasText:'换个角度看'}))
  await season('gate')
  await shot('sun')
  await tap('#strip [data-key=lantern]')
  await season('lantern')
  const size=await p.evaluate(()=>{
    const q=window.__ISLAND_TEST__.inspect()
    return {tier:q.tier,bytes:q.bytes,pixels:q.pixels,canvas:q.canvas,lamps:q.groups.filter(([n])=>n.startsWith('校门 · 悬灯'))}
  })
  const files=[]
  if(process.env.SNAP!=='no'){
    await tap('#printPicture')
    await p.locator('#sheet[open][data-kind=print]').waitFor()
    const cam=SHOTS.lantern.camera,[w,h]=printSize(cam.width,cam.height,size.tier)
    const {inset,foot}=paperSize(w)
    for(const plain of [false,true]){
      if(plain)await tap('.printChoice:last-child')
      await p.locator('#savePrint[href]').waitFor()
      const [d]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
      const name='huanghuayuan-lantern'+(plain?'':'-print')+'.png'
      assert.equal(d.suggestedFilename(),name)
      const data=await readFile(await d.path())
      assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
      assert.ok(data.length>27000)
      assert.equal(data.readUInt32BE(16),plain?w:w+2*inset)
      assert.equal(data.readUInt32BE(20),plain?h:h+inset+foot)
      files.push({name,width:data.readUInt32BE(16),height:data.readUInt32BE(20),bytes:data.length})
      await d.saveAs(dir+'/'+profile+'-'+name)
      await d.delete()
      if(!plain)await shot('print')
    }
    await tap('#close');await season('lantern')
  }
  assert.deepEqual(await state(),start)
  const restored=await p.evaluate(()=>window.__ISLAND_TEST__.inspect().canvas)
  assert.deepEqual(restored,size.canvas)
  await tap('#enterShot')
  await season('walk')
  await p.waitForFunction(()=>!window.__ISLAND_TEST__.route.length,undefined,{timeout:testTime(60000)})
  await p.locator('#prompt').waitFor()
  const pos=await p.evaluate(()=>window.__ISLAND_TEST__.player)
  assert.ok(dist(pos,gate)<.09)
  const progress=await state()
  assert.deepEqual(progress.stamps,[])
  assert.ok(progress.visited.includes('gate'))
  assert.ok(dist(progress.last,gate)<.1)
  await shot('back')
  await tap('#prompt')
  await tap(action('看门楣下的四盏灯'))
  await season('lantern',false)
  const again=await p.evaluate(()=>window.__ISLAND_TEST__.inspect())
  assert.ok(size.lamps.length>2)
  assert.deepEqual(again.groups.filter(([n])=>n.startsWith('校门 · 悬灯')),size.lamps)
  await tap('#return');await season('walk')
  assert.ok(dist((await state()).last,gate)<.1)
  assert.deepEqual((await state()).stamps,[])
  return {eco,files,touch,walked:true,before:size,after:{bytes:again.bytes,pixels:again.pixels},liveReturn:true}
},['tiny','touch','desktop','landscape'])
