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
    const width=w/13,height=h*.5
    g.fillStyle='#f6f6f6';g.fillRect(0,0,w,h)
    for(let i=0;i<13;i++)for(let j=0;j<2;j++){
      const u=width*i,v=height*j
      const grey=rand(213,248)
      const gloss=g.createLinearGradient(u,v,u+width*.33,v+height)
      gloss.addColorStop(0,'rgb('+grey+', '+(grey+4)+', '+(grey+2)+')')
      gloss.addColorStop(.58,'rgb('+(grey-5)+', '+grey+', '+grey+')')
      gloss.addColorStop(1,'rgb('+(grey-19)+', '+(grey-14)+', '+(grey-13)+')')
      g.fillStyle=gloss;g.fillRect(u,v,width+.2,height+.2)
      g.fillStyle='rgba(31,26,29,.25)'
      g.fillRect(u,v,width,.007*h);g.fillRect(u,v,.0013*w,height)
      g.fillStyle='rgba(255,255,254,.88)'
      g.fillRect(u,v-.006*h,width,.009*h);g.fillRect(u+.0012*w,v,.00097*w,height)
    }
    for(let j=0;j<15;j++){
      g.fillStyle='rgba(65,57,61,.045)'
      const y=h*rand(.06,.93)
      g.fillRect(w*rand(-.1,.9),y,w*rand(.02,.58),h*rand(.002,.029))
    }
    grain(g,w,h,10,rand)
  },{rough:.35})
  palette.illustration('stepped-granite',thin?768:1536,thin?144:288,(g,w,h)=>{
    const r=rng(1566)
    // Three bands in one atlas, with separate joint spacing and runoff.
    for(let i=0;i<3;i++){
      const y=i*h/3,dy=h/3
      g.save();g.beginPath();g.rect(0,y,w,dy);g.clip()
      const tone=g.createLinearGradient(0,y,0,y+dy)
      tone.addColorStop(0,'#a89d80');tone.addColorStop(.09,'#fefcf9')
      tone.addColorStop(.91,'#e5e4e3');tone.addColorStop(1,'#bab7b1')
      g.fillStyle=tone;g.fillRect(0,y,w,dy)
      const bw=w/[18,16,22][i]
      for(let j=0;j<25;j++){
        const x=(j-.36)*bw
        g.fillStyle='rgba(96,74,55,'+r(.008,.116)+')';g.fillRect(x,y,bw,dy)
        g.fillStyle='rgba(47,32,26,.5)';g.fillRect(x,y,.00138*w,dy)
        g.fillStyle='#fff8e8ac';g.fillRect(x+w*.0017,y,.00056*w,dy)
        if(i===0)continue
        const count=i===1?4:j<13?2:10
        for(let k=0;k<count;k++){
          const bottom=y+dy*r(.23,1.59),width=bw*r(.009,.13)
          const xx=x+r(-.083,.151)*bw+(k%2?bw*r(.33,1):0)
          const ink=g.createLinearGradient(0,y,0,bottom)
          ink.addColorStop(0,'rgba(59,48,21,'+r(.095,.46)+')')
          ink.addColorStop(1,'rgba(111,86,51,.025)')
          g.fillStyle=ink;g.fillRect(xx,y,width,bottom-y)
        }
      }
      for(let j=0;j<1127;j++){
        const x=r(0,w),yy=r(y,y+dy)
        g.fillStyle=j%4?'rgba(108,91,76,.27)':'rgba(255,243,207,.74)'
        g.fillRect(x,yy,r(.26,2.76),r(.42,4.6))
      }
      g.restore()
    }
    grain(g,w,h,26,r)
  },{rough:.72})
}
function seal(b,x,y){
  const round=b.palette.illustration('round-mark',384,384,(g,w,h)=>{
    g.translate(w/2,h/2)
    g.fillStyle='#633465';g.strokeStyle='#f1e1eb';g.lineWidth=6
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
  b.tube([x,y,.008],[x,y,.084],.675,.674,'#604047','plain',40,{smooth:true,cap:true})
  b.panel(x,y,.092,1.451,1.451,'#fcf8ff',round)
}

export function buildMural(b,p){
  const w=2*p.half,top=p.height,mid=p.tier+.49*(top-p.tier)
  squareFinishes(b.palette)
  b.box(0,top*.5,-.802,w,top,1.6,'#773d4b','ceramic')
  b.panel(0,(top+p.tier-.043)/2,.004,w,top-p.tier-.025,'#925560','polished-wall')
  b.box(0,top-.018,-.8,w+.14,.069,1.69,'#ae9e98','stone')
  for(const s of [-1,1])b.box(s*(p.half+1.17),1.35,-1,2.35,2.7,1.3,'#9b8a71','stone')
  polishedLetters(b,p,mid)
  seal(b,p.emblem,mid+.075)
  const levels=[[0,w+2.58,p.step,p.depth],[0,w+2*p.extension,p.step+.38,p.depth*.61],[p.offset,p.cap*2,p.tier,p.topz]]
  for(const [i,[x,width,height,depth]] of levels.entries()){
    const low=i?levels[i-1][2]:0,h=height-low
    const color=['#d7d1ca','#a49770','#c0b7a1'][i]
    b.box(x,height/2,depth/2,width,height,depth,color,'grain')
    b.panel(x,low+h/2,depth+.006,width,h,color,'stepped-granite',0,rectUV(1,.325,0,1-(i+1)/3+.004))
    b.box(x,height-.001,depth/2,width+.032,.018,depth+.032,i===0?'#c6b28a':'#b4a794','grain')
    b.box(x,height-.014,depth+.011,width,.013,.012,'#836f5e','grain')
    for(let j=0;j<2;j++){
      const dx=x+(j===0?-1:1)*(width*.5-.17)
      b.box(dx,low+h/2,depth-.01,.368,h+.016,.165,shade(color,.849),'grain')
    }
  }
  b.contact(0,0,1.55,28,14,.91,true)
}
