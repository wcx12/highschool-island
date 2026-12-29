import {test} from 'node:test'
import assert from 'node:assert/strict'
import {Group,PerspectiveCamera,Raycaster,MeshLambertMaterial,Texture,ShaderLib,NoBlending,NormalBlending,Plane,Vector3} from 'three'
import {TRACK,outer,trackPin,lapLength,goals,onLane} from '../src/oval.js'
import {free,canCross} from '../src/navigation.js'
import {athletics} from '../src/athletics.js'
import {strips} from '../src/track-paint.js'
import {Batch} from '../src/mesh.js'
import {Palette} from '../src/paint.js'
import {SHOTS,setPlate} from '../src/plan.js'
import {fromPhoto} from '../src/after-photo.js'
import {behindGrove} from '../src/field-garden.js'

// A few public outdoor paint strokes, in the original image pixels.
// 8994 (straight), 9002 first image (turn). Nulls are skipped occlusions.
// These are checks on composition, never real-world lengths or locations.
const strokes={
  straight:[
    [181,82,94,106,118,130,143],
    [190,62,83,103,124,145,165],
    [204,31,65,99,135,171,210],
    [210,18,58,100,145,191,238],
    [221,null,52,110,171,234,301],
    [227,null,51,117,188,261,337],
    [244,null,52,144,244,349,468],
    [267,null,63,191,null,null,null],
    [275,null,68,208,null,null,null],
    [280,null,73,null,null,null,null]
  ],
  curve:[
    [262,283,308,335,null,387,null],
    [269,298,329,360,392,423,null],
    [280,308,349,389,429,468,null],
    [290,311,359,408,456,null,null],
    [300,310,366,423,480,null,null],
    [310,305,371,436,null,null,null],
    [323,297,375,452,null,null,null],
    [332,291,376,461,null,null,null]
  ]
}
function lens(key,w,h){
  const camera=new PerspectiveCamera(55,1,.055,740)
  const plate=SHOTS[key]
  w??=plate.camera.width
  h??=plate.camera.height
  setPlate(camera,plate,w,h)
  const ray=new Raycaster(),ground=new Plane(new Vector3(0,1,0),-TRACK.y)
  return {
    point(u,v){
      ray.setFromCamera({x:2*u/w-1,y:1-2*v/h},camera)
      return ray.ray.intersectPlane(ground,new Vector3())
    },
    pixel(x,y,z){
      const v=new Vector3(x,y,z).project(camera)
      return [(1+v.x)*w/2,(1-v.y)*h/2]
    }
  }
}
for(const key of ['curve','straight'])test(key+' references one common oval in the scene and the walk',()=>{
  const {point}=lens(key)
  const errors=[]
  for(const [v,...us] of strokes[key])for(const [i,u] of us.entries()){
    if(u===null)continue
    // Normal error from the gradient of the radius on the ground. This
    // stays meaningful even where a line is almost parallel to a row.
    const ink=TRACK.r+(key==='curve'?i:TRACK.lanes-i)*TRACK.lane
    const signed=(x,y)=>onLane(point(x,y)).radius-ink
    const dx=signed(u+.5,v)-signed(u-.5,v),dy=signed(u,v+.5)-signed(u,v-.5)
    errors.push(Math.abs(signed(u,v))/Math.hypot(dx,dy))
  }
  const mean=errors.reduce((s,x)=>s+x/errors.length,0)
  assert.equal(errors.length,key==='curve'?31:44)
  assert.ok(mean<(key==='curve'?.5:.7),'mean '+mean)
  assert.ok(Math.max(...errors)<(key==='curve'?1.4:2.32),'max '+Math.max(...errors))
  const {start,dest}=fromPhoto(key)
  assert.ok(free(start.x,start.z))
  assert.ok(canCross(start,trackPin))
  assert.equal(dest.id,'track')
  assert.equal(dest.x,trackPin.x)
  assert.equal(dest.z,trackPin.z)
})
test('The goal, the painted line and the tower keep their projections across screen shapes',()=>{
  const pins=[[goals[0].x,TRACK.y+goals[0].height,goals[0].z],
    [trackPin.x,TRACK.y,TRACK.z+outer],[23.49,TRACK.y+31.89,-194.06]]
  for(const key of ['curve','straight']){
    const ref=lens(key),{width,height}=SHOTS[key].camera
    for(const [w,h] of [[320,568],[390,844],[844,390],[1366,768],[1536,1022]]){
      const current=lens(key,w,h),s=Math.min(w/width,h/height)
      for(const a of pins){
        const [u,v]=ref.pixel(...a),[x,y]=current.pixel(...a)
        assert.ok(Math.abs((x-w/2)/s-(u-width/2))<1e-7)
        assert.ok(Math.abs((y-h/2)/s-(v-height/2))<1e-7)
      }
    }
  }
})
function course(low){
  // No DOM is needed to verify solid geometry and material uniforms.
  const palette=Object.assign(Object.create(Palette.prototype),{
    low,store:new Map(),maps:new Set(),metric:new Set(['grain']),
    illustration(id,w,h,draw,{casts=false,cut=.32}={}){
      return this.define(id,new MeshLambertMaterial({map:new Texture(),alphaTest:cut}),{casts})
    }
  })
  palette.illustration('grain')
  const b=new Batch('field',new Group(),palette),change=athletics(b)
  const group=name=>b.group.getObjectByName(name)
  return {b,palette,change,group}
}
test('Net coverage follows the active buffer without touching the other pitch surfaces',()=>{
  for(const native of [true,false]){
    const {palette}=course(!native)
    const net=palette.get('goal-net'),tex=net.map,grass=palette.get('pitch-grass')
    const grassVersion=grass.version
    let target=null,queries=0
    const renderer={
      getContextAttributes:()=>{queries++;return {antialias:native}},
      getRenderTarget:()=>target
    }
    for(const samples of [null,4,4,0,null,0,1,8,null]){
      target=samples==null?null:{samples}
      const coverage=samples==null?native:samples>1
      net.onBeforeRender(renderer)
      assert.equal(net.alphaToCoverage,coverage)
      assert.equal(net.blending,coverage?NoBlending:NormalBlending)
      assert.equal(net.alphaTest,coverage?0:.038)
      assert.equal(net.depthWrite,false)
      assert.equal(net.map,tex)
      const version=net.version
      net.onBeforeRender(renderer)
      assert.equal(net.version,version)
      assert.equal(grass.version,grassVersion)
    }
    assert.equal(queries,1)
  }
})
test('Temporary frames, stripe and low-angle light reset before a lap, on both tiers',()=>{
  const original={...trackPin},length=lapLength
  for(const low of [true,false]){
    const {palette,change,group}=course(low)
    const set=['lane-paint','pitch-grass',...Object.values(strips)].map(id=>{
      const mat=palette.get(id)
      const shader={...ShaderLib.lambert,uniforms:{}}
      mat.onBeforeCompile(shader)
      assert.match(shader.fragmentShader,/uniform float trackStudy/)
      assert.match(shader.vertexShader,/ovalXZ=position.xz/)
      assert.equal(mat.userData.casts,false)
      return shader.uniforms.trackStudy
    })
    assert.ok(set.every(u=>u===set[0]))
    assert.notEqual(palette.get('grain'),palette.get(strips.rubber))
    assert.equal(palette.get('grain').map,palette.get(strips.rubber).map)
    const size=palette.store.size
    let previous=false
    for(const key of ['curve','curve','straight','curve','gate','straight','','drizzle','curve','']){
      const bend=key==='curve',sprint=key==='straight'
      assert.equal(change(key),bend!==previous)
      previous=bend
      assert.equal(set[0].value,bend?2:sprint?1:0)
      assert.equal(group('弯道的场边器材').visible,bend)
      assert.equal(group('平日的跨栏架').visible,!bend)
      assert.equal(group('直道的旧标记').visible,sprint)
      assert.equal(group('五道的起点').position.x,sprint?1.81:0)
      assert.equal(palette.get(strips.extra).visible,!bend)
      assert.equal(palette.store.size,size)
    }
    assert.equal(lapLength,length)
    assert.deepEqual(trackPin,original)
  }
})
test('The distant eave frames the bend and stays clear of the fork beside the library',()=>{
  const {pixel}=lens('bookSide')
  const bend=lens('curve')
  const b=new Batch('backdrop',new Group(),{low:true,isMetric:()=>false})
  behindGrove(b)
  const eave=b.children.find(e=>e.group.name==='树隙暖檐')
  eave.group.updateMatrixWorld(true)
  let inside=0
  for(const {p} of eave.sheets.values())for(let i=0;i<p.length;i+=3){
    const point=new Vector3(...p.slice(i,i+3)).applyMatrix4(eave.group.matrixWorld).toArray()
    assert.ok(pixel(...point)[0]>451,'the reverse side covers the tree fork')
    const [u,v]=bend.pixel(...point)
    if(u>=387&&u<=438&&v>=159&&v<=172)inside++
  }
  assert.ok(inside>20)
})
test('The risers and equipment do not narrow the existing path beside the stand',()=>{
  for(const low of [true,false]){
    const {b}=course(low)
    const stand=b.children[0]
    let count=0
    for(const s of stand.sheets.values()){
      for(let i=0;i<s.p.length;i+=3){
        const [x,y,z]=s.p.slice(i,i+3)
        if(y<TRACK.y+.02||y>TRACK.y+2.17||z< -162.34||z> -158.94||x< -49||x> -37)continue
        count++
        assert.ok(!free(x,z,.04),'unblocked '+[x,y,z])
      }
    }
    assert.ok(count>105)
    assert.ok(canCross({x:-86,z:-162.44},{x:-14,z:-162.44}))
  }
})
