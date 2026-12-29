import study from './study.json' with {type:'json'}
import {PI,TAU,rng,lerp} from './math.js'
import {shade,rectUV} from './mesh.js'
import {lightHall} from './evening.js'
import {HALL} from './plan.js'
import {hallBody} from './hall-view.js'
import {hallName} from './hall-script.js'

const p=study.zhishan.dim
const step=3.9, first=p.first, W=p.bay*11, face=W/2+p.end
const floors=[0,first,first+step,first+step*2,first+step*3,first+step*4,first+step*4+p.roofH]
const col=i=>p.bay*(i-5.5)
// A common return behind the balcony, estimated from both clock angles and
// the school's low October view. The rear elevation is still conjectural.
export const eaveCorner=Object.freeze([-31.365,26.403,-2.143])
export function copingEdge(x,drop=0){
  const [edge,y,z]=eaveCorner,d=x-edge-.683
  return [x,y+.052+.00462*d-drop,z+.042+.0053*d]
}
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
  if(i>0){
    b.box(0,y-.263,.167,W+.34,.061,.059,'#524439','base')
    b.box(0,y-.345,.169,W+.39,.076,.138,'#dfc8a7','grain')
    b.box(0,y-.471,.053,W+.38,.114,.381,'#baa485','grain')
  }
}
function rooftopBed(b,mid,y,random){
  // Small pots, runners and isolated flowers along the gallery above the railing.
  const n=b.palette.low?9:18
  const fern=['#596939','#7a792c','#979844','#ad8839']
  for(let j=0;j<n;j++){
    const x=mid+(j-(n-1)/2)*(p.bay-.55)/n
    const tip=y+random(1.18,1.937),len=random(.12,.876)
    const colour=fern[Math.floor(random(0,4))]
    b.orb(x,tip-.207,.114,random(.127,.227),random(.116,.183),.172,colour,'plain',5,3,.24)
    b.tube([x,tip-.051,.168],[x+.062,tip-len,.243],.013,.008,shade(colour,.69),'plain',4)
    if(b.palette.low)continue
    for(let i=0;i<5;i++){
      const side=1-2*(i%2),u=x+.012*i,v=tip-.243*i*len
      b.quad([u,v,.24],[u+.08*side,v+.065,.314],[u+.162*side,v-.04,.25],
        [u+.068*side,v-.076,.201],shade(colour,random(.77,1.37)),'both')
    }
    if(random()<.51)b.orb(x+.05,tip+.046,.208,.043,.056,.046,random()>.32?'#cd6931':'#973346','plain',4,3,.18)
  }
}
function gallery(b){
  const plants=rng(1031),rooms=[]
  const parapet=b.palette.get('window').clone()
  parapet.roughness=.467
  parapet.metalness=.091
  b.palette.define('terrace-glass',parapet,{casts:false})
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
        b.panel(mid,y+.654,.015,p.bay-.43,1.186,'#a3b4b7','terrace-glass')
        for(let j=0;j<3;j++){
          const x=mid+(j-1)*p.bay*.31
          b.box(x,y+.65,.059,.048,1.241,.054,metal)
          if(j===1)b.box(x,y+1.531,.041,.074,1.269,.076,'#393844','metal')
        }
        for(const ht of [1.114,1.337,1.834,2.16])b.box(mid,y+ht,.104,p.bay,.065,.087,'#494045','metal')
        b.box(mid,y+1.147,-.096,p.bay-.51,.219,.307,'#836452','base')
        b.box(mid,y+1.267,.042,p.bay-.426,.072,.149,'#594b45','metal')
        b.box(mid,y+2.235,.078,p.bay,.069,.184,'#928179','grain')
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
    const column=eaveCorner[1]-floors[5]-1.186
    b.box(x,floors[5]+column*.5,eaveCorner[2]-.419,.439,column,.423,shale,'base')
    b.box(x,floors[5]+1.721,-.075,.643,1.117,.412,'#725e57','base')
    b.box(x,floors[5]+2.263,-.068,.806,.134,.513,'#a48f7f','grain')
    b.box(x,floors[5]+2.353,-.017,.823,.071,.551,'#3b3538','metal')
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
    for(const [y,w,h,d,ink] of [[8.98,1.237,.164,.239,ivory],[9.105,1.34,.117,.299,'#806a53'],[9.243,1.472,.162,.381,ivory],
      [9.417,1.287,.206,.254,'#765a42'],[9.616,1.583,.191,.444,ivory],[9.771,1.432,.14,.329,'#b99b71']]){
      b.box(x,y,depth*.465,w,h,depth+d+.288,ink,'grain')
    }
    b.box(x,6.837,depth*1.021,.061,3.851,.042,'#b19b79','grain')
    b.box(x,10.963,depth*1.021,.045,2.34,.036,'#b69a79','grain')
    for(const k of [-1,1])b.box(x+k*.441,7.134,depth*1.019,.061,10.24,.053,'#e0c9aa','grain')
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
    arcBeam(b,x,depth-.196,w,10.202,.788,12.25,1.367,'#c3a77d',.16)
    arcBeam(b,x,depth-.299,w-.091,10.12,.719,11.12,.967,'#775a42',.104)
    for(const y of [first-.58,first+step-.58,12.11]){
      b.box(x,y,depth*.271,w-.097,.163,depth*1.414,'#5f4535','grain',{shade:[.44,.44,.79,.83]})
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
  b.box(0,top-.192,depth*1.062,port+2.131,.078,.422,'#6f5645','grain')
  b.box(0,top-p.pediment-.247,depth*.852,port+1.847,.184,1.294,'#b09374','grain')
  b.box(0,top-p.pediment-.368,depth*.834,port+1.8,.074,1.173,'#5c4736','grain')
  hallName(b,depth*1.108)
}
function clockSurface(palette,evening=false){
  return palette.illustration(evening?'evening-dial':'faceted-clock',768,768,(g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle=evening?'#f7e9be':'#fbf5e4';g.fillRect(-384,-384,768,768)
    // Four interlaced roundels surround the illuminated dial. Keep the
    // finer details in the procedural material so that they mip down.
    g.save();g.beginPath();g.rect(-384,-384,768,768);g.arc(0,0,369,0,TAU);g.clip('evenodd')
    for(const x of [-1,1])for(const y of [-1,1]){
      g.save();g.translate(x*314,y*314)
      g.lineWidth=evening?2.8:4.4
      g.strokeStyle=evening?'#966730':'#362719'
      for(let k=0;k<12;k++){
        g.rotate(TAU/12);g.beginPath();g.ellipse(0,59,18,33,0,0,TAU);g.stroke()
      }
      for(const r of [37,56,94,101]){
        g.beginPath();g.arc(0,0,r,0,TAU);g.stroke()
      }
      g.restore()
    }
    g.restore()
    const ring=(r,c,weight)=>{
      g.beginPath();g.arc(0,0,r,0,TAU);g.lineWidth=weight;g.strokeStyle=c;g.stroke()
    }
    for(const [r,c,t] of [[374,'#30261f',19],[352,'#402f22',8],[333,'#342716',5],[215,'#34291d',9],[128,'#4c3a23',7],[44,'#261d19',5]])ring(r,c,t)
    const numerals=['XII','I','II','III','IV','V','VI','VII','VIII','IX','X','XI']
    g.font='bold 121px Georgia,serif'
    g.textAlign='center';g.textBaseline='middle'
    g.fillStyle='#211e1b'
    for(let i=0;i<60;i++){
      g.save();g.rotate(TAU*i/60)
      g.fillRect(i%5?-4:-6,-366,i%5?8:12,32)
      if(i%5===0){
        g.fillText(numerals[i/5],0,-266,115)
        g.fillRect(-4,-221,8,93)
      }
      g.restore()
    }
    // Faceted rosette inside the numerals, shared by each face and the night dial.
    g.strokeStyle=evening?'#a57e44':'#271e1a';g.lineWidth=evening?4:9;g.lineJoin='round'
    for(let i=0;i<12;i++){
      g.save();g.rotate(i*TAU/12)
      g.beginPath()
      g.moveTo(0,-218);g.lineTo(40,-143);g.lineTo(0,-68);g.lineTo(-40,-143);g.closePath()
      g.stroke()
      g.beginPath()
      g.moveTo(-39,-144);g.lineTo(0,-173);g.lineTo(39,-144)
      g.stroke()
      g.restore()
    }
    // A painted game time, consistent on both faces.
    const hands=evening?[[29*PI/30,291,19],[(7+29/60)*PI/6,209,31]]:[[0,328,16],[5*PI/6,191,28]]
    for(const [angle,len,width] of hands){
      g.save();g.rotate(angle)
      g.fillStyle='#1e2226';g.beginPath()
      g.moveTo(-width*.46,52);g.lineTo(-width,-len*.63);g.lineTo(0,-len);g.lineTo(width,-len*.63);g.lineTo(width*.46,52);g.fill()
      g.fillStyle='#375570';g.fillRect(-width*.27,-len*.93,width*.44,len*.91)
      g.restore()
    }
    g.fillStyle='#211e1e';g.beginPath();g.arc(0,0,30,0,TAU);g.fill()
  },{bright:true,cut:0})
}
function tower(b) {
  const high=p.towerH,h1=high-p.towerBand,h0=h1-5.14
  const w=p.towerWidth,d=p.towerDepth
  const t=b.fork('钟楼',[-face+p.towerX,0,p.towerZ],p.turn)
  // Both ends share the same brown stone, lit differently by direction.
  b.palette.define('tower-slate',b.palette.get('base').clone())
  b.palette.metric.add('tower-slate')
  t.box(w/2,h0*.5,-d/2,w-.19,h0,d-.19,pale,'stone')
  t.box(w/2,first/2,-d/2,w+.15,first,d+.14,charcoal,'base')
  // Carve a recess on the end nearest the track. On an oblique view the
  // left return of the opening partly hides the clock and its casing.
  t.box(w/2+.253,(h0+high)*.5,-d/2,w-.696,high-h0,d-.19,shale,'tower-slate')
  for(const [height,h,over,color] of [[h0-.11,.46,.4,'#302b30'],[h0+.17,.265,.52,'#625657'],[h1-.236,.453,.67,'#342e36'],[h1+.054,.242,.77,'#63585a'],[high-1.08,.241,.382,'#342e34'],[high-.473,.948,.47,'#635556']]){
    t.box(w/2,height,-d/2,w+over,h,d+over,color,'tower-slate')
  }
  const dial=clockSurface(b.palette)
  const dayMap=b.palette.get(dial).map,nightMap=b.palette.get(clockSurface(b.palette,true)).map
  const shaded=b.palette.define('shaded-clock',b.palette.get(dial).clone(),{casts:false})
  // At 500 px the track-side face is about twenty pixels wide. Keep
  // the existing dial and hands. Restore the contrast between their
  // dark strokes and the lighter ground after mip filtering.
  const dialContrast=b.palette.dialContrast={value:0}
  b.palette.get(shaded).onBeforeCompile=shader=>{
    shader.uniforms.dialContrast=dialContrast
    shader.fragmentShader='uniform float dialContrast;\n'+shader.fragmentShader.replace('#include <map_fragment>',`
      #include <map_fragment>
      #ifdef USE_MAP
        vec2 extent=fwidth(vMapUv);
        float small=smoothstep(.006,.043,max(extent.x,extent.y));
        float density=dot(diffuseColor.rgb/max(diffuse,vec3(.01)),vec3(.213,.715,.072));
        float paper=pow(smoothstep(.012,.996,density),3.747);
        vec3 dial=mix(vec3(.006,.008,.005),vec3(.906,.821,.389),paper);
        diffuseColor.rgb=mix(diffuseColor.rgb,dial,dialContrast*small);
      #endif`)
  }
  const glass=b.palette.get('window').clone()
  glass.roughness=.76
  glass.metalness=.23
  glass.emissive.set('#101724')
  b.palette.define('tower-glass',glass,{casts:false})
  function display(side,width,origin,angle){
    const q=t.fork(side,origin,angle)
    const track=side==='跑道面'
    const h=high-p.clockDrop+(track?.227:0),diameter=track?3.341:3.286
    const inset=track?-.341:.111
    q.box(0,(h1+high)/2,inset-.192,width-.23,high-h1-.26,.123,track?'#28222c':'#a28b83','tower-slate')
    q.box(0,h,inset-.134,diameter+.364,diameter+.46,.22,'#423330','metal')
    q.panel(0,h,inset,diameter,diameter,'#ffffff',track?shaded:dial)
    if(track){
      const edge=diameter/2
      for(const s of [-1,1]){
        q.box(0,h+s*(edge+.134),-.171,diameter+.36,.267,.445,'#211c20','tower-slate')
        q.box(s*(edge+.087),h,-.17,.174,diameter,.473,'#29232b','tower-slate')
        q.box(s*(edge+.33),h,-.053,.243,diameter+.49,.572,'#413c46','tower-slate')
        q.box(s*(edge+.858),h,-.242,1.741,diameter+1.289,.558,'#4f4951','tower-slate')
        q.box(s*(edge+.144),h,-.076,.053,diameter,.315,'#261f27','metal')
      }
    }
    for(let s of [-1,1]){
      const dx=s*(width*.5-1.023)
      q.box(dx,h0+2.57,.006,1.67,5.14,.46,'#443b40','tower-slate')
      q.box(dx,h0+2.57,.261,.163,5.075,.116,'#292932','metal')
      q.box(dx,h1+.052,.266,1.97,.39,.534,'#625552','tower-slate')
      q.box(dx,(h0+first)/2,.048,.327,h0-first,.238,bronze,'tower-slate')
      q.box(dx+s*.54,(h0+first)/2,.017,.74,h0-first,.211,sand,'stone')
      q.box(dx+s*.67,(h0+first)/2,.162,.089,h0-first,.075,bronze)
    }
    if(!track){
      q.panel(0,h0+2.42,.064,width-3.67,3.84,'#886963','window')
      for(let i=-1;i<=1;i++)q.box(i*(width-3.67)/3,h0+2.42,.087,.091,3.91,.116,'#241f27','metal')
    }
    // The track-facing side has a narrow inset for the vertical inscription.
    // Angled outer pilasters cast two stripes along its western edge.
    if(track){
      const height=h0-first,mid=(first+h0)/2
      for(const [x,width,thick,ink] of [[-2.61,.19,.456,'#443c3b'],[-2.031,.71,.36,'#ebd7bb'],[-1.64,.144,.37,'#614843'],[-1.367,.323,.27,'#a38479'],[1.257,.11,.35,'#604b49']]){
        q.box(x,mid,.132,width,height,thick,ink,width>.22?'stone':'base')
      }
      for(const s of [-1,1]){
        const offset=s*2.324
        q.box(offset,h0+2.616,.094,1.74,4.934,.476,'#453d42','tower-slate')
        for(const dx of [-.471,.425])q.box(offset+dx,h0+2.616,.402,.124,4.9,.145,'#19171d','metal')
        q.box(offset,h0+.196,.411,1.65,.416,.458,'#57606a','tower-slate')
        q.box(offset,h1-.211,.412,1.658,.451,.54,'#474854','tower-slate')
        q.box(offset+s*.404,h1+2.23,.066,1.335,4.28,.211,'#504b50','tower-slate')
      }
      q.box(0,h0+2.544,-.154,3.428,5.041,.699,'#443c41','tower-slate')
      q.box(.167,h0+1.601,.217,1.962,3.04,.164,'#22202a','tower-slate')
      q.panel(.167,h0+1.604,.31,1.591,2.772,'#365781','tower-glass')
      for(const x of [-.795,0,.795])q.box(.167+x,h0+1.615,.326,.095,3.012,.094,'#15121c','metal')
      for(const y of [1.014,2.023])q.box(.167,h0+y,.319,1.751,.027,.061,'#292a36')
      q.box(.167,h0+3.162,.357,2.11,.085,.249,'#282439','tower-slate')
    }
    if(track)hallName(q,-.042,-.116,h0-7.014,true)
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
// The raised corner on the track side can also be seen by the bodhi
// and under the angled clock. This short return catches morning light.
// Its upper profile is estimated from the two oblique views.
const cornerTop=[[-34.157,21.241],[-33.133,22.515],[-32.041,22.136],[-31.404,22.41]]
function cornerPier(b){
  const base=first,top=cornerTop[0][1]
  const left=-34.227,front=.459,back=-1.726
  const side=(back+front)/2,length=front-back
  b.box(left,(base+top)*.5,side,.177,top-base,length,'#ffefd8','stone')
  b.box(left+.112,(base+top)*.5,front,.118,top-base,.082,'#826650','base')
  b.box(-31.719,(base+22.041)*.5,.339,.303,22.041-base,.235,'#efdbc1','stone')
  for(let k=2;k<=5;k++){
    for(const [dy,h,r,ink] of [[-.421,.111,.088,'#9b7453'],[-.291,.162,.043,'#ebdab2'],[.078,.095,.147,'#ffe7cb']]){
      b.box(left-r,floors[k]+dy,side,.195,h,length+.076,ink,'grain')
    }
  }
  for(let j=1;j<cornerTop.length;j++){
    const [l,a]=cornerTop[j-1],[r,c]=cornerTop[j]
    const u=[l,a,front],v=[r,c,front],w=[r,c,back],q=[l,a,back]
    b.quad([l,20.332,front],[r,20.332,front],v,u,'#e1ccaf','stone',rectUV(r-l,1.72))
    b.quad([l,20.332,back],q,w,[r,20.332,back],'#958378')
    b.quad(u,v,w,q,'#786759','grain')
    const high=t=>[t[0],t[1]+.071,t[2]+.065]
    b.quad(u,v,high(v),high(u),'#65564a','both')
    if(j===1)b.quad([l,20.33,back],[l,20.33,front],u,q,'#fff1db')
    if(j===cornerTop.length-1)b.quad([r,20.33,front],[r,20.33,back],w,v,'#b3a292')
  }
  b.box(left-.096,top+.049,side,.143,.097,length+.343,'#efcf9e','grain')
  // Short horizontal bands on the reveal meet the posts on the front.
  for(const dy of [-.12,.51]){
    b.box(-33.064,21.096+dy,front+.041,2.107,.082,.156,'#8d7663','base')
    b.box(-33.064,21.206+dy,front+.036,2.115,.144,.131,'#ffebc5','stone')
  }
}
function endWalls(b){
  cornerPier(b)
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
  const [edge,y,z]=eaveCorner
  function fascia(top,drop,inset,h,back,ink,mat='grain'){
    const x0=edge+drop,x1=face-.37-drop,front=z-inset
    b.box((x0+x1)/2,y-top-h/2,(front+back)/2,x1-x0,h,front-back,ink,mat)
  }
  // The three lips have different projections. The darker strip below
  // belongs to the wall behind the centred metal supports, not the cap.
  // The coping sits slightly proud of the flat fascia, with a thin cap
  // returning behind it. Projection and thickness are estimated from the
  // three visible skylines; the two unobserved terminations stay plain.
  const outer=face-1.38,inner=edge+.683
  const a=copingEdge(inner),c=copingEdge(outer),aa=copingEdge(inner,.161),cc=copingEdge(outer,.161)
  const deep=v=>[v[0],v[1],z-.514]
  b.quad(aa,cc,c,a,'#474758','both')
  b.quad(a,c,deep(c),deep(a),'#73747d','both')
  b.quad(aa,deep(aa),deep(cc),cc,'#1d1a29','both')
  b.quad(aa,a,deep(a),deep(aa),'#54535c','both')
  b.quad(cc,deep(cc),deep(c),c,'#54535c','both')
  // Close the back and return to the fascia even at the deeper end.
  b.quad(deep(cc),deep(aa),deep(a),deep(c),'#252736','both')
  const support=([x,v])=>[x,v,z-.055]
  const bearing=([x])=>[x,y-.182,z-.055]
  b.quad(bearing(a),bearing(c),support(cc),support(aa),'#282635','both')
  fascia(0,0,0,.195,-15.942,'#343341')
  fascia(.195,.055,.133,.432,-15.85,'#1d1a29','base')
  fascia(.627,.02,.028,.135,-15.78,'#9a99a7')
  fascia(.762,.078,.136,.609,-15.745,'#1a1823','base')
  fascia(1.371,.106,.319,1.201,-15.535,'#211e2b','grain')
  fascia(2.572,.139,.449,.841,-2.871,'#31303b','base')
  b.box(edge-1.274,24.14,-9.43,2.66,.412,12.74,shale,'base')
  b.box(0,24.09,-15.803,W+.71,.322,.398,'#514841','grain')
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
