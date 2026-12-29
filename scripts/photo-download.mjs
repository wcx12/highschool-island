import assert from 'node:assert/strict'
import {readFile} from 'node:fs/promises'
import {SHOTS} from '../src/plan.js'
import {printSize} from '../src/prints.js'

// Download through the same PNG link as the player. Check both the file
// and the on-screen scene once the temporary print target is gone.
export async function downloadPlate(key,{p,tap,dir,profile,verify}){
  const {tier,bytes,pixels,canvas}=await p.evaluate(()=>{
    const {tier,bytes,pixels,canvas}=window.__ISLAND_TEST__.inspect()
    return {tier,bytes,pixels,canvas}
  })
  const cam=SHOTS[key].camera
  const [w,h]=printSize(cam.width,cam.height,tier)
  await tap('#printPicture')
  await p.locator('#sheet[open][data-kind=print]').waitFor()
  await tap('.printChoice:last-child')
  await p.locator('.printChoice:last-child[aria-pressed=true]').waitFor()
  await p.locator('#savePrint[href][download="huanghuayuan-'+key+'.png"]').waitFor()
  const [download]=await Promise.all([p.waitForEvent('download'),tap('#savePrint')])
  const file='huanghuayuan-'+key+'.png'
  assert.equal(download.suggestedFilename(),file)
  const png=await readFile(await download.path())
  assert.equal(png.toString('hex',0,8),'89504e470d0a1a0a')
  assert.ok(png.length>42000)
  assert.deepEqual([png.readUInt32BE(16),png.readUInt32BE(20)],[w,h])
  await download.saveAs(dir+'/'+profile+'-'+file)
  await download.delete()
  await tap('#close');await verify(key)
  const restored=await p.evaluate(()=>{
    const {bytes,pixels,canvas}=window.__ISLAND_TEST__.inspect()
    return {bytes,pixels,canvas}
  })
  assert.deepEqual(restored,{bytes,pixels,canvas})
  return {key,file,w,h,bytes:png.length,tier}
}
