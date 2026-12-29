import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,ShapeUtils,PerspectiveCamera,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {porch,shelves} from '../src/library-plan.js'
import {libraryExterior} from '../src/library.js'
import {bookScript,autumnScript} from '../src/library-script.js'
import {bayUV,tilt} from '../src/library-glass.js'
import {outline} from '../src/plaza-script.js'
import {SHOTS,setPlate} from '../src/plan.js'
import {high,toCampus,yardVector} from '../src/district.js'
import {free} from '../src/navigation.js'
import {meshQuery} from '../scripts/geometry-rays.mjs'

test('the two nameplates use closed relief strokes with consistently wound front faces',()=>{
  for(const [script,name,n] of [[bookScript,'圖書館',49],[autumnScript,'图书馆',25]]){
    assert.equal(script.map(s=>s.name).join(''),name)
    assert.equal(script.flatMap(s=>s.ink).length,n)
    for(const {ink,w,h} of script)for(const path of ink){
      const p=outline(path,w,h)
      const faces=ShapeUtils.triangulateShape(p,[])
      const areas=faces.map(t=>ShapeUtils.area(t.map(i=>p[i])))
      assert.equal(faces.length,p.length-2)
      assert.ok(areas.every(area=>area>0))
      assert.ok(Math.abs(areas.reduce((a,b)=>a+b,0)-ShapeUtils.area(p))<1e-12)
    }
  }
})

test('five lights and three characters share the same portico in the two photographic frames',()=>{
  const views=[
    ['bookSide',autumnScript,.06,[[237,279],[281,281],[319,284],[352,287],[381,288]],[[301,211],[322,217],[340,222]]],
    ['bookFront',bookScript,.11,[[112,296],[233,296],[351,296],[469,296],[588,296]],[[285,175],[351,175],[421,175]]]
  ]
  for(const [key,script,depth,lights,letters] of views){
    const shot=SHOTS[key],{width,height}=shot.camera,camera=new PerspectiveCamera(55,1,.055,740)
    setPlate(camera,shot,width,height)
    function match(x,y,z,[u,v]){
      const q=new Vector3(...yardVector(porch.u+z,high+y,porch.v-x)).project(camera)
      const delta=Math.hypot(width*(1+q.x)/2-u,height*(1-q.y)/2-v)
      assert.ok(q.z>0&&q.z<1&&delta<3,key+' '+[u,v]+' distance '+delta)
    }
    lights.forEach((p,i)=>match((i-2)*shelves.axis,shelves.lamp,.21,p))
    letters.forEach((p,i)=>match(script[i].x,script[i].y,shelves.hang+depth,p))
  }
})

test('all 30 window bays have distinct padded glass cells and two separate lighting variants',()=>{
  const cells=new Set(),angles=new Set()
  for(let j=-1;j<4;j++)for(let i=-3;i<3;i++){
    const [l,b,r,t0,r0,t,l0,t1]=bayUV(i,j)
    assert.ok(l>0&&r>l&&r<1&&b>0&&t>b&&t<.5)
    assert.deepEqual([t0,r0,l0,t1],[b,r,l,t])
    const id=u=>Math.floor(u*6),row=v=>Math.floor(v*10)
    assert.deepEqual([id(l),id(r),row(b),row(t),row(t+.5)],[i+3,i+3,j+1,j+1,j+6])
    cells.add([id(l),row(b)].join(','))
    if(j===-1)continue
    for(const side of [-1,1])angles.add(tilt(i,j,side))
  }
  assert.equal(cells.size,30)
  assert.deepEqual([...angles].sort((a,b)=>a-b),[0,.49,.84,1.166])
})

for(const low of [false,true])test('library details stay out of walkable space in '+(low?'saving':'full')+' geometry',()=>{
  const b=new Batch('library',new Group(),{isMetric:()=>false,low})
  const name=libraryExterior(b)
  const names=b.children.filter(c=>c.name.startsWith('馆名 · '))
  assert.equal(names.length,2)
  const visible=()=>names.filter(child=>child.group.visible).map(c=>c.name)
  const initial=visible()
  assert.deepEqual(initial,['馆名 · 圖書館'])
  assert.equal(name(),false)
  assert.equal(name(true),true)
  assert.equal(name(true),false)
  assert.deepEqual(visible(),['馆名 · 图书馆'])
  assert.equal(name(),true)
  assert.deepEqual(visible(),initial)
  // Reflected lamplight, leaves and translucent contact shadows do not block motion.
  const solid=id=>id!=='book-wash'&&!id.startsWith('contact')&&!id.startsWith('spray')
  const clear=(x,z)=>{
    const p=toCampus(porch.u+z,porch.v-x)
    return free(p.x,p.z)
  }
  for(const [id,{p}] of b.sheets)if(solid(id)){
    for(let i=0;i<p.length;i+=3)if(p[i+1]>.075&&p[i+1]<2.065){
      assert.ok(!clear(p[i],p[i+2]),id+' point in a walkable cell')
    }
  }
  const q=meshQuery(b,{filter:solid})
  let rays=0
  for(let i=-245;i<=220;i++)for(let k=-184;k<=167;k++){
    const x=i/10,z=k/10
    if(!clear(x,z))continue
    rays++
    assert.ok(!q.first([x,.07,z],[x,2.06,z]),'collision near '+x+','+z)
  }
  assert.ok(rays>56000)
})
