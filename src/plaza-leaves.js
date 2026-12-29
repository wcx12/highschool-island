import {add,mix3,mul,rng,unit} from './math.js'
import {blend,shade} from './mesh.js'
import {card,shrub} from './trees.js'

// A spray of folded blades drawn in two tones. One small cutout is shared by
// the hedge, trimmed crowns and low bamboo, including the view from the gate.
export function lanceLeaves(palette){
  const size=palette.low?128:256
  return palette.illustration('plaza-lances',size,size,(g,w,h)=>{
    const r=rng(14913)
    g.scale(w/256,h/256)
    g.lineCap='round'
    for(let i=-2;i<=2;i++){
      const u=126+30*i,v=Math.abs(i)*9+13
      g.strokeStyle='#9c9b91'
      g.lineWidth=2.5
      g.beginPath();g.moveTo(128,231);g.quadraticCurveTo(u,160,u,v);g.stroke()
      for(let a=0;a<=9;a++){
        const x=128+.091*a*(u-128)+r(-9,8)
        const y=195-(195-v)*a*.099
        const reach=(a%2?-1:1)*r(22,55)*(1-.033*a)
        const lift=r(33,69)*(1-.049*a)
        const dx=r(7.6,12.5),dy=r(-4,2)
        for(const s of [-1,1]){
          g.fillStyle=s===1?'#ffffff':i%2?'#b8b8b8':'#cdcdcd'
          g.beginPath()
          g.moveTo(x,y)
          g.bezierCurveTo(x+reach*.6+dx*s,y-lift*.68+dy,x+reach*.9+dx*s,y-lift,x+reach,y-lift)
          g.quadraticCurveTo(x+reach*.8,y-lift,x,y)
          g.fill()
        }
      }
    }
  },{double:true,cut:.206,casts:true,rough:.91})
}

// Each tuft has a tight cone of light at its top and rim. Shade inside
// keeps the low branches behind the inscription visually separate.
function cluster(b,root,spec,index,r){
  const [x,y,z,rx,ry,rz,hot,cool,n]=spec,low=b.palette.low
  const tip=[x,y,z],kink=add(mix3(root,tip,.68),[0,.43,-.19])
  b.tube(root,kink,.046,.031,'#656145','bark',6)
  b.tube(kink,tip,.038,.011,'#737444','bark',5)
  tips(b,index,spec)
  shrub(b,x,y-ry*.149,z,rx*.843,ry*.887,rz*.626,cool,4381+index*317,low?25:54)
  const count=low?Math.round(n*.582):n
  for(let i=0;i<count;i++){
    const a=i*2.4+index*1.67,s=Math.sin(a),c=Math.cos(a)
    const height=r(-.86,1),ring=Math.sqrt(1-height*height)*r(.93,1.125)
    const point=[x+rx*c*ring,y+ry*height,z+rz*s*ring]
    const w=r(.181,.386)*(low?1.263:1),h=w*r(.82,1.39)
    const bend=r(.222,.94)*h
    const bright=(height+1)*.5
    const ink=shade(blend(cool,hot,.031+.969*bright**2.938),r(.547,1.938))
    const right=mul([-s+.397*r(-1,1),r(-.19,.19),c],w)
    const up=[c*bend,-h*(1.179-.46*bright),s*bend]
    card(b,point,right,up,ink,'plaza-lances',unit([c,.226+bright*.98,s]))
  }
}
const bamboo=[
  [6.517,2.821,.562,1.181,1.039,.548,'#a6db45','#1b2a22',102],
  [6.672,3.967,.6,1.126,.603,.6,'#b5df71','#253d31',121],
  [7.48,3.065,.772,1.115,1.073,.368,'#9bc436','#1c2829',141],
  [7.65,4.037,.907,1.384,.68,.458,'#afe577','#263c33',133],
  [8.12,4.91,.69,1.17,.799,.51,'#a9cd63','#38553a',136],
  [9.115,2.963,.773,.966,1.18,.552,'#7db547','#152822',133],
  [9.327,3.943,.794,.896,.818,.541,'#b4e974','#30452e',117]
]
const ferns=[
  [10.961,1.651,.611,.964,.53,.784,'#8eaa7c','#142d24',72],
  [11.554,2.413,-.028,.778,.626,.667,'#9cba65','#244218',84],
  [12.091,2.164,.653,.597,.906,.531,'#b3dd59','#375921',72],
  [12.502,2.566,.538,.777,.721,.643,'#b9d86b','#405832',86],
  [12.719,2.126,.581,.772,1.209,.669,'#b8dc7c','#355723',99],
  [13.703,2.414,.224,.743,.933,.514,'#b4d76e','#495624',88]
]

// Slender tips stand clear of the overlapping sprays. Share each fold at
// the centre vein. They remain readable up close on the player's side path.
function tips(b,index,spec){
  const [x,y,z,rx,ry,rz,hot,cool]=spec
  const r=rng(113890+13419*index)
  const fern=index>=12
  const count=b.palette.low?(fern?13:19):(fern?27:39)
  for(let j=0;j<count;j++){
    const a=r(-.56,3.79),s=Math.sin(a),c=Math.cos(a)
    const y0=r(fern?-.23:-.55,1.41),h=Math.sin(y0),k=Math.cos(y0)
    const start=[x+rx*k*c,y+ry*h,z+rz*k*s]
    const span=r(.067,.272),normal=unit([c,.732+h*.281,s])
    const tint=blend(cool,hot,(.5+.5*h)**3.12)
    const root=r(.17,.391)
    for(let i=-3;i<=3;i++){
      const dir=a+i*r(.341,.516)
      const angle=[Math.cos(dir),Math.sin(dir)]
      const v=angle[0],w=angle[1],l=r(.192,.425)*(fern?.795:1),thick=r(.0097,.024)
      const o=add(start,[c*span,.051-c*.026,s*span])
      const p=add(o,[v*l*.55,root*h*.23-l*.093,w*l*.55])
      const end=add(o,[v*l*.974,l*r(-1.1,-.148)+h*.049,w*l*.974])
      const edge=[w*thick,thick*.694,-v*thick]
      const col=shade(tint,r(.514,2.119))
      b.quad(o,add(p,edge),end,add(p,mul(edge,-1)),col,'both',undefined,normal,[.604,1.094,.497,1.51])
    }
  }
}

// Veins and torn edges of the broader leaves behind the pair. Each leaf
// has its own arch and folds back at the tip, instead of facing the camera.
function fan(b,root,spec,r,short=false){
  const [tx,ty,tz,w,arch,ink]=spec
  const d=short?.193:.43
  const base=[root[0]+(tx-root[0])*d,root[1]+(ty-root[1])*(short?.4:.77),root[2]+(tz-root[2])*d]
  b.tube(root,base,short?.013:.034,short?.009:.029,'#506531','bark',5)
  const n=short?5:11
  const a=unit([tx-base[0],0,tz-base[2]])
  const cam=r(-.78,.8)
  let prev,prevShade
  for(let j=0;j<=n;j++){
    const t=j/n,v=Math.sin(t*Math.PI),height=arch*v
    const o=mix3(base,[tx,ty,tz],t)
    o[1]+=height
    const radius=w*(.019+.981*Math.sqrt(v))
    const row=[o],light=.715+.55*t+.367*Math.sin(t*Math.PI*.91)
    for(const s of [-1,1]){
      const l=r(.84,1.045)*radius*(!short&&j%5===1&&s<0?.836:1)
      row.push(add(o,[-s*a[2]*l,l*(.374+s*cam),s*a[0]*l]))
    }
    if(prev)for(const k of [1,2]){
      const fold=k===1?.68:1.07
      b.quad(prev[0],prev[k],row[k],o,ink,'both',undefined,unit([-.266,.91,.21]),
        [prevShade,prevShade*fold*r(.74,1.05),light*fold*r(.81,1.06),light])
    }
    if(!short&&prev){
      const thick=.018*(1-.65*t)
      b.tube(prev[0],o,thick,thick,'#849244','plain',5)
      for(const k of [1,2]){
        const a=mix3(prev[0],o,.4)
        b.tube(a,row[k],thick*.442,.001,shade(ink,1.47),'plain',4)
      }
    }
    prev=row
    prevShade=light
  }
}
const fans=[
  [11.227,6.223,.737,.361,-.123,'#cdbe24'],
  [11.428,5.709,.566,.528,.285,'#315621'],
  [12.296,5.602,.421,.644,.264,'#94b5a0'],
  [11.98,4.405,.48,.534,.472,'#376449'],
  [11.236,4.157,-.62,.41,.528,'#508650'],
  [11.764,3.439,.967,.423,.544,'#99b9a4'],
  [10.385,4.557,-.712,.36,.379,'#a1c274']
]
// Longer strands on the viewer's side of the cut-out clusters. Each
// slender blade folds along its midrib and arches down from the culm.
function overhang(b){
  const r=rng(99711)
  const sprays=[
    [5.789,3.846,1.144,-.665,-.419,'#82a340'],
    [5.889,4.108,1.013,-.519,-.234,'#bdd231'],
    [6.61,4.503,1.292,-.738,-.309,'#a8c842'],
    [6.827,4.628,1.263,.37,-.51,'#a4c456'],
    [6.833,3.97,1.439,-.219,-.918,'#9fbe71'],
    [6.694,3.697,1.52,-.685,-.659,'#658c54'],
    [6.303,3.081,1.347,-.701,-.552,'#78904a'],
    [7.602,3.615,1.437,-.307,-1.347,'#789748'],
    [7.453,3.119,1.141,.451,-1.117,'#779652'],
    [7.699,3.034,1.32,.678,-.68,'#436f4b'],
    [7.111,4.527,1.512,.818,-.472,'#96b959'],
    [7.78,5.161,1.22,-.438,-.367,'#99bb41'],
    [7.996,5.23,1.248,.484,-.304,'#96b657'],
    [8.624,4.871,1.157,.328,-.537,'#91b738'],
    [8.284,4.193,1.426,.947,-.196,'#a7cd56'],
    [8.959,4.343,1.238,.944,-.582,'#84a35f'],
    [9.536,3.773,1.278,-.3,-.68,'#9eb715'],
    [9.206,3.72,1.341,.129,-.594,'#91b681'],
    [9.025,3.064,1.114,.559,-.722,'#5c8945'],
    [11.674,2.697,.924,-.207,-.585,'#7e905f'],
    [12.226,2.947,1.224,-.296,-.752,'#689647'],
    [12.025,2.376,1.141,.39,-.64,'#78a84a'],
    [12.937,3.156,1.041,.323,-1.041,'#7cb144'],
    [13.408,2.98,.794,.394,-.348,'#b5da6e']
  ]
  for(const [i,[x,y,z,u,v,tone]] of sprays.entries()){
    const fern=i>=19,start=[x-u*.114,y-.179,z-.392]
    let prev=start
    const count=b.palette.low?5:9
    for(let j=0;j<count;j++){
      const t=j/(count-1)
      const now=[x+t*u,y+v*t*t+.212*Math.sin(t*2.94),z+.179*t]
      b.tube(prev,now,.011,.006,shade(tone,.541),'bark',3)
      prev=now
      for(let k=0;k<(b.palette.low?3:4);k++){
        const angle=r(-.18,.194)+k*2.399+j*1.089,c=Math.cos(angle),s=Math.sin(angle)
        const length=r(.14,.34)*(fern?.71:1.08)*(1.12-.179*t)
        const width=r(.018,.037)*(fern?1.076:1)
        const side=[s*width,width*r(.087,.454),-c*width]
        const bend=add(now,[length*c*.705,length*r(-.396,.26),length*s*.649])
        const sharp=add(now,[length*c,-length*r(.41,1.126),length*s])
        const peak=add(bend,[0,width*.428,width*.267])
        const ink=shade(tone,r(.681,2.038)*(1-.227*t))
        for(const sign of [-1,1]){
          const q=add(bend,mul(side,sign)),n=unit([c+.23*sign,.907,s])
          b.quad(q,sharp,peak,now,ink,'both',undefined,n,[.89,.63,1.88,.601])
        }
      }
    }
  }
}

function edging(b,r){
  // Moss below the hooves and a low spilling plant soften the raised lip.
  for(let i=0;i<47;i++){
    const x=8.4+i*.136,t=x-9.096,z=2.25
    const h=x<11.87?1.154+.022*Math.sin(t):1.118+.083*Math.sin(t*2.76)
    const delta=x<11.86?.166:.309,ink=i%4?'#769929':'#9ead43'
    b.orb(x,h-.059,z,.171,delta*.459,.221,shade(ink,.568),'plain',7,4,.166)
    for(let j=b.palette.low?5:9;j>0;j--){
      const a=r(0,6.28),c=Math.cos(a),s=Math.sin(a)
      const point=[x+r(-.097,.097),h+r(-.034,.042),z+r(-.151,.16)]
      card(b,point,[-c*.149,r(-.045,.045),-s*.149],[s*.079,-.121,-c*.079],
        shade(ink,r(.69,1.92)),'plaza-lances',unit([.181,.886,.33]))
    }
  }
  // Trailing sprays drape over the lip rather than intersecting the paving.
  for(let i=0;i<43;i++){
    const x=8.417+.146*i,d=x<10.97?.066:.418
    const z=x<10.97?2.325:2.411
    const len=r(d*.53,d*1.375),w=r(.128,.214)
    if(x>11.93)shrub(b,x,.713,2.695,.249,.213,.186,i%5?'#54742b':'#789941',6453+i,17)
    for(let j=0;j<5;j++){
      const o=[x+r(-.079,.079),1.178-len*(.205+.166*j),z+j*.031+r(-.006,.144)]
      card(b,o,[-w,r(-.061,.06),r(-.093,.072)],[.061,-r(.106,.158),.06],
        shade(j<2?'#689425':'#48612b',r(.738,1.62)),'plaza-lances',unit([.43,.49,.677]))
    }
  }
  for(let i=0;i<(b.palette.low?24:49);i++){
    const a=i*2.4,dx=r(.246,.926),s=Math.sin(a),c=Math.cos(a)
    const x=13.44+dx*c,z=2.486+dx*.813*s
    const level=1.683-.642*dx-.336*s
    const color=i%3===0?'#91a18a':i%3===1?'#406032':'#193b28'
    fan(b,[13.543,1.184,2.106],[x,level,z,r(.071,.141),r(.057,.181),color],r,true)
  }
}

// Thin volunteers at the wet joint and a leaning stake in the shaded bed.
// These grow from the two real stair treads, so the edge-on view keeps
// their bases and the small pockets of soil in contact with the stone.
function cracks(b){
  const r=rng(39195)
  for(const [k,[x,z,h]] of [[1.413,4.173,.403],[1.697,4.128,1.274],[1.844,4.063,.832],[2.209,4.046,.581]].entries()){
    b.floor(x,.519,z,.134,.051,'#71654b','grain')
    for(let j=0;j<(b.palette.low?5:10);j++){
      const a=j*2.41,c=Math.cos(a),s=Math.sin(a),blade=j===0?h:h*r(.281,.864)
      const start=[x+r(-.045,.046),.509,z+r(-.031,.03)]
      const top=add(start,[r(-.112,.073),blade,r(-.157,.093)])
      const mid=add(mix3(start,top,.59),[.041*c,.033,.024*s])
      const ink=shade(k===1?'#b3a13e':'#89972f',r(.747,1.67))
      b.tube(start,mid,j===0?.016:.011,.009,ink,'plain',4)
      b.tube(mid,top,.011,.002,ink,'plain',4)
      if(k===1&&j<2){
        for(let t=1;t<=7;t++){
          const v=mix3(mid,top,1-t*.048)
          b.tube(v,add(v,[.019*Math.cos(t*2.39),.06,.025*Math.sin(t*2.39)]),.007,.003,'#d7b158','plain',4)
        }
      }
    }
  }
  b.box(-6.35,.948,2.398,1.962,.124,.69,'#5e5946','grain')
  b.box(-6.26,.977,2.723,2.142,.157,.069,'#756944','stone')
  b.box(-6.19,1.024,2.738,2.316,.043,.126,'#98834b','grain')
  b.box(-5.976,1.306,1.583,.387,.856,1.826,'#555432','grain')
  b.box(-5.976,1.723,1.583,.405,.088,1.869,'#968841','grain')
  b.tube([-6.244,1.011,2.482],[-7.536,3.022,2.167],.052,.046,'#906839','bark',7,{cap:true})
  b.tube([-6.236,1.012,2.455],[-7.493,3.067,2.209],.029,.036,'#473625','plain',5)
  for(let i=0;i<19;i++){
    const x=-7.268+i*.077,z=r(2.098,2.671)
    const v=[x,r(1.029,1.134),z]
    const ink=shade(x< -6.46?'#344c1b':'#637221',r(.681,1.599))
    card(b,v,[.224,0,r(-.113,.064)],[.051,r(.209,.362),.148],ink,'plaza-lances',unit([.109,.77,.825]))
    if(i%2===0)shrub(b,...v,.159,.105,.165,ink,i+2431,9)
  }
  for(let i=0;i<6;i++){
    const lo=[-6.13+r(-.179,.154),1.045,r(2.094,2.461)]
    const top=add(lo,[r(-.251,.186),r(.284,.774),.029])
    b.tube(lo,top,.013,.006,'#9b833e','bark',4)
    for(let k=0;k<4;k++)card(b,mix3(lo,top,.57+.148*k),[.078,0,.013],[.01,.043,.01],
      '#d49e62','spray-leaf',[0,.707,.707])
  }
}

export function plantStatues(b){
  const r=rng(17195)
  lanceLeaves(b.palette)
  for(const [i,spec]of bamboo.entries())cluster(b,[8.858,1.121,.262],spec,i,r)
  for(const [i,spec]of ferns.entries())cluster(b,[spec[0]+.05,1.157,spec[2]-.183],spec,i+12,r)
  for(const [i,spec]of fans.entries())fan(b,i?[10.481,1,.526]:[9.766,1,.151],spec,r)
  edging(b,r)
  cracks(b)
  overhang(b)
  shrub(b,6.008,2.721,.51,1.002,1.085,.416,'#151c1a',9793,75)
  shrub(b,10.534,1.822,-.158,1.126,.988,.858,'#172329',91352,47)
}
