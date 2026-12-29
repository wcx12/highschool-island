import {TRACK} from './oval.js'
import {rng} from './math.js'
import {strips} from './track-paint.js'

// Different years of paintwork would overlap in a single course.
// Use three-dimensional, removable props in the historical views only.
// The playable oval, its start and the collision surface never change here.
const {y}=TRACK
function stroke(b,ax,az,bx,bz,w,tint,material='lane-paint',ht=.003){
  const k=w*.5/Math.hypot(ax-bx,az-bz)
  const dx=(az-bz)*k,dz=(bx-ax)*k,h=y+ht
  b.quad([ax-dx,h,az-dz],[ax+dx,h,az+dz],[bx+dx,h,bz+dz],[bx-dx,h,bz-dz],tint,material,undefined,[0,1,0])
}

function raceMarks(b){
  // Faded marks on the sprint extension and a narrow joint. Their purpose
  // can't be read from the photograph. None is used to time the lap.
  const blue='#1f407a',yellow='#fcd443',cream='#f7ece1'
  stroke(b,-13.56,-168.74,-13.56,-170.03,.067,cream)
  stroke(b,-13.56,-169.22,-13.56,-169.43,.073,blue,'lane-paint',.006)
  stroke(b,-13.56,-170.035,-13.56,-170.43,.054,blue)
  stroke(b,-13.986,-172.72,-13.421,-171.32,.044,yellow)
  stroke(b,-13.41,-171.316,-13.535,-171.42,.037,yellow)
  stroke(b,-18.19,-167.22,-18.38,-167.78,.057,yellow)
  stroke(b,-15.903,-169.08,-16.07,-169.84,.049,cream)
  const path=[[-14.07,-167.88],[-14.29,-168.27],[-14.47,-168.78],[-14.77,-169.43],
    [-15.62,-170.93],[-17.31,-173.81],[-19.21,-178.11],[-20.034,-182.41]]
  const rand=rng(50871)
  let [x,z]=path[0]
  for(let i=1;i<path.length;i++){
    const [x0,z0]=path[i-1],[x1,z1]=path[i]
    for(let j=1;j<=6;j++){
      const xx=x0+(x1-x0)*j/6+rand(-.019,.02),zz=z0+(z1-z0)*j/6
      stroke(b,x,z,xx,zz,rand(.018,.032),j%4?'#4c251e':'#60322b','lane-paint',.008)
      x=xx;z=zz
    }
  }
}

function foldedFrames(b,x,z,len,shade,second=false){
  // Light bases under narrow dark rods are visible. The number, joints,
  // material and depth of these put-away units are illustrative.
  const steel=shade?'#758295':'#d7dfda',dark=shade?'#303944':'#52544e'
  const top=shade?'#acb5b1':'#e3e0cd'
  const bar=(p,h,q,w,r,d,c)=>b.box(x+p,y+h,z+q,w,r,d,c,'paint')
  bar(0,.128,0,.789,.276,len,steel)
  bar(.047,.281,0,.86,.044,len+.04,top)
  for(let s of [-1,1]){
    bar(.06,.123,(len*.5+.055)*s,.698,.256,.126,dark)
    bar(.244,.347,(len*.5-.126)*s,.159,.55,.103,dark)
    bar(-.213,.156,(len*.5-.103)*s,.289,.18,.154,'#303941')
  }
  for(let j=0;j<(second?2:1);j++){
    const h=.741+j*.421,p=-.246+j*.482
    bar(p,h,0,.07,.081,len-.163,top)
    bar(p,h-.127,0,.065,.032,len-.151,dark)
    const n=Math.round(len/.211)
    for(let i=0;i<=n;i++){
      const shift=(len-.218)*(i/n-.5)
      bar(p,.5*h+.138,shift,.043,h-.277,.046,i%5?dark:top)
    }
  }
  b.contact(x,y-.023,z,1.993,len+.586,.817,true)
}
function bendProps(b){
  foldedFrames(b,.33,-176.909,3.769,false,true)
  foldedFrames(b,3.27,-168.342,3.31,true)
  b.floor(-6.15,y-.018,-164.743,7.53,7.35,'#c94e41',strips.rubber)
  for(let z of [-167.394,-166.314])stroke(b,-2.91,z,-8.897,z,.041,'#c2bebf','lane-paint',-.007)
  // A small pale spot by the edge is interpreted as a ball.
  b.orb(-9.04,y+.099,-168.645,.122,.122,.122,'#898681','plain',10,7)
  b.contact(-9.04,y-.013,-168.645,.45,.405,.938)
}

export function raceDay(parent,stored){
  const early=parent.fork('直道的旧标记'),morning=parent.fork('弯道的场边器材')
  raceMarks(early)
  bendProps(morning)
  early.group.visible=morning.group.visible=false
  return photo=>{
    early.group.visible=photo==='straight'
    const on=photo==='curve',changed=on!==morning.group.visible
    morning.group.visible=on
    stored.group.visible=!on
    return changed
  }
}
