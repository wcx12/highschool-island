import study from './study.json' with {type:'json'}
import {PI,TAU,rng,lerp} from './math.js'
import {shade,rectUV} from './mesh.js'
import {lightHall} from './evening.js'
import {HALL} from './plan.js'
import {hallBody} from './hall-view.js'

const p=study.zhishan.dim
const step=3.9, first=p.first, W=p.bay*11, face=W/2+p.end
const floors=[0,first,first+step,first+step*2,first+step*3,first+step*4,first+step*4+p.roofH]
const col=i=>p.bay*(i-5.5)
const pale='#e9d9bb', shadow='#9c8066', ivory='#f3e4cb', sand='#ddc5a5'
const charcoal='#514840', shale='#494146', bronze='#493931', metal='#342e2a'
const windowFrame='#282528'

export function arcBeam(b,x,z,span,y,sag,top,depth,col,lip=.105) {
  const n=14
  const edge=(s,offset=0)=>y+sag*(1-(s*2-1)**2)+offset
  for(let i=0;i<n;i++){
    const s=i/n,t=(i+1)/n
    const l=x+(s-.5)*span,r=x+(t-.5)*span
    const p0=edge(s),p1=edge(t)
    const L=[l,p0,z],R=[r,p1,z]
    b.quad([l,p0+lip,z],[r,p1+lip,z],[r,top,z],[l,top,z],col,'grain',rectUV(r-l,top-p1))
    b.quad(L,R,[r,p1+lip,z],[l,p0+lip,z],shade(col,.87))
    b.quad([l,p0,z-depth],[r,p1,z-depth],R,L,shade(col,.57))
    b.quad([r,p1,z-depth],[l,p0,z-depth],[l,top,z-depth],[r,top,z-depth],shade(col,.78))
    if(i)b.quad([l,p0,z+.008],[l+.012,p0,z+.008],[l+.012,p0+lip,z+.008],[l,p0+lip,z+.008],shade(col,.6))
  }
}
export function rails(b,x,y,z,w,h=1.03,n=23,ink=metal) {
  b.box(x,y+h,z,w,.06,.066,ink,'metal')
  b.box(x,y+.083,z,w,.036,.043,ink)
  if(b.palette.low)n=Math.floor(n*.62)
  for(let i=0;i<=n;i++){
    const k=(i===0||i===n||i===Math.floor(n*.5))?.054:.026
    b.box(x+(i/n-.5)*w,y+h*.5,z,k,h,k,ink,'plain',{mask:15})
  }
}
function lamp(b,x,y,z,size=1){
  const w=.29*size,h=.81*size,d=.21*size
  b.box(x,y,z+d*.5,w,h,d,'#584740','metal')
  b.box(x,y,z+d*.68,w*.73,h*.82,d*.86,'#ecd594','lantern')
  for(const s of [-1,1]){
    b.box(x,y+s*h*.37,z+d*.54,w*1.12,h*.066,d*1.25,'#694e37','metal')
  }
  b.box(x,y,z+d*1.15,.018*size,h*.75,.015,'#967242')
}
export function frontage(b,x,y,z,w,h,door=false,lit=false){
  const recessed=z< -1
  const mat=lit?'lantern':recessed?'hall-window-panes':'window'
  b.box(x,y+h*.5,z,w,h,.128,windowFrame,'plain',{mask:31})
  b.panel(x,y+h*.5,z+.071,w-.17,h-.16,lit?'#d1975c':recessed?(door?'#40484d':'#666e71'):'#7190a0',mat)
  if(recessed&&!lit){
    // A light stone sill and a narrow transom recess remain readable from the tree.
    b.box(x,y+.047,z+.096,w+.085,.092,.142,'#9b9384','grain')
    b.box(x,y+h+.024,z+.057,w+.079,.064,.118,'#918774','grain')
    for(const s of [-1,1])b.box(x+s*(w/2+.03),y+h/2,z+.031,.056,h,.084,'#988d80','grain')
  }
  const n=door?2:Math.max(2,Math.round(w/.8))
  for(let i=1;i<n;i++){
    const u=x+(i/n-.5)*w
    b.box(u,y+h*.5,z+.086,.039,h-.084,.042,windowFrame)
  }
  b.box(x,y+h*.76,z+.09,w,.049,.044,windowFrame)
  if(door){
    b.box(x,y+h*.18,z+.085,w-.12,h*.29,.027,'#494346')
    b.box(x+.076,y+h*.47,z+.143,.025,.31,.042,'#aa9b86','metal')
  }
}
function floorLine(b,y,i){
  const h=i===0?.56:.446
  const color=i===0?charcoal:pale
  b.box(0,y-h*.5,-1.42,W+.24,h,3.12,color,i===0?'base':'stone')
  b.box(0,y-.052,.105,W+.18,.102,.194,i===0?'#a58f72':ivory,'grain')
  b.box(0,y-h+.03,.095,W+.24,.084,.152,shade(color,.86),'grain')
  b.box(0,y-.007,-1.39,W,.052,2.88,'#c8b49d','grain')
}
function rooftopBed(b,mid,y,random){
  // Small pots, runners and isolated flowers along the gallery above the railing.
  const n=b.palette.low?9:18
  const fern=['#596939','#7a792c','#979844','#ad8839']
  for(let j=0;j<n;j++){
    const x=mid+(j-(n-1)/2)*(p.bay-.55)/n
    const tip=y+random(1.28,1.7),len=random(.13,.59)
    const colour=fern[Math.floor(random(0,4))]
    b.orb(x,tip-.119,.114,random(.154,.284),random(.114,.206),.197,colour,'plain',5,3,.24)
    b.tube([x,tip-.13,.168],[x+.062,tip-len,.243],.013,.008,shade(colour,.69),'plain',4)
    if(b.palette.low)continue
    for(let i=0;i<5;i++){
      const side=1-2*(i%2),u=x+.012*i,v=tip-.193*i*len
      b.quad([u,v,.24],[u+.08*side,v+.065,.314],[u+.162*side,v-.04,.25],
        [u+.068*side,v-.076,.201],shade(colour,random(.77,1.37)),'both')
    }
    if(random()<.51)b.orb(x+.05,tip+.046,.208,.043,.056,.046,random()>.32?'#cd6931':'#973346','plain',4,3,.18)
  }
}
function gallery(b){
  const plants=rng(1031),rooms=[]
  const galleryGlass=b.palette.get('window').clone()
  galleryGlass.metalness=.082
  galleryGlass.roughness=.63
  galleryGlass.emissive.set('#0b1115')
  b.palette.define('hall-window-panes',galleryGlass,{casts:false})
  // Deep covered galleries. Front, soffit, wall and railings are independent surfaces.
  b.box(0,hallBody.h/2,hallBody.z,hallBody.w,hallBody.h,hallBody.d,'#c7b196','stone')
  for(let k=1;k<=5;k++)floorLine(b,floors[k],k-1)
  for(let i=0;i<11;i++){
    const mid=col(i+.5),outside=i<4||i>=7
    for(let k=0;k<=5;k++){
      const y=floors[k]
      const atrium=k<=2&&i>=3&&i<8
      const glaze=k===5?'#353535':atrium?'#8a8072':k===0?'#b4a28f':'#cabda7'
      b.panel(mid,y+1.75,-2.831,p.bay,3.62,glaze,'grain',0,rectUV(p.bay,3.62),[.665,.665,.412,.412])
      const door=(!outside||i%3===0)&&k<5
      const glass=door?
        [[mid-1.68,y+.05,-2.746,1.48,2.91,true],[mid+.749,y+.95,-2.746,2.82,2.01]]:
        [[mid,y+.85,-2.743,p.bay-.96,k===5?2.21:2.11]]
      for(const window of glass)frontage(b,...window)
      rooms.push({x:mid,y,glass,pitch:p.bay,ceiling:floors[k+1],level:k,bay:i})
      if(k>0&&k<5&&(outside||k>2))rails(b,mid,y+.02,.016,p.bay-.46,1.08,37,'#4b3024')
      if(k===5){
        b.panel(mid,y+.59,.01,p.bay-.36,1.1,'#62666b','window')
        for(let j=0;j<3;j++)b.box(mid+(j-1)*p.bay*.31,y+.556,.06,.056,1.15,.074,metal)
        for(let ht of [1.05,1.26,1.72,2.06])b.box(mid,y+ht,.104,p.bay,.078,.098,'#494045','metal')
        b.box(mid,y+1.09,.022,p.bay-.51,.14,.19,'#725442','base')
        rooftopBed(b,mid,y,plants)
      }
    }
    if(outside){
      arcBeam(b,mid,.19,p.bay-.49,first-1.21,.51,first-.43,.66,charcoal)
      if(i!==0&&i!==10){
        b.box(mid,.4,.14,p.bay-.74,.77,.84,charcoal,'base')
        b.box(mid,.782,.14,p.bay-.69,.089,.93,'#7b6a58','grain')
        rails(b,mid,.81,.12,p.bay-.83,.51,25)
        for(let j=0;j<7;j++){
          b.orb(mid+(j-3)*.67,.96,.165,.46,.27,.31,j%2?'#526333':'#435b36','plain',6,3,.2)
        }
      } else {
        for(let i=0;i<3;i++)b.box(mid,.082+.157*i,.72-.27*i,p.bay-.67,.165,.42,'#b3a591','grain')
      }
    }
  }
  for(let i=0;i<12;i++){
    const x=col(i)
    // Dark ground storey and recessed pilaster details.
    b.box(x,first*.5,.008,.76,first,.96,charcoal,'base')
    b.box(x,.435,.003,.874,.87,1.06,'#463938','base')
    b.box(x,first-.126,.055,.83,.21,.997,'#706051','grain')
    if(i<4||i>7)lamp(b,x,first-1.14,.492,.89)
    b.box(x,(floors[5]+p.rail+first)*.5,-.15,.744,floors[5]+p.rail-first,.81,pale,'stone')
    b.box(x,(floors[5]+p.rail+first)*.5,.26,.294,floors[5]+p.rail-first,.11,ivory,'stone')
    for(let k=2;k<=5;k++){
      const y=floors[k]
      b.box(x,y-.32,-.051,.864,.094,.768,sand,'grain')
      b.box(x,y-.206,-.034,.943,.126,.827,ivory,'grain')
      if(i===0||i===11||k===5)lamp(b,x,y+.446,.32,.69)
    }
    b.box(x,floors[5]+2.65,-.27,.558,3.89,.48,shale,'base')
    b.box(x,floors[5]+2.14,-.075,.79,.143,.652,'#786455','grain')
  }
  return lightHall(b,rooms)
}
function portico(b) {
  const top=first+2*step+p.pediment,depth=p.project
  const port=3*p.bay
  for(let i=4;i<=7;i++){
    const x=col(i)
    b.box(x,top*.5,depth*.45,1.04,top,depth*1.13,pale,'stone')
    b.box(x,.89,depth*.43,1.255,1.78,depth*1.27,'#3e322e','base')
    b.box(x,.937,depth*1.077,1.055,1.497,.038,'#45352b','grain',{shade:[.55,.58,.91,.93]})
    b.box(x,1.204,depth*1.095,.613,.398,.047,'#776947','grain')
    b.box(x,1.204,depth*1.108,.533,.35,.028,'#a99e6c','grain')
    for(let n=-1;n<=1;n++)b.box(x+n*.118,1.22,depth*1.121,.064,.096,.027,'#817352','grain')
    b.box(x,.16,depth*.45,1.31,.32,depth*1.3,'#3a3333','base')
    b.box(x,1.775,depth*.45,1.31,.216,depth*1.28,'#5f4c3d','grain')
    b.box(x,1.92,depth*.44,1.14,.138,depth*1.19,ivory,'grain')
    for(const [y,w,h,d] of [[9.05,1.16,.22,.19],[9.235,1.33,.135,.259],[9.436,1.181,.199,.18],[9.62,1.42,.174,.294]]){
      b.box(x,y,depth*.436,w,h,depth+d+.28,ivory,'grain')
    }
    lamp(b,x,4.95,depth*1.02,1.29)
    b.contact(x,0,depth*.42,2.52,3.7)
  }
  for(let i=4;i<=6;i++){
    const x=col(i+.5),w=p.bay-1
    for(let k=1;k<=2;k++){
      const y=floors[k]
      b.box(x,y-.08,depth*.4,w+.13,.54,depth*1.15,sand,'stone')
      b.box(x,y+.41,depth-.185,w,.83,.348,pale,'stone')
      b.box(x,y+.862,depth-.128,w,.119,.507,'#b49a76','grain')
      b.box(x,y-.43,depth-.146,w,.118,.4,'#c9af8b','grain')
      b.box(x,y-.601,depth-.156,w,.205,.282,ivory,'grain')
    }
    arcBeam(b,x,depth,w,10.24,.74,12.25,1.165,'#e7ca9e',.19)
    arcBeam(b,x,depth-.213,w-.093,10.11,.7,11.12,.967,'#7e5e41',.101)
    for(const y of [first-.58,first+step-.58,12.11]){
      b.box(x,y,depth*.211,w-.097,.147,depth*1.339,'#6f5238','grain',{shade:[.44,.44,.79,.83]})
    }
    for(const u of [-1,1]){
      b.box(x+u*(w/2-.035),7.302,depth,.201,5.093,.209,'#dbbc96','grain')
    }
    for(let j=0;j<3;j++)b.box(x,.082+j*.153,depth+.057-j*.31,w,.166,.39,'#a69987','grain')
    b.contact(x,0,depth-.7,5.6,4.2,1.2)
  }
  b.box(0,top-p.pediment*.5,depth*.5,port+1.84,p.pediment,depth*1.21,pale,'stone')
  for(const side of [-1,1]){
    const use=side*(port/2+.835)
    b.box(use,top-.676,depth*.46,.62,1.726,depth*1.339,'#efdab0','grain')
    b.box(use+side*.137,top-1.337,depth*.42,.41,.22,depth*1.337,'#cfaf80','grain')
    b.box(use,top-.067,depth*.436,.754,.274,depth*1.441,ivory,'grain')
    b.box(use,top-.345,depth*.411,.612,.117,depth*1.441,'#b68e63','grain')
  }
  for(const [y,w,h,color] of [[top+.076,1.797,.157,'#86694e'],[top-.105,1.81,.161,ivory],[top-p.pediment,1.88,.155,'#926f55'],[top-p.pediment-.133,1.66,.163,sand]]){
    b.box(0,y,depth*.53,port+w+.488,h,depth*1.33,color,'grain')
  }
  b.panel(0,top-p.pediment*.51,depth*1.152,6.9,1.18,'#fffdf6',b.palette.label('至善楼',{style:'brush',spacing:.77,weight:400,ink:'#342321',shadow:false}))
}
function clockSurface(palette,evening=false){
  return palette.illustration(evening?'evening-dial':'faceted-clock',768,768,(g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle=evening?'#f7e9be':'#fbf5e4';g.fillRect(-384,-384,768,768)
    const ring=(r,c,weight)=>{
      g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=weight;g.strokeStyle=c;g.stroke()
    }
    for(const [r,c,t] of [[375,'#4c3c24',18],[359,'#7a5b37',6],[310,'#846c47',4],[219,'#594735',4],[127,'#635544',6],[44,'#523827',3]])ring(r,c,t)
    const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    g.font='bold 62px Georgia,serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle='#392e26'
    for(let i=0;i<60;i++){
      g.save();g.rotate(TAU*i/60)
      g.fillRect(i%5?-2.4:-6,-354,i%5?5:12,i%5?24:39)
      if(i%5===0){
        g.fillText(numerals[i/5],0,-263)
        g.fillRect(-3,-219,6,93)
      }
      g.restore()
    }
    // Faceted rosette inside the numerals, shared by each face and the night dial.
    g.strokeStyle=evening?'#534335':'#40352d';g.lineWidth=5.5;g.lineJoin='round'
    for(let i=0;i<12;i++){
      g.save();g.rotate(i*TAU/12)
      g.beginPath()
      g.moveTo(0,-224);g.lineTo(39,-144);g.lineTo(0,-72);g.lineTo(-39,-144);g.closePath()
      g.stroke()
      g.beginPath()
      g.moveTo(-39,-144);g.lineTo(0,-173);g.lineTo(39,-144)
      g.stroke()
      g.restore()
    }
    const hands=evening?[[29*PI/30,291,19],[(7+29/60)*PI/6,209,31]]:[[0,292,18],[5*PI/6,192,26]]
    for(const [angle,len,width] of hands){
      g.save();g.rotate(angle)
      g.fillStyle='#1e2226';g.beginPath()
      g.moveTo(-width*.46,52);g.lineTo(-width,-len*.63);g.lineTo(0,-len);g.lineTo(width,-len*.63);g.lineTo(width*.46,52);g.fill()
      g.restore()
    }
    g.fillStyle='#211e1e';g.beginPath();g.arc(0,0,30,0,TAU);g.fill()
  },{bright:true,cut:0})
}
function tower(b) {
  const high=p.towerH,h1=high-p.towerBand,h0=h1-5.14
  const w=p.towerWidth,d=p.towerDepth
  const t=b.fork('钟楼',[-face+p.towerX,0,p.towerZ],p.turn)
  t.box(w/2,h0*.5,-d/2,w-.19,h0,d-.19,pale,'stone')
  t.box(w/2,first/2,-d/2,w+.15,first,d+.14,charcoal,'base')
  t.box(w/2,(h0+high)*.5,-d/2,w-.19,high-h0,d-.19,shale,'base')
  for(const [height,h,over,color] of [[h0-.11,.46,.4,'#302b30'],[h0+.17,.265,.52,'#625657'],[h1-.236,.453,.67,'#342e36'],[h1+.054,.242,.77,'#63585a'],[high-1.08,.241,.382,'#342e34'],[high-.473,.948,.47,'#635556']]){
    t.box(w/2,height,-d/2,w+over,h,d+over,color,'base')
  }
  const dial=clockSurface(b.palette)
  const dayMap=b.palette.get(dial).map,nightMap=b.palette.get(clockSurface(b.palette,true)).map
  const shaded=b.palette.define('shaded-clock',b.palette.get(dial).clone(),{casts:false})
  const glass=b.palette.get('window').clone()
  glass.roughness=.76
  glass.metalness=.23
  glass.emissive.set('#101724')
  b.palette.define('tower-glass',glass,{casts:false})
  function display(side,width,origin,angle){
    const q=t.fork(side,origin,angle)
    const h=high-p.clockDrop,diameter=3.36
    q.box(0,(h1+high)/2,-.081,width-.23,high-h1-.26,.123,'#947d77','base')
    q.box(0,h,-.023,diameter+.364,diameter+.46,.22,'#685250','metal')
    q.panel(0,h,.111,diameter,diameter,'#ffffff',side==='跑道面'?shaded:dial)
    if(side==='跑道面'){
      const edge=diameter/2
      for(const s of [-1,1]){
        q.box(0,h+s*(edge+.098),.166,diameter+.424,.196,.168,'#342923','base')
        q.box(s*(edge+.102),h,.165,.203,diameter,.168,'#443228','base')
        q.box(s*(edge+.43),h,.149,.093,diameter+.33,.253,'#493c37','base')
      }
    }
    for(let s of [-1,1]){
      const dx=s*(width*.5-1.023)
      q.box(dx,h0+2.57,.006,1.67,5.14,.46,'#443b40','base')
      q.box(dx,h0+2.57,.261,.163,5.075,.116,'#292932','metal')
      q.box(dx,h1+.052,.266,1.97,.39,.534,'#625552','base')
      q.box(dx,(h0+first)/2,.048,.327,h0-first,.238,bronze,'base')
      q.box(dx+s*.54,(h0+first)/2,.017,.74,h0-first,.211,sand,'stone')
      q.box(dx+s*.67,(h0+first)/2,.162,.089,h0-first,.075,bronze)
    }
    q.panel(0,h0+2.42,.064,width-3.67,3.84,side==='跑道面'?'#463733':'#816863',side==='跑道面'?'tower-glass':'window')
    for(let i=-1;i<=1;i++)q.box(i*(width-3.67)/3,h0+2.42,.087,.091,3.91,.116,'#241f27','metal')
    // The track-facing side has a narrow inset for the vertical inscription.
    // Angled outer pilasters cast two stripes along its western edge.
    if(side==='跑道面'){
      const height=h0-first,mid=(first+h0)/2
      for(const [x,width,thick,ink] of [[-2.61,.19,.456,'#443c3b'],[-2.031,.71,.36,'#ebd7bb'],[-1.64,.144,.37,'#614843'],[-1.367,.323,.27,'#a38479'],[1.257,.11,.35,'#604b49']]){
        q.box(x,mid,.132,width,height,thick,ink,width>.22?'stone':'base')
      }
      for(const s of [-1,1]){
        const offset=s*2.27
        q.box(offset,h0+2.616,.301,1.29,4.934,.134,'#6b7279','base')
        q.box(offset,h0+2.616,.416,.127,4.9,.13,'#2a2730','metal')
        q.box(offset,h0+.196,.411,1.65,.416,.458,'#57606a','base')
        q.box(offset,h1-.211,.412,1.658,.451,.54,'#474854','base')
        q.box(offset,h1+2.23,.066,1.38,4.28,.233,'#5c606d','base')
      }
      q.panel(0,h0+2.51,.203,2.726,4.018,'#849ab2','tower-glass')
      for(const x of [-1.454,0,1.452])q.box(x,h0+2.52,.273,.144,4.39,.246,'#282939','metal')
      for(const y of [h0+.527,h0+2.678,h0+4.527])q.box(0,y,.228,2.92,.091,.176,'#292a36')
    }
    const track=side==='跑道面'
    q.panel(track?-.037:0,h0-(track?7.024:5.47),.155,1.814,track?5.612:6.04,'#ffffff',q.palette.label('至善楼',{orientation:'vertical',spacing:.41,ink:'#2a2020',weight:400,shadow:false}))
  }
  display('广场面',w,[w/2,0,0],0)
  display('跑道面',d,[0,0,-d/2],-PI/2)
  // Continue the visible fascia and vertical relief around the tower.
  // The small clock through the entry arch is the same model as the one by the track.
  for(const [a,pos,width,key] of [[PI,[w/2,0,-d],w,'背面钟盘'],[PI/2,[w,0,-d/2],d,'侧面钟盘']]){
    const q=t.fork(key,pos,a)
    const h=high-p.clockDrop
    q.box(0,h,-.022,3.88,3.91,.231,'#362f35','metal')
    q.panel(0,h,.107,3.22,3.22,'#fffbf1',dial)
    q.panel(0,h0+2.598,.063,width-2.12,4.19,'#8fa1ac','window')
    for(let s=-1;s<=1;s++)q.box(s*(width-2.12)/3,h0+2.574,.123,.149,4.486,.17,'#342e38','metal')
    for(const s of [-1,1]){
      const x=s*(width/2-.63)
      q.box(x,(h1+h0)/2,.053,.903,h1-h0,.269,'#453c43','base')
      q.box(x,(h1+first)/2,.18,.265,h1-first,.224,'#3c3235','base')
      q.box(x-s*.383,(h0+first)/2,.055,.226,h0-first,.156,'#9a8666','base')
    }
  }
  return night=>{b.palette.get(dial).map=b.palette.get(shaded).map=night?nightMap:dayMap}
}
function endWalls(b){
  for(const s of [-1,1]){
    const x=s*(W/2+p.end/2)
    const endZ=p.corner
    const front=s===-1?3.7:0,dep=15.1-front
    b.box(x,first*.5,endZ-7.55-front/2,p.end+.11,first,dep,charcoal,'base')
    b.box(x,(floors[5]+first+1)*.5,endZ-7.55-front/2,p.end+.1,floors[5]-first+1,dep,pale,'stone')
    if(s===-1){
      // Return into the diagonal tower so that both bands of the track-facing pier remain visible.
      for(const [y,h,ink] of [[0,first,charcoal],[first,floors[5]-first+1,pale]]){
        b.box(x,y+h/2,endZ-.09,p.end+.11,h,.18,ink,'stone')
        if(y>0){
          b.box(x-.984,y+h/2,endZ+.011,.132,h,.157,'#725e51','base')
          for(let k=2;k<=5;k++){
            const yy=floors[k]
            b.box(x,yy-.412,endZ+.062,p.end+.19,.072,.172,'#776352','grain')
            b.box(x,yy+.092,endZ+.094,p.end+.26,.073,.149,'#f2ddc2','grain')
          }
        }
        b.quad([-face+p.towerX,y,p.towerZ],[x-p.end/2-.055,y,endZ-.18],[x-p.end/2-.055,y+h,endZ-.18],[-face+p.towerX,y+h,p.towerZ],ink,'both')
      }
    }
    for(let i=1;i<=5;i++)b.box(x,floors[i]-.17,endZ,p.end+.18,.356,.177,sand,'grain')
    b.box(x,first+8.32,endZ+.006,.12,16.64,.053,shade(pale,.87),'grain')
  }
  // The dark eave begins beside the tower, over the outermost gallery pier.
  // Keep the roof return behind the pier to cover the gap from the opposite side.
  const eave=(y,z,extra,h,d,ink,mat)=>{
    const end=col(0)+.447,w=W+extra/2-.447
    b.box(end+w/2,y,z,w,h,d,ink,mat)
    b.box(end-1.113,y,-8.733,2.227,h,12.4,ink,mat)
  }
  eave(24.06,-7.5,3.7,.811,15.1,'#4c3e3a','base')
  eave(floors[6]-.156,-7.33,3.39,.325,14.66+p.roofZ*2,'#473d42','grain')
  eave(floors[6]-.06,-7.24,3.73,.14,14.97,'#675956','grain')
  eave(floors[6]-.53,-7.39,3.56,.141,15.46,'#2e282a','grain')
  eave(floors[6]-.762,-7.47,3.37,.155,15.29,'#948273','grain')
}
// Unseen rear and end elevations follow the bay rhythm. No real room layout is inferred.
function returnElevation(b){
  const back=b.fork('至善楼 · 背立面',[0,0,-15.75],PI)
  const end=b.fork('至善楼 · 树下山墙',[face+.057,0,p.corner-7.55],PI/2)
  const rand=rng(7436)
  back.box(0,first*.5,0,W+.96,first,.34,charcoal,'base')
  for(let k=0;k<6;k++){
    const h=floors[k],H=floors[k+1]-h
    const ink=k?ivory:'#a19480',mat=k?'stone':'base'
    back.box(0,h+H-.39,.12,W+.73,.267,.39,k===5?charcoal:ink,'grain')
    back.box(0,h+H-.58,.13,W+.8,.146,.33,k===5?shale:shade(ink,.84),'grain')
    for(let j=0;j<11;j++){
      const x=col(j+.5),face=k===0?.24:.107
      const w=p.bay-1.64
      back.box(x,h+1.75,face,w+.38,2.48,.25,shade(k?sand:bronze,.64),mat)
      frontage(back,x,h+.82,face+.143,w,1.99,false,rand()>.91)
      back.box(x,h+.716,face+.126,w+.31,.173,.45,ink,'grain')
      back.box(x,h+2.98,face+.126,w+.29,.216,.492,ink,'grain')
      if(j%2===0){
        back.box(x,h+1.067,face+.388,w+.044,.054,.032,metal,'metal')
        for(const d of [-1,1])back.box(x+d*w*.48,h+.933,face+.339,.042,.316,.065,metal,'metal')
      }
    }
    for(let side of [-1,1]){
      const x=side*3.51
      end.box(x,h+1.844,.046,4.16,2.69,.263,k?shade(sand,.76):charcoal,mat)
      frontage(end,x,h+.794,.212,3.83,2.19,false,k===4&&side===1)
      end.box(x,h+.728,.188,4.31,.147,.565,ink,'grain')
      end.box(x,h+3.123,.107,4.28,.18,.569,k?ivory:bronze,'grain')
      end.box(x,h+2.964,.136,4.28,.112,.44,k?'#b29e83':shale,'grain')
      if(k>0&&k<5){
        end.box(x,h+.972,.434,3.94,.069,.07,metal,'metal')
        for(let a=0;a<10;a++)end.box(x-1.91+a*.425,h+.864,.43,.029,.229,.034,metal)
      }
    }
    end.box(0,h+H-.17,.049,15.36,.337,.279,k===5?shale:ink,'grain')
  }
  for(let i=0;i<12;i++)back.box(col(i),12.08,.18,.57,24.16,.252,i===0||i===11?ivory:sand,'stone',{shade:[.55,.56,1,1]})
  for(const x of [-6.64,0,6.64]){
    end.box(x,first*.5,.094,1.18,first,.44,charcoal,'base')
    end.box(x,first-.33,.18,1.37,.31,.73,'#8f7d6d','grain')
    end.box(x,first+9.6,.103,.91,19.23,.361,pale,'stone')
    end.box(x,first+9.78,.285,.12,18.65,.096,bronze,'base')
  }
  end.box(0,24.049,.119,15.38,.616,.764,shale,'base')
  end.box(0,24.422,.121,15.83,.16,.938,'#80736b','grain')
}
export function buildHall(root){
  const b=root.fork('至善楼',HALL)
  endWalls(b)
  returnElevation(b)
  const dial=tower(b),lighting=gallery(b)
  portico(b)
  b.contact(0,0,0,W+10.5,7.8,1,true)
  return night=>{dial(night);lighting.visible=night}
}
