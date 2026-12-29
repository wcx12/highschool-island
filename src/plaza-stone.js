import {TAU,rng} from './math.js'
import {rectUV,shade} from './mesh.js'
import {polishedLetters} from './plaza-script.js'

// Speckled stone and oxide runs. The pattern belongs to the model and uses no
// pixels from the references, including the streaks along the top coping.
function grain(ctx,w,h,range,rand){
  const pixels=ctx.getImageData(0,0,w,h),d=pixels.data
  for(let i=0;i<d.length;i+=4){
    const p=(rand(-1,1)+rand(-.5,.5))*range
    d[i]+=p;d[i+1]+=p;d[i+2]+=p
  }
  ctx.putImageData(pixels,0,0)
}
export function squareFinishes(palette){
  const thin=palette.low
  palette.illustration('polished-wall',thin?512:1024,thin?96:192,(g,w,h)=>{
    const rand=rng(12933)
    const width=w/13.37,rows=[0,.345,.669,1]
    g.fillStyle='#faf3ee';g.fillRect(0,0,w,h)
    // Back-polished tile. The horizontal joints run behind the four
    // strokes at unequal apparent angles as you approach from the side.
    for(let i=0;i<15;i++)for(let j=0;j<3;j++){
      const u=width*(i-.734),v=h*rows[j],height=h*(rows[j+1]-rows[j])
      const grey=rand(233,257)-j*3
      const gloss=g.createLinearGradient(u,v,u+width*.152,v+height)
      const ink=(red,green,blue)=>'rgb('+red+', '+green+', '+blue+')'
      gloss.addColorStop(0,ink(grey,grey+4,grey+4))
      gloss.addColorStop(.22,ink(grey-6,grey-4,grey))
      gloss.addColorStop(.83,ink(grey-9,grey-11,grey-13))
      gloss.addColorStop(1,ink(grey,grey-3,grey-6))
      g.fillStyle=gloss;g.fillRect(u,v,width+.53,height+.53)
    }
    for(let j=0;j<3;j++){
      g.save()
      g.translate([.186,.416,.887][j]*w,[.529,.777,.544][j]*h)
      g.scale([.241,.157,.152][j]*w,.95*h)
      const dark=g.createRadialGradient(0,0,0,0,0,1)
      dark.addColorStop(0,['#ccde8364','#84b07165','#24222de0'][j])
      dark.addColorStop(1,'#81766400')
      g.fillStyle=dark;g.fillRect(-1,-1,2,2);g.restore()
    }
    // A soft pale edge on the exposed bevel catches the sky; the bottom
    // edge of each course has a hairline shadow and mineral deposits.
    for(let j=0;j<3;j++){
      const v=rows[j]*h
      g.fillStyle='rgba(57,46,41,.42)'
      g.fillRect(0,v-.007*h,w,.0069*h)
      g.fillStyle='rgba(255,252,243,.8)'
      g.fillRect(0,v,w,.0125*h)
      g.fillStyle='rgba(255,243,239,.21)'
      g.fillRect(0,v-.036*h,w,.059*h)
      for(let i=0;i<14;i++){
        const u=(i-.734)*width
        g.fillStyle='rgba(56,42,47,.26)';g.fillRect(u-.0011*w,v,.00124*w,h*.335)
        g.fillStyle='rgba(255,237,224,.9)';g.fillRect(u,v,.00195*w,h*.34)
        if(rand(0,1)<.59){
          const base=v+rand(.04,.334)*h
          g.fillStyle='rgba(233,206,172,.25)'
          g.fillRect(u-w*.002,v,w*.006,base-v)
        }
      }
    }
    for(let j=0;j<85;j++){
      const y=h*rand(.06,.93)
      g.fillStyle=j%3?'rgba(65,57,61,.038)':'rgba(254,241,229,.21)'
      g.fillRect(w*rand(-.1,.9),y,w*rand(.02,.184),h*rand(.001,.016))
    }
    grain(g,w,h,15,rand)
  },{rough:.35})
  palette.illustration('stepped-granite',thin?768:1536,thin?144:288,(g,w,h)=>{
    const r=rng(1566)
    // Three bands in one atlas, with separate joint spacing and runoff.
    for(let i=0;i<3;i++){
      const y=i*h/3,dy=h/3
      g.save();g.beginPath();g.rect(0,y,w,dy);g.clip()
      const tone=g.createLinearGradient(0,y,0,y+dy)
      tone.addColorStop(0,'#9c8569');tone.addColorStop(.064,'#ece0cd')
      tone.addColorStop(.31,'#f9f6f9');tone.addColorStop(.69,'#e6e5e7')
      tone.addColorStop(.915,'#dfdddb');tone.addColorStop(1,'#989284')
      g.fillStyle=tone;g.fillRect(0,y,w,dy)
      // Joints seen head-on at the foot of the wall, in the model's UVs.
      // Capillary darkening travels upward on the broad lower tread.
      const joints=i===0?[0,.062,.136,.207,.276,.359,.435,.461,.534,.581,.658,.749,.818,.864,.932,1]:
        i===1?[0,.051,.133,.218,.287,.367,.415,.489,.546,.635,.713,.776,.852,.921,1]:
        [0,.054,.158,.245,.344,.441,.536,.643,.749,.826,.909,.949,1]
      for(let j=1;j<joints.length;j++){
        const x=w*joints[j-1],bw=w*joints[j]-x
        g.fillStyle='rgba(99,78,62,'+r(.028,.158)+')';g.fillRect(x,y,bw,dy)
        g.fillStyle='rgba(47,32,26,'+r(.145,.468)+')'
        g.fillRect(x,y,.00092*w,dy)
        g.fillStyle='#fff8e8d4';g.fillRect(x+w*.00116,y,.00078*w,dy)
        const main=i===0?[5,7,8,9].includes(j-1):i===1||j>=7
        const count=main?i===0?j===8?6:4:11:2
        for(let k=0;k<count;k++){
          const dir=i===0?-1:1
          const top=y+dy*(i===0?1:.187)
          const length=(main?r(.33,1.198):r(.114,.681))*dy*dir
          const dx=bw*r(-.044,.05)*(i===0?.224:1.17)
          const width=bw*r(.004,main&&i!==0?.117:.021)
          const xx=x+dx+(k>6&&i>0?bw*r(.26,.919):0)
          const ink=g.createLinearGradient(0,top,0,top+length)
          ink.addColorStop(0,'rgba(57,43,24,'+(main?r(.229,.69):r(.062,.236))+')')
          ink.addColorStop(.652,'rgba(79,58,37,'+(main?r(.112,.51):.069)+')')
          ink.addColorStop(1,'rgba(99,84,52,.019)')
          g.fillStyle=ink;g.fillRect(xx,top,width,length)
        }
      }
      for(let j=0;j<140;j++){
        g.fillStyle=j%2?'rgba(91,68,59,.062)':'rgba(255,249,219,.28)'
        g.fillRect(r(0,w),r(y,y+dy),r(.00079,.0063)*w,r(.084,.877)*dy)
      }
      for(let j=0;j<1127;j++){
        const x=r(0,w),yy=r(y,y+dy)
        g.fillStyle=j%4?'rgba(108,91,76,.27)':'rgba(255,243,207,.74)'
        g.fillRect(x,yy,r(.26,2.76),r(.42,4.6))
      }
      g.restore()
    }
    grain(g,w,h,33,r)
  },{rough:.72})
}
function seal(b,x,y){
  const round=b.palette.illustration('round-mark',384,384,(g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle='#684271';g.strokeStyle='#f1e1eb';g.lineWidth=6
    for(const r of [177,164,129]){g.beginPath();g.arc(0,0,r,0,TAU);g.fill();g.stroke()}
    g.strokeStyle='#f6e6ec';g.lineWidth=10;g.lineJoin='round';g.lineCap='round'
    // A distinct square seal for the island. The four framed lines evoke
    // the courtyard and a page of a notebook rather than a reproduced badge.
    g.beginPath();g.roundRect(-70,-91,140,50,13);g.stroke()
    for(let i of [-24,24]){g.beginPath();g.moveTo(i,-90);g.lineTo(i,-41);g.stroke()}
    g.beginPath();g.moveTo(-47,-30);g.quadraticCurveTo(-48,-5,-76,1);g.stroke()
    g.beginPath();g.moveTo(-46,-14);g.lineTo(71,-14);g.lineTo(71,52);g.quadraticCurveTo(71,67,47,63);g.stroke()
    g.beginPath();g.roundRect(-49,6,83,28,9);g.moveTo(-8,-8);g.lineTo(-8,56);g.moveTo(-55,60);g.lineTo(35,55);g.lineTo(30,48);g.stroke()
    g.textAlign='center';g.textBaseline='middle';g.fillStyle='#f6e6ec'
    g.font='bold 35px Georgia';g.fillText('1933',0,94)
    for(let i=0;i<48;i++){
      g.rotate(TAU/48)
      g.beginPath();g.arc(0,146,i%6===0?5.5:3,0,TAU);g.fill()
    }
  },{cut:.31})
  b.tube([x-.049,y-.082,.019],[x-.049,y-.082,.027],.624,.622,'#572a34','plain',40,{smooth:true,cap:true})
  b.tube([x,y,.008],[x,y,.084],.636,.633,'#604047','plain',40,{smooth:true,cap:true})
  b.panel(x,y,.092,1.313,1.361,'#ffffff',round)
}

function paving(b){
  // A broad course of pale stone cuts across the usual yard paving. The
  // narrow dark joint remains visible in the walking and return views.
  const a=6.216,front=12.106,w=15.97
  b.floor(.48,.006,(a+front)*.5,w,front-a,'#cacac8','grain')
  for(let i=1;i<4;i++){
    const z=[0,8.693,9.901,11.365][i]
    b.floor(.48,.012,z,w,[0,.023,.038,.062][i],[null,'#afb2ac','#999b99','#828187'][i],'grain')
    b.floor(.48,.013,z+.044,w,.014,'#d7d9d8','grain')
  }
  for(let i=0;i<6;i++){
    const x=-6.383+i*2.713
    b.floor(x,.009,(a+front)*.5,.009,front-a,'#aaa9a4','grain')
  }
}

export function flowerStand(b){
  // The front face ends behind the stair. Give the small stones and
  // the trailing plants a real ledge to stand on, visible from the side.
  const left=8.218,right=14.817,ledge=3.151
  const along=(lo,hi,front,back,top,tint,band)=>{
    const x=.5*(lo+hi),z=.5*(front+back)
    const w=hi-lo,d=front-back
    b.box(x,top*.5,z,w,top,d,tint,'base')
    b.panel(x,top*.5,front+.004,w,top,tint,'stepped-granite',0,
      rectUV(w/21,.31,.381,1-(band+1)/3+.014))
    b.box(x,top-.045,z,w+.015,.092,d+.051,shade(tint,1.13),'grain')
    b.box(x,top-.099,front+.015,w,.011,.027,shade(tint,.514),'plain')
    b.box(x,top-.016,front+.021,w,.021,.009,shade(tint,1.37),'grain')
  }
  along(left,right,2.342,-.821,1.14,'#908569',2)
  along(9.418,right,ledge,2.32,.612,'#c6bba5',0)
  along(9.194,10.937,2.79,2.31,1.094,'#c6c2b0',1)
  b.floor(11.52,1.156,.76,6.597,3.16,'#354d23','grain')
  for(const [x,y,z,w,h,d,ink]of [
    [11.336,.679,2.659,.478,.293,.297,'#807f73'],
    [11.844,.618,2.836,.161,.111,.182,'#918874'],
    [10.993,.639,2.939,.216,.091,.176,'#a7a18d'],
    [12.242,.646,2.64,.299,.161,.273,'#686358']
  ]){
    b.orb(x,y,z,w,h,d,ink,'grain',9,6,.082)
    b.contact(x,.611,z,w*2.78,d*2.4,.86)
  }
  b.contact(11.58,0,3.013,7.86,1.788,.81,true)
}

export function buildMural(b,p){
  const w=2*p.half,top=p.height,mid=p.tier+.49*(top-p.tier)
  squareFinishes(b.palette)
  paving(b)
  b.box(0,top*.5,-.802,w,top,1.6,'#773d4b','ceramic')
  b.panel(0,(top+p.tier-.043)/2,.004,w,top-p.tier-.025,'#935a5a','polished-wall')
  for(const y of [2.436,3.148]){
    b.panel(0,y,.009,w,.011,'#ba8b86')
  }
  for(let j=-6;j<=7;j++)b.panel(-.528+j*w/13.37,mid,.011,.01,top-p.tier,'#ce9188')
  b.box(0,top-.018,-.8,w+.14,.069,1.69,'#ae9e98','stone')
  for(const s of [-1,1])b.box(s*(p.half+1.17),1.35,-1,2.35,2.7,1.3,'#9b8a71','stone')
  polishedLetters(b,p,mid)
  seal(b,p.emblem+.018,mid-.017)
  const levels=[[0,w+2.58,p.step,p.depth],[0,w+2*p.extension,p.step+.38,p.depth*.61],[p.offset,p.cap*2,p.tier,p.topz]]
  for(const [i,[x,width,height,depth]] of levels.entries()){
    const low=i?levels[i-1][2]:0,h=height-low
    const color=['#c8c3c0','#ad9e7f','#c5c0b2'][i]
    b.box(x,height/2,depth/2,width,height,depth,color,'grain')
    b.panel(x,low+h/2,depth+.006,width,h,color,'stepped-granite',0,rectUV(1,.325,0,1-(i+1)/3+.004))
    const lip=[.094,.119,.166][i]
    const cap=['#bba57e','#b2a278','#b2a36b'][i]
    b.box(x,height-.001,depth/2,width+.032,.018,depth+.032,shade(cap,1.156),'grain')
    b.box(x,height-lip*.5,depth+.013,width,lip,.021,cap,'grain')
    b.box(x,height-lip,depth+.021,width,.016,.012,shade(cap,.594),'grain')
    b.box(x,height-.006,depth+.026,width,.014,.017,shade(cap,1.729),'stone')
    for(let k=1;k<17;k++){
      const u=x-width*.5+width*k/17
      b.box(u,height-lip*.5,depth+.025,.011,lip,.006,shade(cap,.572),'plain')
    }
    if(i>0){
      b.box(x,low+.084,depth+.006,width,.011,.018,'#796754','plain')
      b.box(x,low+.048,depth+.029,width,.076,.061,shade(color,1.178),'grain')
    }
    for(let j=0;j<2;j++){
      const dx=x+(j===0?-1:1)*(width*.5-.17)
      b.box(dx,low+h/2,depth-.01,.368,h+.016,.165,shade(color,.849),'grain')
    }
  }
  b.contact(0,0,1.55,28,14,.91,true)
}
