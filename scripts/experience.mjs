import {launch,collectReadback,testTime} from './browser.mjs'
import {preview} from './serve.mjs'
import {SAVE_KEY} from '../src/state.js'
import {mkdir,readFile,writeFile} from 'node:fs/promises'
import {strict as assert} from 'node:assert'
const sizes={touch:[390,844],tiny:[320,568],short:[568,320],landscape:[844,390],tablet:[810,1080],desktop:[1366,768]}
export async function exercise(name,play,defaults=['tiny','touch','desktop','landscape']){
  const dir='output/playwright/'+(process.env.RUN||'tmp')
  await mkdir(dir,{recursive:true})
  const server=process.env.SMOKE_URL?null:await preview(0,'/highschool-island/')
  const url=server?.url||process.env.SMOKE_URL
  const browser=await launch(),summaries=[]
  try{
    for(const profile of process.argv.length>2?process.argv.slice(2):defaults){
      const [width,height]=sizes[profile],touch=profile!=='desktop'
      const p=await browser.newPage({viewport:{width,height},isMobile:touch,hasTouch:touch,locale:'zh-CN',acceptDownloads:true})
      const diagnostics={readbacks:0},errors=[],requests=[]
      p.setDefaultTimeout(testTime(19000))
      p.on('pageerror',e=>{errors.push(e.name);console.log(e.message)})
      p.on('console',m=>{if(collectReadback(m,diagnostics))return;if(['warning','error'].includes(m.type())){errors.push(m.text().slice(0,140));console.log(m.text().slice(0,140))}})
      p.on('request',r=>{if(!/^(data|blob):/.test(r.url())&&r.url().split('#')[0]!==url)requests.push(r.resourceType())})
      await p.addInitScript(()=>{window.__ISLAND_TEST__=true})
      const tap=async sel=>{
        const target=typeof sel==='string'?p.locator(sel):sel
        if(touch)await target.tap()
        else await target.click()
      }
      const shot=async label=>{
        await p.screenshot({path:dir+'/'+profile+'-'+name+'-'+label+'.png',animations:'disabled'})
      }
      const state=()=>p.evaluate(k=>JSON.parse(localStorage.getItem(k)),SAVE_KEY)
      const bounds=async selector=>{
        const data=await p.locator(selector).evaluateAll(nodes=>{
          const points=[],issues=[]
          for(const node of nodes){
            const q=node.getBoundingClientRect(),label=node.id||node.getAttribute('aria-label')||node.textContent
            if(!q.width||!q.height)continue
            if(q.left<-.01||q.top<-.01||q.right>innerWidth+.01||q.bottom>innerHeight+.01)issues.push('outside '+label)
            for(const [name,r] of points){
              if(Math.min(q.right,r.right)-Math.max(q.left,r.left)>.5&&Math.min(q.bottom,r.bottom)-Math.max(q.top,r.top)>.5)issues.push([label,name])
            }
            points.push([label,q])
          }
          return {count:points.length,issues}
        })
        assert.deepEqual(data.issues,[],profile+' controls '+JSON.stringify(data.issues))
        return data.count
      }
      const open=async(hash='')=>{
        const response=await p.goto(url+hash,{timeout:testTime(66000)})
        if(response)assert.ok((await response.body()).equals(await readFile('dist/index.html')))
        return response
      }
      const drag=async points=>{
        if(touch){
          const cdp=await p.context().newCDPSession(p)
          for(const [i,pos] of points.entries())await cdp.send('Input.dispatchTouchEvent',{type:i?'touchMove':'touchStart',touchPoints:[pos]})
          await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
          await cdp.detach()
        }else{
          await p.mouse.move(points[0].x,points[0].y);await p.mouse.down()
          for(const {x,y} of points.slice(1))await p.mouse.move(x,y,{steps:5})
          await p.mouse.up()
        }
      }
      const center=async sel=>{
        const r=await p.locator(sel).boundingBox()
        return {x:r.x+r.width*.5,y:r.y+r.height*.5}
      }
      try{
        const result=await play({p,profile,width,height,touch,dir,url,open,tap,shot,state,bounds,drag,center})
        assert.deepEqual(errors,[]);assert.deepEqual(requests,[])
        summaries.push({profile,viewport:[width,height],...result,errors,requests,diagnostics})
        console.log(profile,name,'OK')
      }catch(e){
        await shot('failure').catch(()=>{})
        throw e
      }finally{await p.close()}
    }
  }finally{
    await writeFile(dir+'/'+name+'.json',JSON.stringify(summaries,null,2)+'\n')
    await browser.close();await server?.close()
  }
}
