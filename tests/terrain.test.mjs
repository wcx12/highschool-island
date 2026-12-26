import {test} from 'node:test'
import assert from 'node:assert/strict'
import {free,route} from '../src/navigation.js'
import {groundAt} from '../src/district.js'
import {promenade as p,pathLift} from '../src/promenade.js'
import {places,ORIGIN} from '../src/places.js'
import {dist} from '../src/math.js'

test('Each approach to the gallery stays on the graded paving',()=>{
  const gallery=places.find(k=>k.id==='gallery')
  const pairs=[ORIGIN,...places].flatMap(q=>[[q,gallery],[gallery,q]])
  for(const [a,b] of pairs){
    let m=a,height=groundAt(a.x,a.z)
    for(const n of route(a,b)){
      const steps=Math.ceil(dist(m,n)/.1)
      for(let i=1;i<=steps;i++){
        const x=m.x+(n.x-m.x)*i/steps,z=m.z+(n.z-m.z)*i/steps,h=groundAt(x,z)
        assert.ok(Math.abs(height-h)<.161,'height jump from '+a.id+' to '+b.id+' near '+x+','+z)
        height=h
      }
      m=n
    }
  }
})
test('No lateral step off the raised paving is reachable across its parapets',()=>{
  for(let w=p.start;w<p.end;w+=.1){
    if(pathLift(w)<.09)continue
    const x=p.x+w
    for(let z of [p.z,p.z+10])assert.ok(!free(x,z),'walkable ledge at '+w+' / '+(z-p.z))
  }
})
