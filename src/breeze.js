import * as T from 'three'
import {toYard,foot,angle} from './district.js'
import {besideTrees,rowLocal,rowStop} from './row-plan.js'
import {leafField,outdoorPatch,seatHeight} from './leaf-wind.js'
import {clamp} from './math.js'

// Two draw calls shared by the paths. Use the very same hand-drawn leaf and
// contact map as the static paving. Each blade folds along its central vein.
export function breeze(scene,palette){
  const group=new T.Group()
  group.name='脚边的梧桐叶'
  group.visible=false
  scene.add(group)
  const fields=new Map()
  let surface=null,shadow=null,field=null,before=null,lastActive=0
  const rotation=new T.Quaternion(),tilt=new T.Quaternion(),axis=new T.Vector3(1,0,0)
  const position=new T.Vector3(),scale=new T.Vector3(),euler=new T.Euler(),mx=new T.Matrix4()
  const tones=['#f2b13a','#fed665','#cc832b','#f3db77','#d99b45'].map(c=>new T.Color(c))
  function instances(leaf){
    const g=new T.PlaneGeometry(2,2,leaf?2:1,leaf?2:1)
    g.rotateX(-Math.PI/2)
    const points=g.getAttribute('position')
    const rgb=new Float32Array(points.count*3).fill(1)
    if(leaf){
      for(let i=0;i<points.count;i++){
        const x=points.getX(i),z=points.getZ(i)
        points.setY(i,.103*Math.abs(x)+.073*z*z+.037*x*z)
        rgb[3*i]=1.08-.13*x
        rgb[3*i+1]=1.03-.16*x
        rgb[3*i+2]=1.04-.12*x
      }
      g.computeVertexNormals()
    }
    g.setAttribute('color',new T.BufferAttribute(rgb,3))
    const item=new T.InstancedMesh(g,palette.get(leaf?'fallen-plane-leaf':'contact'),180)
    item.name=leaf?'卷起的叶片':'叶片投影'
    item.instanceMatrix.setUsage(T.DynamicDrawUsage)
    item.frustumCulled=false
    item.renderOrder=leaf?0:2
    item.receiveShadow=leaf
    group.add(item)
    return item
  }
  function clear(){
    group.visible=false
    before=field=null
    lastActive=0
  }
  function paint(player,clock){
    const trackSide=besideTrees(player.x,player.z,2.2)
    const p=trackSide?rowLocal(player):toYard(player.x,player.z)
    const area=trackSide?'row':outdoorPatch(p.u,p.v)
    if(!area){clear();return}
    if(!surface){surface=instances(true);shadow=instances(false)}
    if(field?.area!==area){
      group.rotation.y=trackSide?-Math.PI/2:angle
      if(trackSide)group.position.set(rowStop.x,0,rowStop.z)
      else group.position.set(...foot)
      if(!fields.has(area))fields.set(area,leafField(area))
      field=fields.get(area)
      surface.count=field.foliage.length
      for(const [i,a] of field.foliage.entries())surface.setColorAt(i,tones[a.shade])
      surface.instanceColor.needsUpdate=true
      before=null
    }
    group.visible=true
    field.step(before===null?0:clock-before,p)
    before=clock
    let contacts=0,i=0
    lastActive=0
    for(const a of field.foliage){
      if(a.air)lastActive++
      const height=seatHeight(a.u,a.v,area)
      const slope=trackSide?0:Math.atan2(seatHeight(a.u,a.v-.08)-seatHeight(a.u,a.v+.08),.16)
      const h=clamp(a.h/.48)
      tilt.setFromAxisAngle(axis,slope)
      if(h<1){
        position.set(a.u+.033*h,height-.008,a.v+.062*h)
        scale.setScalar(a.growth*a.size*(1.19-.91*h))
        mx.compose(position,tilt,scale)
        shadow.setMatrixAt(contacts++,mx)
      }
      position.set(a.u,height+a.h,a.v)
      scale.setScalar(a.growth*a.size)
      rotation.setFromEuler(euler.set(a.pitch,a.angle,a.roll,'YXZ')).premultiply(tilt)
      mx.compose(position,rotation,scale)
      surface.setMatrixAt(i++,mx)
    }
    shadow.count=contacts
    shadow.instanceMatrix.needsUpdate=surface.instanceMatrix.needsUpdate=true
  }
  const info=()=>({area:field?.area||'',active:group.visible,draws:group.visible?2:0,
    blades:field?.foliage.length??0,taps:field?.taps??0,air:lastActive})
  return {clear,paint,info}
}
