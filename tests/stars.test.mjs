import {strict as assert} from 'node:assert'
import {test} from 'node:test'
import {charts,traceChart} from '../src/star-path.js'
import {normalize} from '../src/state.js'

for(const chart of charts){
  test('A single stroke can trace '+chart.key+' with no repeated edges, including after undo',()=>{
    const trace=traceChart(chart)
    assert.equal(trace.total,chart.path.length-1)
    assert.equal(trace.count,0)
    for(const input of [-1,chart.dots.length,true,'1',{},trace.head()])assert.ok(!trace.connect(input))
    for(let i=1;i<chart.path.length;i++){
      const n=chart.path[i]
      assert.ok(trace.can(n))
      assert.ok(trace.connect(n))
      assert.ok(!trace.connect(chart.path[i-1]))
      assert.ok(trace.undo())
      assert.ok(trace.connect(n))
    }
    assert.ok(trace.complete)
    assert.deepEqual(trace.path,chart.path)
    trace.restart()
    assert.equal(trace.count,0)
  })
  test('Every reachable prefix of '+chart.key+' has an accurate, non-mutating hint or honest dead end',()=>{
    const trace=traceChart(chart)
    let wins=0
    function allBranches(){
      const path=trace.path
      if(trace.complete){wins++;return true}
      const next=trace.suggest()
      assert.deepEqual(trace.path,path)
      let valid=false
      for(let i=0;i<chart.dots.length;i++){
        if(!trace.connect(i))continue
        const won=allBranches()
        if(i===next)assert.ok(won)
        valid||=won
        assert.ok(trace.undo())
      }
      assert.equal(next!==null,valid)
      return valid
    }
    assert.ok(allBranches())
    assert.ok(wins>=2)
  })
  test('Star targets for '+chart.key+' stay separated in the smallest square',()=>{
    for(const [i,[x,y]] of chart.dots.entries())for(const [a,b] of chart.dots.slice(i+1)){
      assert.ok(Math.max(Math.abs(x-a),Math.abs(y-b))*2.24>=44)
    }
  })
}
test('Old clock stamps survive and only completed, known chart names are accepted',()=>{
  for(const stars of [undefined,null,'boat','letter','plane','new-chart',{},['plane']]){
    const s=normalize({version:1,stamps:['clock'],wishes:{clock:'five',stars}})
    assert.deepEqual(s.stamps,['clock'])
    assert.equal(s.wishes.clock,'five')
    assert.equal(s.wishes.stars,charts.some(q=>q.key===stars)?stars:undefined)
  }
})
