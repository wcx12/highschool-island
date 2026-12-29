import {rng} from './math.js'
import {shrub} from './trees.js'

// A vine-covered shade at the edge of the teaching garden. The longer
// exposed ends, half-laps and gaps can be seen from underneath as well.
function shadeFrame(b){
  const wood='#955433',dark='#130403',sun='#ffb578',end='#ffb378'
  const x=5.956,z=5.804
  for(const off of [0,2.621]){
    for(const k of [0,1.728]){
      const X=x-off,Z=z+k
      b.box(X,2.411,Z,.159,3.714,.177,wood,'grain')
      b.box(X,.705,Z,.281,.271,.264,'#544139','base')
      b.box(X,.621,Z,.31,.065,.271,'#67513e','grain')
      b.box(X,.855,Z,.205,.049,.227,'#644028','grain')
      b.box(X+.079,2.202,Z,.032,2.728,.168,'#fe9043','grain')
      for(const v of [-1,1])b.box(X+.095,2.184,Z+v*.043,.006,2.438,.007,'#a14115','grain')
    }
  }
  for(let j=0;j<3;j++){
    const bottom=3.537+j*.268,height=.165
    const z0=5.586,z1=5.645,z2=5.7,z3=7.694
    const x0=6.064,x1=6.114
    b.box(4.65,bottom+.061,5.65,2.889,.12,.093,wood,'grain')
    b.box(4.65,bottom+.061,7.572,2.889,.12,.093,wood,'grain')
    for(const X of [3.302,6.036]){
      b.box(X,bottom+.06,6.658,.066,.121,2.024,wood,'grain')
    }
    // Recessed first, then the three sun-facing faces and the notch above.
    b.box(x0-.005,bottom-.023,6.627,.023,.108,2.061,dark,'grain')
    for(const [a,c,h]of [[z0,z1,height-.017],[z1,z2,height-.076],[z2,z3,height]]){
      b.box((x0+x1)/2,bottom+h/2,(a+c)/2,x1-x0,h,c-a,j?sun:'#ffb069','grain')
    }
    b.box(6.082,bottom+.129,5.673,.049,.077,.048,'#442113','grain')
    if(j===2)b.box(6.093,bottom+.156,5.834,.037,.043,.168,'#f89a56','grain')
    const slot=.066
    b.box(6.073,bottom+.272,5.634,.089,.111,slot,wood,'grain')
    b.box(6.117,bottom+.272,5.634,.021,.106,slot+.013,end,'grain')
  }
  b.box(6.011,4.263,6.527,.109,.096,1.826,dark,'grain')
  for(let j=0;j<7;j++)b.box(x-.173-j*.396,4.322,6.658,.115,.169,2.047,wood,'grain')
  for(let j=0;j<3;j++){
    const Z=5.817+j*.186
    b.box(5.299,4.236,Z,1.629,.148,.083,wood,'grain')
    b.box(6.099,4.224,Z,.034,.148,.086,'#ed905f','grain')
  }
}
export function trellis(b){
  const x=5.956,z=5.706
  const r=rng(9961)
  shadeFrame(b)
  b.contact(x-1.324,.03,z+.91,3.69,2.723,.713,true)
  b.box(x-1.324,.27,z+.91,2.999,.55,2.027,'#84765d','base')
  b.box(x-1.324,.521,z+.91,3.071,.134,2.105,'#e0d4c4','grain')
  b.box(x-1.324,.595,z+.91,2.828,.036,1.868,'#543728','base')
  for(let j=0;j<7;j++)shrub(b,x-r(0,2.65),r(.88,1.1),z+r(.213,1.521),.52,.49,.61,'#485933')
  // Twining stems climb the garden shade; a few strands break the frame in close-up.
  for(let i=0;i<3;i++){
    const p=[x-.59-i*.54,.73,z+.07],m=[x-.784-i*.51,2.42,z-.085],q=[x-.518-i*.57,4.56,z-.173]
    b.tube(p,m,.052,.031,'#624631','bark',5)
    b.tube(m,q,.031,.017,'#615239','bark',5)
    for(let j=0;j<12;j++)shrub(b,m[0]+r(-.21,.25),1.4+j*.29,z-.18+r(-.19,.076),.242,.284,.276,j%3?'#456632':'#678a36',3854+j+i*482,10)
  }
  // Continue the same three vines over the timber instead of isolated
  // upright sprays, so the plants have a silhouette from the courtyard.
  const top=rng(628)
  for(let j=0;j<3;j++){
    let prev=[x-.518-j*.57,4.56,z-.173]
    for(let k=1;k<=9;k++){
      const t=k/9
      const p=[prev[0]+top(-.126,.089),4.445+.094*Math.sin(t*9+j)-Math.max(t-.75,0)*(j===2?1.19:.124),z-.181+t*1.975]
      b.tube(prev,p,.018-.012*t,.016-.012*t,'#5a4c1e','bark',5)
      for(let s=0;s<5;s++){
        const dir=top(.12,.64)+s*1.17
        const col=['#425618','#688422','#8ea838','#5b7224'][Math.floor(top(0,4))]
        topBlade(b,p,dir,top(.122,.298),col)
      }
      prev=p
    }
  }
  tendrils(b)
}

function topBlade(b,o,theta,len,c){
  const co=Math.cos(theta),si=Math.sin(theta)
  const p=(u,v,h)=>[o[0]+len*(u*co+v*si),o[1]+len*h,o[2]+len*(u*si-v*co)]
  const r=p(.49,0,.236),tip=p(1,0,.083)
  b.quad(o,p(.319,-.247,.116),p(.739,-.21,.148),r,c,'plain',null,null,[.684,.902,1.02,1.03])
  b.quad(o,r,p(.688,.263,.105),p(.397,.26,.119),c,'plain',null,null,[.65,1.13,1.05,.953])
  b.quad(r,p(.739,-.21,.148),tip,p(.688,.263,.105),c,'plain',null,null,[1.03,1.2,1.3,1.04])
}

// Paired, folded blades grow from the nodes. Both the mesh and the curved
// shoots are present during the walk as well as in the narrow lens.
export function blade(b,o,theta,len,span,roll,c){
  const co=Math.cos(theta),si=Math.sin(theta)
  const p=(u,v,w)=>[o[0]+len*(v*roll+w),o[1]+len*(si*u+co*v),o[2]+len*(-co*u+si*v)]
  const ridge=p(.44,0,.089),tip=p(1,0,-.024)
  const a=p(.3,-span,-.014),u=p(.72,-span*.784,-.012)
  const v=p(.72,span*.784,.012),d=p(.3,span,.014)
  b.quad(o,a,u,ridge,c,'plain',null,null,[.61,.91,1.047,.98])
  b.quad(o,ridge,v,d,c,'plain',null,null,[.66,1,1.14,1.026])
  b.quad(ridge,u,tip,v,c,'plain',null,null,[1,1.038,1.276,1.16])
}
const tips=['#98ae34','#a9b536','#b3b838','#a3b842','#b9c852','#d1d493']
const shaded=['#223211','#384b19','#496322','#456122','#617c1e','#899334']
const fresh=['#4b6317','#567720','#7b9928','#8b9931','#acb86a','#b5bf70']
export function tendrils(b){
  const pick=rng(96083)
  function tuft(o,n,r,colors,lo=-2,hi=2){
    const phase=pick(0,1)
    for(let j=0;j<n;j++){
      const theta=lo+(j+phase+pick(-.29,.29))/n*(hi-lo)
      const col=colors[Math.floor(pick(0,colors.length))]
      blade(b,o,theta,r*pick(.59,1.2),pick(.121,.279),pick(-.82,.98),col)
    }
  }
  function shoot(points,width,n,r,palette){
    for(let i=1;i<points.length;i++){
      const t=(i-1)/(points.length-1)
      b.tube(points[i-1],points[i],width*(1-.814*t),width*(1-.814*i/(points.length-1)),
        t<.33?'#615327':'#839344','bark',4)
      if(n)tuft(points[i],n,r,palette)
    }
  }
  // A darker runner turns around the post and hangs over the planter.
  const base=[5.502,4.56,5.591],p=[5.886,4.617,5.641]
  shoot([base,[5.686,4.562,5.628],p],.016,6,.169,shaded)
  shoot([p,[5.92,4.26,5.485],[5.917,4.023,5.508],[5.95,3.752,5.454],
    [5.972,3.536,5.409],[6.014,3.276,5.338],[6.002,2.949,5.341]],.018,10,.187,shaded)
  for(let j=0;j<14;j++){
    const y=4.483-j*.081
    const z=5.514-.044*Math.sin(j*1.259)
    tuft([5.967+pick(-.075,.108),y,z],8,.124,shaded,-2.8,3.283)
  }
  for(let j=0;j<12;j++){
    const y=4.753-j*.117
    const z=5.688-.138*Math.sin(j*1.6)-j*.033
    tuft([6.032,y,z],8,.113,j<1||j>8&&j<11?fresh:shaded,-2.7,2.96)
  }
  shoot([[5.953,3.648,5.44],[5.96,3.687,5.327],[5.94,3.683,5.19],[5.97,3.582,5.047]],.007,7,.112,fresh)
  shoot([[5.963,3.598,5.44],[5.96,3.495,5.302],[6.019,3.49,5.133],[6,3.339,5.09]],.005,7,.099,fresh)
  const top=[5.96,4.577,5.369],fork=[5.96,4.569,5.115]
  shoot([p,[5.974,4.678,5.546],top,fork,[5.976,4.592,4.984],[5.94,4.561,4.865]],.011,5,.107,tips)
  shoot([top,[5.931,4.474,5.222],[5.924,4.474,5.117],[5.911,4.508,4.938]],.005,4,.082,fresh)
  shoot([fork,[5.974,4.649,5.004],[5.963,4.759,4.857]],.005,4,.094,tips)
  shoot([p,[5.946,4.699,5.634],[5.882,4.808,5.618],[5.845,4.926,5.488]],.008,5,.113,fresh)
  shoot([fork,[6.047,4.494,5.047],[6.053,4.489,4.908]],.003,3,.133,fresh)
  shoot([top,[5.947,4.526,5.302],[5.94,4.615,5.164]],.0029,4,.119,tips)
  shoot([[5.95,3.312,5.386],[5.97,3.458,5.521],[5.961,3.433,5.587]],.0041,5,.079,fresh)
  shoot([[5.92,4.26,5.485],[5.954,4.097,5.449],[5.958,3.93,5.388],[5.951,3.794,5.36]],.006,7,.117,fresh)
  shoot([[5.95,3.75,5.435],[5.95,3.637,5.234],[6.011,3.598,5.144],[6.012,3.511,5.032]],.003,4,.092,shaded)
  shoot([[5.97,3.53,5.411],[6.024,3.34,5.483],[6.013,3.252,5.519]],.0043,8,.176,shaded)
  // The end is very fine and bends back towards the court.
  const a=[5.96,4.32,5.061],c=[5.943,4.187,4.735],e=[5.935,4.07,4.647]
  const f=[5.909,3.943,4.709],g=[5.96,3.829,4.592],h=[5.979,3.763,4.302]
  shoot([top,[5.954,4.467,5.188],a,[5.926,4.292,4.887],c,e,f,g,h],.00083,0)
  shoot([c,[5.947,4.224,4.655],[5.935,4.25,4.564]],.0012,3,.093,tips)
  shoot([g,[5.98,3.849,4.491],[5.963,3.921,4.397]],.0008,2,.063,tips)
  for(const [o,n,r]of [[a,5,.081],[c,6,.086],[e,3,.073],[f,2,.068],[g,3,.082],[h,5,.104]]){
    tuft(o,n,r,tips,-2.3,2.644)
  }
}
