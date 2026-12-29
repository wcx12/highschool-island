import * as T from 'three'
import {viewDetail} from './detail.js'
import {Batch} from './mesh.js'
import {foot,angle} from './district.js'
import {Palette} from './paint.js'
import {makeLight} from './light.js'
import {ground,gatewayGarden,terraceGarden} from './ground.js'
import {buildGate} from './gate.js'
import {makeGateAlbum} from './lanterns.js'
import {mottoWall} from './plaza.js'
import {courtWalk} from './court-walk.js'
import {buildHall} from './hall.js'
import {blockedOnHill,onApproach} from './hall-view.js'
import {athletics} from './athletics.js'
import {cityMaterials,cityWest} from './city.js'
import {fieldBank} from './bank.js'
import {sideline} from './sideline.js'
import {avenue} from './avenue.js'
import {courtyard} from './jingyuan.js'
import {leafLane} from './leaf-lane.js'
import {shadeGarden} from './shade-garden.js'
import {makeSchoolrooms} from './schoolrooms.js'
import {makeLibrary} from './library.js'
import {buildPavilion} from './pavilion.js'
import {buildSlope} from './slope.js'
import {riverScene} from './river.js'
import {foliageMaterials,heroTree} from './trees.js'

export function buildWorld(renderer,tier='high',openingCamera=null){
  const scene=new T.Scene()
  const palette=new Palette(tier==='low')
  const wind=foliageMaterials(palette)
  const light=makeLight(scene,renderer,palette,tier)
  const root=new Batch('黄花园',scene,palette)
  ground(root)
  cityMaterials(palette)
  const exposeTrack=athletics(root)
  fieldBank(root)
  const planes=sideline(root)
  const cityLights=cityWest(root)
  root.flush()
  // Queue the real sky, track and tree shaders while the CPU builds the
  // gate and upper terraces. The first visible frame still uses all meshes.
  if(openingCamera&&renderer.extensions.has('KHR_parallel_shader_compile')){
    renderer.compile(scene,openingCamera)
    renderer.getContext().flush()
  }
  const arrival=root.fork('鹿鸣广场',foot,angle)
  buildGate(arrival)
  const squareView=mottoWall(arrival)
  root.flush()
  const lampTime=buildHall(root)
  const square=courtWalk(root)
  const treeDisplay=heroTree(root)
  root.flush()
  const gateAlbum=makeGateAlbum(scene,palette,gatewayGarden(arrival))
  const gallery=avenue(root)
  root.flush()
  buildSlope(arrival)
  shadeGarden(arrival)
  leafLane(arrival)
  const brushPast=buildPavilion(arrival)
  root.flush()
  const dressCourt=courtyard(root)
  const albumScale=makeSchoolrooms(arrival)
  const librarySign=makeLibrary(arrival)
  root.flush()
  const river=riverScene(arrival,light)
  terraceGarden(root)
  root.finish()
  const detail=viewDetail(root.group,{shadow:light.sun.shadow,prepare:onApproach,blocked:blockedOnHill})
  function update(t,photo='',painting=null,refresh){
    if(exposeTrack(photo))renderer.shadowMap.needsUpdate=true
    if(treeDisplay(photo))renderer.shadowMap.needsUpdate=true
    if(dressCourt.update(photo,painting,refresh))renderer.shadowMap.needsUpdate=true
    cityLights.visible=light.uniforms.stars.value>.1
    lampTime(cityLights.visible)
    wind.value=t
    river(t)
    light.update(t)
  }
  function dispose(){
    dressCourt.dispose()
    const resources=new Set()
    scene.traverse(o=>{
      if(o.geometry)resources.add(o.geometry)
      if(o.isInstancedMesh)resources.add(o)
      if(o.isSkinnedMesh)resources.add(o.skeleton)
      if(o.material)resources.add(o.material)
    })
    for(const resource of resources)resource.dispose()
    palette.dispose()
    light.sun.shadow.dispose()
    light.sun.shadow.map=null
  }
  return {scene,light,palette,update,dispose,detail,brushPast,gallery,librarySign,albumScale,squareView,square,gateAlbum,planes}
}
