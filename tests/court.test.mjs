import {test} from 'node:test'
import assert from 'node:assert/strict'
import {landscapeKeys} from '../src/art-colors.js'
import {courtyardArt} from '../src/sketch.js'
import {cleanFragments} from '../src/memory.js'
import {free} from '../src/navigation.js'
import {courtStems,courtWalls,jia,yi,courtShot} from '../src/jingyuan-plan.js'
test('The sketchbook only keeps one of 27 palettes, without accepting markup or custom text',()=>{
  assert.equal(new Set(landscapeKeys.map(a=>a[0])).size,27)
  for(const [key] of landscapeKeys){
    assert.equal(cleanFragments({jingyuan:key}).jingyuan,key)
    const art=courtyardArt(key,true)
    assert.doesNotMatch(art,/undefined|NaN|<script|<image|foreignObject|\shref=/i)
    assert.ok(art.includes('静远楼乙'))
  }
  for(const key of [null,0,false,'--0','1','1110','999','ABC','__proto__','<em>'])
    assert.deepEqual(cleanFragments({jingyuan:key}),{})
})
test('The two façades have separate cameras, and the grove and stone raised beds block passage',()=>{
  assert.notDeepEqual(jia.camera,yi.camera)
  for(const b of [jia,yi]){
    const shot=courtShot(b,'','','')
    assert.ok(free(shot.base[0]+shot.camera.x,shot.base[2]+shot.camera.z))
  }
  for(const [x,z] of courtStems)assert.equal(free(x,z),false)
  for(const [a,b,c,d] of courtWalls)assert.equal(free((a+b)/2,(c+d)/2),false)
})
