import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {ShapeUtils} from 'three'
import {outline} from '../src/plaza-script.js'
import {albumLetters,oldSigns} from '../src/study-script.js'
import {heritage} from '../src/album-stone.js'
import {frameTree,treePit} from '../src/album-garden.js'
import {album,modelStand,modelView,albumStems,albumEdge,albumOrchard,albumFrame} from '../src/schoolrooms-plan.js'
import {free,canCross,route,playerRadius} from '../src/navigation.js'
import {modelStop,placeById,nearestPlace,mapStops,places} from '../src/places.js'
import {cross,dist,sub} from '../src/math.js'
import {entranceStop,grade,groundAt,toYard} from '../src/district.js'
import {currentLayout} from '../src/old-pose.js'
import {normalize,createSave,initialState} from '../src/state.js'

const ground=x=>grade(album.v+x)-album.h
const tri=(a,b,c)=>Math.hypot(...cross(sub(b,a),sub(c,a)))

test('All 22 strokes on the vertical name turn into closed outlines and raised edges',()=>{
  assert.equal(oldSigns.map(d=>d.name).join(''),'正心楼')
  assert.deepEqual(oldSigns.map(d=>d.ink.length),[5,4,13])
  let faces=0,sides=0
  let upper=Infinity
  for(const {w,h,y,ink}of oldSigns){
    assert.ok(y+h/2<upper)
    upper=y-h/2
    for(const path of ink){
      const pts=outline(path,w,h)
      const mesh=ShapeUtils.triangulateShape(pts,[])
      assert.equal(mesh.length,pts.length-2)
      let area=0
      for(const t of mesh){
        const a=ShapeUtils.area(t.map(i=>pts[i]))
        assert.ok(a>1e-9)
        area+=a
      }
      assert.ok(Math.abs(area-ShapeUtils.area(pts))<1e-8)
      faces+=mesh.length
      sides+=pts.length
    }
  }
  albumLetters({quad(a,b,c,d){
    assert.ok(tri(a,b,c)>1e-9)
    if(c===d){assert.ok(c[2]>.03&&c[2]<.1);faces--}
    else{assert.ok(tri(a,c,d)>1e-9&&d[2]>a[2]);sides--}
  }})
  assert.equal(faces,0)
  assert.equal(sides,0)
})

test('The ledges and exposed surfaces stay above the table and within its footprint',()=>{
  const {u,v,scale,h}=modelStand
  let points=0
  const ledges=[]
  const check=([x,y,z])=>{
    assert.ok([x,y,z].every(Number.isFinite))
    const U=u-z*scale,V=v+x*scale,H=h+y*scale
    assert.ok(Math.abs(U-9.34)<1.542&&Math.abs(V+80.93)<2.362)
    assert.ok(H>=h&&H<4.35+3.91)
    points++
  }
  for(const low of [false,true]){
    heritage({
      palette:{low},beam(a,b){check(a);check(b)},orb(x,y,z){check([x,y,z])},
      tube(a,b){check(a);check(b)},post(x,z,y){check([x,y,z])},
      box(x,y,z,w,h,d){
        assert.ok(Math.min(w,h,d)>0)
        for(const s of [-1,1])for(const t of [-1,1])for(const f of [-1,1]){
          check([x+s*w/2,y+t*h/2,z+f*d/2])
        }
        if(w>4.96&&w<5.2&&h===.112&&z>0)ledges.push(y)
      },
      panel(x,y,z){check([x,y,z])},
      quad(a,b,c,d){for(const p of [a,b,c,d])check(p)}
    },album.dim)
    assert.equal(ledges.length,2)
    assert.ok(ledges[0]>13&&ledges[1]>9)
    ledges.length=0
  }
  assert.ok(points>5000)
})

test('The garden tree has folded silhouettes above head height, and flush tree pits',()=>{
  for(const low of [true,false]){
    let faces=0
    frameTree({
      palette:{low},tube(){},orb(){},contact(){},
      quad(a,b,c,d,ink,kind){
        if(kind!=='both')return
        for(const [x,y,z]of [a,b,c,d]){
          assert.ok([x,y,z].every(Number.isFinite))
          assert.ok(y-ground(x)>2.54)
        }
        if(a!==b)assert.ok(tri(a,b,c)>.00001)
        if(c!==d)assert.ok(tri(a,c,d)>.00001)
        faces++
      }
    },...albumFrame,ground(albumFrame[0]))
    assert.ok(faces>2460)
  }
  for(const [x,z]of [...albumEdge,...albumOrchard,albumFrame]){
    const p=entranceStop(album.u-z,album.v+x)
    assert.ok(!free(p.x,p.z,0))
    treePit({tube(){},quad(...args){
      for(const [u,h,v]of args.slice(0,4)){
        assert.ok(h-ground(u)>.03&&h-ground(u)<.052)
        assert.ok(Math.hypot(u-x,v-z)<.6)
      }
    }},x,z,ground)
  }
})

test('Restore old positions around the exposed trunks without losing their bearing or journal',()=>{
  for(const [u,v,r]of albumStems){
    const center=entranceStop(u,v,.573)
    assert.ok(!free(center.x,center.z,0))
    for(let j=0;j<=18;j++)for(let i=0;i<24;i++){
      const a=Math.PI*i/12,t=(playerRadius+r)*j/18.01
      const last={...center,x:center.x+t*Math.cos(a),z:center.z+t*Math.sin(a)}
      const data={...initialState(),stamps:['album'],visited:['album'],layout:currentLayout,last}
      const valid=normalize(data)
      const q=valid.last
      assert.ok(q&&free(q.x,q.z))
      assert.equal(q.yaw,last.yaw)
      assert.ok(dist(q,last)<=.751)
      assert.ok(Math.abs(groundAt(q.x,q.z)-groundAt(last.x,last.z))<.13)
      assert.deepEqual(valid.stamps,['album'])
      if(i%5===0&&j%8===0)assert.ok(route(q,placeById.album))
    }
    const s=createSave(()=>({getItem:()=>JSON.stringify({...initialState(),layout:currentLayout,last:center})}))
    assert.equal(s.status,'ok')
    assert.ok(free(s.state.last.x,s.state.last.z))
  }
})
test('The second view lines up with the lens on the tabletop and reuses the existing entry',()=>{
  const front=placeById.album,side=modelStop
  for(const list of [mapStops,places])assert.deepEqual(list.filter(p=>p.id===side.id),[front])
  assert.equal(side.photo,front.photo)
  assert.equal(nearestPlace(front,true),front)
  assert.equal(nearestPlace(side,true),side)
  assert.equal(nearestPlace(side),front)
  const {u,v}=toYard(side.x,side.z)
  assert.ok(Math.abs((modelStand.u-u)/modelStand.scale-album.camera.z)<1e-6)
  assert.ok(Math.abs((v-modelStand.v)/modelStand.scale-album.camera.x)<1e-6)
  assert.equal(modelView.yaw,side.yaw)
  assert.ok(canCross(front,side)&&canCross(side,front))
  for(const p of [front,side]){
    assert.ok(free(p.x,p.z))
    assert.equal(route(p,p===front?side:front).length,1)
  }
})
