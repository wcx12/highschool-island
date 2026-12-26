import * as T from 'three'
import {smooth,clamp} from './math.js'

const V=(x,y,z)=>new T.Vector3(x,y,z)
const down=V(0,-1,0)
const grip=V(0,-.256,-.007)
export function handRest(side){
  return side<0?V(-.134,-.037,.042):V(.063,-.119,.044)
}
const upper=.262,fore=grip.length()
// Solve two rigid links in shoulder space, keeping the elbow below and
// outside the ball. Both arm lengths come from the student's existing rig.
export function pointArm(chain,target,weight=1){
  const {arm,wrist,side}=chain
  const direction=target.clone().sub(arm.position)
  const d=clamp(direction.length(),.011,upper+fore-.0003)
  direction.normalize()
  const along=(upper*upper-fore*fore+d*d)/(2*d)
  const pole=V(side*.41,-.94,-.44)
  pole.addScaledVector(direction,-pole.dot(direction)).normalize()
  const elbow=direction.clone().multiplyScalar(along).addScaledVector(pole,Math.sqrt(Math.max(0,upper*upper-along*along)))
  const lower=direction.multiplyScalar(d).sub(elbow).normalize()
  const up=new T.Quaternion().setFromUnitVectors(down,elbow.normalize())
  const tip=new T.Quaternion().setFromUnitVectors(grip.clone().normalize(),lower)
  arm.quaternion.slerp(up,weight)
  wrist.quaternion.slerp(up.invert().multiply(tip),weight)
}
export function createShooter(actor){
  const {model}=actor
  const torso=model.getObjectByName('torso'),head=model.getObjectByName('head')
  const hands=[-1,1].map(side=>({side,arm:model.getObjectByName('upper arm'+side),wrist:model.getObjectByName('forearm'+side)}))
  const sideOffset=-.112,behind=.287
  return (start,t)=>{
    const yaw=Math.atan2(start.x,start.z),s=Math.sin(yaw),c=Math.cos(yaw)
    const x=start.x+sideOffset*c+behind*s,z=start.z+behind*c-sideOffset*s
    const lift=clamp(t/.33),jump=4*.094*lift*(1-lift)
    for(const {arm,wrist} of hands){
      arm.quaternion.identity();wrist.quaternion.identity()
    }
    actor.pose({x,y:.002+jump,z,yaw,time:t,delta:1/60})
    head.rotation.x+=.137+.218*Math.sin(Math.PI*clamp(t/1.26))
    head.rotation.y-=.064
    const weight=1-smooth(.33,.94,t)
    if(!weight)return
    torso.updateWorldMatrix(true,false)
    const fromRoot=new T.Matrix4().copy(torso.matrixWorld).invert().multiply(model.matrixWorld)
    const offset=V(-sideOffset,start.y-.002,-behind)
    for(const chain of hands){
      const {side}=chain
      const p=handRest(side).add(offset)
      p.lerp(V(side<0?-.16:.141,side<0?1.81:1.891,side<0?-.38:-.31),smooth(0,.111,t))
      p.divideScalar(model.scale.x).applyMatrix4(fromRoot)
      pointArm(chain,p,weight)
    }
  }
}
