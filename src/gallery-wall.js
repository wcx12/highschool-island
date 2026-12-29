import {rng,lerp,TAU} from './math.js'
import {shade} from './mesh.js'
import {high} from './district.js'
import {sill,wallEdge,wallTop,galleryCrown} from './gallery-angle.js'

// Tight vertical joints and deep runoff behind each edge. One atlas for
// the long perspective and both returns, generated in the browser.
function weatheredWall(b){
  const w=b.palette.low?720:1152,h=b.palette.low?416:624
  return b.palette.illustration('gallery-wall',w,h,(g,w,h)=>{
    const p=rng(31742)
    const cx=15,cy=13,W=w/cx,H=h/cy
    g.fillStyle='#514437';g.fillRect(0,0,w,h)
    const block=(x,y,width,height,tone,shadow)=>{
      const wash=g.createLinearGradient(0,y,0,y+height)
      const hue=p(34,44),sat=p(17,29)
      const pigment=(value,loss=0)=>'hsl('+hue+','+(sat-loss)+'%,'+(tone+value)+'%)'
      wash.addColorStop(0,pigment(-31,9))
      wash.addColorStop(.046,pigment(-21,6))
      wash.addColorStop(p(.081,.217),pigment(-6,2))
      wash.addColorStop(.456,pigment(6))
      wash.addColorStop(.836,pigment(9))
      wash.addColorStop(.947,pigment(3))
      wash.addColorStop(1,pigment(-22,9))
      g.fillStyle=wash
      g.fillRect(x+.46,y+.366,width-.935,height-.894)
      const stain=g.createLinearGradient(x,y,x+width,y)
      stain.addColorStop(0,'#21190ff5')
      stain.addColorStop(shadow*p(.49,.943),'#30271bba')
      stain.addColorStop(shadow*1.99,'#50452d47')
      stain.addColorStop(.61,'#9673571c')
      stain.addColorStop(p(.877,.937),'#fff8e273')
      stain.addColorStop(.982,'#ad957d47')
      stain.addColorStop(1,'#403121a7')
      g.fillStyle=stain;g.fillRect(x,y,width,height)
      for(let k=0;k<31;k++){
        const d=p(),rx=d<.693?d*.159:d-.165
        const ox=x+rx*width,oy=y+p(0,.793)*height
        const size=p(.004,.061)*width,drop=p(.12,.78)*height
        const plume=g.createLinearGradient(ox,oy,ox,oy+drop)
        plume.addColorStop(0,k%5?'#251e1236':'#fffced56')
        plume.addColorStop(1,'#4c422500')
        g.fillStyle=plume;g.fillRect(ox,oy,size,drop)
      }
      for(let k=0;k<18;k++){
        const a=p(),v=k%3?p(-.021,.091):1-p(.006,.046)
        g.fillStyle=k%4?'#44341f82':'#fffde991'
        g.fillRect(x+a*width,y+v*height,p(.019,.073)*width,p(.014,.073)*height)
      }
    }
    for(let i=0;i<cx;i++){
      const shadow=p(.063,.178),age=p(-7.41,9.44)
      for(let j=0;j<cy;j++){
        const q=(i,j)=>W*i+W*.023*Math.sin(i*3.44+j*5.56)
        const x=q(i,j),y=j*H
        block(x,y,q(i+1,j)-x,H,61+age+p(-6,6),shadow)
      }
    }
    // Break the regularity of the joints with small, non-periodic areas
    // of lichen, fresh chips and coarser bands of runoff.
    const uneven=(a,d,power,seed)=>{
      const r=rng(seed),mask=document.createElement('canvas')
      mask.width=a;mask.height=d
      const c=mask.getContext('2d'),img=c.createImageData(a,d)
      for(let i=0;i<img.data.length;i+=4){
        const v=r(11,246)
        img.data[i]=v;img.data[i+1]=v;img.data[i+2]=v-7;img.data[i+3]=255
      }
      c.putImageData(img,0,0)
      g.globalAlpha=power;g.drawImage(mask,0,0,w,h)
    }
    g.save()
    g.globalCompositeOperation='overlay'
    uneven(39,20,.45,16)
    uneven(133,24,.33,834)
    uneven(251,219,.451,4267)
    uneven(w,h,.224,252)
    g.restore()
  },{double:true,rough:.98})
}

// A strip of cool cornice is visible behind the last step. With no
// evidence of the building's depth, return it into the back of the wall.
function farCourse(b){
  const foot=high+9.731,z=-54.533
  b.box(6.537,high+11.839,z,3.226,4.549,.901,'#e6d7bd','stone')
  b.box(6.291,high+13.424,z+.015,2.825,1.465,.924,'#83a4ce','stone')
  const bands=[
    [14.375,.151,'#57739b'],[14.214,.09,'#bbd4ee'],[13.693,.091,'#597aa2'],
    [12.914,.127,'#fcedc8'],[12.596,.121,'#9e9a90']
  ]
  const end=[4.935,high+14.153,z],low=[4.212,high+11.673,z]
  b.quad([4.941,foot,z],[6.182,foot,z],[6.182,high+12.965,z],[4.522,high+11.972,z],'#d6c1a6','both')
  b.quad([4.251,high+11.581,z],[5.893,high+11.581,z],[5.893,high+14.153,z],end,'#8fafd8','both')
  for(const [y,h,tint]of bands){
    const u=y-14.375,yTop=high+y-.154
    const x=u< -1.09?4.812:4.883
    b.box((x+7.95)/2,yTop,z,7.95-x,h,1.011,tint,'grain')
    b.beam([x,yTop,z],[low[0],low[1]+u,z],.936,h,tint,'grain')
  }
  b.beam(low,end,.936,.124,'#8dacce','stone')
}

function caps(b){
  farCourse(b)
  const next=i=>galleryCrown(i)
  const dark='#1a1412'
  for(let i=0;i<=6;i++){
    const {x,y,w}=next(i),H=high+y
    const {x:q,w:t,y:step}=next(i+1)
    const d=i===6?w-sill.near:w-t
    const base=high+Math.min(wallTop(w),wallTop(t))-.3
    const post=(width,l,a,h,depth,ink,mat='stone')=>
      b.box(x+l,H-a-.5*h,-w-.5*depth+.106,width,h,depth,ink,mat)
    const height=y-2.47
    // The photo only shows the returns and the stepped profiles.
    // Keep concealed spans plain.
    const span=i===6?height:Math.min(height,step-1.21)
    const edge=q+.58
    b.box(.5*(sill.right+edge),high+span*.5,-w+d/2,sill.right-edge,span,d-.03,'#68594c','stone')
    // Stay below the overhanging caps. The connecting stone recedes
    // behind the next pier so it never cuts through the upper ledge.
    const a=[x+.201,base,-w],u=[q+.201,base,-w+d]
    const P=(p,h)=>[p[0],h,p[2]]
    b.quad(a,u,P(u,H-5.7),P(a,H-5.7),'#473527','both')
    b.quad(P(a,H-2.114),P(u,H-2.114),P(u,H-1.239),P(a,H-1.239),'#5e524b','both')
    b.quad(P(a,H-5.061),P(u,H-5.061),P(u,H-2.114),P(a,H-2.114),'#d0c4b3','stone',null,null,[1.065,1.071,.28,.48])
    b.quad(P(a,H-5.7),P(u,H-5.7),P(u,H-5.061),P(a,H-5.061),'#736458','stone')
    for(let k=0;k<4;k++){
      const j=H-2.35-k*.65
      b.beam(P(a,j),P(u,j),.031,.021,'#847562')
    }
    post(.461,.362,.12,H-base-.02,.732,'#8f7f72')
    post(.315,.21,1.25,4.08,.77,'#837669')
    post(.339,.222,5.28,H-base-5.13,.816,'#2f2723')
    for(const [off,dp] of [[0,.91],[.49,.79],[1.266,.969]]){
      post(1.011,.503,off,.16,dp,dark,'grain')
      post(.87,.493,off+.161,.091,dp*.9,'#372e26')
      post(.779,.489,off+.252,.232,dp*.91,'#ad9c89','stone')
    }
    post(1.35,1.331,.081,2.142,.88,'#5c493a')
  }
}

export function galleryStone(b,leaf){
  const {near,far,lip,heel,right,back}=sill
  const rough=weatheredWall(b)
  const lo=high-.09,start=high+wallTop(far),end=high+wallTop(near)
  const arc=(w,offset=0,dx=0)=>[wallEdge(w)+dx,high+wallTop(w)+offset,-w]
  // The stone courses are level to within a small fall. A single planar
  // UV basis keeps the mortar straight over both triangles of this face.
  const v=(h,t)=>((h-high-2.573+.145*t)/.8745+4)/13
  b.quad([lip,lo,-far],[heel,lo,-near],arc(near),arc(far),'#e8dfd1',rough,
    [0,v(lo,0),1,v(lo,1),1,v(end,1),0,v(start,0)])
  b.quad([lip,lo,-back],[lip,lo,-far],arc(far),arc(back),'#bfada0',rough,[0,0,.06,0,.06,1,0,1])
  b.quad([heel,lo,-near],[right,lo,-near],[right,end,-near],arc(near),'#dbd1bd',rough,
    [0,v(lo,1),.49,v(lo,1),.49,v(end,1),0,v(end,1)])
  b.quad([lip,lo,-back],[right,lo,-back],[right,start,-back],arc(back),'#d3c7b5',rough,[.65,.068,.193,.068,.193,.968,.65,.968])
  b.beam(arc(far,.04,.364),arc(near,.04,.364),.906,.163,'#887566','grain')
  b.beam(arc(far,-.05,-.02),arc(near,-.05,-.02),.114,.206,'#251a17','grain')
  b.beam(arc(far,.079,-.052),arc(near,.079,-.052),.075,.034,'#eadabe')
  b.beam([heel,end+.03,-near+.015],[right,end+.03,-near+.015],.19,.161,'#806958','grain')
  caps(b)
  const pick=rng(431)
  for(const cluster of [.013,.167,.285,.436,.624,.718,.921]){
    for(let i=0;i<8;i++){
      const t=Math.min(.99,Math.max(.003,cluster+pick(-.051,.051)))
      const w=lerp(far,near,t),p=arc(w,pick(.144,.192),pick(.072,.548))
      leaf(b,...p,pick(0,TAU),pick(.212,.426),shade(i%3?'#ffcb53':'#d26a12',pick(1.71,3.66)))
    }
  }
}
