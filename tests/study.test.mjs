import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {ShapeUtils} from 'three'
import {outline} from '../src/plaza-script.js'
import {porchSigns,porchLetters} from '../src/study-script.js'
import {porch,soffit,upperBeam} from '../src/study-stone.js'
import {classroom,studyWalls} from '../src/schoolrooms-plan.js'
import {tendrils,trellis} from '../src/study-garden.js'
import {toCampus} from '../src/district.js'
import {free} from '../src/navigation.js'
import {cross,sub} from '../src/math.js'

test('The name on the porch has closed strokes with positive areas',()=>{
  assert.equal(porchSigns.map(s=>s.name).join(''),'知行楼')
  assert.deepEqual(porchSigns.map(s=>s.ink.length),[8,6,13])
  let faces=0,edges=0
  const front=[]
  for(const {x,y,w,h,ink}of porchSigns){
    const edge=classroom.dim
    for(const stroke of ink){
      const path=outline(stroke,w,h)
      assert.ok(path.length>=3)
      const triangles=ShapeUtils.triangulateShape(path,[])
      assert.equal(triangles.length,path.length-2)
      let sum=0
      for(const t of triangles){
        const area=ShapeUtils.area(t.map(i=>path[i]))
        assert.ok(area>1e-9)
        sum+=area
        faces++
      }
      assert.ok(Math.abs(sum-ShapeUtils.area(path))<1e-8)
      for(const pt of path){
        assert.ok(Math.abs(pt.y+y-edge.sign)<edge.h-.035)
        assert.ok(Math.abs(pt.x+x)<2.251)
      }
      edges+=path.length
    }
  }
  const sides=[]
  porchLetters({quad(a,b,c,d,color,material,uv,normal){
    if(normal){
      assert.deepEqual(normal,[0,0,1])
      assert.ok(a[2]>.026&&a[2]<.071)
      assert.equal(c,d)
      front.push(a)
    }else{
      assert.ok(a[2]<d[2]&&b[2]<c[2])
      assert.ok(Math.hypot(...sub(a,b))>.00001)
      sides.push(a)
    }
  }})
  assert.equal(front.length,faces)
  assert.equal(sides.length,edges)
})

const inWall=(x,y,z)=>studyWalls.some(([l,r,f,k,h])=>{
  const u=classroom.u-z,v=classroom.v+x
  return u>=l&&u<=r&&v>=f&&v<=k&&y<=h
})
function builder(){
  const boxes=[],beams=[],panels=[],leaves=[]
  return {
    palette:{low:false},boxes,beams,panels,leaves,
    box(...args){boxes.push(args)},
    panel(...args){panels.push(args)},
    beam(...args){beams.push(args)},
    quad(a,b,c,d){leaves.push([a,b,c,d])},
    orb(){},tube(){},contact(){}
  }
}
test('Slabs cover both edges and have a separate pitch on the underside',()=>{
  const b=builder(),d=classroom.dim
  porch(b,d);upperBeam(b,d)
  const y0=d.sign-d.h-d.lower
  const strips=b.boxes.filter(([,y,z])=>Math.abs(y-y0-.006)<.0001&&z===-soffit.depth/2)
  assert.ok(strips.length>45)
  for(const [j,[x,y,z,w,h,l]]of strips.entries()){
    assert.ok(w>0&&w<soffit.step)
    if(j){
      const [X,,,W]=strips[j-1]
      assert.ok(Math.abs(x-X-(w+W)*.5-.013)<1e-7)
    }
  }
  assert.ok(strips[0][0]<-13.9&&strips.at(-1)[0]>13.9)
  for(const [x,y,z,w,h,l]of b.boxes){
    assert.ok([x,y,z,w,h,l].every(Number.isFinite))
    assert.ok(Math.min(w,h,l)>0)
    if(y-h/2<2.14){
      for(const v of [-1,1])for(const u of [-1,1])assert.ok(inWall(x+v*w/2,1.61,z+u*l/2))
    }
  }
  assert.ok(b.beams.length>=12)
  for(const [a,c,w,h]of b.beams){
    assert.ok(c[0]>a[0]&&a[1]>d.sign+d.h&&Math.min(w,h)>0)
  }
})

test('The planter, posts and projecting beams fit the reserved footprint',()=>{
  for(const low of [true,false]){
    const b=builder()
    b.palette.low=low
    trellis(b)
    assert.ok(b.boxes.length>45)
    for(const [x,y,z,w,h,l]of b.boxes){
      assert.ok(Math.min(w,h,l)>0)
      for(const s of [-1,1])for(const t of [-1,1]){
        const X=x+w*s/2,Z=z+l*t/2
        assert.ok(inWall(X,y+h/2,Z))
        const q=toCampus(classroom.u-Z,classroom.v+X)
        assert.ok(!free(q.x,q.z))
      }
    }
  }
})
test('Folded leaves overhanging the open path stay above player height and are deterministic',()=>{
  const a=builder(),b=builder()
  tendrils(a);tendrils(b)
  assert.deepEqual(a.leaves,b.leaves)
  assert.ok(a.leaves.length>180)
  for(const p of a.leaves){
    assert.ok(p.every(q=>q.every(Number.isFinite)&&q[1]>2.33))
    const [s,t,u,v]=p
    assert.ok(Math.hypot(...cross(sub(t,s),sub(u,s)))>1e-7)
    assert.ok(Math.hypot(...cross(sub(u,s),sub(v,s)))>1e-7)
  }
})
