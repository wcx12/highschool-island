import {PI,clamp} from './math.js'
import {lapLength,lanePoint,runnerRadius,straight,TRACK} from './oval.js'

export const lapNotes=[
  '起跑线 · 先听听自己的脚步',
  '第一个弯 · 抬头看钟楼',
  '背面直道 · 三角梅开了',
  '第二个弯 · 吸一口气',
  '最后的直道 · 趁还有风'
]
export function lapRegion(distance){
  const arc=PI*runnerRadius
  if(distance<3.4)return 0
  if(distance<3.4+arc)return 1
  if(distance<3.4+arc+straight)return 2
  if(distance<3.4+2*arc+straight)return 3
  return 4
}
// Guided laps use actual movement along the same lane curves as the track.
// Lateral movement changes distance on bends. Neither the track length nor the time is a real sports result.
export function newLap(){
  return {seconds:0,at:0,speed:2.7,air:1,recover:false,sprinting:false,offset:0,done:false,region:0}
}
export function lapPosition(lap){
  const {x,z,yaw}=lanePoint(lap.at)
  return {x:x+Math.cos(yaw)*lap.offset,z:z-Math.sin(yaw)*lap.offset,yaw}
}
export function lapTick(lap,dt,{boost=false,across=0,rest=false}={}){
  if(!Number.isFinite(dt)||dt<=0||lap.done)return lapPosition(lap)
  const step=Math.min(.12,dt)
  const running=boost&&!rest&&!lap.recover
  const rate=running?-.145:rest?.23:.083
  lap.air=clamp(lap.air+step*rate)
  if(lap.air<.002)lap.recover=true
  if(lap.air>=.42)lap.recover=false
  lap.sprinting=running
  const speed=rest?2.84:running?8.04:lap.recover?4.64:5.27
  lap.speed+=(speed-lap.speed)*(1-Math.exp(-step*3.47))
  const limit=TRACK.lane*1.98
  lap.offset=clamp(lap.offset+clamp(across,-1,1)*step*1.72,-limit,limit)
  const turn=lap.region===1||lap.region===3
  const progress=step*lap.speed*(turn?runnerRadius/(runnerRadius+lap.offset):1)
  const actual=Math.min(progress,lapLength-lap.at)
  lap.seconds+=step*actual/progress
  lap.at+=actual
  if(lap.at>=lapLength-.00001){lap.done=true;lap.at=lapLength}
  lap.region=lapRegion(lap.at)
  return lapPosition(lap)
}
export function formatSeconds(value){
  const n=Math.round(Math.max(0,value)*10)
  return Math.floor(n/600)+'′'+String(Math.floor(n/10)%60).padStart(2,'0')+'″'+n%10
}
