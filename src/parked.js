// Fictional, stationary shapes at the island's waterfront. Opaque interiors,
// no plates, markings, borrowed designs or real traffic data.
import {stationary} from './terrace-plants.js'
import {PI} from './math.js'
import {shade} from './mesh.js'

function car(b,colour,tall){
  const body=colour,ink='#353438',rubber='#27262a',window='#647a88'
  // Loft a series of cross sections along the body. Front is positive X.
  function shell(levels,panels,cap){
    const cross=([x,y,h,w,r])=>[[x,y,-w],[x,h,-r],[x,h,r],[x,y,w]]
    const layers=levels.map(cross)
    for(let j=1;j<layers.length;j++){
      const L=layers[j-1],R=layers[j]
      for(let k=0;k<4;k++){
        const n=(k+1)%4
        const c=panels(j,k)
        b.quad(L[k],L[n],R[n],R[k],c,c===window?'window':'metal',null,null,c===window?[.71,1.1,1.05,.76]:null)
      }
    }
    const A=layers[0],B=layers.at(-1)
    b.quad(A[3],A[2],A[1],A[0],cap,'metal')
    b.quad(B[0],B[1],B[2],B[3],cap,'metal')
  }
  const roof=tall?1.638:1.47
  shell([[-2.19,.335,.698,.717,.74],[-2.08,.26,.929,.82,.832],
    [-1.61,.227,.975,.856,.852],[.67,.213,.907,.87,.868],
    [1.76,.216,.838,.856,.836],[2.1,.304,.753,.804,.782],[2.203,.37,.611,.699,.713]],
    (j,k)=>k===3?ink:k===1?shade(body,1.06):body,body)
  const A=tall?-1.86:-1.67,B=tall?-1.54:-1.07
  shell([[A,.928,.986,.793,.781],[B,.914,roof-.078,.812,.661],
    [B+.167,.906,roof-.022,.82,.653],[.104,.887,roof-.011,.841,.66],
    [.33,.861,roof-.068,.844,.663],[1.083,.856,.898,.817,.785]],
    (j,k)=>k===3?ink:k===1&&j>1&&j<5?body:window,window)
  b.box(-.36,roof-.024,0,.995,.048,1.277,body,'metal')
  for(const s of [-1,1]){
    // Window seals, front and rear pillars, rear-view mirrors and handles.
    const trim=(x,y,z,u,v,w,d,c)=>b.beam([x,y,z*s],[u,v,w*s],d,d,c,'metal')
    trim(A,.98,.795,B,roof-.084,.671,.092,body)
    trim(.31,roof-.071,.68,1.08,.89,.811,.067,body)
    trim(B,roof-.079,.67,.109,roof-.018,.666,.059,body)
    trim(-.37,.925,.853,-.39,roof-.014,.691,.078,ink)
    trim(A,.977,.816,1.039,.904,.835,.035,'#aab6c2')
    trim(-1.01,.237,.862,.969,.234,.872,.076,ink)
    b.box(.691,1.025,s*.909,.189,.091,.218,body,'metal')
    for(const x of [-1.11,-.135])b.box(x,.799,s*.871,.193,.044,.033,'#939699','metal')
    for(const x of [-1.397,1.382]){
      const wheel=(a,c,r,tone,n)=>b.tube([x,.357,a*s],[x,.357,c*s],r,r,tone,'metal',n,{smooth:true,cap:true})
      wheel(.744,.93,.301,rubber,17)
      wheel(.927,.942,.206,'#adafaf',14)
      wheel(.94,.951,.139,'#525760',12)
      wheel(.95,.959,.067,'#bebcc1',9)
      for(let i=0;i<6;i++){
        const a=i*PI/3
        trim(x,.357,.954,x+.159*Math.cos(a),.357+.159*Math.sin(a),.953,.025,'#b3bbc0')
      }
      b.contact(x,.057,s*.841,1.01,.55,.94)
    }
    trim(-.36,.924,.877,-.427,.334,.883,.009,'#615951')
    trim(.776,.898,.882,.726,.326,.877,.009,'#615951')
    trim(-.92,.938,.87,.694,.889,.881,.018,'#d7d3c9')
    if(tall){
      trim(-1.286,roof+.061,.491,-.041,roof+.073,.491,.049,'#45484b')
      for(const x of [-1.25,-.064])b.box(x,roof,s*.491,.104,.112,.036,'#3c4041','metal')
    }
    trim(1.037,.907,.772,1.76,.853,.69,.012,'#a7a198')
    trim(.913,.971,.67,.997,.945,.168,.017,'#373638')
    b.box(2.078,.642,s*.535,.198,.15,.416,'#434548','metal')
    b.box(2.133,.646,s*.545,.164,.108,.346,'#e5eadd','metal')
    b.box(2.108,.651,s*.756,.098,.063,.074,'#e09747','metal')
    b.box(2.17,.435,s*.592,.074,.048,.173,'#cac6bf','metal')
    b.box(-2.128,.739,s*.59,.153,.161,.392,'#a52520','metal')
  }
  b.box(2.189,.494,0,.051,.191,1.024,ink,'metal')
  b.box(2.202,.585,0,.052,.036,1.144,'#92949c','metal')
  for(let j=-2;j<=2;j++)b.box(2.216,.483+j*.032,0,.023,.013,.92,j===1?'#64666a':'#454746','metal')
  b.box(2.165,.324,0,.075,.065,1.535,ink,'metal')
  b.box(-2.167,.404,0,.077,.087,1.41,ink,'metal')
  b.contact(0,.055,0,5.43,2.29,1,true)
}
export function waterfrontCars(root){
  const colours=['#e3e2db','#637580','#cdc9c1','#829296']
  for(const [j,[x,z,direction]] of stationary.entries()){
    const b=root.fork('江岸街边 · 停靠',[x,0,z],direction>0?0:PI)
    car(b,colours[j],j===0||j===3)
  }
}
