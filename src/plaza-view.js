import {RAD,rng,mix3,unit,add} from './math.js'
import {rectUV,shade,blend} from './mesh.js'
import {tree,card} from './trees.js'
import study from './plaza.json' with {type:'json'}

// Two skyline fragments from an independently exposed, low-angle picture.
// The shared square, writing, ornaments and garden are always part of the walk.
// The cut-off distant silhouettes disagree with the sky through the gate.
// Keep the extra skyline in this photographic study only, beyond the island.
export const windowsAtWall=[
  {x:-8.06,z:-64.22,width:21.41,depth:24.32,yaw:1.38,band:44.54,back:40.04,pitch:2.91},
  {x:37.76,z:-44.59,width:20.38,depth:21.07,yaw:-5.76,band:46.85,back:9.749,pitch:2.819}
]

// The lens can rotate with the device or change its crop, never its eye.
// Keep only the facing sides of the distant decorative ledges. Do not use
// this for geometry in the shared square or the free camera.
function forEye(b,[eyeX,eyeY,eyeZ]){
  return (x,y,z,w,h,d,color)=>{
    const mask=(eyeZ>z+d*.5?1:eyeZ<z-d*.5?4:0)|
      (eyeX>x+w*.5?2:eyeX<x-w*.5?8:0)|(eyeY>y+h*.5?16:eyeY<y-h*.5?32:0)
    if(mask)b.box(x,y,z,w,h,d,color,'plain',{mask})
  }
}
function turnEye(x,y,z,angle){
  const c=Math.cos(angle),s=Math.sin(angle)
  return [c*x-s*z,y,s*x+c*z]
}
function wallCity(root,c,p,k){
  const {x,z,width:w,depth:d,yaw,band,back,pitch}=p
  const distance=k?1:.887
  const b=root.fork('取景中的窗列 '+(k+1),[x-c.x,-c.y,z-c.z].map(n=>n*distance),yaw*RAD)
  b.group.scale.setScalar(distance)
  const n=k===0?34:31,h=n*pitch,base=band-16*pitch
  const y=base+.5*h,cream=k?'#e4dfd3':'#e7e0cb'
  // Two folded facades. The corner has a much steeper vanishing
  // line than the cream courses facing the lens. This keeps the
  // interrupted silhouettes without inventing a complete footprint.
  const wing=b.fork('窗列 · 背光一侧',[-w*.5,0,0],(back-yaw)*RAD)
  const eye=turnEye(c.x-x,c.y,c.z-z,yaw*RAD)
  const onFront=forEye(b,eye)
  const onWing=forEye(wing,turnEye(eye[0]+w*.5,eye[1],eye[2],(back-yaw)*RAD))
  onWing(.28,y,-.5*d,.69,h,d,'#596572')
  wing.panel(-.109,y,-.5*d,d,h,'#91afc6','city-ledger',-Math.PI/2,rectUV(2.33,n/4))
  const lanes=k?5:6
  for(let i=0;i<lanes;i++){
    const zz=-(i+.5)*d/lanes
    onWing(-.213,y,zz-d*.457/lanes,.594,h,.279,i%3?'#687d82':'#b4ad99')
    wing.panel(-.337,y,zz,d*.673/lanes,h,'#6f91a2','city-row',-Math.PI/2,
      rectUV(.252,n/4,i*.25,0))
    for(let j=0;j<n;j++){
      const yy=base+j*pitch
      onWing(-.329,yy,zz,1.082,.284,d*.891/lanes,i%2?cream:'#d1d2ca')
      onWing(-.756,yy+pitch*.232,zz-.354,.156,.773,d*.497/lanes,
        (i+j)%3?'#a8b5be':'#707d90')
    }
  }
  onWing(-.072,base+h,-.5*d,1.826,.35,d+.49,'#979c91')
  onFront(0,y,-.439,w,h,.882,cream)
  const columns=k?
    [[.008,.156,''],[.155,.241,'row'],[.269,.353,'grid'],
      [.395,.592,'ledger'],[.608,.781,'ledger'],[.812,.901,'grid'],[.937,.989,'row']]:
    [[.046,.164,'row'],[.238,.371,'ledger'],[.411,.594,'grid'],
      [.643,.772,'ledger'],[.859,.961,'row']]
  for(const [i,[u,v,format]]of columns.entries()){
    if(!format)continue
    const xx=w*((u+v)*.5-.5),size=(v-u)*w
    const color=format==='row'?'#779eac':format==='grid'?'#557d9c':'#b6c8ce'
    const ledger=format==='ledger',bay=ledger&&!k||k&&i===1
    const depth=bay?.403:.117
    onFront(xx,y,depth*.45,size+.037,h,depth,'#829698')
    b.panel(xx,y,depth,size,h,color,'city-'+format,0,rectUV(.25,n/4,i*.25,0))
    if(bay){
      onFront(xx,y,depth+.15,.209,h,.336,'#b5b5a5')
      for(let j=0;j<n;j++){
        onFront(xx+size*(j%2?.208:-.208),base+(j+.438)*pitch,depth+.196,
          size*.52,pitch*.786,.202,j%3?'#d5ccbb':'#c1d3d0')
      }
    }
    for(const s of [-1,1])onFront(xx+s*size*.49,y,.087,.105,h,.283,'#b8af9f')
  }
  for(let j=0;j<=n;j++){
    const yy=base+j*pitch
    if(j%2===0)onFront(k?.076*w:.003*w,yy,.376,w*(k?.61:.208),.462,.53,cream)
    for(let i=0;i<2;i++){
      const x=k?(i?.897:.226)-.5:(i?.91:.106)-.5
      onFront(x*w,yy+.192,.169,w*(k?.119:.163),k?.281:.828,.47,cream)
    }
    if(k)onFront(.083*w,yy,.251,w*.398,.132,.376,'#d5be8a')
  }
  onFront(0,base+h-.235,-.29,w+.47,.51,1.863,cream)
}

// A second layer below the two skylines. The tonal separation of the
// short, dense hedge in front and the blue crowns behind it matters in
// the apertures of the dark rail. These are silhouettes, not identified
// buildings, surveyed trees, or part of a route across the island.
function rimTrees(b){
  const r=rng(35147)
  const caps=[
    [-1.211,11.166,-35.827,3.243,2.293,2.027,'#8caa83'],
    [2.183,11.485,-35.421,3.696,3.058,2.347,'#5a826e'],
    [5.313,16.887,-35.472,1.246,2.323,1.577,'#6b875c'],
    [6.992,13.991,-33.693,3.28,2.541,1.837,'#7c963c'],
    [9.32,10.817,-32.638,5.155,4.471,4.103,'#345852'],
    [9.979,17.721,-34.488,2.164,2.78,2.276,'#628147'],
    [14.612,15.618,-33.558,4.055,4.79,3.348,'#315b56'],
    [14.774,21.024,-33.319,1.955,3.088,1.498,'#426452'],
    [17.692,20.409,-33.437,3.474,2.852,2.443,'#416b51'],
    [20.369,18.859,-32.587,2.108,4.143,2.817,'#688f34']
  ]
  for(const [i,[x,y,z,u,v,d,ink]]of caps.entries()){
    const trim=i>3
    b.orb(x,y,z,u*.897,v*.884,d*.778,shade(ink,.844),'plain',8,6,.23)
    for(let j=0;j<(trim?17:12);j++){
      const a=2.4*j,c=Math.cos(a),s=Math.sin(a)
      const pos=[x+u*c*r(.41,.741),y+v*s*r(.422,.855),z+d*r(.42,.839)]
      const span=r(.184,.384),dim=Math.min(u,v)*span
      const light=blend(ink,'#c8de56',.036+.265*Math.max(0,s))
      b.orb(...pos,dim*1.381,dim,dim*.737,shade(ink,r(.524,1.359)),'plain',6,4,.24)
      for(let m=0;m<(b.palette.low?4:10);m++){
        const width=r(.244,.647)*dim
        const t=m*2.4,cs=Math.cos(t),sn=Math.sin(t)
        const up=[cs*width*.48,width*r(.774,1.256),sn*width*.38]
        const tip=[pos[0]+dim*cs,pos[1]+dim*sn,pos[2]+dim*r(.496,1.042)]
        card(b,tip,[width*1.102,.154,width*sn],up,shade(light,r(.58,1.761)),
          m%4?'plaza-lances':'spray-leaf',unit([cs,.872,sn]))
      }
    }
    if(i===2||i===5||i===7){
      const tip=[x-u*.154,y+v*1.37,z+.51]
      b.tube([x,y-.551,z],tip,.125,.007,'#594f43','bark',5)
      for(let j=0;j<28;j++){
        const t=j/28,cs=Math.cos(j*2.4),sn=Math.sin(j*2.4),size=.748-.56*t
        const end=add(mix3([x,y,z],tip,t),[size*cs,size*.127,size*sn])
        card(b,end,[size*cs,.143,size*sn],[.091,size*.868,.372],shade(ink,r(.77,2.2)),
          'spray-leaf',unit([cs,1,sn]))
      }
    }
  }
  b.post(2.058,-27,3.26,12.575,.024,'#656463','grain',5)
  b.quad([2.083,14.053,-27],[2.536,13.786,-26.92],[2.244,15.133,-26.91],
    [2.079,15.716,-27],'#c24035','grain',undefined,[0,0,1],[.872,1.261,.771,1.06])
}

function edgeLeaves(b){
  // Sprays just in front of the lens, defined by directions from the
  // camera and by near-field depth. The same geometry is visible in a
  // wider crop. A shallow aperture softens the different overlapping tips.
  const c=study.camera,skew=b.fork('镜头前的枝梢',[c.x,c.y,c.z])
  skew.group.rotation.set(c.pitch*RAD,c.yaw*RAD,c.roll*RAD,'YXZ')
  const random=rng(6049)
  const blade=(root,control,tip,radius,tone,d,twist)=>{
    const start=[root[0]*d,root[1]*d,-d],endDepth=d+random(-.027,.03)
    const end=[tip[0]*endDepth,tip[1]*endDepth,-endDepth]
    const middleDepth=d+random(-.043,.044)
    const knee=[control[0]*middleDepth,control[1]*middleDepth,-middleDepth]
    // The two halves rise away from the midrib at different angles.
    const l=Math.hypot(tip[0]-root[0],tip[1]-root[1])
    const side=unit([root[1]-tip[1],tip[0]-root[0],l*twist])
    let line=null
    const colors=[shade(tone,.736),shade(tone,1.136)]
    for(let i=0;i<=13;i++){
      const t=i/13,f=1-t,r=d*radius*Math.pow(Math.sin(t*Math.PI),.73)
      const center=mix3(mix3(start,knee,t),mix3(knee,end,t),t)
      const row=[center]
      for(const sign of [-1,1]){
        const edge=center.map((x,k)=>x+side[k]*r*sign)
        edge[2]+=r*(.159+.29*t)
        row.push(i===0||i===13?center:edge)
      }
      if(line)for(let j=1;j<=2;j++){
        skew.quad(line[0],line[j],row[j],row[0],colors[j-1],'paint',undefined,[0,0,1],
          [.797,.72+t*.54,.794+t*.38,.912])
      }
      line=row
    }
  }
  const shoots=[
    [[-1.193,.894],[-1.023,.767],[-.813,.732],.039,'#829f92',.311,-.26],
    [[-1.038,1.024],[-.971,.796],[-.882,.592],.063,'#809f89',.291,.14],
    [[-.755,.96],[-.629,.823],[-.62,.652],.021,'#4c6e41',.334,.071],
    [[-1.248,.985],[-.897,.454],[-.362,.159],.129,'#b4c4af',.349,-.14],
    [[-1.098,.914],[-1.067,.507],[-.43,.143],.083,'#a1b699',.314,.16],
    [[-1.284,.886],[-.938,.616],[-.681,.452],.118,'#709260',.287,.278],
    [[-1.155,.696],[-1.006,.708],[-.676,.318],.067,'#507632',.265,-.087],
    [[-1.277,.755],[-.923,.574],[-.743,.286],.047,'#234009',.247,.085],
    [[-1.161,.742],[-.767,.472],[-.714,.194],.042,'#295107',.229,.4],
    [[-1.274,.343],[-.958,.431],[-.748,.308],.039,'#162802',.213,-.127],
    [[-.849,.579],[-.898,.393],[-.707,.125],.076,'#254303',.217,.146],
    [[-1.273,.244],[-.941,.297],[-.811,.102],.041,'#213401',.195,.221],
    [[-1.126,.593],[-.939,.32],[-.986,.032],.077,'#121e01',.177,.041],
    [[-1.156,.407],[-.911,.218],[-.834,-.019],.032,'#345207',.169,-.134],
    [[-1.016,.381],[-.827,.237],[-.663,.12],.054,'#546611',.288,.24],
    [[-1.177,.728],[-.657,.408],[-.357,.085],.095,'#c7d6c2',.381,-.314],
    [[-1.18,.129],[-1.14,-.017],[-.878,-.173],.073,'#90a58d',.238,.396],
    [[-1.22,-.034],[-.966,-.028],[-.89,-.294],.057,'#abb7a7',.185,-.39],
    [[-1.194,-.254],[-.841,-.206],[-.631,-.443],.111,'#95aa8d',.373,-.119],
    [[-1.254,-.294],[-.878,-.41],[-.659,-.328],.073,'#708a65',.316,-.135],
    [[-1.236,-.37],[-.859,-.325],[-.637,-.527],.082,'#8da564',.283,.262],
    [[-1.314,-.257],[-.946,-.294],[-.716,-.453],.058,'#587331',.258,-.063],
    [[-1.227,-.304],[-.996,-.449],[-.704,-.543],.078,'#466819',.207,-.036],
    [[-1.17,-.266],[-.843,-.634],[-.834,-.733],.069,'#273506',.157,.382],
    [[-.978,.684],[-.502,.247],[-.286,.083],.082,'#b6cbaf',.378,-.129],
    [[-1.042,.491],[-.544,.09],[-.312,.142],.038,'#cfdcc3',.338,.167],
    [[-1.147,.422],[-.786,.143],[-.691,-.019],.087,'#766223',.429,-.19],
    [[-1.026,.661],[-.86,.456],[-.712,.105],.038,'#203e03',.194,.132],
    [[-1.14,.265],[-.759,.212],[-.657,.12],.035,'#345406',.24,.245],
    [[-1.062,.293],[-.986,.199],[-.971,.063],.063,'#161f09',.178,.076],
    [[-1.063,.796],[-.837,.443],[-.629,.157],.059,'#bdd0be',.307,-.18]
  ]
  for(const entry of shoots)blade(...entry)
  return skew.group
}
export function wallPhotograph(b){
  const c=study.camera
  const scape=b.fork('校训墙取景 · 远楼',[c.x,c.y,c.z])
  // Increase range without changing the projection. No geometry is placed
  // on the playable surface and none of these windows is a gameplay target.
  scape.group.scale.setScalar(3.16)
  for(const [k,p] of windowsAtWall.entries())wallCity(scape,c,p,k)
  const fringe=scape.fork('树后灰蓝色天际线')
  fringe.box(13,16,-97,30,49,17,'#b3bac1')
  fringe.panel(13,16,-88.31,29,48,'#bfc1cb','city-row',0,rectUV(2.5,4))
  fringe.box(17.86,46.164,-92.308,12.184,7.546,8.72,'#9c9394')
  fringe.box(17.41,50.053,-92.316,9.393,.68,8.64,'#968486')
  fringe.panel(17.66,46.331,-87.907,12.686,6.417,'#93adbb','city-ledger',0,rectUV(1,.351))
  fringe.box(5,15,-134,66,71,16,'#c3b8b4')
  for(let i=0;i<12;i++){
    const r=rng(3815+37*i)
    tree(fringe,-14+i*3.68,-.58,r(-56,-41),r(12.18,18.12),r(5.91,11.84),i%3?'banyan':'fresh',231+i,0)
  }
  tree(fringe,21.57,0,-34.91,20.2,11.84,'banyan',1761,1)
  tree(fringe,27.88,0,-32.1,24.88,11.2,'deep',6721,1)
  rimTrees(fringe)
  const blades=edgeLeaves(b)
  scape.group.visible=blades.visible=false
  return {blades,show(shown){scape.group.visible=shown}}
}
