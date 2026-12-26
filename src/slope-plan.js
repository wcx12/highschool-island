// Shared planter footprints in the arrival district. Gaps coincide with flat landings.
export const slopeBeds=[]
for(const side of [-1,1]){
  for(const [lo,hi] of [[-51,-42.7],[-78,-56],[-98,-83]]){
    const x=side===1?-9.82:-22.37
    const w=side===1?2.47:2.93
    slopeBeds.push({side,x,w,lo,hi})
  }
}
export const slopeSeats=[[-21.3,-53.56,1],[-10.38,-80.5,-1],[-21.36,-80.5,1],[-10.4,-53.6,-1]]
export const memoryPanels=[[-8.2,-46.9,7.96],[-8.2,-66.98,21.74],[-8.16,-90.47,14.88]]
export const slopeWalls=[
  ...slopeBeds.map(({x,w,lo,hi})=>[x-w/2,x+w/2,lo,hi,1.15]),
  ...memoryPanels.map(([x,z,d])=>[x-.34,x+.39,z-d/2,z+d/2,3.53]),
  ...slopeSeats.map(([x,z])=>[x-.4,x+.4,z-1.25,z+1.25,1.02]),
  [-25.36,-21.68,-41.41,-26,5.2],[-32.6,-24.5,-78,-43.5,5.1],[-32.6,-24.6,-94,-82.64,4.4],
  [-7.68,1.38,-50.92,-42.82,4.92],[-7.68,1.38,-78,-56,4.3],[-7.68,.97,-98,-83,4.1]
]
export const slopeStems=[[-15.1,-40.93,.24,6.5],...slopeBeds.flatMap(({x,lo,hi})=>{
  const n=Math.round((hi-lo)/5.1)
  return Array.from({length:n},(_,i)=>[x,lo+(i+.5)*(hi-lo)/n,.36,7.7])
})]
