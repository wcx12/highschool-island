import {pavilion,parapets,stoneRun,stepAt,stairEdges} from './garden-plan.js'
import {rng,TAU} from './math.js'

// A neutral wash with mineral streaks and fine flecks. Each face uses
// the same small sheet, tinted for the changing shade along the steps.
function weather(b){
  return b.palette.illustration('pavilion-stone',352,176,(g,w,h)=>{
    const r=rng(2231)
    g.fillStyle='#f8f8f5'
    g.fillRect(0,0,w,h)
    for(let i=0;i<293;i++){
      const x=r(-7,w+7),y=r(-7,h+7),v=r(4,32)
      g.fillStyle=i%5?'rgba(75,76,67,.063)':'rgba(255,255,255,.4)'
      g.beginPath()
      g.ellipse(x,y,v*.641,v,i%3?r(-.136,.136):r(0,3.14),0,TAU)
      g.fill()
    }
    for(let i=0;i<51;i++){
      const x=r(0,w),y=r(5,.833*h),v=r(1,5)
      const fade=g.createLinearGradient(x,0,x,y)
      fade.addColorStop(0,'rgba(43,46,41,.131)')
      fade.addColorStop(1,'rgba(64,64,57,0)')
      g.fillStyle=fade;g.fillRect(x,0,v,y)
    }
    const grain=g.getImageData(0,0,w,h)
    for(let i=0;i<grain.data.length;i+=4){
      const v=r(-14,14)+r(-11,11)
      for(let k=0;k<3;k++)grain.data[i+k]+=v
    }
    g.putImageData(grain,0,0)
  },{casts:true,cut:0})
}

// Truncate the eight corners of a solid block. An octagonal shaft would
// give a different silhouette and lose the triangular facets at the foot.
export function finial(b,x,y,z,h,col,mat){
  const o=[x,y+h/2,z],ext=[.159,h/2,.151],c=.337
  const point=p=>p.map((v,i)=>o[i]+v*ext[i])
  const outline=[[-1+c,-1],[1-c,-1],[1,-1+c],[1,1-c],[1-c,1],[-1+c,1],[-1,1-c],[-1,-1+c]]
  for(let a=0;a<3;a++)for(const sign of [-1,1]){
    const vertices=outline.map(([u,v])=>{
      const p=[0,0,0]
      p[a]=sign;p[(a+1)%3]=u;p[(a+2)%3]=sign*v
      return point(p)
    })
    for(let i=1;i<7;i+=2){
      const indices=[0,i,i+1,i+2]
      const uv=indices.flatMap(j=>outline[j].map(v=>(v+1)/2))
      b.quad(...indices.map(j=>vertices[j]),col,mat,uv)
    }
  }
  for(const u of [-1,1])for(const v of [-1,1])for(const w of [-1,1]){
    const a=point([u*(1-c),v,w]),p=point([u,v*(1-c),w]),q=point([u,v,w*(1-c)])
    const [b1,b2]=u*v*w>0?[p,q]:[q,p]
    b.quad(a,b1,b2,b2,col,mat)
  }
}

function panel(b,x,z,col,mat){
  const half=stoneRun/2
  b.box(x,-.51,z,stoneRun+.002,.43,.215,col,mat)
  b.box(x,-.276,z,stoneRun,.077,.256,col,mat)
  b.box(x,.487,z,stoneRun+.001,.386,.31,col,mat)
  b.box(x,.303,z,stoneRun,.023,.318,col,mat)
  b.box(x,.663,z,stoneRun,.03,.317,col,mat)
  // Raised rim with two shallow arched ends.
  b.panel(x,.464,z+.162,stoneRun-.075,.211,col,mat,0,undefined,[1.851,1.549,.453,.621])
  for(const dir of [-1,1]){
    const u=x+dir*(half-.008)
    const outline=[[0,.57],[.012,.501],[.014,.453],[.035,.45],[.058,.44],[.069,.42],[.076,.394]]
    let prev=null
    for(const [dx,y] of outline){
      const pt=[u-dir*dx,y,z+.17]
      if(prev)b.beam(prev,pt,.014,.012,'#5d5a55','stone')
      prev=pt
    }
    b.beam(prev,[x,.394,z+.17],.011,.011,'#5d5b56','stone')
    b.beam([prev[0],.385,z+.167],[x,.385,z+.167],.011,.008,col,'grain')
  }
  for(let i=-1;i<=1;i++){
    b.box(x+i*.22,.027,z,.114,.572,.151,col,mat)
    b.box(x+i*.22,.258,z,.156,.087,.18,col,mat)
    b.box(x+i*.22,-.205,z,.151,.087,.184,col,mat)
  }
}

// A continuous stone kerb under the sloping cap. Spanning the full
// triangular space removes the gap visible when looking down from the seat.
function kerb(b,x,w,z,mat){
  const near=stepAt(5)+.081,far=z+.096,bottom=-pavilion.lift-.006
  const left=x-w/2,right=x+w/2
  const a=[left,bottom,near],d=[left,-.443,near],e=[left,bottom,far],h=[left,.114,far]
  const c=[right,-.443,near],f=[right,bottom,far],g=[right,.114,far],k=[right,bottom,near]
  for(const face of [[a,k,c,d],[k,f,g,c],[f,e,h,g],[e,a,d,h],[d,c,g,h]]){
    b.quad(...face,'#88817a',mat)
  }
  b.beam([x,.135,far-.018],[x,-.422,near+.013],w+.009,.068,'#aeb3bd',mat)
  b.beam([x,.16,far-.015],[x,-.397,near+.013],w-.037,.043,x<0?'#7e90ab':'#b3c4e2','grain')
}
export function stair(b){
  const mat=weather(b)
  const lift=pavilion.lift
  const center=(stairEdges[0]+stairEdges[1])/2,width=stairEdges[1]-stairEdges[0]
  for(let i=0;i<5;i++){
    const h=lift*(5-i)/5
    const start=stepAt(i-1),end=stepAt(i)
    b.box(center,-lift+h/2,(start+end)/2,width+.022,h,end-start+.003,'#9c9995',mat)
    b.box(center,-lift+h-.031,(start+end)/2+.005,width+.043,.064,end-start+.03,'#c6c2b8','stone')
    b.box(center,-lift+h-.091,end+.001,width,.032,.006,'#736a60')
  }
  for(const {x:start,dir,z,h,w} of parapets){
    const cool=dir<0
    for(let j=0;j<=3;j++){
      const x=start+dir*stoneRun*j
      const shaft=cool?'#6a6b66':'#c6c6c5'
      const col=cool?'#646760':'#a9aaa7'
      b.box(x,-.167,z,.314,1.139,.283,shaft,mat)
      b.box(x,.485,z,.342,.39,.321,shaft,mat)
      b.box(x,.299,z,.346,.037,.324,col,mat)
      b.box(x,.662,z,.348,.03,.332,cool?'#959581':'#d2cfc8',mat)
      b.box(x-dir*.17,.485,z,.019,.382,.331,cool?'#e0dee0':'#c2c2c2',mat)
      b.box(x-dir*.156,.444,z+.164,.041,.308,.007,cool?'#c2c2c6':'#cfcfcf',mat)
      finial(b,x,.678,z,h,col,mat)
      if(j<3)panel(b,x+dir*stoneRun/2,z,cool?'#646660':'#c8c9c3',mat)
    }
    kerb(b,start,w,z,mat)
  }
}
