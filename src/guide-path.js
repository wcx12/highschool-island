import {dist} from './math.js'
import {courtAxis,archDepth} from './court-link.js'

// Sparse waypoints keep a tap across the entire island from exploring every
// paving tile. Never trust an edge without checking the current walls. The
// ordinary short-distance solver still handles arbitrary locations.
const spine=[
  // The arch and end of the hall
  [107.4,-228.8,[]],
  [107.4,-217.8,[0]],
  [101.5,-189.5,[0,1]],
  [99.5,-183.45,[2]],
  // The courtyard, track and covered walk
  [35,-181.45,[3]],
  [53,-155.45,[3]],
  [10,-159.45,[3]],
  [-15,-141,[6]],
  [-24,-139,[7]],
  // The upper landing, incline, plaza and ferry
  [90,-246,[0]],
  [81,-257,[9]],
  [78,-363,[10]],
  [72,-369,[11]],
  [70,-397,[12]],
  [76,-411,[13]],
  // Classroom court and terrace
  [58,-296,[]],
  [81,-274,[10,15]],
  [54,-277.5,[16]],
  [57,-276,[0,9,10,16,17]],
  // Garden and library
  [105,-276,[]],
  [98,-276,[19]],
  [96,-264,[9,20]],
  [97,-247,[0,9,21]],
  [94,-286,[21,22]],
  // Benches on the lower landing, the upper landing and the lane
  [78,-351,[10,11]],
  [73,-343,[10,16,24]],
  [71,-342.75,[25]],
  [59,-339.74,[26]],
  [48,-316,[27]],
  [76,-327,[10,11,16,24,25]],
  [79,-295.1,[10,11,15,16,17,18,24,25,29]],
  [81,-295,[10,15,16,17,18,30]],
  [103,-280,[19,23,31]],
  [72,-312,[10,16,24,25,29,30]],
  [-14,-146,[6]],
  [-14.25,-142,[6,7,34]],
  [-17,-141,[7,8]],
  [-28,-139,[7,8,36]],
  [52.6,-168.2,[3,5]],
  [24.6,-163.4,[3,5,6]],
  [38.2,-157,[5]],
  // The two sides of the rail join around the gallery's short return.
  [-29,-150,[3,6,39]],
  [-14.75,-150.24,[6,34,41]],
  [-91.99,-148.46,[41,42]],
  [-92.08,-143.83,[43]],
  [-92.08,-140.79,[37,44]],
  [-91.12,-160.24,[3,4,38,43,44]],
]
export function makeGuide(canCross,radius){
  const clearance=radius+.064
  let points=null
  function connect(){
    const nodes=spine.map(([x,z])=>({x,z,links:[]}))
    for(let i=0;i<nodes.length;i++){
      const a=nodes[i]
      for(const j of spine[i][2]){
        const b=nodes[j]
        if(!canCross(a,b,clearance))continue
        const d=dist(a,b)
        a.links.push([j,d])
        b.links.push([i,d])
      }
    }
    return nodes
  }
  return (start,end)=>{
    const direct=dist(start,end)
    if(direct<25&&!(start.x< -74&&end.x< -74))return null
    if(!points)points=connect()
    // Expand only promising routes. Equal-cost ties favour the lowest-index
    // junction. All terminal links include the player's actual fractional offset.
    const size=points.length
    const goals=points.map(p=>dist(p,end))
    const seed=points.map(p=>dist(p,start))
    const costs=new Float64Array(size).fill(Infinity)
    const from=new Int16Array(size).fill(-1),done=new Uint8Array(size)
    const crossZ=courtAxis.z-archDepth/2
    const crossesCourt=(start.z-crossZ)*(end.z-crossZ)<0
    const span=crossesCourt?dist(start,points[0])+goals[0]:direct
    const limit=span*1.54+13
    for(let pass=0;pass<size*2;pass++){
      let best=limit,k=-1
      for(let i=0;i<size;i++){
        if(done[i])continue
        const value=Math.min(seed[i],costs[i])+goals[i]
        if(value<best){best=value;k=i}
      }
      if(k===-1)return null
      const p=points[k]
      if(seed[k]<=costs[k]){
        if(!canCross(start,p,clearance)){
          seed[k]=Infinity
          continue
        }
        costs[k]=seed[k]
        from[k]=-1
      }
      done[k]=1
      if(canCross(p,end,clearance)){
        const chain=[{x:end.x,z:end.z}]
        for(let j=k;j>=0;j=from[j]){
          const {x,z}=points[j]
          chain.push({x,z})
        }
        chain.push(start)
        const path=[]
        for(let j=chain.length-1;j>0;){
          let next=0
          while(next<j-1&&!canCross(chain[j],chain[next],clearance))next++
          if(dist(chain[j],chain[next])>.00001||next===0)path.push(chain[next])
          j=next
        }
        return path
      }
      for(const [i,d] of p.links){
        const next=costs[k]+d
        if(!done[i]&&next<costs[i]){
          costs[i]=next
          from[i]=k
        }
      }
    }
    return null
  }
}
