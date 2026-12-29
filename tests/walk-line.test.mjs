import {test} from 'node:test'
import assert from 'node:assert/strict'
import {canCross,free,route,moveBody,indexSolids} from '../src/navigation.js'
import {crossesSolid,crossesBench,crossesVault,paved,interval,line} from '../src/walk-line.js'
import {courtAxis,archCeiling} from '../src/court-link.js'
import {pavilion,pavilionHit} from '../src/garden-plan.js'
import {rng,dist} from '../src/math.js'

test('A diagonal cannot cut the ends of the gallery railing or of a planting bed on the slope',()=>{
  for(const [x,z,s] of [[-92,-142,1],[81,-295,-1]]){
    const a={x,z},b={x:x+s,z:z-1}
    for(const [u,v]of [[a,b],[b,a]]){
      assert.ok(free(u.x,u.z)&&free(v.x,v.z))
      assert.equal(canCross(u,v),false)
      const way=route(u,v)
      assert.ok(way.length>=2)
      let at=u
      for(const q of way){
        assert.ok(canCross(at,q))
        at=q
      }
      assert.equal(dist(at,v),0)
    }
  }
})
test('Closed walls, open disc tangencies and two districts sharing one paving boundary',()=>{
  const l=line(0,0,4,4),q=line(6,0,2,0)
  assert.deepEqual(interval(l,1,2,2,3),[.5,.5])
  assert.ok(paved(l,[[0,2,-1,5]],q,[[2,4,-1,1]]))
  assert.ok(!paved(l,[[0,2,-1,5]],q,[[2,3.999999,-1,1]]))
  assert.ok(crossesSolid(l,0,[[1,2,2,3]],[]))
  assert.ok(!crossesSolid(q,.25,[],[[3.1,1,.75]]))
  assert.ok(crossesSolid(q,.250001,[],[[3.1,1,.75]]))
  assert.ok(crossesSolid(line(3,0,3,0),.35,[],[[3,0,.1]]))
  for(const x of [Infinity,NaN,-Infinity])assert.equal(canCross({x,z:0},{x:0,z:0}),false)
})
test('Cell bounds work in all directions, including near negative coordinates',()=>{
  const boxes=[[-8.4,-7.81,-1.1,4],[7.96,8.22,1,2],[-2.91,4.09,-8.24,-8.1]]
  const posts=[[-8,1,.46],[7.4,-8.17,.2],[8.04,8.01,.5]]
  const index=indexSolids(boxes,posts),r=rng(74412)
  for(let i=0;i<12000;i++){
    const x=r(-10,10),z=r(-10,10),m=i%5===0?17:.787
    const s=line(x,z,x+r(-m,m),z+r(-m,m))
    for(const v of [0,.34,.41,.56,.78])assert.equal(index.segment(s,v),crossesSolid(s,v,boxes,posts))
  }
})
test('Pavilion benches and the crown of the arch agree with the player-height test',()=>{
  const r=rng(4266)
  for(const [p,hit,scan]of [[courtAxis,archCeiling,crossesVault],[pavilion,pavilionHit,crossesBench]]){
    for(let i=0;i<4100;i++){
      const x=p.x+r(-4,4),z=p.z+r(-5,4),dx=r(-5,5),dz=r(-4,4)
      const rad=[0,.34,.404,.409,.56][i%5]
      const s=line(x,z,x+dx,z+dz)
      const blocked=scan(s,rad)
      assert.equal(blocked,scan(line(x+dx,z+dz,x,z),rad))
      if(!blocked){
        for(let k=0;k<=140;k++)assert.equal(hit(x+dx*k/140,z+dz*k/140,rad,-1),false)
      }
    }
  }
})
test('When a move is clipped, every intermediate position still has ground',()=>{
  const a={x:-92,z:-142}
  let step=0
  for(let i=0;i<18;i++){
    const u={...a}
    step+=moveBody(a,.061,-.061)
    assert.ok(free(a.x,a.z))
    assert.ok(canCross(u,a))
  }
  assert.ok(step>0&&step<18*Math.SQRT2*.061-.005)
})
