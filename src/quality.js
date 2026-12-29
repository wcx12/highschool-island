// Rendering preferences live separately from the story and the mailbox.
export const DISPLAY_KEY='island.huanghuayuan.display.v1'
export const displayOptions={
  auto:['自动','按设备和走动时的流畅程度调整。'],
  save:['省电','移动时最多每秒 30 帧，降低画面分辨率和远处细节。'],
  crisp:['清晰','优先保留近处纹理和远处轮廓，可能增加耗电。']
}
export function readDisplay(){
  try{
    const saved=localStorage.getItem(DISPLAY_KEY)
    if(Object.hasOwn(displayOptions,saved))return saved
  }catch{}
  return 'auto'
}
export function writeDisplay(name){
  if(!Object.hasOwn(displayOptions,name))return
  try{localStorage.setItem(DISPLAY_KEY,name)}catch{}
}
export function classify({touch=false,memory,cores,maxTexture}){
  if(memory>0&&memory<=2||cores>0&&cores<=2||maxTexture>0&&maxTexture<=4096)return 'low'
  if(touch||memory>0&&memory<=4||cores>0&&cores<=4)return 'mid'
  return 'high'
}
const limits={
  high:[1.8,3310000,3072,1.53],
  mid:[1.44,1420000,1536,2.45],
  low:[1.11,940000,1024,3.1]
}
export function makeDisplay(tier,first='auto'){
  let choice=first,level=0,samples=0,elapsed=0,fast=0,slow=0
  const clear=()=>{samples=elapsed=fast=slow=0}
  function select(name){
    if(!Object.hasOwn(displayOptions,name))return
    choice=name;level=0;clear()
  }
  function measure(ms){
    // Exclude pauses and menu transitions. Require two seconds of sustained
    // slowdown, but a longer steady interval before increasing detail again.
    if(choice!=='auto'||!Number.isFinite(ms)||ms<2||ms>5000){clear();return false}
    // A single long frame can be a pause. Repeated multi-hundred ms
    // frames while moving should not leave a struggling GPU at full size.
    if(ms>200){
      samples=elapsed=fast=0
      slow+=2
    }else if(ms>=64&&slow)slow++
    else slow=0
    if(slow>=16&&level<3){level++;clear();return true}
    if(ms>200)return false
    elapsed+=ms;samples++
    if(elapsed<1850)return false
    const mean=elapsed/samples
    elapsed=samples=0
    if(mean>31&&level<3){level++;fast=0;return true}
    if(mean<21&&level>0)fast++
    else fast=0
    if(fast>=5){level--;fast=0;return true}
    return false
  }
  function params(width,height,dpr,photo=false){
    const [ratio,pixels,shadow,edge]=limits[tier]
    const saving=choice==='save',fine=choice==='crisp'
    const maxDpr=saving?1:fine?Math.min(2,ratio*1.35):ratio
    const ceiling=saving?Math.min(900000,pixels):fine?pixels*1.36:pixels
    const step=photo?0:level
    const scale=[1,.86,.735,.62][step]
    const density=Math.min(dpr,maxDpr,Math.sqrt(ceiling/(width*height)))*scale
    return {ratio:density,shadow:saving||step>1?Math.min(shadow,1024):shadow,
      detail:saving?3.72:fine?1.26:edge/scale,cap:saving?30:60,softFocus:!saving&&tier!=='low'}
  }
  return {select,measure,params,clear,get choice(){return choice},get level(){return level}}
}
