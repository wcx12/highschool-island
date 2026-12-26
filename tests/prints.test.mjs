import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {caption,printSize,paperSize} from '../src/prints.js'
import {SHOTS,setPlate} from '../src/plan.js'

test('The temporary anniversary view and daily tree share one lens',()=>{
  const {festival,anniversary}=SHOTS
  assert.strictEqual(festival.camera,anniversary.camera)
  for(const [w,h] of [[1768,1179],[390,844],[1440,822]]){
    const [a,b]=[festival,anniversary].map(shot=>{
      const cam=new PerspectiveCamera()
      setPlate(cam,shot,w,h)
      return cam
    })
    assert.deepEqual(a.projectionMatrix.elements,b.projectionMatrix.elements)
    assert.deepEqual(a.matrixWorld.elements,b.matrixWorld.elements)
  }
  assert.equal(caption('festival').imprint,'2023')
  assert.equal(caption('zhengxin').imprint,'2019')
  assert.equal(caption('walk','一棵树').title,'一棵树')
  assert.equal(caption('constructor').prefix,'walk')
  assert.equal(caption('__proto__').prefix,'walk')
  assert.equal(caption('gate').imprint,'01')
})

test('Print sizes preserve plate and handheld aspect ratios within one pixel and cap backing stores',()=>{
  const frames=Object.values(SHOTS).map(s=>[s.camera.width,s.camera.height])
  frames.push([280,1024],[1366,768],[844,390],[800,800],[1080,1100],[320,568],[1366,360])
  for(const [w,h] of frames){
    for(const [tier,limit,area,framed] of [['low',1080,874800,1180000],['mid',1536,1658880,2260000],['high',1800,2400000,3240000]]){
      const [u,v]=printSize(w,h,tier)
      assert.ok(u<=limit&&v<=limit&&u*v<=area)
      assert.ok(Math.abs(u*h-w*v)<=Math.max(w,h))
      const {inset,foot}=paperSize(u)
      assert.ok(inset>0&&foot>inset)
      assert.ok((u+2*inset)*(v+inset+foot)<framed)
    }
  }
  for(const bad of [0,-1,NaN,Infinity,undefined])assert.throws(()=>printSize(bad,1080))
})
