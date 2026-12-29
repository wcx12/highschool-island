import test from 'node:test'
import assert from 'node:assert/strict'
import {Matrix3,PerspectiveCamera,ShapeUtils,Vector3} from 'three'
import {MURAL,SHOTS,setPlate} from '../src/plan.js'
import {yardVector} from '../src/district.js'
import {outline,wallScript,polishedLetters} from '../src/plaza-script.js'
import {pavingTransform} from '../src/plaza-light.js'
import {fromPhoto} from '../src/after-photo.js'
import {pruned} from '../src/plaza-garden.js'
import {windowsAtWall} from '../src/plaza-view.js'
import {free,canCross} from '../src/navigation.js'
import {placeById} from '../src/places.js'
import study from '../src/plaza.json' with {type:'json'}

const shot=SHOTS.motto
function eye(width=999,height=666){
  const camera=new PerspectiveCamera(46,width/height,.055,740)
  setPlate(camera,shot,width,height)
  return camera
}
test('The raised lettering has solid faces, distinct strokes and readable spacing',()=>{
  const p=study.dim
  assert.equal(wallScript.map(l=>l.name).join(''),placeById.motto.stamp)
  let faces=0
  for(const [i,item] of wallScript.entries()){
    for(const path of item.ink){
      const c=outline(path,item.w,item.h)
      assert.ok(ShapeUtils.area(c)>.001&&c.length>=3)
      const triangles=ShapeUtils.triangulateShape(c,[])
      assert.equal(triangles.length,c.length-2)
      let sum=0
      for(const tri of triangles){
        const a=ShapeUtils.area(tri.map(k=>c[k]))
        assert.ok(a>0)
        sum+=a
      }
      assert.ok(Math.abs(sum-ShapeUtils.area(c))<1e-6)
      for(const {x,y} of c){
        assert.ok(Math.abs(x+item.dx)<p.spacing/2-.036)
        assert.ok(Math.abs(y+item.dy)<(p.height-p.tier)*.5-.076)
      }
      faces+=triangles.length
    }
    assert.ok(i<4)
  }
  let visible=0,base=0,side=0
  const count={quad(a,b,c,d,ink,mat){
    if(!mat)base++
    else if(a[2]>.1)visible++
    else side++
    assert.ok([...a,...b,...c,...d].every(Number.isFinite))
  }}
  polishedLetters(count,p,2.8)
  assert.equal(visible,faces)
  assert.equal(base,faces)
  assert.ok(side>faces)
})
test('Reprojected glints follow a real vertical wall and a horizontal paving plane',()=>{
  for(const [w,h] of [[999,666],[320,568],[1440,730],[740,390]]){
    const camera=eye(w,h),ray=pavingTransform(camera,shot,new Matrix3())
    for(const x of [-5.06,-2.8,.54,3.01,4.13]){
      const solid=new Vector3(...yardVector(MURAL[0]+x,2.83,MURAL[2]))
      const mirror=solid.clone()
      mirror.y*=-1
      mirror.project(camera)
      const point=new Vector3(mirror.x,mirror.y,1).applyMatrix3(ray)
      const source=solid.clone().project(camera)
      assert.ok(Math.abs(source.x-point.x/point.z)*w<.001)
      assert.ok(Math.abs(source.y-point.y/point.z)*h<.001)
    }
  }
})
test('Twigs and trees stay behind the inscription, adjacent to the playable walk',()=>{
  const {start,dest}=fromPhoto('motto')
  assert.ok(free(start.x,start.z))
  assert.ok(free(dest.x,dest.z))
  assert.ok(canCross(start,dest))
  assert.equal(pruned.length,5)
  for(const [x,z] of pruned){
    assert.ok(z<0)
    const [X,,Z]=yardVector(MURAL[0]+x,0,MURAL[2]+z)
    assert.ok(!free(X,Z))
  }
})
test('Window outlines remain on opposite sides of the bright gap in the low view',()=>{
  assert.equal(shot.sky,'plaza')
  const camera=eye()
  const samples=windowsAtWall.map(p=>{
    const v=new Vector3(...yardVector(MURAL[0]+p.x,p.band,MURAL[2]+p.z)).project(camera)
    return [(1+v.x)*999/2,(1-v.y)*666/2]
  })
  const [[u1,v1],[u2,v2]]=samples
  assert.ok(u1>337&&u1<385&&Math.abs(v1-226)<4)
  assert.ok(u2>658&&u2<712&&Math.abs(v2-155)<4)
  assert.equal(SHOTS.gate.sky,'gate')
})
