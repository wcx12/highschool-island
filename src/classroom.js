import * as T from 'three'
import {Batch,shade} from './mesh.js'
import {rng,PI,TAU} from './math.js'
import {HALL} from './plan.js'
import {roomSize as size,pairs,rows,deskWidth,chairOffset,tableTop,boardPlane} from './class-plan.js'
import {lessonMaterials,inscription,slate} from './lesson-paint.js'
import {dutyNotes} from './duty.js'

const W=size.width,H=size.ceiling,D=size.depth
const ivory='#fffae4',paint='#e8e7d8',lower='#a8c9bd',steel='#829b9c',trim='#597776'
const honey='#e7b774',deep='#996134',cream='#ffedd4',white='#ffffff',oak='pencilOak'
function notebook(b,x,y,z,r,seed,open=false){
  const w=.172,h=.238
  const ink=['#13877d','#384d68','#ba5836','#719ebc','#dfac3e','#507f76'][seed%6]
  const axis=[Math.cos(r),0,-Math.sin(r)],edge=[Math.sin(r),0,Math.cos(r)]
  const point=(u,v,dy=0)=>[x+u*axis[0]+v*edge[0],y+dy,z+u*axis[2]+v*edge[2]]
  const patch=(X,Z,a,c,dy,color,m='plain')=>b.quad(point(X-a*.5,Z+c*.5,dy),point(X+a*.5,Z+c*.5,dy),
    point(X+a*.5,Z-c*.5,dy),point(X-a*.5,Z-c*.5,dy),color,m)
  const bar=(u,d,width,height,col,dy)=>b.beam(point(u,-d/2,dy),point(u,d/2,dy),width,height,col)
  bar(0,h,w+.006,.018,ink,.009)
  bar(.007,h-.005,w-.014,.019,cream,.01)
  if(open){
    patch(0,0,w,h,.021,white,'workSheet')
    bar(-w,h,w,.016,cream,.008)
    patch(-w,0,w,h,.018,white,'workSheet')
    bar(-w*.5,h,.004,.004,'#c5ac8f',.02)
  }else{
    patch(0,0,w,h,.021,ink)
    patch(-.016,-.058,w*.54,h*.24,.022,ivory)
    for(let j=0;j<2;j++)patch(-.02,-.067+j*.016,w*(.29-.06*j),.003,.023,trim)
    patch(-.073,0,.006,.235,.022,cream)
    patch(.017,.087,.098,.004,.022,cream)
  }
}
function schoolbag(b,x,z,color){
  b.orb(x,.507,z,.159,.21,.107,color,'plain',10,7,.013)
  b.box(x,.517,z,.282,.229,.166,color)
  b.box(x,.468,z+.09,.211,.126,.069,shade(color,.84))
  b.box(x,.509,z+.124,.168,.012,.008,cream)
  for(const s of [-1,1]){
    b.beam([x+s*.113,.367,z-.097],[x+s*.086,.697,z-.071],.028,.034,'#34455a')
    b.beam([x+s*.056,.688,z],[x+s*.047,.742,z],.018,.017,'#34455a')
  }
  b.box(x,.745,z,.107,.016,.016,'#34455a')
}
function classDesk(b,x,z,n,pick){
  const dx=deskWidth,top=tableTop
  const tint=shade(honey,pick(.84,1.08))
  b.box(x,top-.026,z,dx,.043,.458,deep)
  b.box(x,top-.014,z,dx+.003,.028,.46,tint,oak)
  b.box(x,top-.178,z-.017,dx-.068,.021,.338,steel)
  b.box(x,top-.116,z-.186,dx-.071,.133,.023,steel)
  b.box(x,.147,z-.09,.476,.026,.026,trim,'metal')
  for(const s of [-1,1]){
    b.box(x+s*.265,top-.116,z-.017,.035,.135,.341,steel)
    b.box(x+s*.265,.332,z-.047,.037,.561,.049,steel)
    b.box(x+s*.265,.063,z-.01,.048,.035,.404,steel)
    for(let j of [-1,1])b.box(x+s*.265,.032,z-.011+j*.17,.058,.06,.074,'#435558')
    b.box(x+s*.265,.247,z-.047,.045,.031,.061,trim)
  }
  b.contact(x,-.012,z,.973,.91,.76,true)
  const seat=z+chairOffset+pick(-.049,.043)
  b.box(x,.438,seat,.383,.035,.353,shade(honey,.92),oak)
  b.box(x,.699,seat+.177,.369,.13,.029,tint,oak)
  b.box(x,.751,seat+.177,.36,.015,.034,deep)
  for(let j of [-1,1]){
    b.beam([x+j*.151,.018,seat-.148],[x+j*.146,.432,seat-.122],.024,.029,steel)
    b.beam([x+j*.151,.018,seat+.118],[x+j*.146,.708,seat+.169],.025,.029,steel)
    b.box(x+j*.151,.409,seat,.026,.04,.323,steel)
    b.box(x,.197,seat+j*.132,.311,.024,.021,steel)
  }
  b.contact(x,-.013,seat,.603,.702,.84,true)
  if(n%7===0)schoolbag(b,x,seat-.033,n%3?'#394c70':'#42746c')
  const thick=pick(.015,.054)
  if(n%5!==1){
    b.box(x-.068,.616+thick/2,z+.014,.263,thick,.287,n%3?'#e9e1c5':'#a3c1ca')
    b.box(x-.068,.616+thick,z+.014,.266,.006,.291,n%2?'#587481':'#aa5738')
  }
  if(n===13)return
  if(n%4===1){
    for(let j=0;j<3;j++)notebook(b,x-.195,top+.022*j,z-.057,pick(-.143,.166),n+j)
  }
  if(n%6!==3)notebook(b,x+.026,top,z+.039,pick(-.147,.173),n,n%4===0)
  if(n%3!==1){
    const u=x+pick(.17,.238)
    b.tube([u-.016,top+.007,z+.101],[u+.018,top+.007,z-.059],.005,.006,'#344f66','plain',6)
    b.tube([u+.014,top+.007,z-.042],[u+.02,top+.007,z-.068],.008,.008,'#bfd6d4','plain',6)
  }
  if(n%5===0){
    const color=n%2?'#758a95':'#699fa0'
    b.post(x-.255,z-.15,top,.207,.036,color,'metal')
    b.post(x-.255,z-.15,top+.211,.032,.036,trim)
    b.post(x-.255,z-.15,top+.158,.027,.037,'#ede9dc')
  }
}
function foldedNotes(b){
  const x=pairs[0]+.342,z=rows[2],y=tableTop+.004
  notebook(b,x-.169,y,z-.057,.08,3)
  for(const [i,ink] of ['#fff7d3','#8cbfd1','#eab67f'].entries()){
    const u=x-.044+i*.134,w=.117,d=.152,a=z+.061-i*.031
    b.box(u,y+.005,a,w,.01,d,ink)
    b.quad([u-w/2,y+.011,a-d/2],[u-.006,y+.023,a+.017],[u+w/2,y+.011,a-d/2],[u+w/2,y+.011,a-d/2],shade(ink,.88),'both')
    b.post(u,a,y+.024,.002,.012,['#bd7046','#4e7a86','#96353a'][i],'plain',8)
  }
}

function plant(b,x,y,z,scale){
  b.post(x,z,y,.167*scale,.095*scale,'#9b5742','grain',20,.126*scale)
  b.post(x,z,y+.143*scale,.03*scale,.132*scale,'#c8815d','grain',20)
  b.post(x,z,y+.172*scale,.004,.113*scale,'#563a24','plain',20)
  const r=rng(1043+Math.round(Math.abs(z)*100))
  for(let j=0;j<19;j++){
    const a=j*2.39996,s=Math.sin(a),c=Math.cos(a)
    const reach=r(.124,.246),height=r(.09,.222),bend=r(.046,.152),spread=r(.025,.052)
    const pt=(u,v=0)=>{
      const right=v*spread*Math.sin(Math.PI*u)**.79
      const len=u*reach+.012
      const up=.19+height*Math.sin(u*2.041)+u*(height*.44-bend*u*u)-Math.abs(right)*.51
      return [x+scale*(len*s+right*c),y+scale*up,z+scale*(len*c-right*s)]
    }
    const hue=['#43945a','#709742','#2c674b','#6e954f'][j%4]
    b.tube([x,y+.158*scale,z],pt(.2),scale*.003,scale*.0021,hue,'plain',5)
    for(let i=0;i<6;i++){
      const u=i/6,v=(i+1)/6
      b.quad(pt(u),pt(u,-1),pt(v,-1),pt(v),hue,'both')
      b.quad(pt(u,1),pt(u),pt(v),pt(v,1),shade(hue,1.16),'both')
    }
  }
}

function curtain(b,z,sign){
  // Pleated fabric with alternating highlights, turned back at the tie.
  const N=30
  const p=(j,k)=>[
    .188+.027*Math.sin(j*1.395)+Math.cos(k*2.45)*.021,
    [3.364,2.452,1.76,.636][k]+(k===3?.017*Math.sin(.9*j):0),
    z+sign*([.04,.091,.143,.006][k]+[.493,.367,.192,.47][k]*j/N)]
  for(let i=0;i<N;i++)for(let j=0;j<3;j++){
    const a=.78+Math.cos((i+.43)*1.395)*.147
    b.quad(p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1),shade('#5a9897',a),'both')
  }
  b.box(.203,1.742,z+sign*.236,.112,.094,.238,'#c9d8c2')
}
function surround(b){
  const cx=W*.5,left=b.fork('临窗一排',[0,0,0],PI/2)
  b.floor(cx,0,0,W+.03,D+.044,'#e2dcd0','paver',undefined,[1.02,.67,.65,1])
  b.box(cx,H+.04,0,W+.15,.095,D+.12,paint)
  for(const s of [-1,1]){
    b.box(cx,H*.5,s*(D/2+.045),W+.16,H,.09,paint,'grain')
    b.box(cx,.522,s*(D/2-.003),W,1.044,.02,lower,'grain')
    b.box(cx,.06,s*(D/2-.022),W,.12,.028,trim)
    b.box(cx,1.055,s*(D/2-.014),W,.024,.021,trim)
  }
  b.box(W+.05,H*.5,0,.1,H,D+.14,paint,'grain')
  b.box(W,.522,0,.02,1.044,D,lower,'grain')
  b.box(W-.012,.057,0,.04,.114,D,trim)
  b.box(W-.015,1.056,0,.026,.023,D,trim)
  left.box(0,.492,-.037,D,.984,.174,lower,'grain')
  left.box(0,1.003,.043,D,.046,.27,'#e8dec7','grain')
  left.box(0,.063,.049,D,.126,.04,trim)
  left.box(0,3.59,-.074,D,.56,.242,paint,'grain')
  for(let zz of [-4.44,-1.487,1.487,4.44]){
    left.box(zz,2.147,-.053,.541,2.364,.262,paint,'grain')
    left.box(zz,3.39,.213,.075,.031,.391,steel)
  }
  for(const j of [-1,0,1]){
    const Z=j*2.967
    const edge='#4d6062'
    for(const end of [-1.202,0,1.202]){
      left.box(Z+end,2.176,.001,.055,2.346,.132,edge)
      left.box(Z+end,2.176,.071,.026,2.341,.008,'#cad1cc')
    }
    for(const v of [1.042,2.756,3.301]){
      left.box(Z,v,.009,2.449,.061,.127,edge)
      left.box(Z,v,.071,2.449,.019,.012,'#bccfcb')
    }
    for(const side of [-1,1]){
      left.box(Z+side*.603,1.895,-.009,.029,1.694,.083,'#788884')
      left.box(Z+side*.052,1.632,.09,.025,.186,.031,steel)
      curtain(b,Z+side*1.362,-side)
    }
    const a=Z+.61
    plant(b,.073,1.033,a,j===0?.71:1.16)
  }
  b.beam([.22,3.409,-4.64],[.22,3.409,4.62],.035,.036,'#dad5c4')
  const right=b.fork('教室内侧',[W-.022,0,0],-PI/2)
  for(const zz of [-3.628,3.588]){
    right.box(zz,1.233,.014,1.069,2.467,.058,trim)
    right.box(zz,1.19,.05,.96,2.38,.061,'#9b7050',oak)
    right.box(zz,1.749,.083,.622,.746,.027,trim)
    right.box(zz,1.754,.1,.569,.699,.017,'#9bb9bc','grain')
    right.box(zz,.539,.083,.722,.832,.025,'#885b3a',oak)
    right.box(zz+.343,.957,.131,.166,.031,.041,'#b8ac7b','metal')
  }
  for(const z of [-1.825,0,1.825]){
    right.box(z,2.757,.007,1.763,.729,.07,trim)
    for(const side of [-1,1])right.box(z+side*.425,2.76,.048,.793,.637,.018,'#a0b4b1','grain')
  }
  const rear=b.fork('后墙',[cx,0,D/2-.01],PI)
  rear.box(0,1.911,.041,4.63,1.885,.067,trim)
  rear.panel(0,1.911,.082,4.537,1.788,white,'classNews')
  for(const s of [-1,1]){
    rear.box(s*2.85,.449,.249,1.23,.898,.476,steel)
    rear.box(s*2.85,.897,.261,1.238,.036,.528,honey,oak)
    plant(rear,s*2.914,.925,.24,1.74)
    for(let n=0;n<3;n++){
      rear.box(s*2.85+(n-1)*.393,.472,.496,.368,.794,.038,'#a0afa5')
      rear.box(s*2.85+(n-1)*.393,.735,.518,.153,.038,.017,cream)
    }
  }
}
function front(b){
  const cx=W/2,y=1.817,z=boardPlane
  b.box(cx,y,z-.049,4.91,1.526,.092,'#3d5050')
  b.box(cx,y,z-.009,4.847,1.473,.036,'#b5b5a2')
  b.panel(cx,y,z+.011,4.761,1.432,white,'chalkboard')
  b.box(cx,1.071,z+.07,4.92,.032,.151,'#a4acac','metal')
  for(let i=0;i<8;i++)b.box(cx+.17*i-.12,1.097,z+.075,.073,.014,.018,i%3?'#fcf4cd':'#ef9482')
  b.box(2.343,1.111,z+.065,.158,.058,.075,'#622c1b')
  b.box(2.343,1.091,z+.065,.166,.012,.079,'#756556')
  const motto=b.palette.label('公正诚朴',{ink:'#a12e1e',style:'brush',spacing:.357})
  b.panel(cx,3.106,z-.067,2.572,.496,white,motto)
  b.panel(.693,2.812,z+.022,.533,.533,white,'afterClass')
  for(const side of [-1,1]){
    b.box(cx+side*2.988,2.077,z-.091,.602,.863,.062,'#d5d3be')
    b.box(cx+side*2.988,2.073,z-.049,.558,.803,.033,'#f4efd7')
    for(let i=0;i<13;i++){
      b.box(cx+side*2.988,2.335-i*.0417,z-.03,.438-.062*(i%3),i===0?.031:.007,.008,i===0?'#b14e36':trim)
    }
  }
  const desk=b.fork('讲台',[3.382,0,-3.539])
  desk.box(0,.454,0,1.429,.908,.562,'#865132',oak)
  desk.box(0,.937,0,1.574,.072,.645,'#d5914b',oak)
  desk.box(0,.067,0,1.467,.119,.59,'#563b2b')
  desk.box(0,.485,.276,1.122,.543,.073,'#bc8244',oak)
  for(const s of [-1,1])desk.box(s*.674,.54,.289,.039,.792,.038,'#ca8745')
  desk.contact(0,0,0,2.37,1.064,1.27,true)
  notebook(desk,-.2,.976,.04,.37,2,true)
  for(let i=0;i<4;i++)notebook(desk,.417,.976+i*.022,-.034,.17-i*.098,i)
  plant(b,.442,0,-4.189,3.04)
  for(let i=0;i<3;i++){
    const u=2.058+1.532*i
    b.box(u,3.418,-4.209,1.53,.074,.302,steel)
    b.box(u,3.376,-4.21,1.49,.021,.202,'#fffde8','paint')
    b.post(u,-4.22,3.427,.414,.016,steel)
  }
}

function ceiling(b){
  const fans=[]
  for(let a=0;a<3;a++)for(let j=-1;j<=1;j++){
    const x=1.072+a*2.451,z=j*2.79
    if(a===1&&j!==0){
      const spin=b.fork('吊扇',[x,3.348,z])
      b.post(x,z,3.321,H-3.305,.028,steel)
      b.post(x,z,3.28,.137,.142,trim,'metal',16)
      for(let i=0;i<3;i++){
        const u=TAU*i/3
        spin.beam([Math.sin(u)*.124,0,Math.cos(u)*.124],[Math.sin(u)*.732,0,Math.cos(u)*.732],.143,.019,steel)
      }
      fans.push(spin.group)
    }else{
      b.box(x,3.494,z,.279,.063,1.738,'#bcbeb9')
      for(const side of [-1,1]){
        b.post(x,z+side*.708,3.506,H-3.493,.009,steel)
        b.tube([x+side*.069,3.451,z+.846],[x+side*.069,3.451,z-.846],.023,.023,'#fffdef','paint',8)
      }
    }
  }
  return fans
}

// This is an invented interior. A second, matched camera sees the existing
// courtyard through real gaps in the near wall, without creating any new
// physical route around the exterior model.
export function makeClassroom(world){
  const {palette}=world
  lessonMaterials(palette)
  const scene=new T.Scene(),b=new Batch('最后一节课',scene,palette)
  surround(b);front(b)
  const pick=rng(426)
  for(const [i,z] of rows.entries())for(const [j,cx] of pairs.entries()){
    for(const k of [0,1])classDesk(b,cx+(k-.5)*.684,z,i*6+j*2+k,pick)
  }
  foldedNotes(b)
  const fans=ceiling(b)
  b.finish()
  fans.forEach(group=>group.traverse(o=>{if(o.isMesh)o.castShadow=false}))
  const ambient=new T.HemisphereLight('#fffdf4','#cadddd',1.5)
  const key=new T.DirectionalLight('#fff2cf',2.84)
  key.position.set(-8.4,6.55,-4.471)
  key.target.position.set(2.35,.1,.382)
  key.castShadow=true
  const shadow=key.shadow,span=palette.low?512:1536
  shadow.mapSize.set(span,span)
  Object.assign(shadow.camera,{left:-6.7,right:6.7,top:6,bottom:-6,near:.1,far:23})
  shadow.camera.updateProjectionMatrix()
  shadow.normalBias=.007;shadow.bias=-.00018
  const bounce=new T.DirectionalLight('#c8dff4',.877)
  bounce.position.set(5.7,6.71,2.17)
  scene.add(ambient,key,key.target,bounce)
  const outside=new T.PerspectiveCamera()
  const rotation=new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),PI/2)
  const offset=new T.Vector3(HALL[0]+2.03,HALL[1]+6.194,HALL[2]+8.874)
  const windows=new T.Box3(new T.Vector3(-.15,.97,-4.24),new T.Vector3(.11,3.35,4.24))
  const view=new T.Frustum(),matrix=new T.Matrix4()
  let dirty=true,lastPass=false
  function weather(sky){
    const blue=sky==='blue',gold=sky==='gold',wet=sky==='rain'||sky==='shower'
    key.color.set(gold?'#ffc574':blue?'#9dc6f9':wet?'#cfdeff':'#fff2da')
    key.intensity=blue?.48:gold?3.61:wet?.88:3.04
    key.position.y=gold?4.84:6.55
    ambient.intensity=blue?1.66:gold?1.529:1.83
    ambient.color.set(blue?'#ffefba':gold?'#f8efe5':wet?'#dde4f2':'#fffcef')
    bounce.intensity=blue?1.417:.718
    bounce.color.set(blue?'#ffd99b':'#c8dff4')
    dirty=true
  }
  function draw(renderer,camera,t){
    const old=renderer.autoClear
    view.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
    lastPass=view.intersectsBox(windows)
    try{
      if(lastPass){
        outside.copy(camera)
        outside.position.applyQuaternion(rotation).add(offset)
        outside.quaternion.premultiply(rotation)
        outside.updateMatrixWorld(true)
        world.detail(outside,1.5/(outside.projectionMatrix.elements[5]*innerHeight))
        world.update(t)
        renderer.render(world.scene,outside)
        renderer.autoClear=false
        renderer.clearDepth()
      }
      for(const [i,fan] of fans.entries())fan.rotation.y=t*1.88+i
      if(dirty){renderer.shadowMap.needsUpdate=true;dirty=false}
      renderer.render(scene,camera)
    }finally{renderer.autoClear=old}
  }
  function dispose(){
    scene.traverse(o=>o.geometry?.dispose())
    shadow.dispose();shadow.map=null;dirty=true
  }
  let memo
  function updateBoard(key){
    if(memo===key)return
    memo=key
    const tex=palette.get('chalkboard').map,c=tex.image,g=c.getContext('2d')
    const row=dutyNotes.find(n=>n[0]===key)
    if(row)inscription(g,c.width,c.height,row[1])
    else slate(g,c.width,c.height)
    tex.needsUpdate=true
  }
  return {scene,draw,weather,dispose,updateBoard,get windowVisible(){return lastPass}}
}
