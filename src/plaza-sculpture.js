import {TAU,sub,cross,unit} from './math.js'

// The two pale figures in the low view of the square. The picture gives us
// a different curve for each neck. Depth, material and hidden legs are studies.
// Rows read from the foot of the neck upwards, in each figure's own space.
// Each cross section is [lateral offset, height, forward offset, radii, light].
export const pair=[
  {origin:[9.766,1.156,1.531],size:1,head:-.20,
    neck:[
      [-.016,.726,.217,.175,.192,.58],[-.017,.88,.244,.155,.164,.76],
      [-.004,1.066,.274,.135,.137,.79],[.024,1.272,.305,.093,.105,.76],
      [.041,1.497,.324,.08,.093,.79],[.089,1.731,.34,.084,.091,.89],
      [.133,1.911,.36,.084,.09,.89],[.183,2.046,.373,.08,.082,1.01],
      [.234,2.155,.369,.079,.067,.76],[.257,2.213,.354,.058,.055,.67]
    ]},
  {origin:[13.389,1.156,1.472],size:.883,head:-1.827,
    neck:[
      [-.05,.747,.263,.166,.203,.63],[-.028,.911,.302,.141,.181,.72],
      [-.015,1.083,.333,.114,.132,.81],[.045,1.256,.337,.089,.11,.84],
      [.066,1.485,.356,.068,.083,.81],[.079,1.736,.378,.067,.079,.91],
      [.066,1.951,.38,.067,.075,.92],[.033,2.112,.377,.068,.075,.92],
      [-.001,2.238,.37,.075,.078,.88],[-.026,2.304,.359,.065,.067,.75]
    ]}
]

const shell='#d5c0ab',sun='#e7d2c0',side='#b4a38f',cove='#50493f'
const shoe='#59463a',shadow='#453b34'
function sections(g,rows,color,n=12){
  // Swept ellipses share positions and the derivative along each meridian.
  // A narrow, hand-lit edge separates the neck from the dark plants behind.
  const rings=rows.map(([x,y,z,w,d,light])=>Array.from({length:n},(_,i)=>{
    const c=Math.cos(i*TAU/n),s=Math.sin(i*TAU/n)
    const gleam=Math.max(0,-.667*s+.745*c)
    return {p:[x+s*w,y,z+c*d],t:[c*w,0,-s*d],
      light:light*(.537+.265*c-.32*s+.379*gleam**7)}
  }))
  for(const [k,row]of rings.entries())for(const [i,v]of row.entries()){
    const top=(rings[k+1]||row)[i],bottom=(rings[k-1]||row)[i]
    v.n=unit(cross(v.t,sub(top.p,bottom.p)))
  }
  for(const k of [0,rings.length-1]){
    const mid=rows[k].slice(0,3)
    for(let i=0;i<n;i++){
      const j=(i+1)%n,p=rings[k][k?i:j].p,q=rings[k][k?j:i].p
      g.quad(mid,p,q,q,cove)
    }
  }
  for(let k=1;k<rings.length;k++)for(let i=0;i<n;i++){
    const j=(i+1)%n,prev=rings[k-1],row=rings[k]
    const f=[prev[i],prev[j],row[j],row[i]]
    g.quad(...f.map(v=>v.p),color,'plain',undefined,f.map(v=>v.n),f.map(v=>v.light))
  }
}

function tools(g,k){
  const scaled=a=>a.map(x=>x*k)
  const link=(a,b,r,t,ink,n=7)=>g.tube(scaled(a),scaled(b),r*k,t*k,ink,'plain',n,{smooth:true,cap:true})
  const oval=(x,y,z,w,h,d,color,n=8,hops=5)=>g.orb(...scaled([x,y,z]),w*k,h*k,d*k,color,'plain',n,hops)
  return {scaled,link,oval}
}
function portrait(g,pose,right){
  const {size:k,neck,head}=pose
  const [x,y,z]=neck.at(-1)
  const {link,oval}=tools(g.fork('回首',[x*k,y*k,z*k],head),k)
  const drop=right?.152:.119
  oval(0,-.02,0,.096,.109,.112,shell,10,7)
  link([0,.019,.028],[0,-drop,.174],.089,.059,right?side:shell,10)
  oval(0,-drop,.18,.074,.057,.071,right?side:shell,9)
  oval(0,-drop-.035,.148,.059,.029,.073,side)
  for(const s of [-1,1]){
    // Inward glance and the slightly different tilt of the ears.
    const h=.083+(right?s*.022:-s*.009)
    link([s*.026,.019,-.018],[s*.119,h,-.062],.038,.012,sun)
    link([s*.051,.013,-.019],[s*.107,h-.012,-.046],.018,.004,cove,5)
    link([s*.044,.048,.006],[s*.06,.141,-.022],.02,.013,side,6)
    oval(s*.06,.14,-.022,.022,.025,.022,shell,6,4)
    oval(s*.081,.005,.045,.014,.016,.022,shadow,6,4)
    oval(s*.083,.025,.043,.018,.012,.033,sun,6,4)
    oval(s*.046,-drop+.016,.232,.01,.012,.013,cove,5,3)
  }
}
function figure(parent,pose,i){
  const {origin,neck,size:k}=pose
  const g=parent.fork(i?'鹿鸣 · 回望':'鹿鸣 · 抬头',origin)
  const {link,oval}=tools(g,k)
  // The hindquarters slope down to the left in the photograph.
  oval(-.013,.785,-.017,.181,.213,.39,i?'#9a826e':'#3c3a33',12,8)
  oval(.008,.747,-.228,.169,.211,.203,i?'#a39374':cove,11,7)
  link([.01,.797,-.24],[-.012,.913,.157],.156,.172,i?shell:'#726457',10)
  for(const s of [-1,1]){
    const back=.105*s,knee=[back+.032*s,.368,-.288+.06*s]
    const hind=[back+.013*s,.058,-.264+(i?.117:.061)*s]
    const color=i?'#917f61':'#434137'
    oval(back,.712,-.241,.099,.199,.132,color)
    link([back,.775,-.239],[back,.522,-.159],.095,.058,color)
    link([back,.534,-.155],knee,.058,.036,color)
    link(knee,hind,.036,.026,color)
    oval(hind[0],.047,hind[2]+.01,.041,.05,.061,shoe)
    const a=.124*s-.008,step=i?(s>0?.035:.061):.038
    const front=[a,.067,.258-step+s*.012]
    const mid=[a*1.068,.417,.249-step*.58+s*.027]
    oval(a,.852,.216,.093,.188,.134,s>0?shell:sun,9,6)
    link([a,.799,.254],mid,.062,.037,s>0?'#91816e':'#b1a391')
    link(mid,front,.034,.024,s>0?'#857666':'#a69982')
    oval(...mid,.04,.049,.044,side)
    oval(a,.045,front[2]+.014,.039,.047,.063,shoe)
  }
  link([.016,.812,-.36],[-.043,.533,-.46],.024,.012,cove)
  oval(-.044,.459,-.466,.027,.092,.042,shadow)
  sections(g,neck.map(row=>row.map((v,j)=>j===5?v:v*k)),shell)
  portrait(g,pose,i)
  g.contact(0,0,-.036,1.02*k,1.33*k,.719)
}

export function giraffes(b){
  pair.forEach((item,i)=>figure(b,item,i))
}
