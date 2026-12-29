import {albumLetters} from './study-script.js'
import {shrub} from './trees.js'
import {PI} from './math.js'

export const albumTile='album-tile'
const tile=albumTile,chalk='#f7f6ef',sand='#e2d3bf',slate='#64594a'
// Two folded white edges, a slim parapet and paired piers above the
// tiled wall. The returns are closed so the model also reads from behind.
function attic(b,d){
  const w=d.width,m=-w*.5,t=d.roof-.038,u=d.roof-d.open,o=d.spread
  const ribbon=(y,h,r,c,mat='grain',opts=null)=>
    b.box(m,y,-6.108,w+2*r,h,12.216+2*r,c,mat,opts)
  const l=d.lip
  ribbon(u-d.sill/2,d.sill,l-.012,'#d3c3ab')
  for(const [y,r,h,c]of [[.006,.022,.119,chalk],[-.098,-.009,.088,slate],
    [-.189,.003,.112,sand],[-.264,-.006,.051,'#9d7b53'],
    [-.459,.009,.249,chalk],[-.639,.024,.127,'#b89873'],
    [-.728,.048,.082,'#fff6ce']])ribbon(u+y,h,l+r,c)
  const a=u+1.162,k=t-.721
  b.box(m,a-.604,-6.039,w,1.219,12.02,'#bfc7d5','grain')
  b.box(m,a+.035,-6.039,w+.047,.071,12.122,'#edece7','grain')
  b.box(m,(k+a)*.5,-6.109,w-.26,k-a+.05,11.86,'#3a393e','grain',{shade:[.45,1.62,1.5,.46]})
  const h=k-u
  for(const x of [-w+.603,-.603]){
    b.box(x,u+h*.5,-.577,1.215,h,1.159,'#cecfd4',tile)
    b.box(x,k-.058,-.597,1.258,.142,1.244,'#f2ebe3','grain')
  }
  for(const x of [-16.754,-12.561,-8.375,-4.385]){
    b.box(x,u+h*.5,-.161,.831,h,.28,'#373b3a')
    for(const dir of [-1,1]){
      const p=x+dir*.298
      b.box(p,u+h*.5,-.111,.232,h,.247,'#6f665e')
      b.box(p-dir*.018,u+h*.5,.021,.182,h,.052,chalk,'grain')
    }
  }
  ribbon(k+.304,.628,.249,'#514d4c','grain',{shade:[.134,2.02,1.66,.186]})
  ribbon(k-.012,.128,.409,chalk)
  ribbon(t-.168,.282,o-.063,'#756d64','grain',{shade:[.151,1.64,1.62,.149]})
  ribbon(t+.032,.132,o,'#fffde0')
}

// The two prominent ledges cast shadows onto a small recessed opening.
// The screen, three panels and angular underside supports are solid
// details. The lower storeys are an interpretation beneath the hedge.
function ledges(b,d){
  const c=(d.left+d.right)/2-.047,W=d.right-d.left+.095
  const back='#77502d',cream='#eed7a8',pearl='#e1dacd'
  for(let i=0;i<2;i++){
    const y=d.upper+.122-i*(d.floor+.062),L=d.drop+.017,z=d.bay
    const x=c+.549,H=i?1.097:.756
    b.box(x,y+.45,.038,1.781,H,.105,i?'#c19241':'#c2b18f','grain')
    for(const t of [-1,1])b.box(x+t*.824,y+H*.5,.091,.101,H,.119,cream,'grain')
    b.panel(x+.047,y+H*.51,.109,i?1.336:.624,H-.199,i?'#6a4813':'#231b10','window')
    b.box(x,y+H-.051,.133,1.928,.135,.215,i?'#c6934a':'#b19e83','grain')
    b.box(x,y+H+.031,.127,2.07,.102,.257,i?cream:'#c6b698','grain')
    b.box(c,y-.111,z*.514,W,.175,z*1.026,back,'base')
    b.box(c,y-.033,z*.505,W+.132,.112,z*1.086,chalk,'grain')
    b.box(c,y-.283,z*.5,W,.138,z,sand,'grain')
    b.box(c,y-L*.5-.188,z*.482,W,L-.159,z*.973,'#e4d6ca','grain')
    for(let n=-1;n<=1;n++){
      b.box(c+n*W/3,y-L*.5-.119,z-.008,W/3-.056,L-.318,.077,pearl,'grain')
    }
    b.box(c,y-L+.067,z*.508,W+.038,.111,z*1.021,'#f8e7ce','grain')
    b.box(c,y-L-.088,z*.501,W+.127,.128,z*1.033,'#cfac73','grain')
    b.box(c,y-L-.125,z*.416,W-.336,.069,z*.696,'#fff2c9')
    for(const s of [-1,1]){
      const q=c+s*W*.316
      b.box(q,y-L-.157,z*.377,.396,.176,z*.75,cream,'grain')
      b.beam([q,y-L-.597,.077],[q,y-L-.214,z*.783],.173,.204,'#c09e63')
      b.box(q,y-L-.405,.101,.252,.811,.223,'#d2a15c','grain')
      b.box(q,y-L-.517,.218,.302,.165,.083,'#fcda93')
    }
    if(i===0){
      b.box(c+.713,y-L-.966,.048,2.571,1.872,.091,'#ffe09d','grain')
      b.box(c-.694,y-L-.973,.079,.277,1.926,.14,'#fbefc3','grain')
      b.box(c+1.66,y-L-.959,.181,.173,1.88,.163,'#ecc684','grain')
      b.box(c+1.72,y-L-.944,.259,.128,1.852,.134,'#ffebc8','grain')
    }
  }
}
// Below the two visible balconies the source vanishes behind trees.
// Finish the model with a terraced plinth and a miniature garden, not
// repeated floors that would look like observations.
function modelGarden(b,d){
  const w=d.width,x=-w*.5
  for(const [y,h,r,c]of [[1.192,2.379,.12,'#968675'],[2.414,.136,.19,'#ccb360'],
    [3.448,1.948,.051,'#b4a183'],[4.437,.101,.097,'#ecd195']]){
    b.box(x,y,-6.11,w+r*2,h,12.22+r*2,c,'base')
  }
  // Three broad steps and two small beds give a sense of height at
  // the edge without describing any real ground floor or route.
  for(let j=0;j<3;j++){
    const y=.21+j*.32
    b.box(-7.364,y,3.356-j*.57,4.574,.375,.619,'#c8b496','grain')
    b.box(-7.364,y+.183,3.402-j*.57,4.736,.106,.678,'#ebd9bb')
  }
  for(const [l,r]of [[-24.81,-9.79],[-4.916,.14]]){
    const X=(l+r)/2,W=r-l
    b.box(X,.608,2.088,W,1.211,2.296,'#947455','base')
    b.box(X,1.263,2.088,W+.061,.147,2.448,'#e6d091')
    b.box(X,1.335,2.088,W-.238,.06,2.126,'#683d28')
    const n=Math.round(W/1.252)
    for(let j=0;j<n;j++){
      const q=X+W*((j+.5)/n-.5)
      const k=1.948+Math.cos(q*2.43)*.181
      shrub(b,q,k,2.268,.673,.683,.651,j%4?'#556331':'#81743a',891+j,10)
      if(j%2){
        const a=3.563+.726*Math.sin(q*1.5)
        b.post(q,1.936,1.32,a-1.34,.153,'#634332','bark',5,.083)
        shrub(b,q,a,1.936,1.122,1.211,1.057,j%3?'#475923':'#667934',623+j,14)
      }
    }
  }
}
function returns(b){
  b.box(.042,10.651,-3.33,.115,10.242,3.94,'#5c5737','window')
  for(let i=0;i<3;i++)b.box(.115,10.643,-1.344-1.97*i,.177,10.274,.118,'#d7c6aa','grain')
  for(let i=4;i<14;i++){
    const y=1.06+i*1.096
    b.box(.124,y,-3.273,.213,.104,3.972,'#e5d4b7','grain')
    b.box(.132,y-.091,-3.273,.152,.076,3.945,'#382712')
  }
  b.box(.057,5.41,-3.33,.33,.216,4.092,sand,'grain')
  b.box(.568,7.906,-8.825,1.137,15.81,6.937,'#dacbad',tile)
}
function roofGarden(b,d){
  const x=-d.width,z=1.148
  b.box(x-3.613,8.012,-5.184,7.236,16.024,12.664,'#e4ded6',tile)
  b.box(x-3.613,16.084,-5.184,7.309,.152,12.747,'#f3ead8','grain')
  for(let n=1;n<4;n++){
    const h=3.884+3.107*n
    b.panel(x+.015,h,.489,.436,1.327,'#8ba3ae','window',PI/2)
    b.box(x+.112,h+.687,.489,.198,.086,.635,'#705c47','grain')
    b.box(x+.073,h-.688,.489,.129,.085,.61,sand,'grain')
    b.panel(x-6.614,h+.11,z+.003,.693,1.644,'#3a4142','window')
    b.box(x-6.614,h+.924,z+.043,.853,.111,.188,slate,'grain')
  }
  // Only the outline of the small planted rim and left-hand roof
  // can be seen in the old picture. The garden below is invented.
  for(let n=0;n<13;n++){
    const x1=x-.422-.555*n
    shrub(b,x1,16.232+.142*Math.cos(2.1*n),.705,.586,.539,.549,
      ['#576728','#807c59','#526746','#928843'][n%4],1628+n,9)
  }
  b.box(-28.387,7.23,-4.302,1.296,14.46,14.125,'#d3c7b8',tile)
  b.box(-28.383,14.473,-4.304,1.418,.102,14.348,'#f3e8db','grain')
  b.box(-27.815,7.561,3.738,2.29,15.113,2.277,'#826952','base')
  b.box(-27.927,14.926,3.629,2.491,.218,2.555,'#493c33','grain')
  b.box(-27.768,15.318,3.752,2.719,.502,2.601,'#785e4e','grain')
}
export function heritage(b,d){
  const w=d.width,u=d.roof-d.open
  b.box(-w/2,u/2,-6.108,w,u,12.216,'#dcd9d3',tile,{v:.155})
  b.box(.012,10.306,.006,.038,10.82,.028,'#bca581','grain')
  attic(b,d)
  ledges(b,d)
  returns(b)
  modelGarden(b,d)
  roofGarden(b,d)
  albumLetters(b)
}
