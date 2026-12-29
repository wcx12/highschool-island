import {icon} from './icons.js'
import {mapStops,nearestPlace} from './places.js'
import {rng} from './math.js'

// A souvenir drawing, with deliberately folded distances and no geographic coordinates.
// Four rows leave room for fingers at narrow widths. Labels are inside the
// landscape, slightly staggered below their corresponding illustrations.
export const positions={
  track:[68,68],clock:[192,61],hall:[320,61],xuai:[452,65],
  row:[66,174],bodhi:[196,171],jingyuan:[319,173],library:[450,176],
  gallery:[68,282],pavilion:[193,285],zhixing:[324,280],album:[447,282],
  quay:[69,392],gate:[191,394],motto:[317,396],avenue:[450,394]
}
function sketch(){
  const r=rng(511)
  const rect=(x,y,w,h,c,rad=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+c+'"/>'
  const circle=(x,y,d,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+d+'" fill="'+c+'"/>'
  let svg='<svg viewBox="0 0 520 456" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">'
  // Soft water, contour bands, and a warm cream-colored topographic terrace.
  svg+=rect(0,0,520,456,'#a2cbc2')
  for(let i=0;i<104;i++){
    const x=r(0,520),y=r(0,456)
    svg+='<path d="M'+x+' '+y+'q5 -3 10 0t10 0t10 0" stroke="#e1f1d6" stroke-width="1.4" opacity=".7"/>'
  }
  const cliff='M-25 -4Q48 -26 118 2Q158 12 198 3Q298 -15 393 4T553 40L541 420Q452 457 361 433T159 417Q112 406 113 369Q114 345 73 336Q-12 323 -16 290Z'
  for(let j=4;j>=0;j--)svg+='<path d="'+cliff+'" transform="translate(1 '+j*4+')" fill="'+['#d9dfae','#d5c995','#b2b684','#909875','#7e8967'][j]+'"/>'
  svg+='<g stroke-width="1.6" stroke="#9bb284" opacity=".61">'
  for(let j=0;j<5;j++)svg+='<path d="M-5 '+(201+j*6)+'Q96 '+(194+j*6)+' 154 '+(225+j*6)+'T332 '+(215+j*6)+'T528 '+(230+j*7)+'"/>'
  svg+='</g>'
  const route='M61 396Q143 362 191 394L317 396Q409 360 450 394L463 335Q470 312 447 282L324 280Q262 309 193 285Q125 252 68 282L66 174Q90 144 68 68L192 61L320 61L452 65Q478 111 450 176L319 173Q258 199 196 171L66 174M193 285Q161 218 196 171L192 61M319 173Q280 121 320 61M324 280Q365 231 319 173M450 176L447 282M317 396Q284 344 324 280M191 394Q229 341 193 285'
  svg+='<path d="'+route+'" stroke="#ccb884" stroke-width="19" stroke-linecap="round"/><path d="'+route+'" stroke="#fff4ce" stroke-width="14" stroke-linecap="round"/>'
  const tree=(x,y,size,k=0)=>{
    let v=circle(x+2,y+4,size,'#386b4938')
    v+=circle(x,y,size,['#6f9856','#659368','#c9924f','#8aaa5e'][k])
    v+=circle(x-size*.29,y-size*.21,size*.74,['#97b460','#86a973','#e5b751','#acba5f'][k])
    v+=circle(x-size*.43,y-size*.44,size*.23,'#f3e49f91')
    return v
  }
  for(let i=0;i<242;i++){
    const x=Math.floor(r(0,525)),y=Math.floor(r(-9,432))
    if(x<114&&y>311||x<160&&y>384||x<133&&y<107||y>419)continue
    if(Object.values(positions).some(([u,v])=>Math.hypot(x-u,y-v)<31))continue
    svg+=tree(x,y,Math.round(r(4.5,11)),i%7===0?2:i%2?0:1)
  }
  svg+=rect(14,145,102,13,'#b29977',3)+rect(13,144,103,4,'#ece2ab')
  for(let i=0;i<6;i++){
    svg+=rect(14+i*19,127,4,21,'#885b48')
    svg+=tree(18+i*19,126-i%2*4,13,i%2?0:1)
  }
  svg+=rect(6,240,132,13,'#ad8e62',3)+rect(6,242,132,6,'#fbebbd')
  for(let i=0;i<8;i++)svg+=tree(11+i*17,234+i*.94,11,2)
  for(let i=0;i<6;i++)svg+=tree(399+i*19,370-i*7,11,i%3?2:0)
  svg+='<g transform="rotate(-6 66 61)">'
  for(const [size,c] of [[0,'#a86541'],[2,'#c37754'],[5,'#ecd0a0'],[6,'#c37754'],[10,'#efd4a5'],[11,'#c37754'],[15,'#849f55']])svg+=rect(4+size,24+size,128-size*2,75-size*2,c,38-size)
  svg+='<path d="M68 40V82M25 60H43M92 60H110" stroke="#eee5bd" stroke-width="2"/></g>'
  function house(x,y,w,h,n){
    let q=rect(x+4,y+6,w,h,'#684e4166')
    q+=rect(x,y,w,h,'#f7dcad')
    q+=rect(x-2,y,w+4,5,'#79554a')
    q+=rect(x-1,y+6,w+2,2,'#c48960')
    for(let i=0;i<n;i++)q+=rect(x+5+(w-8)*i/n,y+11,(w-10)/n-3,h-13,'#927e6c')
    return q
  }
  svg+=house(216,24,162,37,12)+house(175,10,37,60,3)+circle(193,27,11,'#f8e5b6')
  svg+='<path d="M193 20V27L199 29" stroke="#774836" stroke-width="2"/>'
  svg+=house(398,26,107,24,8)+rect(430,15,44,35,'#ba9777')+rect(428,14,48,5,'#906c51')
  svg+='<path d="M442 50V40A10 10 0 0 1 462 40V50" fill="#62584a"/>'
  svg+=house(404,128,94,29,7)+house(269,352,91,18,6)+house(415,234,62,27,4)
  svg+=house(279,121,83,24,5)+tree(295,147,9,1)+tree(318,146,10,1)+tree(343,147,9,1)
  svg+=house(282,225,88,35,6)+tree(354,260,11,2)+tree(294,260,12,1)
  svg+=rect(172,237,42,23,'#973c29')+'<path d="M161 237Q188 233 193 215Q198 233 225 237L217 243H169Z" fill="#454741"/>'
  svg+=rect(192,112,8,51,'#a16d54')+tree(196,121,29,0)+tree(174,131,20,1)+tree(218,130,18,3)
  svg+=rect(151,343,13,38,'#ca9c73')+rect(220,343,13,38,'#ca9c73')
  svg+='<path d="M144 345Q191 356 240 345" stroke="#976547" stroke-width="10"/>'
  svg+=rect(40,373,56,27,'#aa804a',3)
  svg+='<path d="M119 372L69 383" stroke="#987648" stroke-width="17"/><path d="M29 355L74 355L66 365H39Z" fill="#945849"/>'
  svg+=rect(39,347,23,9,'#fcf1c7',2)
  svg+='<path d="'+route+'" stroke="#78543e" stroke-dasharray="3 7" stroke-linecap="round" stroke-width="2.5" opacity=".78"/>'
  return svg+'</svg>'
}
let painting=''
export function paperMap(paper,walk,state,choose){
  let direct=false
  const choices=document.createElement('div')
  choices.className='transport'
  const small=document.createElement('p');small.className='muted map-guide'
  const draw=document.createElement('div');draw.className='postmark-map'
  draw.innerHTML=painting||=sketch()
  const near=nearestPlace(walk.position,true)
  function show(){
    small.textContent=direct?'点地名，直接到那儿。':'点地名开始带路，移动即可停下。'
    for(const b of choices.children)b.setAttribute('aria-pressed',String(String(direct)===b.dataset.quick))
  }
  for(const [jump,name,symbol] of [[false,'沿路走','walker'],[true,'直接到达','route']]){
    const b=document.createElement('button');b.type='button';b.dataset.quick=String(jump)
    b.innerHTML=icon(symbol,18);b.append(name)
    b.addEventListener('click',()=>{direct=jump;show()})
    choices.append(b)
  }
  show()
  for(const p of mapStops){
    const xy=positions[p.id]
    if(!xy)continue
    const b=document.createElement('button');b.type='button';b.className='map-stop'
    b.style.left=xy[0]/520*100+'%';b.style.top=xy[1]/456*100+'%'
    b.dataset.stop=p.id
    b.setAttribute('aria-current',near?.id===p.id?'location':'false')
    b.setAttribute('aria-label','图上选点 · '+p.short)
    const label=document.createElement('span');label.textContent=p.short;b.append(label)
    if(state.stamps.includes(p.id==='row'?'avenue':p.id))b.classList.add('marked')
    b.addEventListener('click',()=>choose(p,direct))
    draw.append(b)
  }
  paper.append(choices,small,draw)
  const key=document.createElement('p')
  key.className='map-note muted'
  key.textContent=(near?'现在在'+near.name+'　·　':'')+'岛上示意图，距离经过缩短'
  paper.append(key)
  return p=>choose(p,direct)
}
