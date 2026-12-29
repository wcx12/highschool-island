import {makeEasel} from './easel.js'
import {sketchImage} from './sketch.js'
import {artBoard,easels} from './jingyuan-plan.js'
import {rectUV} from './mesh.js'
import {rng} from './math.js'

// The school image establishes a group of narrow easels, white sheets,
// a wider board and a banner. All the little drawings here are original.
// One texture for the entire exhibition, including the light paper strip.
function sketches(palette){
  return palette.illustration('courtyard-cards',768,768,g=>{
    function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
    function dot(x,y,r,color){
      g.fillStyle=color;g.beginPath();g.arc(x,y,r,0,2*Math.PI);g.fill()
    }
    function stroke(pts,color,w=2){
      g.lineWidth=w;g.strokeStyle=color;g.beginPath()
      for(const [x,y]of pts)g.lineTo(x,y)
      g.stroke()
    }
    function shape(pts,colour){
      g.beginPath();g.fillStyle=colour
      for(const [x,y]of pts)g.lineTo(x,y)
      g.closePath();g.fill()
    }
    const rand=rng(1123)
    function study(x,y,w,h,i){
      g.save()
      g.beginPath();g.rect(x,y,w,h);g.clip()
      g.translate(x,y)
      g.scale(w/120,h/120)
      const paper=['#9abdc4','#efd996','#eac3a7','#b1c1d0','#b6d2d3'][i%5]
      const hue=['#bf592e','#a4672a','#b35451','#ce8843','#b99365'][i%5]
      rect(0,0,120,120,paper)
      dot(i%2?87:35,29,14,'#fff0b8')
      for(let k=0;k<9;k++){
        const left=rand(-21,112),tall=rand(52,86),wide=rand(9,23)
        rect(left,tall,wide,110-tall,k%2?'#758d92':'#97a49a')
        for(let u=tall+5;u<96;u+=6)rect(left+3,u,wide-6,2,'#c6c19b')
      }
      if(i===3){
        // A paper boat with two different folds.
        rect(0,64,120,60,'#5c828a')
        for(let k=0;k<21;k++)rect(rand(-9,113),rand(65,119),rand(4,27),1.8,paper)
        shape([[16,63],[62,36],[102,62],[88,84],[33,84]],'#d2c49d')
        shape([[16,56],[60,82],[103,55],[86,86],[34,86]],'#ffefc9')
        shape([[51,69],[63,38],[65,71]],'#f7f1db')
      }else if(i===4){
        // Vermilion lanes wind around the field.
        rect(0,87,120,38,'#73976d')
        for(const [size,color]of [[39,'#b65841'],[29,'#ffead5'],[26,'#c0583f'],[15,'#ffead5'],[12,'#b04c37'],[4,'#ffead5']]){
          g.beginPath();g.lineWidth=size;g.strokeStyle=color
          g.ellipse(81,115,69,28,0,Math.PI*.9,Math.PI*2);g.stroke()
        }
        stroke([[81,88],[81,53],[105,53],[105,97]],'#fffde9',2)
      }else if(i===5){
        // A warm lantern against the sky.
        rect(0,0,120,120,'#485879')
        for(let k=0;k<26;k++)dot(rand(0,120),rand(0,120),rand(.3,1.6),'#efe1b1')
        stroke([[14,0],[39,12],[93,12],[120,0]],'#b79661',2)
        for(const [x,y,r]of [[25,42,16],[76,64,26]]){
          stroke([[x,11],[x,y+r+17]],'#febd49',3)
          dot(x,y,r,'#ba4733')
          dot(x-3,y,r*.8,'#ea673c')
          rect(x-r*.5,y+r*.88,r,4,'#fabe52')
          rect(x-r*.5,y-r*.93,r,4,'#daa543')
        }
      }else if(i===6){
        // Splayed eaves, columns and bench.
        rect(0,81,120,42,'#7a916b')
        for(const x of [27,57,90])rect(x,53,6,49,'#763b2f')
        rect(22,82,78,5,'#9c4b32')
        shape([[4,47],[34,43],[60,19],[87,43],[116,47],[97,58],[21,58]],'#4c5454')
        stroke([[4,47],[23,55],[95,55],[116,47]],'#a64728',3)
        for(const y of [96,103,110])rect(17-(y-96)*.5,y,86+y-96,5,'#ddd1b5')
      }else if(i===7){
        // A little kite over the hillside.
        for(let j=0;j<17;j++)dot(rand(-4,126),rand(95,126),rand(14,26),j%2?'#58715e':'#69836e')
        stroke([[39,40],[23,67],[30,87],[18,116]],'#fffbcc')
        shape([[48,8],[65,36],[38,56],[20,23]],'#bb4330')
        shape([[48,8],[65,36],[38,56]],'#de9d39')
        stroke([[20,23],[65,36]],'#fff1bd')
      }else if(i%3===0){
        rect(0,77,120,44,'#727e82')
        for(let k=0;k<19;k++)rect(rand(0,118),rand(78,120),rand(4,20),1.4,k%5?paper:'#f6e0a9')
        stroke([[-5,64],[45,50],[80,53],[123,66]],'#e6bba2',5)
        for(let j=0;j<2;j++)rect(32+j*58,56,3,28,'#764538')
      }else if(i%3===1){
        rect(13,48,94,63,'#ffdeb2')
        rect(8,46,104,6,'#5a5451')
        for(let k=0;k<5;k++){
          const t=17+k*18
          rect(t,56,13,40,'#785859')
          for(const y of [64,75,86])rect(t,y,13,2,'#d0ad7e')
        }
        rect(0,104,120,17,'#9f9247')
        for(const x of [18,47,102])dot(x,100,14,'#506e55')
      }else{
        rect(0,95,120,30,'#ddd1a7')
        for(const x of [15,53,93]){
          const y=rand(38,80)
          stroke([[x+1,109],[x,63],[x+3,y]],'#745042',4)
          for(let n=0;n<13;n++)dot(x+rand(-15,16),y+rand(-13,11),rand(8,15),n%4?hue:'#f5c852')
          stroke([[x,87],[x+1,y+12],[x+13,y-4]],'#553e38',2)
        }
      }
      g.restore()
    }
    rect(0,0,768,768,'#efe2cd')
    for(let i=0;i<6;i++){
      const x=i*128
      rect(x,0,128,226,i===5?'#fff6ce':i%2?'#f6e9dc':'#daedf1')
      rect(x,0,128,21,i===5?'#e86621':'#975059')
      rect(x+9,30,62,3,'#7c675b')
      if(i===5){
        rect(x+2,31,124,135,'#e6eef4')
        g.globalAlpha=.18
        study(x+4,37,120,110,3)
        g.globalAlpha=1
        study(x+71,122,38,48,5)
        shape([[x,215],[x+128,175],[x+128,223],[x,223]],'#ffec70')
      }else{
        study(x+9,53,110,i===1?138:74,i)
        if(i!==1)for(let k=0;k<2;k++)study(x+9+58*k,141,52,48,8+i+k)
      }
      rect(x+10,198,108,6,i===5?'#fad550':'#8d6f51')
      dot(x+111,16,6,'#efbc85')
    }
    rect(0,232,768,224,'#eef0ef')
    for(let i=0;i<5;i++){
      const x=i*153
      rect(x,232,2,224,'#babcbd')
      rect(x+20,269,63,3,'#adadad')
      g.globalAlpha=.17
      study(x+14,302,125,112,i)
      g.globalAlpha=1
    }
    rect(0,464,540,304,'#e8e4e6')
    rect(14,478,48,8,'#925264')
    g.fillStyle='#442f3f'
    g.textAlign='center'
    g.font='bold 23px STKaiti,KaiTi,serif'
    g.fillText('树  下  小  展',267,502)
    for(let i=0;i<4;i++){
      rect(22+i*128,511,112,101,'#f8f7ee')
      rect(22+i*128,630,112,101,'#f8f7ee')
    }
    for(let i=0;i<2;i++)for(let k=0;k<4;k++)study(22+k*128,519+i*118,111,92,i*4+k)
    dot(514,744,9,'#ca5851')
    for(let i=0;i<5307;i++){
      const tint=i%2?'#faf8e523':'#52372119'
      rect(rand(0,768),rand(0,768),rand(.5,4),rand(.4,1.7),tint)
    }
  },{bright:true})
}

function rowOfPaintings(b,mat){
  // A shallow rake seen in silhouette. The line of loose papers to
  // the right is clipped to a pole within the existing planter.
  const edge='#998875',lean=easels.lean
  for(let i=0;i<easels.count;i++){
    const x=easels.first+i*easels.step,y=2.393-(i%3)*.036,z=easels.z
    const low=.486,d=.412,span=.644
    const a=[x-span-lean,low,z+d],c=[x+span-lean,low,z+d],e=[x+span,y,z],f=[x-span,y,z]
    b.quad(a,c,e,f,'#e5e9ee',mat,rectUV(.16,.282,i/6+.003,.714))
    b.beam(a,c,.062,.083,edge)
    b.beam(e,f,.062,.083,edge)
    for(const s of [-1,1]){
      const X=x+s*span
      b.beam([X-lean*1.241,.041,z+.516],[X,y+.04,z],.073,.074,edge)
      b.beam([X-lean,.041,z-.168],[X,y,z],.054,.083,'#736054')
    }
    b.contact(x,.004,z,1.66,1.225,.89,true)
  }
  const x=-12.446,z=7.384,y=1.817,width=3.064
  b.box(x,y+.591,z,width+.121,.075,.078,'#8e7862','grain')
  for(const s of [-1,1])b.box(x+s*1.537,1.53,z-.041,.059,1.864,.064,'#887e6f')
  b.panel(x,y,z+.009,width,1.135,'#e7e8e9',mat,0,rectUV(.996,.284,.002,.41))
  for(let i=0;i<5;i++)b.box(x+(i-2)*.662,y+.554,z+.031,.063,.165,.041,'#bda781')
  const X=.148,Z=4.96
  b.box(X,1.539,Z,1.519,2.798,.042,'#efeddf','grain')
  b.panel(X,1.539,Z+.034,1.505,2.773,'#faf6e9',mat,0,rectUV(.158,.282,.839,.714))
  for(const top of [.16,2.939])b.box(X,top,Z+.032,1.61,.053,.078,'#8a897d','metal')
  for(const s of [-1,1])b.box(X+s*.617,.093,Z,.071,.132,.589,'#594f47','metal')
  b.contact(X,.004,Z,2.161,1.193,.987,true)
}

export function exhibit(b){
  const mat=sketches(b.palette)
  rowOfPaintings(b,mat)
  const {x,z,mid:y,width:w,height:h}=artBoard
  const timber='#81533c'
  for(const s of [-1,1]){
    const X=x+s*(w/2+.052)
    b.box(X,1.383,z-.089,.096,2.716,.144,timber,'grain')
    b.box(X,.099,z-.121,.161,.148,.734,'#553f37','base')
    b.contact(X,.006,z-.121,.49,1.129,1.41,true)
    b.box(X,2.759,z-.074,.164,.089,.201,'#c8a787','metal')
    b.box(x,y+s*(h/2+.058),z-.059,w+.077,.124,.137,timber,'grain')
  }
  b.box(x,.452,z-.09,w,.076,.095,timber,'grain')
  b.box(x,y,z-.062,w+.01,h+.013,.104,'#c3a27c','grain')
  b.panel(x,y,z,w,h,'#dadeee',mat,0,rectUV(.697,.388,.003,.004))
  b.contact(x,.005,z,4.566,1.142,1.22,true)

  // Keep the original group and the public composition independent.
  const own=b.fork('树下 · 我的画')
  own.group.visible=false
  const overlay=b.palette.illustration('selected-sketch',480,271,()=>{},{bright:true})
  own.panel(x,y,z+.021,w-.043,h-.024,'#ffffff',overlay)
  const map=b.palette.get(overlay).map
  return makeEasel(sketchImage,img=>{
    const g=map.image.getContext('2d')
    g.clearRect(0,0,480,271)
    g.drawImage(img,0,0)
    map.needsUpdate=true
  },visible=>{own.group.visible=visible})
}
