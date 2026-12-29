import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {mapStops} from '../src/places.js'
import {launch} from '../src/glide.js'

await exercise('flight',async({p,open,shot,tap,state,drag,profile,height})=>{
  const fits=async()=>{
    const [w,client]=await p.locator('#sheet').evaluate(el=>[el.scrollWidth,el.clientWidth])
    assert.ok(w<=client+1,'overflow '+profile+' '+w+' '+client)
  }
  const position=async sel=>p.locator(sel).evaluate(b=>b.scrollIntoView({block:'center',behavior:'instant'}))
  const landed=()=>p.locator('.glide[data-phase=land],.glide[data-phase=bullseye]').waitFor({timeout:6400})
  const fold=key=>'[data-fold='+key+']'
  await open()
  await tap('#start');await tap('#map')
  await tap('[data-quick=true]')
  await position('.postmark-map')
  await shot('map')
  const layout=await p.locator('[data-stop]').evaluateAll(nodes=>{
    const r=nodes.map(n=>n.getBoundingClientRect()),problems=[]
    const map=nodes[0].parentElement.getBoundingClientRect()
    for(let i=0;i<r.length;i++){
      const a=r[i]
      if(a.width<43.9||a.height<43.9||a.bottom>map.bottom+.5||a.top<map.top-.5||a.left<map.left-.5||a.right>map.right+.5)problems.push([nodes[i].dataset.stop,a.toJSON(),map.toJSON()])
      for(let j=0;j<i;j++){
        const b=r[j]
        const dx=Math.min(a.right,b.right)-Math.max(a.left,b.left),dy=Math.min(a.bottom,b.bottom)-Math.max(a.top,b.top)
        if(dx>.51&&dy>.51)problems.push([nodes[i].dataset.stop,nodes[j].dataset.stop,dx,dy])
      }
    }
    return {count:r.length,problems}
  })
  assert.equal(layout.count,mapStops.length)
  assert.deepEqual(layout.problems,[])
  await tap('[data-stop=album]');await p.locator('#prompt:has-text("旧照展台")').waitFor()
  await shot('model')
  await tap('#prompt');await fits()
  await tap('#paper button:has-text("放大模型 · 正心楼旧影")')
  await p.locator('body[data-ready=zhengxin]').waitFor({state:'attached'})
  await shot('album')
  await tap('#strip [data-key=zhixing]')
  await p.locator('body[data-ready=zhixing]').waitFor({state:'attached'})
  await shot('letters')
  await tap('#return');await tap('#map');await tap('[data-quick=true]')
  await tap('[data-stop=zhixing]');await p.locator('#prompt:has-text("知行楼")').waitFor()
  await shot('porch');await tap('#prompt')
  await position('.glide')
  await shot('ready')
  await tap(fold('glider'));await tap('#toss')
  assert.equal(await p.locator('.glide').getAttribute('data-phase'),'air')
  await position('.glide-scene');await shot('air')
  await landed()
  assert.equal(await p.locator('.glide').getAttribute('data-phase'),'bullseye')
  const first=await state()
  const record=Math.round(launch('glider',9,65).distance*100)/100
  assert.equal(first.longest,record);assert.equal(first.wishes.zhixing,'glider')
  assert.deepEqual(first.stamps,['zhixing'])
  await position('.glide');await shot('landed')
  await tap(fold('kite'));await position('.glide-scene')
  const r=await p.locator('.glide-scene').boundingBox()
  assert.ok(r.y>0&&r.y+r.height<=height)
  await drag([.12,.17,.23,.29,.35,.4].map(f=>({x:r.x+r.width*f,y:r.y+r.height*(.8-f*.35)})))
  await landed()
  assert.equal((await state()).wishes.zhixing,'kite')
  assert.equal((await state()).longest,record)
  await tap(fold('swift'))
  await p.locator('#launchPower').press('End')
  await p.locator('#launchAngle').press('End')
  await tap('#toss')
  await tap('#toss')
  await landed()
  const best=(await state()).longest
  assert.ok(best>record);await fits()
  await p.emulateMedia({reducedMotion:'reduce'})
  await p.reload({timeout:70000})
  await tap('#read');await tap('#paper .option:has-text("知行楼")')
  assert.ok((await p.locator('.best-line').innerText()).includes(best.toFixed(2)))
  await tap(fold('glider'));await tap('#toss')
  assert.equal(await p.locator('.glide').getAttribute('data-phase'),'bullseye')
  assert.deepEqual((await state()).stamps,['zhixing'])
  assert.equal((await state()).longest,best)
  await position('.glide');await shot('paper')
  return {layout,folds:['glider','kite','swift'],best,record,stopEarly:true,reducedMotion:true}
})
