import test from 'node:test'
import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {SHOTS,setPlate} from '../src/plan.js'
import {free,canCross} from '../src/navigation.js'
import {groundAt,high} from '../src/district.js'
import {promenade as lane,leftAt,pathLift,crestRun,laneD,stairStart} from '../src/promenade.js'
import {bedMin,bedMax,bedEdge,gardenEdge,galleryPlantings} from '../src/gallery-bed.js'
import {branchTip,crownShape} from '../src/gallery-autumn.js'
import {initialState,normalize} from '../src/state.js'

test('Both sides of the crest join the walking surface without a step',()=>{
  for(const w of [lane.start,stairStart,-crestRun,0,crestRun*laneD.break,42,lane.end]){
    for(const delta of [-.0001,.0001]){
      assert.ok(Math.abs(pathLift(w+delta)-pathLift(w))<.0001)
      assert.ok(Math.abs(leftAt(w+delta)-leftAt(w))<.0001)
    }
  }
  for(let w=lane.start;w<lane.end;w+=.047){
    assert.ok(Math.abs(groundAt(lane.x+w,lane.z+3.2)-high-pathLift(w))<.001)
    assert.ok(Math.abs(pathLift(w+.01)-pathLift(w))<.00158)
  }
  assert.ok(pathLift(-.38)<pathLift(0))
  assert.ok(pathLift(.38)<pathLift(0))
})

test('The near return goes down and the repeated railing reaches the known crest in the same view',()=>{
  const shot=SHOTS.avenue,{width,height}=shot.camera
  const cam=new PerspectiveCamera()
  setPlate(cam,shot,width,height)
  const project=(w,h)=>{
    const v=new Vector3(lane.x+w,high+pathLift(w)+h,lane.z+leftAt(w)).project(cam)
    return [(1+v.x)*width/2,(1-v.y)*height/2]
  }
  const y=laneD.lip,h=y+laneD.frame
  const samples=[[-.409,h,0,242],[0,h,34,242],[0,y,34,356],[laneD.interval,h,111,258],
    [4*laneD.interval,h,247,289],[9*laneD.interval,h,343,310],[14*laneD.interval,h,401,323]]
  for(const [w,offset,x,v] of samples){
    const [u,t]=project(w,offset)
    assert.ok(Math.abs(u-x)<4.25&&Math.abs(t-v)<4,'railing '+w+' at '+[u,t])
  }
})

test('All gallery plantings and posts use existing obstacles, including the four last trees',()=>{
  const records=galleryPlantings()
  assert.equal(records.length,24)
  assert.deepEqual(records,galleryPlantings())
  const inside=(w,x)=>!free(lane.x+w,lane.z+x,0)
  for(let w=bedMin;w<=bedMax;w+=.17){
    assert.ok(inside(w,gardenEdge(w)))
    assert.ok(inside(w,bedEdge-.114))
  }
  for(const {x,w,lamp,r,shrubs} of records){
    assert.ok(w>=bedMin&&w<=bedMax&&x+r<gardenEdge(w))
    for(const dx of [-r-.214,r+.214])for(const dw of [-.294,.294])assert.ok(inside(w+dw,x+dx),'stem '+w)
    if(lamp)assert.ok(inside(lamp.w,lamp.x))
    for(const [side,z] of shrubs)assert.ok(inside(-z,side))
  }
  // A last position from the previous version must remain reachable.
  const last={x:lane.x+51.04,z:lane.z+.36,yaw:-1.57}
  assert.ok(free(last.x,last.z))
  assert.deepEqual(normalize({...initialState(),last}).last,last)
  assert.ok(canCross(last,{...last,x:lane.x+56.69}))
})

test('The autumn palette deepens toward the far end and the tree tips repeat',()=>{
  const tip=branchTip(-1,10,-26,26,1.44,.36)
  assert.deepEqual(tip,branchTip(-1,10,-26,26,1.44,.36))
  for(let w=0;w<=60;w++){
    const {ochre,span}=crownShape(w)
    assert.ok(ochre>=0&&ochre<=1&&span>.73&&span<=1)
    assert.ok(ochre<=crownShape(w+1).ochre)
  }
  assert.equal(SHOTS.avenue.lens,'gallery')
})
