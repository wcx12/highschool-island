import {add,cross,mix3,mul,rng,sub,unit} from './math.js'
import {blend,shade} from './mesh.js'
import {card} from './trees.js'

// The light catches two slender trunks above the planted bed. The split
// below the leaves, depth of each shoot and shape of the back are invented.
// Keep every base inside the solid bed even in the walking view.
export const cornerTrees=[
  [15.036,.013,-.863],[14.756,.011,-2.247],[8.683,1.154,-.224]
]
const arc=[
  [...cornerTrees[0],.267],[15.318,2.871,-.747,.209],
  [15.789,4.271,-.817,.177],[16.362,5.931,-.874,.146],
  [16.127,6.681,-.889,.121],[15.909,8.414,-.783,.099],
  [16.134,10.133,-.568,.074],[15.579,11.576,-.594,.053],
  [15.336,13.729,-.893,.032],[16.532,16.162,-1.179,.008]
]
const pale=[
  [...cornerTrees[1],.238],[14.82,2.481,-2.26,.175],
  [16.339,3.914,-1.618,.141],[17.231,5.298,-1.026,.127],
  [17.336,8.459,-.73,.089],[17.958,11.335,-.907,.051],
  [17.501,13.217,-.723,.031],[17.337,14.226,-.564,.005]
]
const leaning=[
  [...cornerTrees[2],.167],[8.792,2.839,-.165,.136],
  [8.578,3.763,.125,.119],[7.895,4.222,1.269,.092],
  [7.827,4.792,2.267,.073],[7.187,5.421,3.991,.066],
  [6.747,5.637,5.429,.061],[6.669,6.327,6.103,.061],
  [7.054,7.218,5.927,.032],[7.348,8.164,5.841,.01]
]

function fork(b,nodes,ink,r,trim=false){
  for(let i=1;i<nodes.length;i++){
    const [x,y,z,d]=nodes[i-1],[u,v,w,e]=nodes[i]
    const a=[x,y,z],tip=[u,v,w]
    b.tube(a,tip,d,e,ink,'bark',trim?5:8,{smooth:true,cap:i===nodes.length-1})
    if(!trim){
      b.orb(x,y,z,d*1.095,d*1.31,d*1.063,shade(ink,r(.677,1.355)),'bark',6,3,.14)
      // Pale chips and shallow knots along the side facing the light.
      const n=b.palette.low?3:7
      const along=unit(sub(tip,a))
      for(let k=0;k<n;k++){
        const t=(k+r(.117,.785))/n,stem=mix3(a,tip,t),rad=d*(1-t)+e*t
        const turn=r(-.87,1.04),zz=Math.cos(turn),xx=Math.sin(turn)
        const o=add(stem,[rad*xx,0,rad*zz])
        const h=r(.19,.69)*rad
        const side=unit(cross(along,[xx,0,zz]))
        const normal=unit(cross(side,along))
        const center=add(o,mul(normal,h*.073)),u=mul(side,h*.663),v=mul(along,h*1.413)
        b.quad(sub(center,u),sub(center,v),add(center,u),add(center,v),
          shade(ink,r(.454,2.062)),'bark',undefined,normal,[.839,.529,1.164,1.351])
      }
    }
  }
}

// Spreading twigs with fine sprays, a few of them silhouetted against
// the sky. The last parameter controls the warm light along the upper edge.
const branches=[
  [3,4.41,4.722,5.769,0.637,0.527,0.39],
  [4,4.727,5.417,5.677,0.778,0.957,0.63],
  [4,4.978,6.289,5.533,0.509,0.641,0.87],
  [5,5.436,6.611,5.713,0.711,0.609,0.83],
  [5,5.696,7.339,5.581,0.654,0.691,0.819],
  [5,5.451,5.477,6.125,0.869,0.942,0.43],
  [6,6.375,7.652,5.877,0.575,0.675,0.851],
  [6,6.115,7.942,6.213,0.494,0.545,1],
  [7,6.639,8.267,6.008,0.654,0.601,0.975],
  [7,7.425,7.996,6.237,0.684,0.427,0.967],
  [7,7.996,8.085,5.862,0.411,0.307,0.81],
  [5,6.133,6.259,6.166,1.244,0.921,0.56],
  [4,6.509,5.91,6.552,0.8,0.62,0.37],
  [4,5.281,4.675,6.519,0.734,0.777,0.23],
  [3,4.999,3.916,6.35,1.461,0.561,0.16],
  [3,4.32,3.945,6.308,0.818,0.503,0.47],
  [6,7.385,6.377,6.591,0.915,0.911,0.449],
  [6,7.988,6.915,6.178,0.781,0.877,0.779],
  [6,7.497,7.381,6.147,0.728,0.555,0.932]
]

function twigs(b,start,spec,r){
  const [,x,y,z,u,v,light]=spec
  const knot=start.slice(0,3),o=[x,y,z]
  const joint=add(mix3(knot,o,.586),[r(-.236,.341),r(-.261,.091),r(-.174,.282)])
  const ink=light<.47?'#384335':'#5c6552'
  b.tube(knot,joint,.029,.021,ink,'bark',5,{smooth:true})
  b.tube(joint,o,.022,.009,ink,'bark',5,{smooth:true})
  const d=rng(3527+Math.round(x*104))
  const steps=d()>.57?3:4
  for(let j=0;j<steps;j++){
    const t=.23+d(0,.06)+j*.123
    const v=mix3(knot,joint,t),delta=j%2?1:-1
    const twig=add(v,[d(-.27,.23),d(.011,.173),d(.119,.482)*delta])
    b.tube(v,twig,.011,.003,ink,'bark',3)
    for(let k=0;k<(b.palette.low?3:7);k++){
      const a=2.39*k,c=Math.cos(a),s=Math.sin(a)
      const width=d(.113,.197)
      const pos=add(twig,[width*c,width*s,d(-.081,.083)])
      card(b,pos,[width*c,.097,width*s],[width*.578,width,-width*c*.889],
        shade('#4e7130',d(.72,1.237)),'plaza-lances',unit([c,.872,s]))
    }
  }
  const cool=blend('#27435c','#679859',light),sunlit=blend('#526452','#b3de51',light)
  const low=b.palette.low,count=low?9:16,n=low?5:9
  for(let i=0;i<count;i++){
    const a=i*2.4,s=Math.sin(a),c=Math.cos(a)
    const end=add(o,[c*u*r(.264,.878),s*v*r(.373,.896),r(-.148,.568)])
    const h=Math.min(u,v)*r(.204,.351)
    const wood=shade(ink,r(.601,1.487))
    b.tube(o,end,.011,.003,wood,'bark',3)
    const color=blend(cool,sunlit,r(.095,.67)+Math.max(0,s)*.322)
    for(let j=0;j<n;j++){
      const rot=j*2.39-r(.03,.12),sn=Math.sin(rot),cs=Math.cos(rot)
      const w=h*r(.381,.813),tx=h*cs,tz=h*r(.31,1.19)
      const tip=add(end,[tx,h*sn,tz])
      const normal=unit([cs*.901,.721+sn*.246,r(-.66,1)])
      const colorScale=r(.782,2.04)*(1+light*.563)
      card(b,tip,[w*1.146,w*.185,w*sn],[w*cs*.32,w*.921,w*sn*.469],
        shade(color,colorScale),j%3?'plaza-lances':'spray-leaf',normal)
    }
  }
}

function understorey(b){
  const r=rng(56915)
  // A skirt of fine, cooler leaves with a few sunlit tips. Keep the
  // brighter silhouette of the two figures legible among the shoots.
  for(const [i,[x,y,z,w,h,tone]] of [
    [12.933,4.074,-.081,1.366,1.136,'#183634'],
    [14.168,4.656,.169,1.266,1.061,'#254030'],
    [15.741,4.033,-.577,1.551,1.029,'#142c27'],
    [16.788,4.236,-.57,1.174,1.081,'#335033'],
    [17.94,5.717,-.825,1.984,.691,'#3e562f'],
    [18.276,6.736,-.422,1.719,.551,'#4a642d'],
    [14.633,7.212,-.573,.841,.84,'#354e2f'],
    [14.176,7.72,-.113,1.236,.808,'#5b762a'],
    [15.389,8.729,-.927,.751,.827,'#344f37'],
    [13.083,9.223,-.718,1.074,1.149,'#506624'],
    [16.476,11.616,-1.458,1.749,1.587,'#263e35'],
    [17.057,13.413,-.551,1.549,1.45,'#3c6039'],
    [17.573,10.541,-.877,.942,1.396,'#234338'],
    [13.177,6.852,-.108,1.079,1.013,'#536e21'],
    [12.622,7.454,-.653,1.558,.861,'#496d2f'],
    [12.49,8.479,-.588,1.636,.828,'#314942'],
    [14.169,6.814,.283,1.316,.61,'#375233'],
    [14.852,5.678,-.259,.78,.776,'#374e36'],
    [13.428,3.821,-.117,1.621,.844,'#37513a']
  ].entries()){
    const dense=i<6,num=b.palette.low?7:13
    const center=[x,y,z],wood=blend(tone,'#917956',.337)
    if(dense)b.orb(x,y,z-.337,w*.809,h*.77,.972,shade(tone,.716),'plain',7,5,.136)
    const root=[x-r(-.293,.527),y-h-.387,z-.606]
    const anchor=i<2?cornerTrees[i%2]:i<6?pale[1]:(x>16?pale:arc)[i>9&&i<13?5:3]
    const origin=anchor.slice(0,3),bend=mix3(origin,root,.637)
    bend[1]+=(i%2?.298:-.247)
    bend[2]-=i%3*.353
    b.tube(origin,bend,.057,.038,shade(wood,.633),'bark',5)
    b.tube(bend,root,.039,.022,shade(wood,.748),'bark',5)
    b.tube(root,center,.027,.017,wood,'bark',5)
    for(let j=0;j<num;j++){
      const c=Math.cos(j*2.4),s=Math.sin(j*2.4)
      const o=add(center,[w*c*r(.33,.974),h*s*r(.234,.972),r(-.073,.524)])
      b.tube(center,o,.018,.007,shade(wood,r(.679,1.337)),'bark',3)
      const width=r(.211,.514)*Math.min(1,h)
      for(let k=0;k<(b.palette.low?3:6);k++){
        const a=k*2.46,dx=Math.cos(a),dz=Math.sin(a)
        const pos=add(o,[width*dx*.669,width*dz*.611,r(.036,.299)])
        const up=[width*dx*.697,width*r(.469,.979),width*dz*.503]
        const ink=shade(tone,r(.617,2.054)*(1+s*.349))
        card(b,pos,[width,.072,dz*.219],up,ink,k%2?'plaza-lances':'spray-leaf',unit([dx,.651,dz]))
      }
    }
  }
}

export function cornerCanopy(b){
  const r=rng(55613)
  for(const [x,y,z] of cornerTrees)b.contact(x,y,z,2.395,1.611,.83)
  fork(b,arc,'#7c746f',r)
  fork(b,pale,'#a09b86',r)
  // The overhanging tree is rooted by the bamboo. Its crown reaches
  // over the top tread. The silver trunks grow farther back.
  fork(b,leaning,'#4c523b',r)
  understorey(b)
  for(const [a,knot,tip] of [
    [arc[4],[14.592,7.114,-.622],[12.842,7.076,-.173]],
    [arc[5],[16.631,9.133,-.53],[16.789,10.547,-.689]],
    [arc[7],[15.285,13.103,-.793],[15.106,13.526,-.514]],
    [arc[4],[15.013,6.792,-.621],[14.852,7.816,-.684]],
    [pale[4],[16.871,9.732,-.474],[17.026,11.005,-.466]],
    [pale[6],[17.694,15.951,-.147],[18.612,16.567,-.153]]
  ])fork(b,[[...a.slice(0,3),.054],[...knot,.026],[...tip,.006]],'#928a77',r,true)
  for(const [i,spec]of branches.entries()){
    twigs(b,leaning[spec[0]+2],spec,rng(8171+i*78))
  }
}
