import {clamp,rng} from './math.js'

// An imaginary student's illustrated spread. The drawing uses no embedded
// photographs. The magnifier reuses the vectors, so it also works in a
// software reader and makes no image requests outside the saved game.
const studies=[
  ['树皮',73,99,'浅色的斑一块挨一块。靠近旧枝留下的结，边缘绕成了小漩涡。'],
  ['蕨叶',199,96,'小羽片沿着叶轴排成两行，越靠近叶尖，长得越短。'],
  ['小花',317,112,'绿叶底下藏着几点红。蹲下去，花瓣里还能看到一小圈金黄。']
]

function bark(r){
  let s='<path d="M22 190C41 135 20 112 43 74L31 40L52 26L67 51L92 15L122 25L98 79Q108 98 98 126L121 188Z" fill="#ad9671" stroke="#5f5c42" stroke-width="2"/>'
  s+='<path d="M22 190Q36 164 31 117L47 73L31 40L44 33L58 77Q28 151 53 186Z" fill="#605e46"/><path d="M109 183L91 129Q105 91 90 78L110 31L95 24L71 66L77 140Z" fill="#c4b091"/>'
  const stains=['#655b4a','#c9bc9e','#8d915e','#ded4b9','#827555','#504f3b']
  for(let i=0;i<64;i++){
    const y=r(57,176),x=r(y<79?56:44,89),w=r(2,10),h=r(5,14)
    let p=''
    for(let j=0;j<14;j++){
      const a=Math.PI*j/7,t=r(.54,1.34)
      p+=(j?'L':'M')+(x+Math.cos(a)*w*t+.073*(y-98)).toFixed(1)+' '+(y+Math.sin(a)*h*t).toFixed(1)
    }
    s+='<path d="'+p+'Z" stroke="#645032" stroke-width=".34" fill="'+stains[i%6]+'" opacity=".83"/>'
  }
  return s+'<path d="M68 93C65 74 93 73 97 88C105 117 78 130 70 110Q79 115 82 107C90 92 75 77 68 93" fill="#5e533f" stroke="#6a5737" stroke-width="1.6"/><path d="M73 93C72 84 87 84 89 98Q87 108 81 109Q76 102 73 93" fill="#a8885a" stroke="#d2ae77" stroke-width="1.7"/>'
}
function fern(tx,ty,angle,scale){
  let s='<g transform="translate('+tx+' '+ty+') rotate('+angle+') scale('+scale+')">'
  for(let i=0;i<17;i++){
    const l=(15+23*Math.sin((i+2)*Math.PI/19))*(1-.024*i)
    for(const side of [-1,1]){
      const h=13+7.9*i+(side===1?2:0)
      s+='<g transform="translate('+(h*h*.00121).toFixed(1)+' '+(-h)+') scale('+side+' 1) rotate('+(-11-i*1.79+side*.093*h)+')">'
      s+='<path d="M0 0Q7 -12 '+l+' -8Q8 5 0 0Z" fill="'+(side===1?'#3f6c45':'#6f8a4a')+'" stroke="#315335" stroke-width=".65"/><path d="M1 -1L'+(l*.79)+' -6" stroke="#ded789" stroke-width=".67"/></g>'
    }
  }
  return s+'<path d="M0 0Q2 -79 27 -146" stroke="#3b5629" stroke-width="2.8"/><path d="M1 0Q3 -79 28 -146" stroke="#d7c668" stroke-width="1"/></g>'
}
function flowers(r){
  let s=''
  for(let j=0;j<13;j++){
    const x=321+r(-26,22),y=179+r(-13,12)
    const g=j%3?'#385f3e':'#729c56'
    s+='<g transform="translate('+x+' '+y+') rotate('+r(-64,61)+') scale('+r(.59,1.06)+')"><path d="M0 0Q-28 -21 4 -58Q27 -19 0 0Z" fill="'+g+'" stroke="#344d39" stroke-width="1.2"/><path d="M0 -2L4 -51M1 -19L-8 -33M1 -13L10 -28" stroke="#c5ca79" stroke-width=".86"/></g>'
  }
  for(const [x,y,a,q]of[[321,147,34,.62],[288,86,69,.63],[350,114,23,.75],[336,70,37,.95],[305,105,33,1.16]]){
    s+='<path d="M317 181Q'+(x+10)+' '+y+' '+x+' '+y+'" stroke="#354e2e" stroke-width="2"/><g transform="translate('+x+' '+y+') rotate('+a+') scale('+q+')">'
    for(let i=0;i<5;i++){
      s+='<g transform="rotate('+i*72+')"><path d="M0 1C-15 -11 -11 -22 -1 -21Q14 -23 9 -11Q7 -5 0 1Z" fill="'+(i%2?'#cc3928':'#e4552c')+'" stroke="#a73825" stroke-width=".73"/><path d="M0 -1L-2 -16M0 -1L3 -14" stroke="#f09255" stroke-width=".8"/></g>'
    }
    s+='<circle r="5" fill="#853727"/>'
    for(let j=0;j<8;j++)s+='<circle cx="3.5" cy="1" r="1.3" fill="#ffdb70" transform="rotate('+j*45+')"/>'
    s+='</g>'
  }
  return s
}
let plate=''
function draw(){
  const r=rng(1616)
  let s='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 212" fill="none" aria-hidden="true">'
  s+='<defs><pattern id="botany-grid" width="14" height="14" patternUnits="userSpaceOnUse"><rect width="14" height="14" fill="#f8eed6"/><path d="M14 0H0V14" stroke="#987d51" stroke-opacity=".16"/></pattern>'
  s+='<g id="botany-study"><rect width="400" height="212" fill="url(#botany-grid)"/>'
  s+='<path d="M12 184Q97 198 158 184T392 186" stroke="#ab9262" stroke-opacity=".4" stroke-width="3"/>'
  s+=bark(r)+fern(175,186,-24,.67)+fern(209,191,20,.66)+fern(190,194,-1,1.08)+flowers(r)
  s+='</g><clipPath id="botany-lens"><circle r="53"/></clipPath></defs><use href="#botany-study"/>'
  s+='<g data-lens><path d="M34 35L69 70" stroke="#513e29" stroke-width="16" stroke-linecap="round"/><path d="M38 35L70 67" stroke="#986943" stroke-width="6" stroke-linecap="round"/>'
  s+='<g clip-path="url(#botany-lens)"><use data-zoom href="#botany-study"/></g>'
  s+='<circle r="55" stroke="#3d4d3d" stroke-width="7"/><circle r="57" stroke="#d2b36f" stroke-width="1.6"/><path d="M-44 -20A49 49 0 0 1-17 -45" stroke="#fff" stroke-width="4" opacity=".58" stroke-linecap="round"/></g></svg>'
  return s
}

export function fieldBook(paper){
  const page=document.createElement('section')
  page.className='field-page'
  page.innerHTML='<button type="button" class="field-plate" aria-label="移动放大镜，也可以按左右方向键换一处细看">'+(plate||=draw())+'</button><div class="field-picks"></div><p aria-live="polite" class="field-line"></p>'
  const box=page.querySelector('button'),lens=page.querySelector('[data-lens]'),zoom=page.querySelector('[data-zoom]')
  const actions=page.querySelector('.field-picks'),info=page.querySelector('.field-line')
  let focus=-1,drag=null
  function move(x,y){
    const a=clamp(x,59,341),b=clamp(y,59,153)
    lens.setAttribute('transform','translate('+a+' '+b+')')
    zoom.setAttribute('transform','scale(2.13) translate('+(-x)+' '+(-y)+')')
    const index=x<134?0:x<263?1:2
    if(focus===index)return
    focus=index
    for(const [i,el]of Array.from(actions.children).entries())el.setAttribute('aria-pressed',String(i===index))
    info.textContent=studies[index][3]
  }
  function point(e){
    const r=box.getBoundingClientRect()
    move(clamp((e.clientX-r.left)/r.width*400,26,374),clamp((e.clientY-r.top)/r.height*212,26,186))
  }
  const select=i=>move(studies[i][1],studies[i][2])
  for(const [i,item]of studies.entries()){
    const b=document.createElement('button');b.type='button'
    b.textContent=item[0]
    b.addEventListener('click',()=>select(i))
    actions.append(b)
  }
  box.addEventListener('pointerdown',e=>{
    if(e.button!==0||!e.isPrimary)return
    drag=e.pointerId;box.setPointerCapture(drag);point(e)
  })
  box.addEventListener('pointermove',e=>{if(e.pointerId===drag)point(e)})
  box.addEventListener('lostpointercapture',e=>{if(e.pointerId===drag)drag=null})
  box.addEventListener('click',e=>{if(e.detail===0)select((focus+1)%3)})
  box.addEventListener('keydown',e=>{
    if(e.altKey||e.metaKey||e.ctrlKey)return
    if(e.key!=='ArrowRight'&&e.key!=='ArrowLeft')return
    e.preventDefault()
    select((focus+(e.key==='ArrowRight'?1:2))%3)
  })
  paper.append(page)
  select(0)
}
