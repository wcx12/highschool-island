import {rng,clamp,mul,add,unit,cross,sub,mix3} from './math.js'
import {shade,blend} from './mesh.js'

// A pointed tip, a divided base and side veins. Draw the two halves once
// at leaf scale rather than magnifying a distant clump over the close camera.
function leafMaterial(palette){
  const w=palette.low?80:160
  return palette.illustration('菩提 · 叶脉',w,w*1.5,(g,width)=>{
    g.scale(width/160,width/160)
    const grad=g.createLinearGradient(11,96,151,96)
    for(const [at,ink]of [[0,'#777767'],[.36,'#f3f6eb'],[.488,'#fffff9'],[.523,'#a2a693'],[.94,'#e9e7c8']])grad.addColorStop(at,ink)
    g.beginPath()
    g.moveTo(82,238)
    g.bezierCurveTo(63,167,3,154,4,91)
    g.bezierCurveTo(6,51,44,22,81,56)
    g.bezierCurveTo(117,19,157,51,156,95)
    g.bezierCurveTo(153,152,98,162,82,238)
    g.closePath()
    g.fillStyle=grad;g.fill()
    g.strokeStyle='#ededc0';g.lineWidth=1.6;g.stroke()
    g.save();g.clip()
    g.beginPath();g.moveTo(80,42);g.quadraticCurveTo(77,125,82,233)
    g.lineWidth=3.36;g.strokeStyle='#f8f6ba';g.stroke()
    for(const sign of [-1,1])for(let k=0;k<8;k++){
      const y=63+k*16+sign*2.5
      const x=80+sign*(67-k*k*1.16)
      g.beginPath();g.moveTo(80,y)
      g.quadraticCurveTo(80+(x-80)*.75,y+6,x,y+(k===0?1:18))
      g.lineWidth=2.2-k*.167;g.strokeStyle='#dddbaaab';g.stroke()
    }
    g.restore()
    g.beginPath();g.moveTo(80,0);g.lineTo(80,58)
    g.lineWidth=2.77;g.strokeStyle='#d9d8a4';g.stroke()
  },{casts:true,double:true,rough:.765})
}
export function skirts(b){
  const r=rng(529344)
  const mat=leafMaterial(b.palette)
  // On this occasion the low, stepped planting opened up the left corner
  // of the bed. Keep the larger hedges for the walk.
  for(let j=-8;j<=8;j++){
    const x=j*.277+.079
    b.orb(x,.746,2.669,.337,.207,.374,'#0c2a16','plain',7,4,.15)
    if(j< -6)continue
    b.orb(x,.974,2.381,.438,.264,.479,'#10291a','plain',7,4,.128)
  }

  function leaf(root,drift,width,turn,ink){
    const dir=unit(drift),across=unit(cross([.048,0,1],dir))
    const right=mul(add(mul(across,Math.cos(turn)),mul(cross(dir,across),Math.sin(turn))),width)
    const tip=add(root,drift)
    b.sheet(mat).quad(sub(tip,right),add(tip,right),add(root,right),sub(root,right),
      ink,null,unit(cross(right,mul(drift,-1))),[.621,.886,1.11,1.03],.264)
  }
  // Gather these low limbs in the two archival views. The depth and the
  // individual leaf paths are invented, including the unphotographed side.
  const arms=[[-4.219,4.94,.67],[-3.811,4.812,.224],[-3.235,5.129,.372],[-2.761,4.81,.231],
    [-2.278,4.982,.501],[-1.928,5.021,.896],[-1.38,4.776,.73],
    [1.571,4.842,.93],[2.037,5.089,1.018],[2.51,4.848,.741],[2.946,5.11,1.369],[3.196,4.494,.985]]
  for(const [k,[x,y,z]]of arms.entries()){
    const a=[x*.159,4.11+r(.07,.46),z*.23]
    const elbow=[x*.673,y+.416,z*.611]
    const end=[x,y,z]
    b.tube(a,elbow,.052,.028,'#493521','bark',6)
    b.tube(elbow,end,.036,.017,'#514029','bark',5)
    for(let j=0;j<(b.palette.low?3:5);j++){
      const base=mix3(elbow,end,.87+.19*r())
      const tip=add(end,[r(-.421,.428),r(-.273,.633),r(-.312,.479)])
      b.tube(base,tip,.013,.004,'#534629','bark',4)
      const n=b.palette.low?6:9
      for(let i=0;i<n;i++){
        const u=(i+1)/n,v=2.39996*i+k+r(-.2,.27),len=r(.192,.288)
        const drift=[Math.cos(v)*len*r(.17,.88),-len,Math.sin(v)*len*.763]
        const face=clamp(.48+.35*Math.sin(v)+.299*Math.cos(k)-.15*u+r(-.24,.25))
        const tone=blend('#1c391e','#a3c55e',Math.pow(face,2.724))
        leaf(mix3(base,tip,u),drift,len*r(.22,.297),r(-.896,.872),shade(tone,r(.872,1.96)))
      }
    }
  }
}
// A thin, dense line of red bracts and folded green leaves. Photographs
// show their colour and outline, not their species. Face the bracts outwards
// and give each a crease instead of using a flat rectangular cutout.
export function flowers(b){
  const r=rng(5913),low=b.palette.low
  for(let j=0;j<(low?18:32);j++){
    const x=(j/(low?17:31)-.5)*3.41+r(-.026,.026),z=2.598+r(-.23,.14)
    const h=r(1.345,1.42),base=[x,h,z]
    b.tube([x,1.028,z],base,.014,.009,'#4f4728','bark',4)
    const n=low?12:21
    for(let i=0;i<n;i++){
      const u=i/n,a=i*2.4+j
      const center=add(base,[0,-.277+u*.336,0])
      const l=r(.115,.186)*(u<.48?1.36:.977)
      const right=[-Math.sin(a),0,Math.cos(a)]
      const along=[l*Math.cos(a),l*(u-.7)*r(.71,1.566),l*Math.sin(a)]
      const fold=add(add(center,mul(along,.45)),[0,.055,0])
      const tip=add(center,along)
      const tint=u<.48?blend('#081b13','#0d4739',r()):blend('#410019','#c20235',r())
      const face=b.sheet('both')
      const side=add(fold,[0,-.026,0]),spread=mul(right,l*r(.232,.423))
      for(const s of [-1,1]){
        const edge=add(side,mul(spread,s))
        face.quad(center,fold,edge,edge,tint,null,null,[.563,1.336,.872,.872],.171)
        face.quad(edge,fold,tip,tip,tint,null,null,[.886,1.33,1.018,1.018],.171)
      }
    }
  }
}
