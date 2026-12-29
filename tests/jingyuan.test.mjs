import {test} from 'node:test'
import assert from 'node:assert/strict'
import {ShapeUtils,PerspectiveCamera,Vector3} from 'three'
import {SHOTS,setPlate} from '../src/plan.js'
import fit from '../src/jingyuan.json' with {type:'json'}
import {outline} from '../src/plaza-script.js'
import {courtSigns,courtName} from '../src/jingyuan-script.js'
import {inAutumn} from '../src/jingyuan-autumn.js'
import {courtWalls,courtStems,yiLift} from '../src/jingyuan-plan.js'
import {free,obstructed,followDistance,route,canCross} from '../src/navigation.js'
import {fromPhoto} from '../src/after-photo.js'
import {groundAt} from '../src/district.js'

test('An adjusted centre clears a branch while the Yi stone frames keep their old registration',()=>{
  const {base,camera}=SHOTS.yi
  const old={...camera,x:-fit.yi.camera.x,y:fit.yi.camera.y,cx:fit.yi.camera.cx}
  const plate=new PerspectiveCamera(55,1,.055,740)
  function project(view,x,y,z){
    const {width:w,height:h}=camera
    setPlate(plate,{...SHOTS.yi,camera:view},w,h)
    const v=new Vector3(...base).add(new Vector3(-x,y,-z)).project(plate)
    return [(1+v.x)*w/2,(1-v.y)*h/2]
  }
  for(const x of [-22,-6,6,22])for(const y of [0,25]){
    const [r,s]=project(old,x,y,0)
    const [u,v]=project(camera,x,y+yiLift,0)
    assert.ok(Math.hypot(r-u,s-v)<.08)
  }
  const foot=project(camera,-4.75,0,7.44)
  assert.ok(Math.abs(foot[1]-416)<.5)
  assert.ok(Math.abs(foot[0]-244)<1)
})

test('Jingyuan has legible horizontal and vertical names built without a font',()=>{
  for(const [key,label] of [['jia','静远楼甲'],['yi','静远楼乙']]){
    const marks=courtSigns[key]
    assert.equal(marks.map(m=>m.name).join(''),label)
    assert.deepEqual(marks.map(m=>m.ink.length),[14,7,13,key==='jia'?5:1])
    assert.ok(marks[3].w<marks[0].w*.575)
    const faces=[]
    courtName({quad:(...v)=>faces.push(v)},key)
    let triangles=0
    for(const [j,{x,y,w,h,ink}]of marks.entries()){
      if(j){
        const prev=marks[j-1]
        if(key==='jia')assert.ok(y+h/2<prev.y-prev.h/2&&Math.abs(x-prev.x)<.101)
        else assert.ok(x-w/2>prev.x+prev.w/2&&Math.abs(y-prev.y)<.091)
      }
      for(const stroke of ink){
        const path=outline(stroke,w,h)
        const tris=ShapeUtils.triangulateShape(path,[])
        assert.equal(tris.length,path.length-2)
        const area=ShapeUtils.area(path)
        const built=tris.reduce((sum,tri)=>sum+ShapeUtils.area(tri.map(v=>path[v])),0)
        assert.ok(area>0&&Math.abs(area-built)<1e-8)
        triangles+=tris.length
      }
    }
    assert.equal(faces.filter(([, ,c,d])=>c===d).length,triangles)
    assert.ok(faces.every(face=>face.slice(0,4).every(v=>v.every(Number.isFinite))))
  }
})

test('Economy geometry shares every branch, stalk, blade base and tip, without collapsed end faces',()=>{
  function foliage(low){
    const branches=[],tips=[],roots=[]
    let triangles=0
    const b={palette:{low},tube:(...p)=>branches.push(p),quad:(a,c,d,e,col,mat,uv,n)=>{
      assert.ok([a,c,d,e,n].every(p=>p.every(Number.isFinite)))
      assert.ok(Math.abs(Math.hypot(...n)-1)<1e-6)
      if(a===c)roots.push(a)
      if(d===e)tips.push(d)
      triangles+=(a===c?0:1)+(d===e?0:1)
    }}
    inAutumn(b)
    // Each half starts at the stalk. A third thin face starts the midrib.
    const blades=roots.filter((p,i)=>!(i%(low?2:3)))
    return {branches,tips,blades,triangles}
  }
  const a=foliage(false),b=foliage(true)
  assert.ok(a.branches.length>=240&&a.blades.length>400)
  assert.equal(a.tips.length,2*a.blades.length)
  assert.ok(b.triangles<a.triangles*.47)
  for(const key of ['branches','tips','blades'])assert.deepEqual(b[key],a[key])
})

test('Trunks block the camera above planters while preserving the same walkable space',()=>{
  for(const [x,z,r,h]of courtStems){
    assert.ok(courtWalls.some(([l,m,n,f])=>l<=x-r&&x+r<=m&&n<=z-r&&z+r<=f))
    assert.equal(free(x,z),false)
    assert.ok(obstructed(x,z,.025,1.7))
    assert.ok(h>=3.8)
    const start={x,z:z-2.16}
    assert.ok(followDistance(start,groundAt(x,z)+1.7,0,0,1,3.1)<2.16)
  }
  for(const k of ['jia','yi']){
    const {start,dest}=fromPhoto(k)
    const points=route(start,dest)
    assert.ok(free(start.x,start.z)&&free(dest.x,dest.z)&&points.length)
    let prev=start
    for(const step of points){
      assert.ok(canCross(prev,step));prev=step
    }
    assert.ok(Math.hypot(prev.x-dest.x,prev.z-dest.z)<.05)
  }
})
