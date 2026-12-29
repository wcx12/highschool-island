import test from 'node:test'
import assert from 'node:assert/strict'
import {DoubleSide,Group,MeshBasicMaterial,Raycaster,Vector3} from 'three'
import {Batch} from '../src/mesh.js'
import {promenade as gallery} from '../src/promenade.js'
import {high,groundAt} from '../src/district.js'
import {wallEdge} from '../src/gallery-angle.js'
import {galleryViews,coversGallery} from '../src/gallery-view.js'
import {free} from '../src/navigation.js'

function fixture(){
  const mat=new MeshBasicMaterial({side:DoubleSide})
  const root=new Batch('test',new Group(),{isMetric:()=>false,illustration:id=>id,get:()=>mat},
    [gallery.x,0,gallery.z],-Math.PI/2)
  const view=galleryViews(root,()=>{})
  const group=root.finish()
  group.updateMatrixWorld(true)
  const [wall,low]=group.children
  return {view,wall,low}
}

const spot=(w,x)=>({x:gallery.x+w,z:gallery.z+x})
const eye=(p,yaw,tilt,zoom=1)=>{
  const d=20*zoom,reach=d*Math.cos(tilt)
  return new Vector3(p.x+reach*Math.sin(yaw),groundAt(p.x,p.z)+1.14+d*Math.sin(tilt),p.z+reach*Math.cos(yaw))
}
test('The return projects across the view from the bend, only in overhead mode',()=>{
  const {view,wall,low}=fixture()
  const at=spot(46.25,5.22),camera={position:eye(at,Math.PI/2,1.02)}
  const check=cut=>{
    assert.equal(view.cut,cut)
    assert.equal(low.visible,cut)
    assert.equal(wall.visible,!cut)
  }
  check(false)
  assert.equal(view.frame(at,camera),true)
  check(true)
  assert.equal(view.frame(at,camera),false)
  check(true)
  assert.equal(view.frame(null,camera),true)
  check(false)
  assert.equal(view.frame(spot(-5,2),camera),false)
  assert.equal(view.frame(at,{position:eye(at,-Math.PI/2,1.02)}),false)
  check(false)
})

test('A ray to the walker never hits visible masonry across both bends and the long face',()=>{
  const {wall,low}=fixture()
  const sites=[spot(46.25,5.22),spot(55.41,6.5),spot(56.72,3.92)]
  for(let i=0;i<9;i++){
    const w=27.2+(i+.36)*2.983
    sites.push(spot(w,wallEdge(w)-.594),spot(w,3.09),spot(w,18.52))
  }
  for(const z of [6.116,8.413,9.71,12.116,14.78,17.06]){
    for(const w of [26.496,55.593])sites.push(spot(w,z))
  }
  const ray=new Raycaster(),dir=new Vector3()
  let count=0,actual=0,extras=0
  const hits=(a,b,box)=>{
    dir.subVectors(b,a)
    ray.far=dir.length()
    ray.set(a,dir.normalize())
    return ray.intersectObject(box,true).length>0
  }
  for(const p of sites){
    if(!free(p.x,p.z))continue
    const y=groundAt(p.x,p.z)
    assert.ok(y>=high)
    for(let i=0;i<24;i++){
      const yaw=Math.PI*i/12
      for(const [tilt,zoom] of [[1.02,1],[.58,.53],[1.39,1.94],[.58,1.94]]){
        const camera=eye(p,yaw,tilt,zoom)
        const cut=coversGallery(p,camera)
        let blocked=false
        for(const [offset,h]of [[0,.198],[0,1.57],[-.184,1.017],[.184,1.017]]){
          const target=new Vector3(p.x+offset*Math.cos(yaw),y+h,p.z-offset*Math.sin(yaw))
          if(hits(camera,target,wall)){
            assert.ok(cut,JSON.stringify({p,yaw,tilt,zoom,h}))
            blocked=true
          }
          if(cut)assert.equal(hits(camera,target,low),false)
        }
        count++
        if(blocked)actual++
        else if(cut)extras++
      }
    }
  }
  console.log('gallery views',count,'wall in sightline',actual,'margin',extras)
  assert.ok(count>=2000&&actual>=600&&extras<count*.12)
})
