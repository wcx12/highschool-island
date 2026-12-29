import framing from './row.json' with {type:'json'}

// The parallel path is aligned to the game track, independently of the
// fictional climb from the gate. Values are model coordinates only.
export const plot=Object.freeze({...framing.layout})
export const rowStop=Object.freeze({
  id:'row',name:'场边梧桐',short:'树列',photo:'row',action:'翻开树下的笔记',
  x:-76,z:-152.15,yaw:-1.263,range:3.12
})
export function besideTrees(x,z,pad=0){
  return x>plot.first-1.16-pad&&x<plot.first+(plot.number-1)*plot.step+1.12+pad&&
    z>plot.rim-pad&&z<rowStop.z+rowStop.range+pad
}
export const rowLocal=({x,z})=>({u:z-rowStop.z,v:rowStop.x-x})
