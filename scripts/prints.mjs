import {strict as assert} from 'node:assert'
import {readFile} from 'node:fs/promises'
import {exercise} from './experience.mjs'
import {printSize,paperSize} from '../src/prints.js'
import {SHOTS} from '../src/plan.js'

await exercise('prints',async({p,dir,open,tap,shot,profile,state,width,height,bounds,touch})=>{
  const save=p.locator('#savePrint')
  const picture=p.locator('#printPreview')
  const keys=process.env.ALL_PRINTS==='yes'?Object.keys(SHOTS):['festival','anniversary','gate','bodhi','pool','readingHall','nocturne','xuai','drizzle']
  const records=[]
  const snap=async (key,plain=false,download=true)=>{
    if(plain)await tap('.printChoice:last-child')
    await p.locator('#savePrint[href]').waitFor()
    const image=await picture.evaluate(im=>{
      const c=document.createElement('canvas')
      c.width=128;c.height=96
      const g=c.getContext('2d')
      g.drawImage(im,0,0,128,96)
      const data=g.getImageData(12,12,104,64).data
      const rgb=new Set()
      let s=0,t=0,n=0,seeThrough=0
      for(let i=0;i<data.length;i+=4){
        const l=(data[i]+data[i+1]+data[i+2])/3
        s+=l;t+=l*l;n++
        if(data[i+3]!==255)seeThrough++
        rgb.add((data[i]>>3)*1024+(data[i+1]>>3)*32+(data[i+2]>>3))
      }
      return {width:im.naturalWidth,height:im.naturalHeight,levels:rgb.size,seeThrough,sd:Math.round(Math.sqrt(t/n-(s/n)**2))}
    })
    assert.ok(image.levels>46&&image.sd>7&&image.seeThrough===0,key+' empty image '+JSON.stringify(image))
    const size=SHOTS[key]?.camera||{width,height}
    const [w,h]=printSize(size.width,size.height,await p.evaluate(()=>window.__ISLAND_TEST__.inspect().tier))
    const {inset,foot}=paperSize(w)
    assert.equal(image.width,plain?w:w+2*inset)
    assert.equal(image.height,plain?h:h+foot+inset)
    let bytes=null
    if(download){
      const [file]=await Promise.all([p.waitForEvent('download'),tap(save)])
      assert.equal(file.suggestedFilename(),'huanghuayuan-'+key+(plain?'':'-print')+'.png')
      const data=await readFile(await file.path())
      assert.ok(data.length>24000)
      assert.equal(data.toString('hex',0,8),'89504e470d0a1a0a')
      assert.equal(data.readUInt32BE(16),image.width)
      assert.equal(data.readUInt32BE(20),image.height)
      bytes=data.length
      if(key==='festival'||key==='walk'||key==='gate'){
        await file.saveAs(dir+'/'+profile+'-print-'+key+(plain?'-plain':'')+'.png')
      }
      await file.delete()
    }
    records.push({key,plain,...image,bytes})
  }
  const dims=()=>p.locator('#campus').evaluate(c=>[c.width,c.height])
  const start=keys[0]
  await open('#photo-'+start)
  await p.locator('body[data-ready='+start+']').waitFor({state:'attached'})
  const before=await state()
  for(const k of keys){
    if(k!==start)await tap('#strip [data-key='+k+']')
    await p.locator('body[data-ready='+k+']').waitFor({state:'attached'})
    await bounds('#printPicture,#return,#brand,#hide,#strip,#shotTitle')
    const viewport=await dims()
    if(k==='festival')await shot('festival')
    if(touch||k!=='gate')await tap('#printPicture')
    else await p.keyboard.press('s')
    await p.locator('#sheet[data-kind=print]').waitFor()
    await snap(k,false,['festival','gate'].includes(k))
    if(['festival','gate','pool'].includes(k)){
      await bounds('#sheet button,#savePrint,#printPreview')
      await shot(k+'-preview')
    }
    if(['festival','pool','nocturne'].includes(k)){
      await snap(k,true)
      if(k==='festival')await shot('clean')
    }
    await tap('#close')
    await p.locator('#sheet').waitFor({state:'hidden'})
    assert.deepEqual(await dims(),viewport)
    assert.equal(await picture.count(),0)
  }
  assert.deepEqual(await state(),before)
  await tap('#return')
  await tap('#start')
  await tap('#more')
  await tap(p.getByRole('button',{name:/拍下此刻/}))
  await snap('walk')
  await shot('walk')
  await snap('walk',true)
  await tap('.printAgain')
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  await tap('#gallery')
  await tap(p.locator('.option').filter({hasText:'校庆留影'}))
  await tap('#printPicture')
  await tap('#close')
  await tap('#return')
  await p.locator('body[data-mode=walk]').waitFor({state:'attached'})
  await p.waitForTimeout(300)
  assert.deepEqual(await dims(),await p.evaluate(()=>window.__ISLAND_TEST__.inspect().canvas))
  return {records}
},['touch','desktop'])
