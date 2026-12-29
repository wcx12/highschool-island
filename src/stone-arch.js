import {PI,rng} from './math.js'
import {shade} from './mesh.js'
import {archHalf,archDepth,passageHeight,archRise,portico} from './court-link.js'

// Only the street-facing rhythm and the distant arch can be seen in the
// published low view. The vault, garden face and upper windows are invented.
const F=.389,B=-archDepth,E=archHalf,H=passageHeight,R=archRise
const {rim,cap,side,edge,deck,roof}=portico
const ash='#cebea2',chalk='#e6dabb',warm='#b8a487',ochre='#a48b69'
const iron='#443f36',base='#696258'
const pale='#ddd3b8',granite='#988467'
const count=25
const point=(a,l,z)=>[(E+l)*Math.cos(a),H+(R+l)*Math.sin(a),z]

function vault(b){
  const dark='#887960',finish='#b09c7a'
  // Assemble the barrel with a real open centre. Angles are shared with
  // the decorative edge and the clearance equation used by the camera.
  const rand=rng(526)
  const at=(i,l=0,z=F)=>point(i*PI/count,l,z)
  const top=t=>[t[0],cap-.151,t[2]]
  for(let i=0;i<count;i++){
    const A=at(i),C=at(i+1),D=at(i,0,B),G=at(i+1,0,B)
    b.quad(C,A,top(A),top(C),warm,'stone')
    b.quad(D,G,top(G),top(D),ochre,'stone')
    b.quad(A,C,G,D,shade(dark,rand(.81,1.16)),'stone')
    for(const [z,flip] of [[F,1],[B,-1]]){
      const keystone=i===(count-1)/2,dist=keystone?.261:.177
      const lo=i+.021,hi=i+.979
      const broad=keystone?rim+.123:rim
      const slab=(a,l)=>at(a,l,z+flip*dist)
      const p=slab(lo,.006),q=slab(hi,.006)
      const u=slab(lo,broad),v=slab(hi,broad)
      const face=keystone?chalk:shade(i%2?ash:pale,rand(.91,1.064))
      const quad=(a,b0,c,d,col)=>flip>0?b.quad(a,b0,c,d,col,'grain'):b.quad(d,c,b0,a,col,'grain')
      quad(p,u,v,q,face)
      quad(at(lo,.006,z),p,q,at(hi,.006,z),finish)
      quad(u,at(lo,broad,z),at(hi,broad,z),v,warm)
      b.beam(at(i,rim+.072,z+flip*.107),at(i+1,rim+.072,z+flip*.107),.137,.106,granite,'stone')
      b.beam(at(i,rim+.129,z+flip*.14),at(i+1,rim+.129,z+flip*.14),.082,.049,pale,'stone')
      if(keystone)b.box(0,H+R+.203,z+flip*.301,.184,.307,.112,'#c1a67b','stone')
    }
    for(const z of [-2.65,-1.36,-.061])b.beam(at(i,.005,z),at(i+1,.005,z),.094,.044,'#a49175','grain')
  }
  b.box(0,cap-.145,(F+B)/2,E*2+.015,.259,F-B,ash,'stone')
  b.floor(0,.048,(F+B)/2,E*2+.016,F-B+.257,'#9a907d','paver')
  for(const z of [-2.744,-.27]){
    b.box(0,H+R-.132,z,.48,.063,.48,iron,'base')
    b.box(0,H+R-.179,z,.318,.053,.318,'#ffebbf','lantern')
  }
}
function pier(b,x,z,flip,broad=false){
  const w=broad?.957:.392
  b.box(x,(cap-.336)/2,z,w,cap-.336,.438,ash,'stone')
  for(const [h,y,m,lip,tone] of [
    [.118,.059,.41,.35,base],[.437,.334,.32,.26,granite],[.089,.581,.384,.327,warm],
    [.142,.694,.31,.258,pale],[.071,.786,.169,.17,ochre],[.118,.869,.124,.151,pale],
    [.109,cap-.868,.092,.16,warm],[.193,cap-.722,.156,.177,pale],
    [.098,cap-.566,.291,.272,warm],[.188,cap-.425,.44,.341,ash]
  ])b.box(x,y,z,w+m,h,.438+lip,tone,'grain')
  for(const s of [-1,1]){
    b.box(x+s*(w/2-.075),(cap+.039)/2,z+flip*.24,.08,cap-1.845,.094,chalk,'stone')
  }
  b.box(x,(cap+.041)/2,z+flip*.227,w-.342,cap-2.002,.047,'#baa98b','grain')
}
function annexe(b,s){
  const length=edge-E+.01
  b.box(s*(E+length/2),cap*.5-.091,(F+B)/2,length,cap-.177,F-B,'#94856e','stone')
  for(const [z,flip]of [[F,1],[B,-1]]){
    const S=s*side,center=s*(edge+side)*.5
    b.box(s*(E+rim/2),H/2,z+flip*.053,rim+.025,H,.202,ash,'stone')
    b.box(s*(E+rim/2),.292,z+flip*.112,rim+.113,.571,.281,base,'base')
    b.box(s*(E+rim/2),H-.103,z+flip*.096,rim+.18,.159,.392,pale,'stone')
    if(flip>0){
      for(const x of [2.97,3.69])pier(b,s*x,z+flip*.159,flip)
    }else pier(b,S,z+flip*.159,flip,true)
    pier(b,s*(edge-.433),z+flip*.159,flip,true)
    b.box(center,2.541,z+flip*.056,3.45,3.266,.162,'#7d735d','grain')
    b.box(center,2.59,z+flip*.159,3.196,2.884,.096,'#524d44','base')
    // Small, recessed decorative screens at each side of the arch.
    for(let j=-3;j<=3;j++){
      b.box(center+.449*j,2.54,z+flip*.212,.05,2.84,.1,'#83785e','metal')
      for(let k=0;k<4;k++)b.box(center+.449*j+.091,1.47+.646*k,z+flip*.196,.118,.176,.097,'#b4a376','stone')
    }
    for(let j=0;j<5;j++)b.box(center,1.28+.642*j,z+flip*.224,3.065,.061,.115,iron,'metal')
    for(const y of [.95,4.103])b.box(center,y,z+flip*.18,3.431,.162,.353,ash,'grain')
  }
  // Return at the edge of the tree bed, kept clear at the passage.
  const extent=s<0?12.5:15.9
  b.box(s*(edge+extent)*.5,2.34,(F+B)/2,extent-edge,4.68,F-B-.13,'#ab9b7e','stone')
  for(let i=0;i<6;i++){
    const y=.46+i*.746
    b.box(s*(edge+extent)*.5,y,F-.023,extent-edge-.028,.707,.139,ash,'grain')
  }
}
function coping(b){
  const size=2*edge+.628
  for(const [y,h,w,d,color]of [
    [cap-.306,.216,size-.205,F-B+.615,granite],[cap-.151,.165,size-.083,F-B+.93,ash],
    [cap-.053,.125,size,F-B+1.31,chalk],[cap+.121,.238,size-.612,F-B+.645,ash]
  ])b.box(0,y,(F+B)/2,w,h,d,color,'grain')
  for(const [z,dir] of [[F+.114,1],[B-.114,-1]]){
    for(let j=-8;j<=8;j++){
      b.box(j*1.117,cap-.323,z+dir*.316,.358,.184,.192,warm,'grain')
    }
    if(dir>0){
      // The photo shows a pale panel over the arch and two blurred rust
      // marks. Use leaf reliefs; there is no legible inscription to copy.
      b.box(0,cap+.507,z+.016,side*2.065,1.138,.38,'#bca989','grain')
      b.box(0,cap+.517,z+.226,side*1.94,.864,.083,'#a69a85','stone')
      for(const x of [-.58,.58]){
        for(const s of [-1,1]){
          b.beam([x,cap+.289,z+.296],[x+s*.215,cap+.593+s*.107,z+.303],.124,.089,'#83513c','grain')
        }
        b.box(x,cap+.403,z+.311,.065,.491,.057,'#825845','grain')
      }
      b.box(0,deck-.05,z+.104,2*side+.701,.126,.55,'#7f7967','grain')
      for(const s of [-1,1])b.box(s*(edge*.5+side*.5),cap+.444,z,.5*(edge+side)-1.58,1,.365,ash,'grain')
      continue
    }
    const w=side*2
    for(let i=-2;i<=2;i++){
      b.box(i*side,cap+.675,z,.318,.839,.391,pale,'grain')
      b.box(i*side,deck-.058,z,.405,.148,.49,ash,'stone')
    }
    for(let k=-1.5;k<=1.5;k++){
      b.box(k*side,deck-.142,z,side,.115,.249,pale,'stone')
      for(let i=-5;i<=5;i++){
        const x=k*side+i*w/24.88
        b.box(x,cap+.552,z,.089,.611,.153,ash,'stone')
        b.box(x,cap+.51,z,.128,.188,.184,warm,'grain')
      }
    }
  }
}
function roofLine(b){
  // Fragment visible above the arch. Keep the full lower level open.
  const w=edge*2+.17,top=roof
  b.box(0,(deck+top-1.63)*.5,-3.171,w,top-deck-.97,2.43,'#f3e8cf','stone')
  for(let i=-7;i<=7;i++)b.box(i*(w-.33)/14,roof-.958,-2.311,.22,1.227,1.76,'#627887','metal')
  b.box(0,deck-.252,-2.86,w,.692,4.57,'#7f735f','base')
  b.box(0,deck-.425,-4.195,w+.298,.23,1.85,'#c3b498','stone')
  const step=(w-.91)/13
  for(let i=-6;i<=6;i++){
    const x=i*step
    for(const [y,h] of [[deck+.87,1.194],[deck+2.728,1.38]]){
      b.box(x,y,-1.941,step-.494,h,.165,i%3?'#d2e1df':'#748b96','window')
      b.box(x,y,-1.851,.058,h,.061,'#30363a','metal')
      b.box(x,y+.13*h,-1.81,step-.161,.066,.125,'#4c5151','metal')
      b.box(x,y-.508*h,-1.873,step-.022,.115,.313,'#d0c5a9','grain')
      b.box(x+step/2,y,-1.89,.332,h+.18,.31,chalk,'stone')
      b.box(x,y,-4.458,step-.124,h,.16,'#788083','window')
    }
  }
  for(const [y,h,d,color] of [[deck+.18,.25,3.97,pale],[deck+1.923,.181,3.72,ash],
    [roof-1.527,.231,4.23,'#847f71'],[roof-.216,.327,2.173,'#657995'],[roof-.071,.16,2.537,'#7ea2ca']]){
    b.box(0,y,y>roof-.5?-2.397:-3.206,w+.57,h,d,color,'grain')
  }
}
export function buildStoneArch(b){
  vault(b)
  annexe(b,-1)
  annexe(b,1)
  coping(b)
  roofLine(b)
  for(const d of [-1,1])b.contact(d*(edge+E)*.5,.042,(F+B)/2,edge-E+1.06,F-B+1.85,.81,true)
}
