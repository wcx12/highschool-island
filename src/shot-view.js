import {PI} from './math.js'
import {basket} from './hoops.js'

// A common pinhole lens for the WebGL court and the illustrated notebook.
export function shotLens(start,w,h){
  const d=Math.hypot(start.x,start.z),ux=start.x/d,uz=start.z/d
  const y=2.143,behind=1.89,fov=w/h<.77?62:h<=415?59:52
  const focal=h*.5/Math.tan(fov*PI/360)
  const x=start.x+ux*behind,z=start.z+uz*behind
  function screen(p){
    const dx=p.x-x,dz=p.z-z
    const k=focal/Math.max(.02,-dx*ux-dz*uz)
    return {x:w*.5+(dx*uz-dz*ux)*k,y:h*.5-(p.y-y)*k,k}
  }
  const goal=screen({x:0,y:basket.height,z:0}),hand=screen(start)
  const radius=Math.max(21,goal.k*basket.radius)
  return {x,y,z,rotation:Math.atan2(ux,uz),fov,screen,goal,hand,radius,w,h}
}
const f=n=>n.toFixed(2)
export function drawPaperCourt(lens){
  const {screen,w,h}=lens
  const path=pts=>pts.map(([x,y,z],i)=>{
    const p=screen({x,y,z})
    return (i?'L':'M')+f(p.x)+' '+f(p.y)
  }).join(' ')
  const line=(pts,col,thick=2,fill='none')=>'<path d="'+path(pts)+'" stroke="'+col+'" stroke-width="'+thick+'" fill="'+fill+'" stroke-linejoin="round"/>'
  const rect=(p,q,r,s,col,outline,thick)=>line([p,q,r,s,p],outline,thick,col)
  const ring=(y,r,t=1)=>Array.from({length:45},(_,i)=>[r*Math.cos(i/22*PI),y,r*Math.sin(i/22*PI)*t])
  const white='#fff6e5',teal='#244c4a',red='#bf4b2a',z=basket.glass
  let art=''
  art+='<path fill="#b0c3a9" d="M0 '+(.57*h)+'q'+[w*.17,-h*.27,w*.38,-h*.098,w*.16,-h*.22,w*.32,-h*.065,w*.11,-h*.083,w*.31,.036*h].join(' ')+'V'+h+'H0Z"/>'
  art+='<rect fill="#7b9885" x="0" y="'+h*.602+'" width="'+w+'" height="'+h*.408+'"/>'
  for(let i=-6;i<=6;i++)art+=line([[i,0,-9],[i,0,3.91]],'#dce8ca',.7)
  art+=rect([-2.24,0,-1.6],[2.24,0,-1.6],[2.24,0,4.21],[-2.24,0,4.21],'#bc7459',white,3)
  art+=line([[0,0,-1.6],[0,2.76,-.71],[0,3.25,z]],teal,11)
  art+=rect([-.915,2.91,z],[-.915,3.97,z],[.915,3.97,z],[.915,2.91,z],'#fff7e8',teal,3)
  art+=rect([-.294,3.08,z],[-.294,3.5,z],[.294,3.5,z],[.294,3.08,z],'none',red,2)
  for(let k=0;k<12;k++){
    const a=PI*k/6
    art+=line([[.236*Math.sin(a),3.05,.236*Math.cos(a)],[.143*Math.sin(a+1.31),2.62,.143*Math.cos(a+1.31)]],white,1.6)
  }
  art+=line(ring(2.62,.143),white,1.6)+line(ring(3.05,.236),red,3.8)
  return art
}
