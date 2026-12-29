import test from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,ShapeUtils,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {SHOTS,setPlate} from '../src/plan.js'
import {yardVector} from '../src/district.js'
import {buildGate} from '../src/gate.js'
import {gateScript} from '../src/gate-script.js'
import {outline} from '../src/plaza-script.js'

const fake={isMetric:()=>false,illustration:id=>id}
const gate=buildGate(new Batch('yard',new Group(),fake))
const faces=gate.sheets.get('raised')
const near=(a,b,tol)=>assert.ok(Math.abs(a-b)<tol,a+' versus '+b)
const sampler={
  gate:[[400,189,428,210],[459,189,484,211],[519,188,546,210],[579,185,609,206]],
  reverse:[[283,183,298,199],[322,175,339,190],[364,169,383,183],[413,164,434,180]]
}

test('The four hand-drawn letters have closed, non-degenerate faces without a local font',()=>{
  assert.equal(gateScript.map(g=>g.name).join(''),'巴蜀中学')
  let triangles=0
  for(const {ink,w,h} of gateScript){
    for(const stroke of ink){
      const p=outline(stroke,w,h)
      const expected=ShapeUtils.area(p)
      assert.ok(expected>.0008)
      const mesh=ShapeUtils.triangulateShape(p,[])
      assert.equal(mesh.length,p.length-2)
      let area=0
      for(const tri of mesh){
        const a=ShapeUtils.area(tri.map(i=>p[i]))
        assert.ok(a>0)
        area+=a
      }
      near(area,expected,1e-9)
      triangles+=mesh.length
    }
  }
  assert.ok(triangles>300&&triangles<680)
  assert.ok(faces.n.every(Number.isFinite))
  assert.ok(faces.quads>triangles*4&&faces.quads<3700)
})

// Bounding boxes are in source-image pixels. These constrain only the visible
// face of each letter, without the thin rim, side walls or cast shadow.
for(const [key,boxes] of Object.entries(sampler)){
  test('Letter faces are legible in order in '+key+' on wide and narrow screens',()=>{
    const shot=SHOTS[key],{width:W,height:H}=shot.camera
    const sign=key==='gate'?1:-1
    for(const [w,h] of [[W,H],[390,844],[844,390],[1440,900]]){
      const cam=new PerspectiveCamera(46,w/h,.055,740)
      setPlate(cam,shot,w,h)
      const zoom=Math.min(w/W,h/H)
      const groups=boxes.map(()=>[])
      for(let i=0;i<faces.p.length;i+=12){
        const {p,n}=faces
        if((p[i+2]+1.8)*sign<=0)continue
        // Front triangles repeat the last vertex. The rim and sides are quads.
        if(p[i+6]!==p[i+9]||p[i+7]!==p[i+10]||p[i+8]!==p[i+11])continue
        assert.ok(n[i+2]*sign>.83)
        const index=Math.round((p[i]*sign-.06)/2.16+1.5)
        for(let j=i;j<i+9;j+=3){
          const point=new Vector3(...yardVector(...p.slice(j,j+3))).project(cam)
          assert.ok(point.z>0&&point.z<1)
          const u=point.x*w/(2*zoom)+W/2,v=H/2-point.y*h/(2*zoom)
          groups[index].push([u,v])
        }
      }
      for(const [i,group] of groups.entries()){
        assert.ok(group.length>60)
        const x=group.map(p=>p[0]),y=group.map(p=>p[1])
        const limits=[Math.min(...x),Math.min(...y),Math.max(...x),Math.max(...y)]
        limits.forEach((v,j)=>near(v,boxes[i][j]+(j>=2?1:0),1.85))
      }
    }
  })
}
