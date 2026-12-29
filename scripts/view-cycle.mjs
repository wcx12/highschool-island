import assert from 'node:assert/strict'
import {exercise} from './experience.mjs'
import {SAVE_KEY,initialState} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'
import {courtAxis as A,archDepth} from '../src/court-link.js'
import {DISPLAY_KEY} from '../src/quality.js'
import {squareStop} from '../src/places.js'
import {dist} from '../src/math.js'

await exercise('view-cycle',async({p,open,tap,touch})=>{
  const eco=process.env.ECO==='yes'
  const start={x:A.x,z:A.z-archDepth*.46,yaw:0}
  const old={...initialState(),sky:'shower',last:start,layout:currentLayout,stamps:['hall'],visited:['hall'],wishes:{hall:'umbrella'}}
  await p.addInitScript(([key,data,quality,eco])=>{
    if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify(data))
    if(eco){
      localStorage.setItem(quality,'save')
      Object.defineProperty(navigator,'deviceMemory',{value:2})
    }
  },[SAVE_KEY,old,DISPLAY_KEY,eco])
  const report=()=>p.evaluate(()=>{
    const q=window.__ISLAND_TEST__
    return {eyes:q.eyeView,p:q.player,cut:q.square.cut,boards:q.square.posters,canopy:q.rain.canopy,drops:q.rain.drops,mode:document.querySelector('#view span').textContent}
  })
  const quiet=process.env.QUIET==='yes'
  await p.emulateMedia({reducedMotion:quiet?'reduce':'no-preference'})
  await open('#walk')
  await p.locator('body[data-ready=walk]').waitFor({state:'attached'})
  await p.waitForFunction(()=>window.__ISLAND_TEST__.rain.on)
  await p.evaluate(()=>{
    const node=document.querySelector('#view span')
    window.timeline=[]
    // Start the timer when the same event updates the label. Count display
    // opportunities until both the rendered camera and cutaway agree with it.
    new MutationObserver(()=>{
      const start=performance.now(),mode=node.textContent
      const row={mode,frames:0,ms:null}
      window.timeline.push(row)
      const step=()=>{
        row.frames++
        const q=window.__ISLAND_TEST__
        if(q.eyeView===(mode==='第一人称')&&q.square.cut===(mode==='俯视')){
          row.ms=Math.round(10*(performance.now()-start))/10
        }else if(row.frames<40)requestAnimationFrame(step)
      }
      requestAnimationFrame(step)
    }).observe(node,{childList:true,characterData:true,subtree:true})
  })
  const rows=[]
  for(let i=0;i<15;i++){
    // Alternate between a deliberately steady view and the preceding frame.
    if(i%3!==1)await p.evaluate(n=>new Promise(done=>{
      function step(){if(--n>0)requestAnimationFrame(step);else done()}
      requestAnimationFrame(step)
    }),1+i%5)
    if(touch)await tap('#view')
    else await p.keyboard.press(i%3===0?'p':'g')
    await p.waitForFunction(i=>window.timeline[i]?.ms!=null,i,{timeout:3000})
    const result=await report(),r=await p.evaluate(i=>window.timeline[i],i)
    assert.equal(r.mode,['第一人称','俯视','跟随'][i%3])
    assert.equal(result.mode,r.mode)
    assert.equal(result.eyes,i%3===0)
    assert.equal(result.cut,i%3===1)
    assert.ok(dist(result.p,start)<.01)
    rows.push(r)
  }
  const frames=rows.map(t=>t.frames),ms=rows.map(t=>t.ms)
  const summary={long:frames.filter(n=>n>1).length,max:Math.max(...frames),peak:Math.max(...ms)}
  console.log(JSON.stringify(summary))
  let recenter=null
  if(process.env.BASELINE!=='yes'){
    assert.equal(summary.long,0,JSON.stringify(rows))
    await p.keyboard.down('j')
    try{
      await p.waitForFunction(()=>Math.abs(window.__ISLAND_TEST__.cameraYaw)>.25)
    }finally{await p.keyboard.up('j')}
    await p.evaluate(touch=>{
      const trigger=()=>requestAnimationFrame(()=>{
        const q=window.__ISLAND_TEST__
        window.resetPose={actual:q.cameraYaw,target:q.player.yaw}
      })
      const target=touch?document.querySelector('#center'):window
      target.addEventListener(touch?'click':'keydown',trigger,{once:true})
    },touch)
    if(touch)await tap('#center')
    else await p.keyboard.press('c')
    await p.waitForFunction(()=>!!window.resetPose)
    recenter=await p.evaluate(()=>window.resetPose)
    assert.ok(Math.abs(recenter.target-recenter.actual)<.001,JSON.stringify(recenter))
    assert.ok(dist((await report()).p,start)<.01)
  }
  return {eco,quiet,summary,rows,recenter}
},['touch','desktop'])
