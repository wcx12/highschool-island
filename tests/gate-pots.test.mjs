import assert from 'node:assert/strict'
import {test} from 'node:test'
import {gatePot} from '../src/gate-pots.js'
import {gatePlanters,gatePotBounds} from '../src/terrace-plants.js'
import {cross,sub} from '../src/math.js'
import study from '../src/study.json' with {type:'json'}

function inspect(index,low){
  const [x,z,s]=gatePlanters[index],body=[],tips=[]
  gatePot({
    palette:{low},contact(){},tube(){},
    quad(a,b,c,d,ink,material){
      const v=[a,b,c,d]
      assert.ok(v.every(q=>q.every(Number.isFinite)))
      if(material==='ceramic'||material==='grain')body.push([...new Set(v)])
      if(material==='spray-palm')tips.push(...v)
    }
  },x,z,s)
  return {x,z,s,body,tips}
}

for(const [n,side]of ['left','right'].entries()){
  test('Gate '+side+' planter joins the foot, fluting, lip and soil without open edges',()=>{
    const {body,x,z}=inspect(n,false)
    const edges=new Map()
    let volume=0
    assert.ok(body.length)
    for(const face of body){
      assert.ok(face.length>=3)
      for(const [i,p]of face.entries()){
        assert.ok(Math.hypot(p[0]-x,p[2]-z)<=gatePotBounds[n][2])
        const a=p.join(','),b=face[(i+1)%face.length].join(',')
        assert.notEqual(a,b)
        const id=a<b?a+'|'+b:b+'|'+a
        if(!edges.has(id))edges.set(id,[])
        edges.get(id).push(a<b?1:-1)
      }
      const u=face[0]
      for(let j=2;j<face.length;j++){
        const v=cross(sub(face[j-1],u),sub(face[j],u))
        assert.ok(Math.hypot(...v)>1e-8)
        volume+=u[0]*v[0]+u[1]*v[1]+u[2]*v[2]
      }
    }
    assert.ok(volume>0,'outward winding')
    for(const [key,incidence]of edges){
      assert.equal(incidence.length,2,key)
      assert.equal(incidence[0],-incidence[1],key)
    }
  })
  test('Gate '+side+' fronds stay above the paving and in front of the wall at both quality levels',()=>{
    const high=inspect(n,false),low=inspect(n,true)
    assert.ok(low.tips.length>0&&high.tips.length>low.tips.length)
    assert.deepEqual(low.body,high.body)
    for(const [x,y,z]of high.tips.concat(low.tips)){
      assert.ok(y>0)
      assert.ok(z>study.gate.dim.sag*(x/12)**2)
    }
  })
}
