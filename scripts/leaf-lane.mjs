import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {leafStop} from '../src/places.js'
import {toYard} from '../src/district.js'
import {groveView} from '../src/leaf-lane-plan.js'

await exercise('leaves',async({p,open,tap,shot,touch,state,bounds,dir,profile})=>{
  const action=name=>p.locator('#sheet').getByRole('button',{name,exact:true})
  const player=()=>p.evaluate(()=>window.__ISLAND_TEST__.player)
  const stop=async()=>{
    await p.locator('#prompt').waitFor()
    assert.match(await p.locator('#prompt').innerText(),/看看头顶的黄叶/)
    return player()
  }
  await open('#play')
  await tap('[data-activity=leaf]')
  await tap('[data-choice=gold]')
  await tap(action('走上黄叶步道'))
  const from=await stop()
  assert.ok(Math.hypot(from.x-leafStop.x,from.z-leafStop.z)<.005)
  assert.equal((await state()).wishes.avenue,'gold')
  await shot('arrival')
  await tap('#prompt')
  await p.locator('#sheet[data-kind=place]').waitFor()
  assert.match(await p.locator('#paper').innerText(),/待考/)
  assert.equal(await action('走上黄叶步道').count(),0)
  await shot('page')
  await tap(action('取景'))
  await p.locator('body[data-ready=leaves]').waitFor({state:'attached'})
  await bounds('#brand,#return,#shotTitle,#strip,#hide,#printPicture')
  await shot('view')
  await tap('#printPicture')
  await p.locator('#savePrint[href]').waitFor()
  await shot('print')
  const [file]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
  assert.equal(file.suggestedFilename(),'huanghuayuan-leaves-print.png')
  const data=await readFile(await file.path())
  assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
  assert.ok(data.length>60000)
  if(profile==='desktop')await file.saveAs(dir+'/'+profile+'-leaves-print-full.png')
  await file.delete()
  await tap('#close')
  await tap('#return')
  await stop()
  let pad
  if(touch){
    const rect=await p.locator('#stick').boundingBox()
    assert.ok(rect)
    pad=await p.context().newCDPSession(p)
    for(const [type,y]of [['touchStart',.5],['touchMove',.1]]){
      await pad.send('Input.dispatchTouchEvent',{type,touchPoints:[{x:rect.x+rect.width/2,y:rect.y+rect.height*y}]})
    }
  }else await p.keyboard.down('w')
  await p.waitForFunction(o=>{
    const v=window.__ISLAND_TEST__.player
    return Math.hypot(o.x-v.x,o.z-v.z)>8.1
  },from,{timeout:17400})
  if(touch){
    await pad.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
    await pad.detach()
  }else await p.keyboard.up('w')
  const at=await stop()
  const {u,v}=toYard(at.x,at.z)
  assert.ok(Math.abs(u-groveView.x)<.55)
  assert.ok(groveView.z-v>8)
  await shot('beneath')
  if(touch)await tap('#prompt')
  else await p.keyboard.press('e')
  await tap(action('取景'))
  await p.locator('body[data-ready=leaves]').waitFor({state:'attached'})
  await tap('#return')
  await stop()
  await p.evaluate(()=>{location.hash='walk'})
  await p.reload({timeout:60000})
  const back=await stop()
  assert.ok(Math.hypot(at.x-back.x,at.z-back.z)<.32)
  assert.deepEqual((await state()).stamps,['avenue'])
  await shot('resume')
  return {meters:Math.round((groveView.z-v)*100)/100,printed:data.length,resume:true,sharedStamp:true}
})
