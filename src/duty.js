// Only the predefined ending is saved. The gesture mask stays in memory.
export const dutyNotes=[
  ['again','明天见','粉笔在最后一个点上断了。还好，“明天见”三个字已经写完了。'],
  ['last','再投一球','窗下传来两声拍球的闷响。你写了“再投一球”，又画了个圈。'],
  ['page','别折书角','夹在第一百零三页的纸条，明天还得拿回来。']
]
export const BW=160,BH=48,ERASER=10
export function chalkMap(bytes,width,height){
  const out=new Uint8Array(BW*BH)
  for(let i=0;i<height;i+=2)for(let j=0;j<width;j+=2){
    const pixel=(i*width+j)*4
    if(bytes[pixel]>133&&bytes[pixel+1]>117){
      out[Math.floor(i*BH/height)*BW+Math.floor(j*BW/width)]=1
    }
  }
  return out
}
export function cleaning(ink){
  if(ink.length!==BW*BH||ink.some(k=>k!==0&&k!==1))throw new Error('Invalid board')
  const grid=ink.slice(),total=grid.reduce((s,q)=>s+q,0)
  let left=total
  function wipe(a,b){
    if(!a||!b||![a.x,a.y,b.x,b.y].every(Number.isFinite))return
    const lo=Math.max(0,Math.floor(Math.min(a.y,b.y)-ERASER))
    const hi=Math.min(BH-1,Math.ceil(Math.max(a.y,b.y)+ERASER))
    const l=Math.max(0,Math.floor(Math.min(a.x,b.x)-ERASER))
    const r=Math.min(BW-1,Math.ceil(Math.max(a.x,b.x)+ERASER))
    const dx=b.x-a.x,dy=b.y-a.y,len=dx*dx+dy*dy
    for(let i=lo;i<=hi;i++)for(let j=l;j<=r;j++){
      const k=i*BW+j
      if(!grid[k])continue
      const x=j+.5-a.x,z=i+.5-a.y
      const u=len?Math.max(0,Math.min(1,(x*dx+z*dy)/len)):0
      if((x-u*dx)**2+(z-u*dy)**2<=ERASER*ERASER){
        grid[k]=0;left--
      }
    }
  }
  return {
    wipe,
    get left(){return left},
    get percent(){return this.clean?100:Math.floor(100*(1-left/total))},
    get clean(){return left<=total*.084}
  }
}
