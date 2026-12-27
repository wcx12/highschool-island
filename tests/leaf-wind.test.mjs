import {test} from 'node:test'
import assert from 'node:assert/strict'
import {toYard,toCampus,groundAt} from '../src/district.js'
import {leafStop,places,placeById} from '../src/places.js'
import {outdoorPatch,leafField,seatHeight} from '../src/leaf-wind.js'

test('Wind is confined to the two tree walks and rests on the slope',()=>{
  for(const p of [...places,leafStop]){
    const {u,v}=toYard(p.x,p.z)
    assert.equal(outdoorPatch(u,v),p===leafStop?'leaves':p.id==='avenue'?'avenue':'')
  }
  for(const name of ['leaves','avenue']){
    const a=leafField(name)
    assert.ok(a.foliage.length<180)
    for(const item of a.foliage){
      const {u,v}=item,{x,z}=toCampus(u,v)
      const rise=seatHeight(u,v)-groundAt(x,z)
      assert.ok(rise>.036&&rise<.047)
    }
  }
})

test('The same settled leaf lifts higher at a run and stays still without a footstep',()=>{
  const peak=speed=>{
    const field=leafField('leaves')
    let max=0
    for(let i=0;i<180;i++){
      field.step(1/60,{u:-28.25,v:-101.4-i*speed/60})
      max=Math.max(max,field.foliage[0].h)
    }
    return max
  }
  const slow=peak(2.31),fast=peak(5.3)
  assert.equal(peak(0),0)
  assert.ok(slow>.06&&fast>slow&&fast<.72)
})
test('A foot can lift a leaf, spin it, and leave it settled without adding energy at rest',()=>{
  for(const name of ['leaves','avenue']){
    for(const fps of [14,30,60,90]){
      const dest=name==='leaves'?leafStop:placeById.avenue
      const start=toYard(dest.x,dest.z),a=leafField(name)
      let air=false,turn=0
      a.step(0,start)
      const leaf=a.foliage[0],angle=leaf.angle
      for(let i=1;i<=3*fps;i++){
        a.step(1/fps,{u:start.u,v:start.v-i*2.31/fps})
        if(leaf.h>.06&&leaf.air)air=true
        turn=Math.max(turn,Math.abs(leaf.angle-angle))
        assert.ok(leaf.h>=0&&leaf.h<.9)
      }
      assert.ok(air&&turn>.21&&a.taps>=6)
      const taps=a.taps
      for(let i=0;i<8*fps;i++)a.step(1/fps,{u:start.u,v:start.v-6.93})
      assert.equal(a.taps,taps)
      assert.ok(a.foliage.every(i=>i.drop||!i.air&&i.h===0&&i.pitch===0&&i.roll===0))
      assert.ok(a.foliage.every(i=>Number.isFinite(i.h+i.angle+i.u+i.v)&&i.h>=0))
    }
  }
})
test('Discontinuous map jumps and resumed frames cannot scatter the whole lane',()=>{
  const area=leafField('avenue')
  area.step(0,{u:-18,v:-84})
  area.step(8,{u:-14.8,v:-69.8})
  area.step(0,{u:-15,v:-64})
  assert.equal(area.taps,0)
  const still=area.foliage.filter(a=>!a.drop).map(({u,v})=>[u,v])
  for(let i=0;i<61;i++)area.step(.068,{u:-15,v:-64})
  assert.equal(area.taps,0)
  assert.deepEqual(area.foliage.filter(a=>!a.drop).map(({u,v})=>[u,v]),still)
})
