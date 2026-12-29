import {rng,TAU,add,sub,mul,unit,cross,mix3} from './math.js'
import {shade,blend} from './mesh.js'

// Forks on the autumn tree and a green branch across the court. All coordinates
// are local to the game. Depth and all unseen continuations are estimates.
const twigs={
  arm:[[-25.026,8.012,43.71],[-26.642,6.618,43.851],[-27.045,5.842,43.983],[-27.424,5.248,44.051],[-27.783,4.686,44.165],[-28.246,4.25,44.21]],
  glint:[[-27.783,4.686,44.165],[-27.7,4.63,44.18],[-27.583,4.472,44.211]],
  cluster:[[-27.424,5.248,44.051],[-27.149,5.239,44.12],[-26.968,5.177,44.06]],
  left:[[-27.424,5.248,44.051],[-27.695,5.061,43.98],[-27.986,4.942,43.9]],
  arc:[[-26.642,6.618,43.851],[-27.275,6.608,43.733],[-27.501,6.381,43.567],[-27.91,6.062,43.431],[-28.129,5.924,43.385],[-28.459,5.624,43.46]],
  end:[[-28.129,5.924,43.385],[-28.009,5.641,43.44],[-27.965,5.565,43.34]],
  sun:[[-27.501,6.381,43.567],[-27.628,6.07,43.607],[-27.813,5.936,43.558]],
  gold:[[-26.642,6.618,43.851],[-26.599,6.351,43.768],[-26.463,6.245,43.789]],
  wing:[[-25.735,6.824,44.327],[-26.633,6.544,44.15],[-26.215,6.317,43.961],[-25.457,5.668,43.625],[-25.24,5.437,43.573],[-24.623,5.613,43.6],[-23.849,5.786,43.613]],
  over:[[-26.215,6.317,43.961],[-26.046,5.885,44.115],[-26.242,5.57,44.173]],
  mid:[[-25.735,6.824,44.327],[-25.381,6.518,44.197],[-25.018,6.164,43.857],[-24.641,6.181,43.781],[-24.311,6.106,43.79]],
  dark:[[-25.457,5.668,43.625],[-25.01,6.176,43.537],[-24.807,6.535,43.605]],
  under:[[-25.24,5.437,43.573],[-25.549,4.911,43.582],[-25.865,4.664,43.619]],
  warm:[[-25.24,5.437,43.573],[-24.99,5.243,43.5],[-25.042,4.868,43.41]],
  off:[[-24.623,5.613,43.6],[-24.511,5.507,43.535],[-24.396,5.328,43.56]],
  curl:[[-25.24,5.437,43.573],[-25.549,4.911,43.582],[-26.023,4.642,43.606],[-26.573,4.32,43.579],[-26.884,4.114,43.612],[-27.185,4,43.574],[-27.265,4.023,43.55]],
  lime:[[-30.159,6.16,42.421],[-29.675,5.925,42.491],[-29.284,5.912,42.561],[-28.903,5.775,42.641],[-28.781,5.36,42.68],[-28.851,5.065,42.701]],
  lime2:[[-29.284,5.912,42.561],[-29.224,5.646,42.612],[-29.135,5.364,42.706]],
  lime3:[[-29.675,5.925,42.491],[-29.746,5.396,42.571],[-29.744,4.958,42.648]],
  lime4:[[-29.744,4.958,42.648],[-29.65,4.612,42.528],[-29.627,4.263,42.635],[-29.607,3.88,42.724]],
  lime5:[[-29.65,4.612,42.528],[-29.825,4.303,42.589],[-29.976,4.07,42.623]],
  lime6:[[-29.675,5.925,42.491],[-28.937,6.497,42.527],[-28.675,6.516,42.413]]
}
const light=['#ffc13d','#e6a822','#ffd725','#ffe363']
const warm=['#bf6211','#e29518','#f5ad28','#ffd146']
const dark=['#6a2f0b','#8c440b','#c3610d','#e6971f']
const green=['#0c2405','#153a0b','#294808','#777615']

// Mottled leaves. One curved midrib, a small twist near the tip, different
// transmitted light on the inner and outer halves. No camera-facing planes.
function blade(b,root,vector,breadth,roll,tint,r){
  const axis=unit(vector),u=unit(cross(axis,[0,0,1])),v=cross(u,axis)
  const side=add(mul(u,Math.cos(roll)),mul(v,Math.sin(roll)))
  const n=unit(cross(side,axis))
  const lean=r(-.178,.205),curl=r(.15,.429),twist=r(-.492,.47)
  const dull=r()<.185,flame=r(.701,1.093)
  const point=(t,s)=>{
    const arc=Math.sin(Math.PI*t),w=Math.pow(Math.max(0,arc),.587)*(.966+.107*t)
    const off=w*s+lean*t*(1.-t)*3.46
    const bow=curl*(1.-Math.cos(3.74*t))-.29*w*Math.abs(s)+twist*w*(t-.49)*s
    return add(add(root,mul(vector,t)),add(mul(side,off*breadth),mul(n,bow*breadth)))
  }
  const count=b.palette.low?4:6
  const tips=[root,root,root]
  const spine=[]
  for(let j=1;j<=count;j++){
    const t=j/count,next=[point(t,-1),point(t,0),point(t,1)]
    if(j===count)next[2]=next[0]=next[1]
    for(const i of [0,1]){
      const tone=(i===0?.836:1.024)*(dull?(i?.566:.75):1)
      const factor=(j===1?.736:j===count?.966:1)*r(.929,1.053)
      const edge=r(.698,.913)
      const tint2=shade(tint,tone*flame*factor)
      const a=tips[i],d=tips[i+1],c=next[i+1],e=next[i]
      // Share each endpoint within the fan, so no collapsed end triangles.
      b.quad(a,d,c,e,tint2,'both',null,n,i?[.88,edge,edge,1.25]:[edge,1.241,1.288,edge])
    }
    if(!b.palette.low&&j<count){
      const mid=add(next[1],mul(n,n[2]>=0?.002:-.002))
      const w=mul(side,breadth*(.033-.011*t))
      spine.push([sub(mid,w),add(mid,w)])
    }
    tips.splice(0,3,...next)
  }
  // Keep the same branch layout in both quality tiers. A short blade
  // skips two rings of pigment variation, four random samples per ring.
  for(let j=count;j<6;j++){r();r();r();r()}
  if(spine.length){
    const line=shade(tint,dull?.179:.334)
    for(let i=0;i<spine.length;i++){
      const [a,d]=i?spine[i-1]:[root,root]
      b.quad(a,d,spine[i][1],spine[i][0],line,'both',null,n)
    }
  }
}
function offshoot(b,path,tones,seed,density,size,thickness=.017){
  const r=rng(seed)
  const n=path.length-1,profile=tones.length-1
  const start=r(0,TAU)
  for(let i=0;i<n;i++){
    const p=path[i],q=path[i+1]
    b.tube(p,q,thickness*(1.-i/n*.87),thickness*(1.-(i+1)/n*.87),'#45241c','bark',6)
    const m=Array.isArray(density)?density[i]:density
    for(let j=0;j<m;j++){
      const point=mix3(p,q,(j+r(.08,.958))/m)
      const spin=start+TAU*(i*.257+j*.381)+r(-.191,.247)
      const reach=r(.061,.156)*size
      const base=add(point,mul(unit([Math.cos(spin),r(-.715,.249),Math.sin(spin)]),reach))
      const ix=Math.floor(r(0,profile))
      b.tube(point,base,.0049,.002,'#693e1b','plain',4)
      const count=j%2===0?3:2
      for(let k=0;k<count;k++){
        const a=spin+(k-(count-1)*.5)*1.019
        const h=size*r(.274,.437)
        const vec=mul(unit([Math.cos(a)*.734,r(-1.634,-.37),Math.sin(a)]),h)
        const color=blend(tones[ix],tones[ix+1],r(.015,.961))
        blade(b,base,vec,h*r(.151,.203),r(-1.039,1.115),shade(color,r(.683,1.538)),r)
      }
    }
  }
}

export function inAutumn(b){
  const t=twigs
  const limbs=[
    [[-23.83,5.328,43.79],t.arm[0],.079,.038],
    [[-23.83,4.56,43.79],t.wing[0],.066,.026],
    [[-29.77,3.38,40.36],t.lime[0],.073,.043]
  ]
  for(const [p,q,r,s]of limbs)b.tube(p,q,r,s,'#573421','bark',7)
  offshoot(b,t.arm,light,145,[1,3,1,5,6],.953,.0195)
  offshoot(b,t.glint,light,109,[1,3],1.12,.014)
  offshoot(b,t.cluster,light,476,2,1.033)
  offshoot(b,t.left,light,273,4,.894)
  offshoot(b,[t.left[1],[-27.858,5.004,43.936],[-28.061,4.911,43.872]],light,4763,2,.971,.007)
  offshoot(b,[t.arm[4],[-28.163,4.445,44.223],[-28.22,4.506,44.216]],warm,349,2,.742,.009)
  offshoot(b,[t.cluster[1],[-27.032,4.868,44.151],[-26.934,4.8,44.169]],light,601,2,.93,.012)
  offshoot(b,t.arc,light,472,[1,4,4,4,5],.957)
  offshoot(b,t.end,light,889,[1,3],1.093,.013)
  offshoot(b,t.sun,light,418,3,.849,.015)
  offshoot(b,t.gold,dark,117,4,1.254)
  offshoot(b,[t.gold[0],t.gold[1],[-26.882,6.094,43.895]],dark,410,5,1.027)
  offshoot(b,t.wing,dark,992,[4,2,0,1,3,2],1.031,.024)
  offshoot(b,t.over,warm,818,2,.917)
  offshoot(b,t.mid,warm,125,[8,6,3,2],1.16)
  offshoot(b,t.dark,warm,253,4,.897)
  offshoot(b,t.under,warm,668,[1,2],1.29)
  offshoot(b,t.warm,light,538,[1,3],1.437)
  offshoot(b,t.off,light,316,[1,2],1.016)
  offshoot(b,t.curl.slice(1),dark,414,[0,0,0,0,0],1,.0115)
  offshoot(b,t.lime,green,176,[2,2,4,3,4],.946,.033)
  offshoot(b,t.lime2,green,248,3,.932)
  offshoot(b,t.lime3,green,331,[1,3],1.012,.026)
  offshoot(b,t.lime4,green,241,[1,4,4],1.248,.021)
  offshoot(b,t.lime5,green,221,[2,3],1.422)
  offshoot(b,[t.lime[3],[-28.836,5.624,42.706],[-28.741,5.313,42.767]],green,861,3,.935,.014)
  offshoot(b,[t.lime[2],[-29.275,5.635,42.686],[-29.114,5.45,42.656]],green,151,3,.846,.013)
  offshoot(b,t.lime6,green,941,[1,2],.917)
}
