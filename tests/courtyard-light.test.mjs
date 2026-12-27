import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readdir,readFile} from 'node:fs/promises'
import {OrthographicCamera,PerspectiveCamera,Vector3} from 'three'
import {SHOTS,HALL,setPlate} from '../src/plan.js'
import {SKIES} from '../src/light.js'

test('literal palette definitions do not reuse another surface name',async()=>{
  const names=new Map()
  const root=new URL('../src/',import.meta.url)
  for(const path of (await readdir(root)).filter(p=>p.endsWith('.js'))){
    const src=await readFile(new URL(path,root),'utf8')
    for(const [,key] of src.matchAll(/\.(?:define|tile|illustration)\(\s*['"]([^'"]+)['"]\s*,/g)){
      assert.ok(!names.has(key),key+' shared by '+names.get(key)+' and '+path)
      names.set(key,path)
    }
  }
  assert.equal(names.get('gallery-glass'),'avenue.js')
  assert.equal(names.get('hall-window-panes'),'hall.js')
})
test('the light behind the tree stays in the sky over three viewport shapes',()=>{
  const shot=SHOTS.other
  const {width,height}=shot.camera
  const eye=new PerspectiveCamera(55,1,.055,740)
  assert.equal(shot.sky,'lateSun')
  const sun=new Vector3().fromArray(SKIES[shot.sky].sun).normalize()
  for(const [w,h] of [[width,height],[390,844],[844,390]]){
    setPlate(eye,shot,w,h)
    const point=new Vector3().fromArray(shot.glow)
    assert.ok(point.clone().sub(eye.position).normalize().angleTo(sun)<.0001)
    point.project(eye)
    const scale=Math.min(w/width,h/height)
    assert.ok(Math.abs(point.x*w/(2*scale)+width/2-1906)<1)
    assert.ok(Math.abs(-point.y*h/(2*scale)+height/2-724)<1)
  }
})
test('the bend shadow map spans the tower, facade and foreground lane',()=>{
  const shot=SHOTS.curve
  const [x,y,z,r]=shot.focus
  const shadow=new OrthographicCamera(-r,r,r,-r,3,420)
  const target=new Vector3(x,y,z)
  shadow.position.fromArray(SKIES[shot.sky].sun).normalize().multiplyScalar(194).add(target)
  shadow.lookAt(target)
  shadow.updateMatrixWorld(true)
  for(const p of [[-34,36,0],[-35,0,0],[35,25,0],[35,0,0],[-82,0,22],[-48,12,28]]){
    const clip=new Vector3(...p).add(new Vector3(...HALL)).project(shadow)
    assert.ok(Math.max(...clip.toArray().map(Math.abs))<.99,p.join(','))
  }
})
