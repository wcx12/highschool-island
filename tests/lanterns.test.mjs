import test from 'node:test'
import assert from 'node:assert/strict'
import {Scene,Group,Matrix4,PerspectiveCamera,Vector3,MeshBasicMaterial,Vector2} from 'three'
import {SHOTS,setPlate} from '../src/plan.js'
import {yardVector} from '../src/district.js'
import {gateTransform} from '../src/lantern-light.js'
import {suspensions,makeGateAlbum,banners,silkRadius,silkHeight} from '../src/lanterns.js'
import {fromPhoto,stepPhoto} from '../src/after-photo.js'
import {caption} from '../src/prints.js'

const shot=SHOTS.lantern
const anchor=[[184,171.5],[224.5,171.5],[263.5,172],[304,171]]
const sizes=[[500,333],[390,844],[320,568],[568,320],[844,390],[1366,768]]
const near=(a,b,n)=>assert.ok(Math.abs(a-b)<n,`${a} vs ${b}`)

test('The four suspended lanterns line up with the masonry at native and extra-wide crops',()=>{
  assert.equal(suspensions.length,4)
  assert.equal(banners.length,2)
  for(const [w,h] of sizes){
    const cam=new PerspectiveCamera(55,w/h,.055,740)
    setPlate(cam,shot,w,h)
    const zoom=Math.min(w/500,h/333)
    const xy=p=>{
      const v=new Vector3(...yardVector(...p)).project(cam)
      assert.ok(v.z>0&&v.z<1)
      return new Vector2(250+v.x*w*.5/zoom,166.5-v.y*h*.5/zoom)
    }
    let prev=-Infinity
    for(const [i,p] of suspensions.entries()){
      const [x,y,z]=p,q=xy(p)
      near(q.x,anchor[i][0],1.25)
      near(q.y,anchor[i][1],1.25)
      const left=xy([x-silkRadius,y,z]),right=xy([x+silkRadius,y,z])
      const high=xy([x,y+silkHeight,z]),low=xy([x,y-silkHeight,z])
      assert.ok(left.x>prev+4)
      near(right.x-left.x,32,2.5)
      near(low.y-high.y,18.5,1.5)
      prev=right.x
    }
  }
})

test('The damp paving uses the same district rotation, principal point and lens as the stone gate',()=>{
  const fwd=new Matrix4(),back=new Matrix4()
  for(const [w,h] of sizes){
    const cam=new PerspectiveCamera(55,w/h,.055,740)
    setPlate(cam,shot,w,h)
    gateTransform(cam,fwd,back)
    for(const p of [...suspensions,[-7,0,4],[8,0,6],[4.22,.018,-14.35]]){
      const ground=new Vector3(...p)
      const ndc=ground.clone().applyMatrix4(fwd)
      assert.ok(ndc.distanceTo(new Vector3(...yardVector(...p)).project(cam))<1e-9)
      assert.ok(ndc.applyMatrix4(back).distanceTo(ground)<1e-9)
    }
  }
})

test('The temporary setting is lazy, shared on return and completely hidden during a walk',()=>{
  for(const low of [true,false]){
    const scene=new Scene(),palms=new Group()
    const material=new MeshBasicMaterial()
    const palette={isMetric:()=>false,get:()=>material,illustration:id=>id,low}
    const set=makeGateAlbum(scene,palette,palms)
    assert.ok(!set.active&&set.palms)
    assert.equal(set.display(false),false)
    assert.equal(scene.children.length,0)
    assert.equal(set.display(true),true)
    assert.ok(set.active&&!set.palms)
    const study=scene.children[0],meshes=new Set()
    let total=0
    study.traverseVisible(child=>{
      if(!child.isMesh)return
      const g=child.geometry
      assert.ok(g.boundingSphere.radius>0&&Number.isFinite(g.boundingSphere.radius))
      assert.ok(g.getAttribute('position').array.every(Number.isFinite))
      meshes.add(g)
      total+=g.index.count/3
    })
    assert.ok(total>10000&&total<50000)
    for(let i=0;i<9;i++){
      assert.equal(set.display(true),false)
      assert.equal(set.display(false),true)
      assert.ok(!study.visible&&!set.active&&set.palms)
      assert.equal(set.display(true),true)
      assert.ok(study.visible&&set.active&&!set.palms)
    }
    assert.equal(scene.children.length,1)
    assert.equal(scene.children[0],study)
    for(const g of meshes)g.dispose()
    material.dispose()
  }
})

test('Leaving the temporary gate view starts a real walk with a separate keepsake caption',()=>{
  assert.equal(shot.arrival,true)
  assert.equal(fromPhoto('lantern').dest,fromPhoto('gate').dest)
  assert.equal(fromPhoto('lantern').screen,'walk')
  const text=caption('lantern')
  assert.equal(text.imprint,'灯 影')
  assert.match(text.tag,/临时布景/)
  assert.notEqual(text.imprint,caption('gate').imprint)
  assert.equal(stepPhoto(stepPhoto('lantern',1),-1),'lantern')
})
