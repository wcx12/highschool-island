import {icon} from './icons.js'
import {mapStops,nearestPlace} from './places.js'
import {rng,PI} from './math.js'

// A souvenir drawing, with deliberately folded distances and no geographic coordinates.
const positions={track:[59,62],clock:[164,57],hall:[265,47],xuai:[363,47],bodhi:[266,148],gallery:[66,162],jingyuan:[165,164],
  library:[463,47],pavilion:[465,152],zhixing:[366,158],avenue:[361,268],album:[465,256],motto:[262,274],gate:[162,267],quay:[62,270]}
function sketch(){
  const r=rng(511)
  const rect=(x,y,w,h,c,rad=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+c+'"/>'
  const circle=(x,y,d,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+d+'" fill="'+c+'"/>'
  let svg='<svg viewBox="0 0 520 330" xmlns="http://www.w3.org/2000/svg" fill="none" aria-hidden="true">'
  // Soft water, contour bands, and a warm cream-colored topographic terrace.
  svg+=rect(0,0,520,330,'#a2cbc2')
  for(let i=0;i<104;i++){
    const x=r(0,520),y=r(0,330)
    svg+='<path d="M'+x+' '+y+'q5 -3 10 0t10 0t10 0" stroke="#e1f1d6" stroke-width="1.4" opacity=".7"/>'
  }
  const cliff='M-26 4Q50 -19 113 4Q153 13 188 3Q299 -21 388 8T553 40L528 306Q470 331 355 308T154 285Q113 274 108 233T65 193Q-3 176 -16 109Z'
  for(let j=4;j>=0;j--)svg+='<path d="'+cliff+'" transform="translate(1 '+j*4+')" fill="'+['#d9dfae','#d5c995','#b2b684','#909875','#7e8967'][j]+'"/>'
  svg+='<g stroke-width="1.6" stroke="#9bb284" opacity=".61">'
  for(let j=0;j<5;j++)svg+='<path d="M-5 '+(132+j*6)+'Q89 '+(125+j*5)+' 136 '+(180+j*6)+'T332 '+(173+j*6)+'T527 '+(200+j*7)+'"/>'
  svg+='</g>'
  const route='M46 264L113 247Q124 238 162 267L261 274Q311 251 361 268T465 256Q471 196 366 158L465 152Q368 103 271 139L224 122Q181 105 186 65L72 76L61 125Q93 142 143 148Q191 145 224 122M271 139L316 43M465 152Q478 83 427 47L316 43M465 152Q363 175 165 164L66 162'
  svg+='<path d="'+route+'" stroke="#ccb884" stroke-width="19" stroke-linecap="round"/><path d="'+route+'" stroke="#fff4ce" stroke-width="14" stroke-linecap="round"/>'
  const tree=(x,y,size,k=0)=>{
    let v=circle(x+2,y+4,size,'#386b4938')
    v+=circle(x,y,size,['#6f9856','#659368','#c9924f','#8aaa5e'][k])
    v+=circle(x-size*.29,y-size*.21,size*.74,['#97b460','#86a973','#e5b751','#acba5f'][k])
    v+=circle(x-size*.43,y-size*.44,size*.23,'#f3e49f91')
    return v
  }
  for(let i=0;i<143;i++){
    const x=Math.floor(r(0,525)),y=Math.floor(r(-9,317))
    if(x<120&&y>164||x<345&&y>278||x<133&&y<107||y>305)continue
    if(Math.hypot(x-300,y-124)<57||Math.hypot(x-213,y-266)<51)continue
    svg+=tree(x,y,Math.round(r(4.5,11)),i%7===0?2:i%2?0:1)
  }
  for(let i=0;i<11;i++)svg+=tree(65+i*11,119+i*1.25,8.5,i%3?2:0)
  for(let i=0;i<7;i++)svg+=tree(340+i*8,210-i*8,8.5,i%3?0:3)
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
  svg+=house(208,26,162,37,12)+house(174,16,30,49,3)+circle(189,30,10,'#f8e5b6')
  svg+='<path d="M189 24V30L195 32" stroke="#774836" stroke-width="1.8"/>'
  svg+=rect(341,66,44,24,'#ba9777')+rect(339,65,48,5,'#906c51')
  svg+='<path d="M353 90V83A10 10 0 0 1 373 83V90" fill="#62584a"/>'
  svg+=house(387,66,101,21,8)+house(222,244,78,16,6)+house(439,219,52,22,4)
  svg+=house(131,137,79,22,4)+tree(154,167,9,1)+tree(170,166,8,1)+tree(189,166,8,1)
  svg+=house(329,113,79,32,6)+tree(397,144,11,2)+tree(343,144,12,1)
  svg+=rect(447,125,32,21,'#973c29')+'<path d="M440 125Q457 124 463 106Q471 124 486 125L480 130H446Z" fill="#454741"/>'
  svg+=tree(291,105,25,0)+tree(277,94,17,1)+tree(301,91,19,3)
  svg+=rect(122,231,12,32,'#ca9c73')+rect(190,231,12,32,'#ca9c73')
  svg+='<path d="M120 234Q162 242 204 234" stroke="#976547" stroke-width="9"/>'
  svg+=rect(36,237,47,25,'#aa804a',3)
  svg+='<path d="M110 246L64 248" stroke="#987648" stroke-width="17"/><path d="M34 212L71 212L63 221H45Z" fill="#945849"/>'
  svg+=rect(44,205,19,7,'#fcf1c7',2)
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
    b.style.left=xy[0]/520*100+'%';b.style.top=xy[1]/330*100+'%'
    b.dataset.stop=p.id
    b.setAttribute('aria-current',near?.id===p.id?'location':'false')
    b.setAttribute('aria-label','图上选点 · '+p.short)
    const label=document.createElement('span');label.textContent=p.short;b.append(label)
    if(state.stamps.includes(p.id))b.classList.add('marked')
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
