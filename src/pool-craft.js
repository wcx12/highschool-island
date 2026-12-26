import {Batch,shade} from './mesh.js'
import {PI} from './math.js'
import {paperStars,harbour} from './boat.js'

// Hand-folded hull around a raised diamond. Flat faces meet along creases.
function paper(b){
  const pale='#fff8db',red='#db5633',shadow='#c7976e',inner='#f4d5a1'
  for(const a of [-1,1]){
    const base=[a*.135,.004,0],side=[a*.173,.111,0],mid=[0,.205,0]
    for(const j of [-1,1]){
      const tip=[0,.196,j*.405],heel=[0,.003,j*.246],fold=[a*.083,.09,j*.224]
      const p=[0,.069,j*.283],ridge=[0,.091,j*.14]
      b.quad(base,heel,fold,side,j>0?pale:'#eec693','paint')
      b.quad(fold,heel,tip,tip,j<0?pale:inner,'paint')
      b.quad(tip,side,fold,fold,j<0?shadow:'#ebbc82','paint')
      b.quad(side,tip,p,ridge,j<0?'#f3dbab':'#ffedc1','paint')
      b.quad(side,ridge,mid,mid,shade('#fffcde',j<0?.93:1),'paint')
      b.quad(mid,ridge,[0,.347,0],[0,.347,0],a>0?'#da5324':'#fe9952','paint')
      b.quad([0,.347,0],ridge,side,side,a>0?red:'#ffae51','paint')
      b.beam(side,tip,.009,.009,'#fff7d9','paint')
      b.beam([a*.169,.098,0],[0,.181,j*.399],.012,.012,'#c23e2d','paint')
      b.beam([a*.132,.012,0],heel,.012,.01,'#67453b','paint')
    }
  }
  b.contact(0,-.013,0,.87,1.31,.82)
}
function luckyStar(b,index){
  const ink=['#ef8b0c','#e87236','#d0492c'][index],gold='#ffc04b'
  const pt=k=>{
    const r=k%2===0?.17:.085,theta=PI*k/5
    return [r*Math.sin(theta),r*Math.cos(theta),0]
  }
  for(let j=0;j<10;j++){
    const A=pt(j),B=pt(j+1)
    for(let f of [-1,1]){
      const peak=[0,0,f*.076]
      b.quad(A,B,peak,peak,j%2?ink:gold,'paint')
    }
    b.beam(A,B,.014,.013,'#fff8da','paint')
  }
  b.tube([0,-.022,0],[0,-.19,0],.009,.007,ink,'paint')
  for(let i=0;i<28;i++){
    const xy=j=>[.28*Math.cos(j*PI/14),-.207,.28*Math.sin(j*PI/14)]
    b.tube(xy(i),xy(i+1),.012,.012,i%4===0?ink:'#fff0ba','paint',5)
  }
}
export function makeCraft(scene,palette){
  const b=new Batch('放学时的小纸船',scene,palette)
  const boat=b.fork('方格纸小船')
  paper(boat)
  const flags=paperStars.map(([x,s],i)=>{
    const star=b.fork('纸星 '+i,[x,.231,-s])
    luckyStar(star,i)
    return star.group
  })
  for(let j=-1;j<=1;j+=2){
    b.post(j, -harbour,0,.64,.017,'#9f4831','paint')
    b.orb(j,.646,-harbour,.04,.05,.04,'#e59631','paint')
  }
  for(let i=0;i<9;i++){
    const x=-.893+i*.223,h=.081*(x*x-.83)
    const p=[x-.109,.623+h,-harbour],q=[x+.109,.623+h,-harbour]
    const r=[x,.421+h,-harbour]
    b.quad(p,q,r,r,i%2?'#fffbea':'#da5833','paint')
  }
  b.finish()
  function move(state,still){
    const t=still?0:state.elapsed
    const tilt=Math.sin(t*3.79)*.044
    const o=boat.group
    o.position.set(state.x,.015+Math.sin(t*4.15)*.009,-state.s)
    o.rotation.set(.038+.028*Math.cos(t*3.5)+state.v*.017,-.35*state.vx,tilt-.083*state.vx,'YXZ')
    flags.forEach((star,i)=>{
      star.visible=i>=state.seen
      star.rotation.set(-.19,Math.sin(t*2.18+i)*.56,-.193*Math.sin(i+t*1.42))
      star.position.y=.231+.009*Math.cos(t*4.12+i)
    })
  }
  return {group:b.group,move}
}
