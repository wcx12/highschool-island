import {strict as assert} from 'node:assert'
import {exercise} from './experience.mjs'
import {charts} from '../src/star-path.js'

await exercise('stars',async({p,open,tap,shot,bounds,state,drag,center,touch})=>{
  const target=i=>'[data-star="'+i+'"]'
  const enter='#paper button:has-text("到钟楼下画星图")'
  await open()
  await tap('#start');await tap('#map')
  await tap('[data-quick=true]');await tap('[data-stop=clock]');await tap('#prompt')
  await tap('#paper button:has-text("取景 · 钟楼夜色")')
  await p.locator('body[data-ready=nocturne]').waitFor({state:'attached'})
  await shot('photo')
  await tap('#return');await tap('#prompt');await tap(enter)
  await shot('start')
  await bounds('#stars button')
  for(const i of [1,2,3,4,0])await tap(target(i))
  assert.match(await p.locator('.star-progress p').innerText(),/走不通/)
  await tap('#hintStar')
  assert.match(await p.locator('.star-progress p').innerText(),/退回/)
  await tap('#resetStar')
  assert.ok(await p.locator('#rewind').isDisabled())
  const path=charts[0].path
  await drag(await Promise.all(path.map(i=>center(target(i)))))
  await p.locator('#keepStar').waitFor({timeout:4500})
  await shot('boat');await bounds('#stars button')
  assert.equal((await state()).wishes.stars,undefined)
  await tap('#keepStar')
  assert.equal((await state()).wishes.stars,'boat')
  await tap('#rewind')
  assert.equal((await state()).wishes.stars,'boat')
  await tap('[data-chart=letter]');await bounds('#stars button')
  for(const n of charts[1].path.slice(1)){
    if(touch)await tap(target(n))
    else await p.keyboard.press(String(n+1))
  }
  await p.locator('#keepStar').waitFor({timeout:4500})
  await shot('letter');await bounds('#stars button')
  await tap('#leaveStars')
  assert.match(await p.locator('.star-mark h3').innerText(),/纸船/)
  await shot('stamp')
  assert.deepEqual((await state()).stamps,['clock'])
  await p.reload({timeout:55000})
  await tap('#read');await tap('#paper .option:has-text("钟楼")');await tap(enter)
  assert.ok(await p.locator('#stars.paper-sky').isVisible())
  await tap('[data-chart=plane]')
  await bounds('#stars button')
  for(const n of charts[2].path.slice(1))await tap(target(n))
  await tap('#keepStar')
  assert.equal((await state()).wishes.stars,'plane')
  await shot('paper');await tap('#leaveStars')
  assert.match(await p.locator('.star-mark h3').innerText(),/纸飞机/)
  return {path:charts.map(c=>c.key),gestures:['drag','tap',touch?'tap':'keyboard'],persisted:'plane'}
})
