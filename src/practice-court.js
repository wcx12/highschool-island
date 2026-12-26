import * as T from 'three'
import {Batch} from './mesh.js'
import {basket} from './hoops.js'
import {bindClassmate} from './classmates.js'
import {createShooter} from './shooting-pose.js'
import {createStudentFactory} from './student.js'
import {high} from './district.js'
import {rng,PI,TAU,clamp} from './math.js'

const position=[-56,high+.053,-151.04],angle=-PI/2
const {height:H,radius:R,ball:B,glass:G}=basket
const ivory='#fff3d5',pad='#11544e',edge='#192f36'
function courtFloor(b){
  const mark=b.palette.illustration('practice-paint',768,1024,(g,w,h)=>{
    const r=rng(28442)
    g.fillStyle='#638d79';g.fillRect(0,0,w,h)
    g.save()
    g.scale(w/7.76,h/11.38);g.translate(3.88,3.15)
    g.fillStyle='#b66042';g.fillRect(-2.246,-1.64,4.492,5.86)
    g.strokeStyle=ivory;g.lineWidth=.052
    g.strokeRect(-3.61,-1.64,7.22,9.54)
    g.strokeRect(-2.246,-1.64,4.492,5.86)
    function line(x,y,u,v){g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()}
    for(const s of [-1,1])for(let k=0;k<4;k++)line(s*2.239,.42+.71*k,s*2.48,.42+.71*k)
    function arc(z,radius,a,b){g.beginPath();g.arc(0,z,radius,a,b);g.stroke()}
    arc(0,1.26,0,PI);arc(0,6.56,.99,PI-.99)
    arc(4.22,1.61,0,PI);g.setLineDash([.37,.286]);arc(4.22,1.61,PI,TAU)
    g.restore()
    for(let i=0;i<45000;i++){
      g.fillStyle=i%2?'#ffe4ae1c':'#18271a1b'
      g.fillRect(r(0,w),r(0,h),r(1,2.7),r(.41,1.86))
    }
  })
  b.box(0,-.038,2.54,7.76,.071,11.38,'#4a6456','base')
  b.floor(0,.001,2.54,7.76,11.38,'#ffffff',mark)
}
function stand(b){
  const thick=G-.059
  for(const s of [-1,1]){
    const x=s*.461
    b.beam([x,.23,-2.34],[s*.33,2.98,-.989],.083,.097,'#9aaea4','metal')
    b.beam([x,.48,-1.39],[x*.71,3.37,thick],.109,.13,pad,'metal')
    b.box(s*.51,.17,-2.11,.103,.34,1.37,edge,'grain')
    for(const z of [-1.54,-2.58])b.orb(x,.124,z,.084,.124,.124,'#233032','grain',8,6)
  }
  b.box(0,.399,-2.13,1.08,.56,1.26,pad,'grain')
  b.box(0,.69,-2.131,1.13,.071,1.27,edge,'grain')
  b.beam([0,.429,-1.64],[0,2.706,-.986],.293,.307,pad,'grain')
  b.beam([0,2.694,-.975],[0,3.073,thick],.156,.151,edge,'metal')
  b.box(0,1.084,-1.264,.438,1.51,.32,'#17625e','grain')
  b.box(0,1.72,-1.097,.451,.051,.023,ivory)
  b.panel(0,1.142,-1.095,.264,.843,'#ffffff',b.palette.label('课间',{orientation:'vertical',ink:ivory,spacing:.15,style:'kai',shadow:false}))
  b.contact(0,.002,-1.94,2.22,2.47,.64,true)
  const boardMat=b.palette.define('practice-board',new T.MeshPhongMaterial({color:'#d0f3ff',transparent:true,opacity:.476,
    side:T.DoubleSide,depthWrite:false,shininess:44}),{casts:false})
  b.panel(0,3.44,G-.017,1.827,1.06,'#ffffff',boardMat)
  for(const s of [-1,1]){
    b.box(.9*s,3.44,thick,.052,1.085,.096,edge,'metal')
    b.box(0,3.44+.517*s,thick,1.853,.051,.096,edge,'metal')
    b.box(.824*s,3.44,G-.007,.035,.917,.009,ivory)
    b.box(0,3.44+.442*s,G-.007,1.67,.037,.009,ivory)
    b.box(.294*s,H+.245,G,.043,.479,.014,ivory)
    b.box(0,H+.245+s*.217,G,.624,.044,.014,ivory)
    b.beam([s*.123,H-.008,-.19],[s*.047,H-.079,G+.027],.016,.021,'#c73921','metal')
    b.box(s*.708,2.912,G-.053,.45,.065,.122,'#215752','grain')
  }
  b.box(0,H-.025,G+.023,.212,.166,.062,'#c24724','metal')
  b.box(0,H-.009,-.296,.146,.029,.126,'#f36225','metal')
  for(let i=0;i<44;i++){
    const at=j=>[R*Math.cos(j*TAU/44),H,R*Math.sin(j*TAU/44)]
    b.tube(at(i),at(i+1),basket.wire,basket.wire,'#fa4c18','metal',8,{smooth:true})
  }
}
function basketNet(b){
  const net=b.fork('棉线篮网',[0,H-.013,0])
  const point=(i,j)=>{
    const a=TAU*(i+(j%2)*.5)/12,r=[R,.214,.194,.171,.15,.141,.145][j]
    return [r*Math.cos(a),-.074*j,r*Math.sin(a)]
  }
  for(let i=0;i<12;i++)for(let j=0;j<6;j++)for(const s of [0,j%2===0?-1:1]){
    net.tube(point(i,j),point(i+s,j+1),.0042,.0042,j<2?'#ff6a46':'#fff7ed','plain',4)
  }
  return net.group
}
function leather(palette){
  const id=palette.illustration('practice-leather',1024,512,(g,w,h)=>{
    const r=rng(872941)
    g.fillStyle='#d86426';g.fillRect(0,0,w,h)
    for(let j=0;j<h;j+=6)for(let x=j%12?0:3;x<w;x+=6){
      g.fillStyle=r()>.42?'#5520144d':'#6f1f1251'
      g.beginPath();g.arc(x,j,2.47,0,TAU);g.fill()
      g.fillStyle='#ffe1ae50';g.beginPath();g.arc(x,j-1.39,1.34,0,TAU);g.fill()
    }
    const stroke=(f,vertical=false)=>{
      for(const [color,width]of [['#993317',14],['#352526',9.3],['#211c19',4]]){
        g.strokeStyle=color;g.lineWidth=width;g.beginPath()
        for(let j=0;j<=256;j++){
          const t=j/256
          if(vertical)g.lineTo(f(t),t*h)
          else g.lineTo(t*w,f(t))
        }
        g.stroke()
      }
    }
    for(const t of [0,.5,1])stroke(()=>t*w,true)
    stroke(()=>h/2)
    for(let k of [-1,1])stroke(t=>h*(.5+k*(.174+.209*Math.sin(t*TAU)**2)))
    g.fillStyle='#532211';g.textAlign='center';g.font='bold 24px serif'
    g.fillText('课 间',790,221)
  })
  const mat=palette.get(id)
  mat.vertexColors=false
  mat.bumpMap=mat.map;mat.bumpScale=.00123;mat.roughness=.73
  return mat
}

export function makeCourt(world){
  const b=new Batch('手记里的半场',world.scene,world.palette,position,angle)
  courtFloor(b);stand(b)
  const net=basketNet(b)
  const group=b.finish()
  const people=new T.Group(),cache=new Map(),create=createStudentFactory(people,world.palette)
  const teammate=create(2,.995),shooter=create(0,1.024,true)
  bindClassmate(teammate,cache,2)
  bindClassmate(shooter,cache,0)
  group.add(people)
  const throwPose=createShooter(shooter)
  const ball=new T.Mesh(new T.SphereGeometry(B,40,22),leather(world.palette))
  ball.name='橙色的篮球'
  group.add(ball)
  const mat=world.palette.get('contact').clone()
  mat.vertexColors=false
  const shadow=new T.Mesh(new T.PlaneGeometry(1,1),mat)
  shadow.rotation.x=-PI/2;shadow.renderOrder=3
  group.add(shadow)
  group.visible=false
  function view(cam,lens){
    const {x,z,rotation,y,fov}=lens
    cam.clearViewOffset()
    cam.aspect=innerWidth/innerHeight;cam.near=.036;cam.fov=fov
    cam.position.set(position[0]-z,position[1]+y,position[2]+x)
    cam.rotation.set(0,angle+rotation,0,'YXZ')
    cam.updateProjectionMatrix();cam.updateMatrixWorld(true)
  }
  function show(){
    group.visible=true
    world.light.set('gold')
    world.light.focus(position[0],9,position[2],13.8,true)
  }
  function hide(){group.visible=false}
  function draw(p,spin,since,start,wave,t){
    ball.position.set(p.x,p.y,p.z)
    ball.rotation.set(spin,.934+spin*.074,-.241,'YXZ')
    const impact=clamp(since*15)*Math.exp(-since*3.93)*Math.cos(since*18.63)
    net.scale.set(1-impact*.068,1+impact*.51,1-impact*.062)
    net.rotation.x=impact*.84
    shadow.position.set(p.x+.061*p.y,.009,p.z-.118*p.y)
    shadow.scale.setScalar(.57+p.y*.27)
    mat.opacity=.96/(1+p.y*1.32)
    throwPose(start,t)
    const side=start.x>=0?-1:1
    teammate.pose({x:side*1.316,y:.007,z:-.672,yaw:PI-side*.38,time:t,delta:1/60,wave})
  }
  return {show,hide,view,draw}
}
