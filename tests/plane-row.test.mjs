import {test} from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Group,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {setPlate,SHOTS,HALL} from '../src/plan.js'
import {fromPhoto,stepPhoto} from '../src/after-photo.js'
import {buildPlanes,groves,railZ,fieldLampXs} from '../src/plane-row.js'
import {rowLocal,rowStop,plot,besideTrees} from '../src/row-plan.js'
import {places,mapStops,nearestPlace,placeById} from '../src/places.js'
import {positions} from '../src/paper-map.js'
import {high,groundAt} from '../src/district.js'
import {free,canCross,route} from '../src/navigation.js'
import {leafField,seatHeight} from '../src/leaf-wind.js'
import {normalize,initialState} from '../src/state.js'
import {turn,dist} from '../src/math.js'
import {caption} from '../src/prints.js'
import study from '../src/study.json' with {type:'json'}

const tips=[[209,246],[312,255],[364,259],[394,261],[414,263],[430,263.8],[442,264.5],[451,265],[459,265.4],[465,266],[471,266.1],[475,266.4]]
test('Twelve visible corners and three roof points keep their source alignment in both orientations',()=>{
  const {towerDepth,turn:yaw,bay,end,towerX,towerZ,towerH,towerWidth}=study.zhishan.dim
  const origin=[HALL[0]-bay*5.5-end+towerX,HALL[1],HALL[2]+towerZ]
  const lip=.235
  for(const [w,h]of [[500,333],[390,844],[320,568],[568,320],[844,390],[1366,768]]){
    const cam=new PerspectiveCamera(55,w/h,.055,740),scale=Math.min(w/500,h/333)
    setPlate(cam,SHOTS.row,w,h)
    const compare=(pos,u,v,tol)=>{
      const p=new Vector3(...pos).project(cam)
      assert.ok(p.z>0&&p.z<1)
      const gap=Math.hypot(250+p.x*w*.5/scale-u,166.5-p.y*h*.5/scale-v)
      assert.ok(gap<=tol,[w,h,u,v,gap].join('/'))
    }
    for(const [i,[u,v]]of tips.entries()){
      compare([groves[i].x+plot.thick/2,high+plot.tall,plot.rim],u,v,2.03)
    }
    for(const [x,z,u,v]of [[towerWidth+lip,-towerDepth-lip,165,54],[-lip,-towerDepth-lip,188.5,39.4],[-lip,lip,235,46.2]]){
      compare(turn([x,towerH,z],yaw,origin),u,v,3.44)
    }
  }
})
test('The row occupies the old seat strip, with a walkable approach and no new stamp',()=>{
  assert.equal(groves.length,plot.number)
  assert.equal(groves.length,14)
  assert.equal(places.length,14)
  assert.equal(mapStops.length,16)
  assert.deepEqual(Object.keys(positions).sort(),mapStops.map(p=>p.id).sort())
  assert.equal(nearestPlace(rowStop,true),rowStop)
  assert.ok(!Object.hasOwn(placeById,'row'))
  const {start,dest}=fromPhoto('row')
  assert.equal(dest,rowStop)
  assert.equal(nearestPlace(start,true),null)
  assert.ok(canCross(start,dest))
  assert.ok(dist(start,dest)>20)
  assert.ok(!besideTrees(placeById.gallery.x,placeById.gallery.z))
  for(const {x,z}of groves){
    assert.equal(nearestPlace({x,z:rowStop.z},true),rowStop)
    assert.equal(groundAt(x,rowStop.z),high)
    for(const dx of [-.691,.691])for(const dz of [-.703,.627])assert.ok(!free(x+dx,z+dz,0))
  }
  for(const x of fieldLampXs)assert.ok(!free(x,railZ,0))
  for(const site of [...mapStops,start]){
    for(const [a,b]of [[site,rowStop],[rowStop,site]]){
      const path=route(a,b)
      assert.ok(path?.length)
      let last=a
      for(const next of path){
        assert.ok(canCross(last,next))
        last=next
      }
      assert.ok(dist(last,b)<1e-6)
    }
  }
})
test('The old leaf colour travels in its original journal field, regardless of the side visit',()=>{
  const last={x:rowStop.x,z:rowStop.z,yaw:rowStop.yaw}
  for(const leaf of ['green','gold','umber']){
    const progress={...initialState(),stamps:['avenue'],visited:['avenue'],wishes:{avenue:leaf},last}
    assert.deepEqual(normalize(progress),progress)
    assert.deepEqual(normalize({...progress,stamps:['avenue','row','avenue']}),progress)
  }
  assert.match(caption('row').tag,/临时布景/)
  assert.equal(stepPhoto(stepPhoto('row',1),-1),'row')
  assert.equal(normalize({sky:SHOTS.row.sky}).sky,initialState().sky)
})
test('The daily path and the blue print exhibition alternate without recreating trees or moving beds',()=>{
  for(const low of [false,true]){
    const palette={low,isMetric:()=>false,illustration:name=>name,get:()=>({map:{}})}
    const world=new Group(),b=new Batch('root',world,palette)
    const row=buildPlanes(b)
    const avenue=world.getObjectByName('梧桐大道 · 场边')
    const prints=world.getObjectByName('蓝色展牌'),fallen=world.getObjectByName('梧桐大道 · 落叶')
    assert.ok(prints&&fallen&&avenue)
    assert.equal(prints.parent,avenue)
    assert.equal(world.getObjectByName('远山 · 粉墙').parent,prints)
    const core=b.children[0].sheets.get('梧桐 · 斑驳的树皮')
    assert.ok(core.quads>480)
    assert.ok(core.p.every(Number.isFinite)&&core.n.every(Number.isFinite)&&core.uv.every(Number.isFinite))
    const count=core.quads
    for(const next of [false,true,true,false,true,false]){
      const visible=row.active
      assert.equal(row.display(next),next!==visible)
      assert.equal(row.active,next)
      assert.equal(fallen.visible,!next)
      assert.equal(prints.visible,next)
      assert.ok(avenue.visible)
      assert.equal(count,core.quads)
    }
  }
})
test('Footsteps on the level stone strip lift leaves and let them settle before the next visit',()=>{
  for(const rate of [14,24,60,90]){
    const area=leafField('row')
    assert.equal(area.foliage.length,130)
    const origin=rowLocal(rowStop)
    assert.deepEqual(origin,{u:0,v:0})
    area.step(0,origin)
    for(const leaf of area.foliage){
      const x=rowStop.x-leaf.v,z=rowStop.z+leaf.u
      assert.ok(free(x,z))
      assert.ok(Math.abs(seatHeight(leaf.u,leaf.v,'row')-groundAt(x,z)-.034)<1e-6)
    }
    for(let i=1;i<=rate*3;i++)area.step(1/rate,rowLocal({x:rowStop.x+i*2.31/rate,z:rowStop.z}))
    assert.ok(area.taps>=6)
    const taps=area.taps
    for(let i=0;i<6*rate;i++)area.step(1/rate,{u:0,v:-6.93})
    assert.equal(area.taps,taps)
    assert.ok(area.foliage.every(l=>l.drop||(!l.air&&l.h===0)))
  }
})
