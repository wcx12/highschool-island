import * as T from 'three'
import {umbrellaFactory,grip} from './umbrella.js'
import {Batch,shade,blend} from './mesh.js'
import {TAU,PI,clamp,lerp,rng} from './math.js'

// Entirely fictional figures. Clothes are an original blue-and-white design.
const cloth='#f0efe3',rubber='#cac9b8',face='#e4a174'
const outfits=[
  ['#234c74','#21304a','#42332e','#d27738','#304943'],
  ['#743b43','#343342','#322930','#66948c','#473249'],
  ['#315476','#2e3c4a','#282121','#e3b355','#97513f'],
  ['#367678','#27354c','#452e24','#bb7646','#273e59']
]
function buildPerson(parent,palette,style=0,detail=true){
  const b=new Batch('学生',parent,palette)
  const pelvis=b.fork('hip',[0,.91,0])
  const torso=pelvis.fork('torso')
  const head=torso.fork('head',[0,.553,0])
  const [jacket,trouser,hair,accent,bag]=outfits[style%outfits.length]
  const darkHair=shade(hair,.41),skin=blend(face,'#e5ba96',.26)
  const glint=shade(jacket,1.4)
  const legs=[],arms=[]
  const make=(where,name,pos)=>where.fork(name,pos)
  pelvis.orb(0,-.011,0,.186,.122,.133,trouser,'plain',12,6)
  torso.tube([0,.014,0],[0,.377,-.012],.157,.184,cloth,'plain',14,{smooth:true})
  torso.orb(0,.362,-.008,.227,.118,.158,cloth,'plain',12,6)
  torso.post(0,0,-.004,.086,.171,jacket,'plain',14,.17,{smooth:true,cap:true})
  torso.post(0,0,.078,.018,.172,glint,'plain',14,.172,{smooth:true})
  torso.post(0,0,.409,.166,.079,skin,'plain',11)
  torso.post(0,0,.408,.091,.109,jacket,'plain',14,.111,{smooth:true})
  torso.post(0,0,.49,.012,.112,cloth,'plain',14,.11,{smooth:true})
  torso.box(0,.272,-.188,.012,.365,.011,glint)
  torso.box(.081,.33,-.179,.067,.031,.018,jacket)
  torso.orb(.095,.339,-.19,.012,.012,.007,accent,'plain',7,4)
  // Raglan stripes, front pocket openings and shoulder straps follow the chest.
  for(const s of [-1,1]){
    torso.beam([s*.066,.425,-.16],[s*.191,.364,-.096],.028,.031,jacket)
    torso.beam([s*.073,.11,-.154],[s*.144,.201,-.11],.017,.01,glint)
    torso.tube([s*.135,.44,-.113],[s*.143,.24,-.126],.026,.023,bag,'plain',7)
    torso.tube([s*.143,.24,-.126],[s*.172,.116,.077],.024,.021,bag,'plain',7)
    torso.tube([s*.135,.44,-.113],[s*.117,.444,.175],.027,.027,bag,'plain',7)
    if(detail)torso.box(s*.143,.258,-.151,.041,.039,.012,accent)
  }
  // Soft satchel, stitched front compartment, notebook and swinging luggage tag.
  torso.box(0,.229,.192,.298,.333,.136,bag)
  torso.orb(0,.39,.193,.155,.081,.078,bag,'plain',12,6)
  torso.orb(0,.081,.193,.154,.064,.076,shade(bag,.81),'plain',12,5)
  torso.box(0,.181,.265,.252,.163,.069,shade(bag,1.25))
  torso.box(0,.231,.303,.236,.008,.012,'#1d2728')
  torso.box(.079,.218,.313,.016,.033,.01,'#cd9e59')
  torso.box(0,.349,.264,.09,.05,.009,'#ddc89d')
  torso.box(0,.35,.271,.062,.011,.006,bag)
  for(const s of [-1,1]){
    torso.tube([s*.146,.089,.191],[s*.145,.376,.191],.028,.03,bag,'plain',7)
  }
  if(detail){
    torso.box(-.154,.19,.178,.052,.181,.126,'#e8d3a6')
    torso.box(-.154,.159,.178,.063,.133,.139,jacket)
    torso.tube([-.047,.421,.216],[0,.481,.202],.011,.01,bag,'plain',6)
    torso.tube([.047,.421,.216],[0,.481,.202],.011,.01,bag,'plain',6)
  }
  const tag=make(torso,'tag',[.16,.294,.244])
  tag.tube([0,0,0],[.021,-.096,.016],.007,.007,'#eece95','plain',5)
  tag.orb(.021,-.112,.016,.031,.033,.02,accent,'plain',7,4)

  // The head is shaped from stacked volumes rather than any photographic face.
  head.orb(0,.086,-.012,.142,.169,.145,skin,'plain',16,10)
  head.orb(0,.056,-.065,.119,.114,.093,skin,'plain',14,8)
  head.orb(0,.147,.016,.158,.16,.155,darkHair,'plain',16,10)
  head.orb(0,.043,.071,.132,.097,.093,darkHair,'plain',14,7)
  for(let s of [-1,1]){
    head.orb(.136*s,.068,-.009,.029,.045,.026,skin,'plain',7,4)
    head.orb(.133*s,.134,-.039,.024,.062,.071,darkHair,'plain',8,5)
    head.orb(s*.053,.068,-.15,.0125,.018,.0072,'#2a211e','plain',9,6)
    if(detail){
      head.orb(s*.052+.002,.076,-.1562,.0038,.004,.002,cloth,'plain',6,4)
      head.beam([s*.034,.107,-.15],[s*.066,.111,-.145],.006,.006,darkHair)
      head.beam([s*.066,.111,-.145],[s*.080,.106,-.137],.005,.005,darkHair)
    }
    head.beam([0,.009,-.149],[s*.023,.015,-.146],.0038,.005,'#a85341')
  }
  const pick=rng(146+style)
  for(let i=0;i<12;i++){
    const a=TAU*i/12
    const x=Math.cos(a),z=Math.sin(a)
    const len=pick(.097,.148)
    const line=[[.09*x,.246,.102*z],[.15*x,.176,.139*z],[.13*x-.023,.19-len+(z<0?.055:0),.145*z]]
    const ink=blend(hair,darkHair,pick(.38,.92))
    head.tube(line[0],line[1],.042,.041,ink,'plain',7,{smooth:true})
    head.tube(line[1],line[2],.041,.005,ink,'plain',7,{smooth:true})
  }
  if(style%2){
    head.orb(0,.106,.18,.076,.077,.078,accent,'plain',10,6)
    head.orb(0,.062,.233,.092,.132,.09,darkHair,'plain',10,6)
    head.tube([0,.086,.241],[.036,-.158,.278],.082,.041,darkHair,'plain',10,{smooth:true})
  }
  for(let i=0;i<2;i++){
    const s=i===0?-1:1
    const upper=make(torso,'upper arm'+s,[s*.207,.371,0])
    const lower=make(upper,'forearm'+s,[0,-.262,0])
    upper.orb(0,-.019,0,.081,.088,.086,jacket,'plain',10,6)
    upper.tube([0,-.014,0],[0,-.077,0],.081,.076,jacket,'plain',12,{smooth:true})
    upper.tube([0,-.077,0],[0,-.241,0],.076,.061,cloth,'plain',12,{smooth:true})
    upper.tube([0,-.094,0],[0,-.118,0],.0765,.0746,glint,'plain',12,{smooth:true})
    upper.tube([0,-.18,0],[0,-.264,0],.067,.064,jacket,'plain',10,{smooth:true})
    upper.orb(0,-.261,0,.066,.06,.064,jacket,'plain',9,5)
    lower.tube([0,0,0],[0,-.226,0],.063,.047,jacket,'plain',10,{smooth:true})
    lower.tube([0,-.19,0],[0,-.21,0],.052,.051,cloth,'plain',10,{smooth:true})
    lower.orb(0,-.256,-.007,.046,.068,.04,skin,'plain',9,6)
    lower.orb(-s*.019,-.249,-.036,.022,.038,.021,skin,'plain',8,4)
    arms.push({upper:upper.group,lower:lower.group,s})
    const thigh=make(pelvis,'thigh'+s,[s*.092,0,0])
    const calf=make(thigh,'shin'+s,[0,-.421,0])
    const shoe=make(calf,'foot'+s,[0,-.419,0])
    thigh.tube([0,.021,0],[0,-.42,0],.098,.072,trouser,'plain',11,{smooth:true})
    thigh.box(s*.084,-.179,0,.009,.31,.027,glint)
    thigh.orb(0,-.411,0,.073,.081,.079,trouser,'plain',9,5)
    calf.tube([0,.008,0],[0,-.383,.001],.074,.057,trouser,'plain',11,{smooth:true})
    calf.tube([0,-.376,0],[0,-.407,0],.058,.049,cloth,'plain',10,{smooth:true})
    shoe.box(0,-.039,-.046,.143,.053,.246,rubber)
    shoe.orb(0,-.028,-.15,.075,.043,.069,cloth,'plain',10,5)
    shoe.orb(0,.006,-.048,.075,.061,.135,cloth,'plain',10,6)
    shoe.box(0,-.021,.082,.129,.056,.027,jacket)
    shoe.box(0,-.046,-.04,.154,.017,.238,'#e6dfcd')
    for(let j=0;j<2;j++)shoe.box(s*.07,-.003,-.041-j*.037,.012,.031,.014,glint)
    if(detail)for(let j=0;j<3;j++)shoe.box(0,.051-j*.009,-.063-j*.028,.067,.006,.014,'#bcb6a3')
    legs.push({thigh:thigh.group,calf:calf.group,shoe:shoe.group,s})
  }
  b.finish()
  b.group.traverse(obj=>{if(obj.isMesh){obj.castShadow=false;obj.receiveShadow=true}})
  return b.group
}
export function createStudentFactory(scene,palette) {
  const models=new Map(),makeCanopy=umbrellaFactory(palette)
  const shadowGeo=new T.PlaneGeometry(1.15,.846)
  shadowGeo.rotateX(-PI/2)
  const shadow=palette.get('contact').clone()
  shadow.vertexColors=false
  return function create(style=0,scale=1,detail=false){
    const key=style+':'+detail
    let source=models.get(key)
    if(!source){
      source=buildPerson(new T.Group(),palette,style,detail)
      models.set(key,source)
    }
    const model=source.clone(true)
    const get=name=>model.getObjectByName(name)
    const pelvis=get('hip'),torso=get('torso'),head=get('head'),tag=get('tag')
    const limbs=[-1,1].map(s=>({s,thigh:get('thigh'+s),calf:get('shin'+s),shoe:get('foot'+s),upper:get('upper arm'+s),lower:get('forearm'+s)}))
    const blob=new T.Mesh(shadowGeo,shadow)
    blob.position.y=.021;blob.renderOrder=3
    model.add(blob)
    model.scale.setScalar(scale)
    scene.add(model)
    let phase=0,pace=0,canopy=null
    function pose({x,y,z,yaw,time,delta,distance=0,run=false,wave=0,hold=false,rain=false}){
      if(lunch)lunch.visible=false
      if(sticks)sticks.visible=false
      blob.position.z=0
      model.position.set(x,y,z);model.rotation.y=yaw
      const speed=delta>0?distance/delta:0
      pace=lerp(pace,clamp(speed/.9),1-Math.exp(-delta*17))
      const stride=run?2.34:1.56
      phase=(phase+TAU*distance/stride/scale)%TAU
      const bob=(run?.058:.033)*pace
      const lift=Math.cos(phase*2)*-bob
      const lean=(1-pace)*Math.sin(time*1.17+.4)
      const hip=.902-.042*pace+lift-.003*lean*lean
      pelvis.position.y=hip
      pelvis.position.x=.017*Math.sin(phase)*pace
      torso.rotation.z=.024*lean
      torso.rotation.x=(run?-.168:-.056)*pace-.015+.009*Math.sin(time*1.85)
      torso.rotation.y=Math.cos(phase)*.134*pace
      head.rotation.x=-torso.rotation.x*.68+.031*Math.sin(time*1.19)*(1-pace)
      head.rotation.y=-torso.rotation.y*.56+.11*Math.sin(time*.89)*(1-pace)
      head.rotation.z=-.044*lean-.071*wave
      tag.rotation.z=.17+.34*Math.sin(phase+.83)*pace
      tag.rotation.x=-.16-.33*Math.abs(Math.cos(phase))*pace
      for(const {s,thigh,calf,shoe,upper,lower} of limbs) {
        const step=phase+(s>0?PI:0)
        const t=(step/TAU)%1,onGround=t<.5
        const f=onGround?1-4*t:-Math.cos((t-.5)*TAU)
        const h=onGround?0:Math.sin((t-.5)*TAU)*(run?.279:.144)
        const y=hip-.071-h*pace
        const fwd=(run?.49:.344)*f*pace
        const l=Math.min(.8399,Math.hypot(fwd,y))
        const bend=Math.acos(clamp(l/.84,-1,1))
        thigh.rotation.x=Math.atan2(fwd,y)+bend
        calf.rotation.x=-2*bend
        shoe.rotation.x=-thigh.rotation.x-calf.rotation.x-(onGround?0:.22*Math.sin(t*TAU*2)*pace)
        upper.rotation.x=-.028-f*(run?.79:.47)*pace+.05*lean*s
        upper.rotation.z=s*(.097+.036*Math.sin(time*1.47))
        lower.rotation.x=.151+pace*(run?1.05:.27)
        if(rain&&s>0){
          upper.rotation.set(.319+.038*f*pace,0,.09)
          lower.rotation.set(1.534,0,-.17)
        }else if(hold&&s>0){
          upper.rotation.x=.32-f*.069*pace
          upper.rotation.z=.114
          lower.rotation.x=1.111
          lower.rotation.z=-.215
        }else if(wave>0&&s<0){
          upper.rotation.x=lerp(upper.rotation.x,1.225,wave)
          upper.rotation.z=lerp(upper.rotation.z,-1.34,wave)
          lower.rotation.x=lerp(lower.rotation.x,1.23,wave)
          lower.rotation.z=wave*.36*Math.sin(time*13)
        }else lower.rotation.z=0
      }
      if(rain){
        if(!canopy){
          canopy=makeCanopy(detail?0:(style%3)+1)
          model.add(canopy)
        }
        grip(model,limbs[1].lower,canopy,time,pace)
      }
      if(canopy)canopy.visible=rain
    }
    let lunch=null,sticks=null
    function sit({x,y,z,yaw,time=0,turn=0,tilt=0,eating=false,read=false}){
      if(canopy)canopy.visible=false
      model.visible=true
      model.position.set(x,y,z);model.rotation.y=yaw
      pelvis.position.set(0,.545,0)
      torso.rotation.set(-.041-.016*Math.sin(time*1.5),turn*.3,0)
      head.rotation.set(tilt+.053*Math.sin(time*1.34),turn*.75+.036*Math.cos(time*.88),0)
      tag.rotation.set(-.1,0,.034)
      const taking=eating?Math.pow((1+Math.cos(time*2.26))*.5,3):0
      for(const {s,thigh,calf,shoe,upper,lower} of limbs) {
        const swing=.071*Math.sin(time*1.51)*s
        thigh.rotation.set(1.429,0,.064*s)
        calf.rotation.set(-1.51+swing,0,0)
        shoe.rotation.set(.081-swing,0,0)
        upper.rotation.set((eating||read)?.36:-.253,0,.096*s)
        lower.rotation.set((eating||read)?1.18+.697*taking*(s===1):.79,0,-s*((eating||read)?.28:.17))
      }
      blob.position.z=-.334
      if(eating&&!lunch){
        lunch=makeLunch(pelvis,palette)
        sticks=makeChopsticks(limbs[1].lower,palette)
      }
      if(lunch){lunch.visible=eating;sticks.visible=eating}
    }
    return {model,pose,sit}
  }
}
function makeChopsticks(arm,palette){
  const b=new Batch('竹筷',arm,palette,[0,-.256,-.016])
  for(let i=0;i<2;i++)b.tube([.095,.005,.084+i*.016],[-.121,-.019,-.061+i*.005],.0048,.0027,'#ab6d36','plain',6)
  b.finish()
  b.group.traverse(o=>{o.castShadow=false})
  return b.group
}
function makeLunch(pelvis,palette){
  const b=new Batch('午饭',pelvis,palette,[0,.106,-.267])
  const paper='#fbebcf'
  b.box(0,0,0,.299,.049,.203,paper)
  b.box(0,.014,0,.309,.016,.216,'#fff8db')
  b.box(0,.024,0,.275,.01,.184,'#d1ab78')
  const rand=rng(1096)
  for(let j=0;j<21;j++){
    const x=rand(-.106,.119),z=rand(-.064,.062)
    const tone=x<.002?'#fff6d2':j%4===1?'#a0b336':j%3===0?'#db822a':'#ab5029'
    b.orb(x,rand(.027,.04),z,rand(.022,.031),.019,.026,tone,'plain',6,3,.12)
  }
  b.box(0,-.012,.096,.252,.008,.024,'#cb8f56')
  b.finish()
  b.group.traverse(o=>{o.castShadow=false})
  return b.group
}
