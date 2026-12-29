import {test} from 'node:test'
import assert from 'node:assert/strict'
import {BufferGeometry,Float16BufferAttribute,MeshLambertMaterial,Mesh,ShaderLib,Texture} from 'three'
import {seasonalLeaves} from '../src/leaf-colour.js'

test('The summer tint cannot leak via a cached attribute, change a shared spray or allocate on each visit',()=>{
  const a=new Float16BufferAttribute(new Uint16Array(12),3)
  a.setXYZ(0,1,.4,.01).setXYZ(1,.12,.3,.05).setXYZ(2,.7,.22,.002).setXYZ(3,.5,.56,.6)
  const original=a.array.slice(),version=a.version,g=new BufferGeometry().setAttribute('color',a)
  const tex=new Texture()
  const amber=new MeshLambertMaterial({vertexColors:true,map:tex,alphaTest:.34})
  amber.name='spray-leaf'
  const clock={value:0}
  amber.onBeforeCompile=shader=>{shader.uniforms.leafTime=clock}
  const grove=new Mesh(g,amber),next=new Mesh(g,amber),passerBy=new Mesh(g,amber)
  const palette={
    store:new Map(),get(k){return this.store.get(k)},
    define(k,mat){mat.name=k;this.store.set(k,mat)}
  }
  const first=seasonalLeaves(grove,palette),other=seasonalLeaves(next,palette)
  assert.equal(palette.store.size,1)
  assert.equal(grove.material,amber)
  first(true)
  const green=grove.material
  assert.notEqual(amber,green)
  assert.notEqual(amber.customProgramCacheKey(),green.customProgramCacheKey())
  assert.equal(green.map,tex)
  assert.equal(green.alphaTest,amber.alphaTest)
  const shader={uniforms:{},vertexShader:ShaderLib.lambert.vertexShader}
  green.onBeforeCompile(shader)
  assert.equal(shader.uniforms.leafTime,clock)
  assert.ok(shader.vertexShader.includes('tint.r>1.31*tint.g'))
  assert.ok(shader.vertexShader.indexOf('vec3 tint=')>shader.vertexShader.indexOf('#include <color_vertex>'))
  for(let i=0;i<100;i++){
    other(true);first(true)
    assert.equal(next.material,green)
    assert.equal(grove.material,green)
    assert.equal(passerBy.material,amber)
    first(false)
    assert.equal(next.material,green)
    other(false)
    assert.equal(grove.material,amber)
    assert.equal(next.material,amber)
    assert.equal(a.version,version)
    assert.deepEqual(a.array,original)
  }
})
