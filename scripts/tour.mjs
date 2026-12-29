// A saved-position visual regression pass. The smoke test covers real travel from an empty save.
import {launch} from './browser.mjs'
import {mkdir,writeFile} from 'node:fs/promises'
import assert from 'node:assert/strict'
import {porch} from '../src/library-plan.js'
import {classPorch} from '../src/schoolrooms-plan.js'
import {places,ORIGIN} from '../src/places.js'
import {entranceStop} from '../src/district.js'
import {free} from '../src/navigation.js'
import {promenade as gallery} from '../src/promenade.js'
import {SAVE_KEY,initialState} from '../src/state.js'
import {currentLayout} from '../src/old-pose.js'

const out=new URL('../output/playwright/'+(process.env.RUN||'tmp')+'/',import.meta.url)
await mkdir(out,{recursive:true})
const browser=await launch()
const ledge=(w,x,yaw)=>({x:gallery.x+w,z:gallery.z+x,yaw})
const atLibrary=(x,z,yaw)=>entranceStop(porch.u+z,porch.v-x,Math.PI/2+yaw)
const additions=[
 ['bookTree',atLibrary(-12,7.5,-0.72)],
 ['bookCorner',atLibrary(-11,1.4,-1.14)],
 ['bookCorridor',atLibrary(-2.75,-1.83,-1.59)],
 ['bookPlinth',atLibrary(4.7,2.1,-0.81)],
 ['bookEnd',atLibrary(12.07,1.5,1.06)],
 ['bookAcross',atLibrary(9.44,13.6,0.44)],
 ['bookWindow',atLibrary(1.83,-2,0.73)],
 ['bookFar',atLibrary(-13.4,-0.22,-0.65)],
 ['stoneFront',ledge(21.73,8.11,-1.577)],['stoneAcross',ledge(35.34,3.67,-2.88)],
 ['stoneBack',ledge(62.7,6.81,1.488)],['stoneTail',ledge(64.7,1.02,1.649)],
 ['stoneCorner',ledge(57.66,14.83,1.286)],['stoneRim',ledge(47.28,3.12,2.588)],
 ['rampFoot',{x:-85.6,z:-138.16,yaw:-1.4}],
 ['rampNear',{x:-77.46,z:-139.13,yaw:-1.24}],
 ['railAngle',{x:-67.76,z:-139.2,yaw:-0.25}],
 ['railBehind',{x:-67.74,z:-148.1,yaw:3.47}],
 ['middlePath',{x:-52.71,z:-138.02,yaw:-1.3}],
 ['wallStep',{x:-47.4,z:-137.51,yaw:-1.13}],
 ['tailPath',{x:-31.5,z:-138.95,yaw:-1.5}],
 ['alongHill',{x:-48.459,z:-138,yaw:1.36}],
 ['drift',entranceStop(-28.25,-101.4)],['walkup',entranceStop(-27.73,-111.08,-.05)],
 ['passage',entranceStop(-26.94,-120.37,-.136)],['walkdown',entranceStop(-24.58,-128,Math.PI-.226)],
 ['porch',classPorch],['schoolturn',entranceStop(-1.11,-102,-1.02)],['recess',entranceStop(-1,-114.78,-1.56)],['afterclass',entranceStop(23,-114.45,1.55)],['oldphoto',entranceStop(8.29,-60.3,-1.36)],
 ['returnLook',entranceStop(-9.30653,-21.45662,198.48604*Math.PI/180)],['stoneEdge',entranceStop(-7.81,-10,1.06)],
 ['crossing',entranceStop(.93,24.59,-2.055)],['cars',entranceStop(8.36,21.64,-2.855)],
 ['origin',ORIGIN],['in',entranceStop(0,-10,Math.PI)],['turn',entranceStop(-17,-29,.051)],
 ['rise',entranceStop(-17,-49,-.121)],['slip',entranceStop(-15,-87,Math.PI)],
 ['bend',entranceStop(-23,-107,.26)],['upper',entranceStop(-29.65,-137,-.16)],
 ['pavilionFloor',entranceStop(-48,-125,Math.PI)],['pavilionApproach',entranceStop(-48,-116,0)],
 ['arch',entranceStop(-34,-163,Math.PI+.14)],['oak',{x:80,z:-161,yaw:-Math.PI*.61}],
 ['edge',{x:-5,z:-149,yaw:Math.PI}],['bendWest',{x:-89,z:-178,yaw:Math.PI*.57}],
 ['turnWest',{x:8,z:-181,yaw:Math.PI*.51}],['viewEast',{x:95,z:-173,yaw:1.25}],
 ['shadeNear',{x:40.23,z:-157.12,yaw:.678+Math.PI/2}],['shadeFar',{x:7.97,z:-159.15,yaw:-2.69}],['shadeSeat',{x:57.18,z:-156.1,yaw:2.55}],
 ['backbend',{x:-110,z:-198,yaw:-Math.PI*.417}],['flowerline',{x:-72.25,z:-204.31,yaw:-1.242}],
 ['seats',{x:-34,z:-163,yaw:Math.PI*.77}],['benches',{x:-82,z:-164,yaw:-2.01}],
 ['wall',{x:87,z:-151,yaw:3.61}]
]
const entries=Object.fromEntries([...places.map(p=>[p.id,p]),...additions])
const errors=[],results={}
const touch=process.env.TOUCH==='yes'
const width=Number(process.env.VW)||(touch?390:1120),height=Number(process.env.VH)||(touch?844:630)
const url=new URL('../高中岛.html',import.meta.url).href
try{
  const list=process.argv.slice(2)
  for(const key of list.length?list:Object.keys(entries)){
    const pos=entries[key]
    assert.ok(pos,key)
    if(!free(pos.x,pos.z)){
      if(places.includes(pos))assert.fail('Blocked stop '+key)
      console.log('Probe moved out of bounds',key)
      continue
    }
    const p=await browser.newPage({viewport:{width,height},hasTouch:touch,isMobile:touch})
    await p.addInitScript(([key,entry])=>{
      localStorage.setItem(key,JSON.stringify(entry));window.__ISLAND_TEST__=true
    },[SAVE_KEY,{...initialState(),last:pos,layout:currentLayout,sky:process.env.SKY||'sun'}])
    p.on('pageerror',e=>errors.push(e.message))
    p.on('request',r=>{if (/^https?:/.test(r.url())) errors.push('remote')})
    const start=Date.now()
    await p.goto(url)
    await p.locator('#start').click({timeout:30000})
    await p.waitForSelector('body[data-mode="walk"]')
    if(process.env.CAM)await p.keyboard.press(process.env.CAM)
    await p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
    const actual=await p.evaluate(()=>({pos:window.__ISLAND_TEST__.player,stats:window.__ISLAND_TEST__.stats}))
    assert.ok(Math.hypot(actual.pos.x-pos.x,actual.pos.z-pos.z)<.01)
    await p.screenshot({path:new URL(key+'.png',out).pathname.replace(/^\/(?=[A-Za-z]:)/,'').split('/').map(decodeURIComponent).join('/')})
    results[key]={...actual,ms:Date.now()-start}
    console.log(key,actual.stats.calls,actual.stats.triangles,results[key].ms+'ms')
    await p.close()
  }
  assert.deepEqual(errors,[])
  await writeFile(new URL('tour.json',out),JSON.stringify({width,height,results},null,2)+'\n')
}finally{await browser.close()}
