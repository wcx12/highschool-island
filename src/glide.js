import {RAD,clamp,lerp} from './math.js'
// A deliberately light game model. All distances belong to the notebook illustration.
// Each fold has its own trim lift, exposed area per gram, induced drag and pitch damping.
export const folds=[
  {key:'swift',label:'尖头',area:.973,lift:.296,drag:.041,induced:.193,trim:.37,color:'#ae3d30',
    memory:'尖头飞机擦过阳光。写着昨天那道错题的一角，落在最前面。'},
  {key:'glider',label:'宽翼',area:1.47,lift:.338,drag:.048,induced:.148,trim:.23,color:'#27635f',
    memory:'宽翼接住花架边的风。跑去捡回来的时候，手心里沾了一点桂花。'},
  {key:'kite',label:'燕尾',area:1.19,lift:.415,drag:.057,induced:.191,trim:.32,color:'#85552c',
    memory:'燕尾兜了一个小弯。下课铃响之前，同桌已经给它起好名字了。'}
]
export const flightNotes=folds.map(f=>[f.key,f.label,f.memory])
export const landed=distance=>distance>=12.5&&distance<=14.5
const dt=1/120
export function launch(key,angle,power){
  const fold=folds.find(q=>q.key===key)||folds[0]
  const start=clamp(Number.isFinite(angle)?angle:9,-12,33)*RAD
  const speed=clamp(Number.isFinite(power)?power:65,20,100)*.045+3.91
  let x=0,y=1.55,vx=speed*Math.cos(start),vy=speed*Math.sin(start)
  const points=[{x,y,angle:start}]
  for(let i=1;i<=1200;i++){
    const t=i*dt
    const a=Math.atan2(vy,vx)
    const air=Math.hypot(vx,vy)
    const incidence=clamp((-.212-a)*fold.trim,-.21,.44)
    const stall=clamp((air-1.54)/2.26)
    const lift=(fold.lift+incidence)*stall
    const drag=fold.drag+lift*lift*fold.induced+.24*(1-stall)
    const q=fold.area*air
    // Rotate lift and drag into scene space. Integrate at a fixed step independent of rendering.
    const ax=-q*(lift*vy+drag*vx),ay=q*(lift*vx-drag*vy)-9.81
    const oldX=x,oldY=y
    vx+=ax*dt;vy+=ay*dt
    x+=vx*dt;y+=vy*dt
    const hit=y<=0
    const fraction=hit?oldY/(oldY-y):1
    points.push({x:lerp(oldX,x,fraction),y:hit?0:y,angle:Math.atan2(vy,vx)})
    if(hit){
      const distance=points[points.length-1].x
      return {fold,points,distance,duration:t-(1-fraction)*dt}
    }
  }
  throw Error('Paper plane missed its landing')
}
export function positionAt(flight,seconds){
  if(seconds>=flight.duration)return flight.points[flight.points.length-1]
  const phase=clamp(seconds/dt,0,flight.points.length-1)
  const i=Math.floor(phase),a=flight.points[i],b=flight.points[i+1]
  if(!b)return a
  const f=(seconds-i*dt)/Math.min(dt,flight.duration-i*dt)
  return {x:lerp(a.x,b.x,clamp(f)),y:lerp(a.y,b.y,clamp(f)),angle:lerp(a.angle,b.angle,clamp(f))}
}
