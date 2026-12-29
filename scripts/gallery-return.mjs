import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {testTime} from './browser.mjs'
import {SAVE_KEY,initialState} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {promenade as origin,pathLift} from '../src/promenade.js'
import {sill,wallEdge} from '../src/gallery-angle.js'
import {free,playerRadius} from '../src/navigation.js'
import {groundAt,high} from '../src/district.js'
import {dist} from '../src/math.js'
import {DISPLAY_KEY} from '../src/quality.js'

// Start on the old flat path, then climb back up the gallery by hand.
// Simulated local save. Movement and view changes use the normal controls.
await exercise('gallery-return',async({p,open,tap,touch,shot,state})=>{
  const start={x:origin.x+57,z:origin.z+4.181,yaw:Math.PI/2}
  const old={...initialState(),last:start,sky:'sun',stamps:['gallery'],visited:['gallery'],layout:currentLayout,laps:3,fastest:49}
  const saving=process.env.ECO==='yes'
  await p.addInitScript(([key,old,display,eco])=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(old))
    if(eco){
      localStorage.setItem(display,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },[SAVE_KEY,old,DISPLAY_KEY,saving])
  const here=()=>p.evaluate(()=>window.__ISLAND_TEST__.player)
  const ready=async()=>{
    await p.locator('body[data-ready=walk]').waitFor({state:'attached'})
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    const status=await state()
    assert.deepEqual(status.stamps,['gallery'])
    assert.equal(status.laps,3)
    assert.equal(status.fastest,49)
    return here()
  }
  await open('#walk')
  const from=await ready()
  assert.ok(dist(start,from)<.01)
  await shot('return')
  const cut=()=>p.evaluate(()=>window.__ISLAND_TEST__.gallery.cut)
  const journal=[]
  const drawn=async()=>{
    const frame=await p.evaluate(()=>window.__ISLAND_TEST__.stats.frame)
    assert.ok(Number.isInteger(frame))
    await p.waitForFunction(n=>window.__ISLAND_TEST__.stats.frame>n,frame)
    await p.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>done())))
  }
  async function drive(stop){
    const side=stop===null,key=side?'a':'w'
    const before=await here()
    await p.evaluate(()=>{
      const points=window.trail=[]
      function record(){
        const {x,z}=window.__ISLAND_TEST__.player
        points.push([x,z])
        if(window.trail===points&&points.length<12000)requestAnimationFrame(record)
      }
      record()
    })
    let pad
    try{
      if(touch){
        const r=await p.locator('#stick').boundingBox()
        assert.ok(r)
        pad=await p.context().newCDPSession(p)
        const input=(type,u,v)=>pad.send('Input.dispatchTouchEvent',{type,touchPoints:[{x:r.x+r.width*u,y:r.y+r.height*v}]})
        await input('touchStart',.5,.5)
        await input('touchMove',side?.044:.5,side?.5:.044)
      }else{
        await p.keyboard.down('Shift')
        await p.keyboard.down(key)
      }
      await p.waitForFunction(([stop,x,z])=>{
        const player=window.__ISLAND_TEST__.player
        if(stop!==null)return player.x<=x+stop
        const a=window.trail
        return a.length>8&&player.z>z+.48&&Math.abs(a.at(-7)[1]-player.z)<.001
      },[stop,origin.x,before.z],{timeout:testTime(24000)})
    }finally{
      if(pad){
        await pad.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
        await pad.detach()
      }else if(!touch){
        await p.keyboard.up(key)
        await p.keyboard.up('Shift')
      }
      journal.push(...await p.evaluate(()=>{const old=window.trail;delete window.trail;return old}))
    }
    return here()
  }
  await tap('#view')
  assert.equal(await p.locator('#view span').textContent(),'第一人称')
  const slope=await drive(46.32)
  assert.ok(slope.x>origin.x+44)
  const stopped=await drive(null)
  const atEdge=wallEdge(stopped.x-origin.x)-(stopped.z-origin.z)
  assert.ok(atEdge>playerRadius&&atEdge<playerRadius+.392,'edge '+atEdge)
  assert.equal(await cut(),false)
  await shot('bevel')
  await tap('#view')
  assert.equal(await p.locator('#view span').textContent(),'俯视')
  await drawn()
  assert.equal(await cut(),true)
  await shot('above')
  await tap('#view')
  const middle=await drive(33.91)
  assert.ok(middle.z>origin.z+4.91)
  await drawn()
  assert.equal(await cut(),false)
  await shot('slope')
  await p.reload({timeout:testTime(65000)})
  const resumed=await ready()
  assert.ok(dist(resumed,middle)<.01)
  const finish=await drive(16.381)
  assert.ok(finish.x>origin.x+14)
  await shot('uphill')
  await p.reload({timeout:testTime(65000)})
  const last=await ready()
  assert.ok(dist(last,finish)<.01)
  let nearest=Infinity,checked=0
  for(const [x,z] of journal){
    assert.ok(free(x,z))
    const w=x-origin.x
    assert.ok(Math.abs(groundAt(x,z)-high-pathLift(w))<.001)
    if(w<=sill.far&&w>=sill.near){
      const gap=wallEdge(w)-(z-origin.z)
      assert.ok(gap>=playerRadius)
      nearest=Math.min(nearest,gap)
      checked++
    }
  }
  assert.ok(checked>60)
  const location=({x,z})=>[x-origin.x,z-origin.z,groundAt(x,z)-high].map(t=>+t.toFixed(3))
  return {saving,cutaway:[false,true,false],frames:journal.length,checked,nearest:+nearest.toFixed(3),
    local:[from,slope,stopped,middle,resumed,finish,last].map(location)}
},['desktop','touch','landscape'])
