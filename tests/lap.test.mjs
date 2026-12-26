import test from 'node:test'
import assert from 'node:assert/strict'
import {angleDelta,dist} from '../src/math.js'
import {TRACK,lapLength,lengthAt,runnerRadius,lanePoint,onLane,trackPin} from '../src/oval.js'
import {newLap,lapTick,lapPosition,formatSeconds} from '../src/lap.js'
import {free} from '../src/navigation.js'
test('Painted lane centre lines close smoothly, turn anticlockwise, stay on the lawn and map back to distance',()=>{
  for(let i=0;i<5;i++){
    const radius=TRACK.r+TRACK.lane*(i+.5)
    let last=lanePoint(0,radius)
    const length=lengthAt(radius)
    for(let j=1;j<=2048;j++){
      const p=lanePoint(j*length/2048,radius),near=onLane(p)
      assert.ok(free(p.x,p.z),'Lane '+i+' blocked at '+JSON.stringify(p))
      assert.ok(near.inside)
      assert.ok(Math.abs(near.radius-radius)<.00001)
      assert.ok(Math.abs(angleDelta(last.yaw,p.yaw))<.013)
      if(i===2)assert.ok(dist(lanePoint(near.at),p)<.001)
      last=p
    }
    assert.ok(dist(lanePoint(0,radius),last)<1e-6)
  }
})
function run(fps,boost,across){
  const lap=newLap(),seen=new Set(),air=[]
  assert.ok(dist(lapPosition(lap),trackPin)<1e-6)
  while(!lap.done){
    const p=lapTick(lap,1/fps,{boost:boost(lap),across})
    assert.ok(onLane(p).inside&&free(p.x,p.z))
    assert.ok(lap.air>=0&&lap.air<=1&&lap.seconds<100)
    seen.add(lap.region)
    if(lap.recover)air.push(lap.seconds)
  }
  assert.equal(lap.at,lapLength)
  assert.deepEqual([...seen],[0,1,2,3,4])
  const end=lap.seconds
  lapTick(lap,1/24)
  assert.equal(lap.seconds,end)
  return {time:end,tired:air.length}
}
test('Lap motion remains stable at 15, 30, 60 and 120 fps, with recovery and a meaningful inside lane',()=>{
  const cruise=run(60,()=>false,0)
  for(const rate of [15,30,120])assert.ok(Math.abs(cruise.time-run(rate,()=>false,0).time)<.06)
  const boosted=run(60,()=>true,0)
  assert.ok(boosted.tired>0&&boosted.time<cruise.time)
  assert.ok(run(60,()=>false,-1).time<cruise.time)
  assert.ok(run(60,()=>false,1).time>cruise.time)
  assert.equal(formatSeconds(59.98),'1′00″0')
})
