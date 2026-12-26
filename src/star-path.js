// Hand-drawn outlines for a one-stroke puzzle. The points are imaginary stars.
export const charts=[
  {key:'boat',name:'纸船',message:'把明天想说的话折成一只船，沿嘉陵江漂一小段。',
    dots:[[10,57],[33,80],[68,80],[90,57],[51,57],[51,12],[20,35]],
    path:[0,1,2,3,4,5,6,4,0]},
  {key:'letter',name:'信封',message:'还没想好信要寄去哪儿，先在封角画了个小小的月亮。',
    dots:[[12,31],[50,10],[88,31],[88,79],[12,79],[50,56]],
    path:[4,0,1,2,3,4,5,0,2,5,3]},
  {key:'plane',name:'纸飞机',message:'晚自习结束前，窗外的纸飞机在山那头拐了一道弯。',
    dots:[[10,28],[90,14],[69,84],[46,62],[27,86],[26,51]],
    path:[5,0,1,2,3,4,5,1,3]}
]
export const chartMemories=charts.map(q=>[q.key,q.name,q.message])
const edge=(u,v)=>u<v?u*16+v:v*16+u
export function segments(path){
  return path.slice(1).map((v,i)=>[path[i],v])
}
export function traceChart(chart){
  const lines=new Set(segments(chart.path).map(([u,v])=>edge(u,v)))
  const trace=[chart.path[0]]
  const used=new Set()
  const head=()=>trace[trace.length-1]
  const can=v=>lines.has(edge(head(),v))&&!used.has(edge(head(),v))
  function connect(v){
    if(!Number.isInteger(v)||v<0||v>=chart.dots.length||!can(v))return false
    used.add(edge(head(),v));trace.push(v)
    return true
  }
  function undo(){
    if(trace.length<2)return false
    const t=trace.pop()
    used.delete(edge(t,head()))
    return true
  }
  // Try adjacent free lines first. The longest chart only has ten edges.
  function suggest(){
    if(used.size===lines.size)return head()
    for(let n=0;n<chart.dots.length;n++){
      if(!connect(n))continue
      const possible=suggest()!==null
      undo()
      if(possible)return n
    }
    return null
  }
  return {
    connect,undo,suggest,can,head,
    get path(){return [...trace]},
    get total(){return lines.size},
    get count(){return used.size},
    get complete(){return used.size===lines.size},
    get stuck(){return used.size<lines.size&&!chart.dots.some((_,i)=>can(i))},
    restart(){while(undo()){ /* rewind all edges */ }}
  }
}
