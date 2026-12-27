import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'

await exercise('breeze',async({p,open,tap,state,shot,touch})=>{
  await p.emulateMedia({reducedMotion:'no-preference'})
  await open('#photo-leaves')
  const read=()=>p.evaluate(()=>window.__ISLAND_TEST__.leaves)
  const visible=value=>p.waitForFunction(expected=>window.__ISLAND_TEST__.leaves.active===expected,value)
  const option=label=>tap(p.locator('#paper .option').filter({hasText:label}).first())
  const set=async(name,label)=>{await tap('#more');await option(name);await option(label)}
  const travel=async key=>{
    await tap('#map')
    await tap('[data-quick=true]')
    await tap('[data-stop='+key+']')
  }
  const walk=async label=>{
    const before=await read()
    let pad
    if(touch){
      const box=await p.locator('#stick').boundingBox()
      pad=await p.context().newCDPSession(p)
      for(const [type,h]of [['touchStart',.5],['touchMove',.095]]){
        await pad.send('Input.dispatchTouchEvent',{type,touchPoints:[{x:box.x+box.width/2,y:box.y+h*box.height}]})
      }
    }else await p.keyboard.down('w')
    await p.waitForFunction(n=>window.__ISLAND_TEST__.leaves.taps>n+2,before.taps,{timeout:6200})
    const after=await read()
    assert.ok(after.air>0)
    await shot(label+'-kick')
    if(touch){
      await pad.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
      await pad.detach()
    }else await p.keyboard.up('w')
    assert.equal(after.draws,2)
    return after
  }
  await p.locator('body[data-ready=leaves]').waitFor({state:'attached'})
  assert.equal((await read()).active,false)
  await tap('#enterShot')
  await visible(true)
  const opening=await read()
  assert.equal(opening.taps,0)
  await shot('lane')
  const lane=await walk('lane')
  await tap('#more');await option('减少动态效果');await tap('#close')
  await visible(false)
  await tap('#more');await option('减少动态效果');await tap('#close')
  await visible(true)
  await tap('#more');await option('画面与耗电');await tap('[data-quality=save]')
  await visible(false)
  await tap('#more');await option('画面与耗电');await tap('[data-quality=auto]')
  await visible(true)
  await set('时光与天气','黄花园小雨')
  await visible(false)
  await set('时光与天气','蓝天下课')
  await visible(true)
  await travel('gate')
  await visible(false)
  await travel('avenue')
  await visible(true)
  assert.equal((await read()).taps,0)
  const avenue=await walk('avenue')
  await tap('#gallery');await option('黄叶步道')
  await p.locator('body[data-ready=leaves]').waitFor({state:'attached'})
  assert.equal((await read()).active,false)
  await tap('#return')
  await visible(true)
  assert.deepEqual((await state()).stamps,[])
  return {opening,lane,avenue,quiet:true,weather:true,save:true}
},['touch','desktop'])
