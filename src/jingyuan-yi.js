import {highRise} from './city.js'
import {afternoon} from './jingyuan-weather.js'
import {courtName} from './jingyuan-script.js'
import {yi} from './jingyuan-plan.js'
import {railingMat,backPlane} from './jingyuan-stone.js'
import {PI,rng} from './math.js'
import {shade} from './mesh.js'
import {stoneTex} from './paint.js'
import {exhibit} from './jingyuan-exhibit.js'
import {clippedTrees} from './jingyuan-round.js'

const stone='#f4e5d7',cream='#f7e7d0',shadow='#957e67',plinth='#544b48',slate='#354254'
function finMat(pal){
  return pal.illustration('vertical-shade',198,640,(g,w,h)=>{
    const r=rng(1872)
    for(let i=0;i<14;i++){
      const t=i*h/14
      const grad=g.createLinearGradient(0,t,0,t+h/14)
      grad.addColorStop(0,'#514235')
      grad.addColorStop(.24,'#917456')
      grad.addColorStop(.9,r()<.5?'#dbc29b':'#c0a480')
      grad.addColorStop(1,'#ffe3a8')
      g.fillStyle=grad;g.fillRect(0,t,w,h/14+1)
    }
    for(let i=0;i<2;i++){
      g.fillStyle='#5c4330';g.fillRect(i*(w-6),0,6,h)
    }
  })
}

// Align bed joints across the three bays so the courses continue around
// the lettering and along the returns. Offsets are in local scene units.
const rise=.801,width=.888
function masonry(b,cap){
  const tile=stoneTex({cols:6,rows:6,stagger:.5,seam:5.6,shift:7,noise:10,seed:147})
  b.palette.tile('chalk-grid',tile,width*6,rise*6)
  return (x,y,z,w,h,d,col=stone)=>{
    b.box(x,y,z,w,h,d,col,'chalk-grid',{u:x-w*.5+.029,v:y-h*.5-cap+.972})
  }
}
// Only the edges of a few distant facades are visible above the roof.
// Their outlines beyond that strip are fictional. Use the same skyline
// on the walk and the fixed plate, local to this high terrace.
function roofline(b){
  const hill=b.fork('静远楼乙 · 檐后楼影')
  hill.group.userData.detailLimit=155
  const blocks=[
    [18.535,-22.506,11.201,8.396,53.48,'#b6c1cd','row',18,262],
    [26.923,-24.741,11.817,12.406,59.526,'#c7c6bc','ledger',20,327],
    [34.602,-25.65,8.776,11.675,55.581,'#eee8da','row',19,359],
    [-45.416,-28.414,12.849,13.48,49.42,'#cccfc8','row',15,410]
  ]
  for(const [x,z,w,d,h,col,style,layers,seed]of blocks){
    highRise(hill,x,z,w,d,h,col,style,-3.2,layers,seed)
  }
}
function roof(b,total,cap,d,clad){
  const y=cap+d.canopy
  // A dark recess behind a thin pale reveal, supported on short posts.
  b.box(0,y-.521,-6.14,total+.86,.991,12.86,'#181e2a','grain')
  b.box(0,y-.101,.323,total+1,.174,.125,'#485360','grain')
  b.box(0,y-.208,.321,total+.96,.1,.135,'#78818a','grain')
  b.box(0,y-1.093,.292,total+.97,.221,.327,'#8895a8','grain')
  b.box(0,y-1.635,.075,total+.81,1.062,.306,'#242b38','plain')
  b.box(0,y-1.861,-.956,total+.26,.917,.42,'#606975','plain')
  b.box(0,cap-.398,-.063,total,.271,.201,'#9bb0d6','plain')
  b.box(0,cap-.695,-.211,total,.356,.502,'#666363','grain')
  b.box(0,cap-.896,-.181,total,.133,.361,'#8b8075','plain')
  clad(0,cap-1.892,-.754,total,2.067,1.128,'#c7bcaa')
}

function coatRail(pal){
  return pal.illustration('cream-rail',256,96,(g,w,h)=>{
    for(let i=0;i<=14;i++){
      const x=i*w/14
      g.fillStyle='#4a4035';g.fillRect(x-2,0,5,h)
      g.fillStyle='#edebe2';g.fillRect(x-1,0,i%7===0?4:2.7,h)
    }
    for(const y of [0,19,89]){
      g.fillStyle='#8a8070';g.fillRect(0,y,w,6)
      g.fillStyle='#fcfaf2';g.fillRect(0,y,w,3)
    }
  },{double:true,cut:.22})
}
function balconies(b,d,h,y0,x,m,panel,rail){
  // Opaque, abstract reflections and touches of colour behind the railing.
  const cool=['#4b4540','#5e5e5c','#473e39','#776952','#5b5c63','#817865']
  const accents=['#b5412f','#41838b','#598296','#9c936c','#cb6123','#4d5745','#26384e','#d9d5b9']
  const pick=rng(8428+m*79)
  const facing=[1,1.488,1.03,1.01,1.045,.871,.854][m+3]
  const w=d.slot*.804
  for(let i=0;i<7;i++){
    const y=y0+i*h
    b.panel(x,y+1.36,-1.763,d.inner+.159,2.76,shade(cool[(m+3+i)%6],facing),'grain')
    for(const sign of [-1,1]){
      const xw=x+sign*1.492
      b.panel(xw,y+1.378,-1.718,1.281,2.501,shade('#50494b',pick(.52,1.38)*facing),'plain',0,null,[1,1,.441,.441])
      for(let k=0;k<3;k++){
        const x1=xw+sign*(k-1)*.377
        b.box(x1,y+1.28,-1.68,.034,2.41,.079,'#80776d')
        if(pick()<.773){
          const color=accents[Math.floor(pick(0,accents.length))]
          b.panel(x1-.082,y+pick(.885,1.791),-1.604,pick(.181,.453),pick(.366,1.031),shade(color,pick(.7,1.48)),'plain')
        }
      }
      b.box(xw,y+.7,-1.66,1.263,.073,.076,'#999992','plain')
      b.box(xw,y+2.011,-1.66,1.27,.085,.075,'#70635c','plain')
      b.panel(x+1.328*sign,y+.653,-.711,2.38,.966,'#fdf3e6',rail)
    }
    b.box(x,y+1.143,-.708,d.inner+.127,.081,.116,'#9c937d','plain')
    b.panel(x,y+h/2,-d.inset,w,h,shade('#faead9',.74+.26*facing),panel)
    b.box(x,y+.087,-.587,d.inner+.022,.109,.513,'#ffdfa1','grain')
    b.box(x,y+.196,-.706,d.inner+.022,.11,.266,'#e7d1ab','grain')
    b.box(x,y-.342,-.862,d.inner+.021,.087,.245,'#6c5132','plain')
  }
  for(const sign of [-1,1]){
    const X=x+sign*(w*.5+.107),ym=y0+3.5*h
    b.box(X,ym,-.894,.192,7*h,1.65,'#fbdaa9','grain')
    b.box(X-.058,ym,-.043,.047,7*h,.061,'#fbe3ba','grain')
    b.box(X+sign*.107,ym,-.924,.067,7*h,1.186,'#ece4d2','grain')
    b.box(x+sign*2.142,ym,-1.218,.46,h*7,1.053,shade('#e4dccf',facing),'grain')
  }
}

export function wingYi(root){
  const {dim:d,base}=yi
  const h=d.floor,y0=d.base,w=d.span,total=w*7,cap=y0+7*h+d.mantle
  const b=root.fork('静远楼乙 · 方框',base,PI)
  const clad=masonry(b,cap)
  const shadePanel=finMat(b.palette),rail=railingMat(b.palette),upperRail=coatRail(b.palette)
  backPlane(b,0,total,11.54,cap+.68,-1.78,5.77)
  b.box(0,y0/2,-.479,total,y0,.91,plinth,'grain')
  b.box(0,y0-.08,-.18,total+.13,.22,.66,'#6d6056','metal')
  roofline(b)
  roof(b,total,cap,d,clad)
  for(let i=0;i<8;i++){
    const y=y0+i*h
    b.box(0,y-.196,-1.318,total,.393,1.11,stone,'grain')
    b.box(0,y-.29,-.751,total,.11,.055,shadow,'plain')
  }
  for(let m=-3;m<=3;m++){
    const x=m*w
    balconies(b,d,h,y0,x,m,shadePanel,upperRail)
    const side=m%2===0
    b.box(x,cap+.34,-.764,.28,d.canopy,.48,slate,'metal')
    if(!side){
      b.box(x+.533,cap-.357,.049,.633,.978,.212,'#6f6e68','grain')
      b.box(x,cap-3.24,-.266,4.189,.842,.502,'#e4cb99','grain')
      b.box(x,cap-2.805,-.181,4.21,.202,.412,'#6f593e','grain')
      b.box(x,cap-3.165,-.097,1.762,.816,.83,'#e5cf9f','grain')
      b.box(x,cap-3.551,.061,1.908,.133,.624,shadow,'grain')
      b.box(x,cap-2.688,.157,1.668,.119,.411,'#b6a17e','grain')
      continue
    }
    const clear=d.inner,wide=d.outer
    for(const s of [-1,1]){
      const X=x+s*(clear+wide)/4,pier=(wide-clear)/2
      clad(X,(cap+y0)/2,-.856,pier,cap-y0,1.712,m===-2?stone:m===0?'#eee1d7':'#edebeb')
      b.box(X,y0+.18,-.857,pier+.28,.36,1.883,shadow,'base')
      // The raised surround is wider at its shoulder. Dark incised edges
      // keep the bevel readable on the shaded bay.
      const edge=(inset,width,z,col,bottom=y0,top=cap)=>{
        b.box(x+s*(wide/2-inset),(top+bottom)/2,z*.5,width,top-bottom,z,col,'grain')
      }
      edge(.027,.14,.149,'#bfaa8d')
      edge(.161,.125,.127,'#826852')
      edge(.338,.235,.175,'#f9e4c6',y0,cap-.164)
      edge(.485,.081,.138,'#715b48',y0,cap-.356)
      edge(.581,.123,.064,'#c6b69f',y0,cap-.554)
      for(const off of [.471,2.06]){
        const p=x+s*(clear/2+off)
        b.box(p,cap-4.819,.069,.348,1.681,.148,'#b6a389','grain')
        b.box(p-.014,cap-4.827,.147,.225,1.566,.074,'#725b43','plain')
        b.box(p-.083,cap-4.811,.189,.042,1.395,.026,'#efd7ae','grain')
      }
      const depthY=cap-y0-d.mantle,mid=y0+depthY/2
      b.box(x+s*(clear*.5+.064),mid+.079,.074,.211,depthY+.152,.152,'#a58d70','grain')
      b.box(x+s*(clear*.5-.126),mid,-.323,.231,depthY,.908,'#e4d5ba','grain')
      b.box(x+s*(clear*.5-.234),mid,-.031,.074,depthY,.237,'#77614d','grain')
      b.box(x+s*(clear*.5-.424),mid-.17,-.734,.339,depthY-.338,1.128,'#efe6d8','grain')
    }
    clad(x,cap-d.mantle/2,-.76,clear+.034,d.mantle,1.52)
    // Folded horizontal cornice with two dark returns.
    for(const [offset,width,depth,color] of [
      [.116,.162,.111,'#d8b888'],[.276,.171,.141,'#5b4539'],[.369,.091,.151,'#917a5e'],
      [.615,.322,.167,'#c7ad8a'],[.832,.127,.127,'#554132'],[.928,.096,.067,'#6b5745']
    ])b.box(x,cap-offset,depth/2,wide-Math.max(0,2*offset-.273),width,depth,color,'grain')
    const lintel=cap-d.mantle
    b.box(x,lintel+.06,.092,clear+.318,.137,.194,'#a28b73','grain')
    b.box(x,lintel-.174,-.212,clear-.029,.39,.631,'#73634c','grain')
    b.box(x,lintel-.392,-.131,clear-.457,.227,.179,'#f6e2bb','grain')
    for(const i of [2,5]){
      const y=y0+i*h-(i===2?.206:.093)
      b.box(x,y-.556,-.59,clear-.312,1.12,1.375,cream,'stone')
      b.box(x,y-.046,.083,clear-.274,.118,.188,'#b5a186','grain')
      b.box(x,y-.192,.082,clear-.261,.154,.174,'#e5cfae','grain')
      b.box(x,y-1.036,.064,clear-.307,.178,.164,'#947d64','grain')
    }
  }
  courtName(b,'yi')
  b.floor(0,.007,10.413,total,19.796,'#bfc3cc','paver',null,[1.023,.966,.874,.981])
  b.contact(0,.006,1.03,total+3.48,6.11,1,true)
  b.box(0,1.823,2.334,total,.43,.21,'#51525a','base')
  b.box(0,2.086,2.341,total,.084,.254,'#8d8379','grain')
  b.box(0,1.593,2.343,total,.078,.233,'#252528','metal')
  b.box(0,.229,2.33,total,.36,.166,'#27262a','base')
  b.panel(0,.953,2.081,total,1.344,'#343643','grain')
  b.box(0,.437,2.381,total,.052,.066,'#43414b','raised')
  for(let i=-6;i<=6;i++)b.panel(i*4.19,.961,2.38,4.18,1.247,'#fdfbff',rail)
  for(let i=-13;i<=13;i++)b.box(i*2.083,.915,2.384,.121,1.512,.152,'#3d3b3a')
  clippedTrees(b)
  return {easel:exhibit(b),shade:afternoon(b)}
}
