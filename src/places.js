import {courtAxis} from './court-link.js'
import {trackPin} from './oval.js'
import {galleryPoint} from './promenade.js'
import {classPorch,albumStand,modelView} from './schoolrooms-plan.js'
import {outsideLibrary} from './library-plan.js'
import {pavilion} from './garden-plan.js'
import {groveView,leftBank} from './leaf-lane-plan.js'
import {toYard,entranceStop} from './district.js'
import plaza from './plaza.json' with {type:'json'}
import {artView} from './jingyuan-plan.js'
import {rowStop,besideTrees} from './row-plan.js'
// A deliberately compressed walk between photographed scenes. Positions describe this game only.
export const places=[
  {id:'gate',name:'黄花园校门',short:'校门',...entranceStop(0,3),range:7.3,photo:'gate',stamp:'入园',action:'把校名收入相册',
    intro:'门楣有一道很浅的弧。站在两根石柱中间，还能瞧见树后的钟楼。',
    detail:'走出几步再回头，四个金字仍朝着你。石柱到了这边才分出前后两排，校外的天从门洞里透进来。'},
  {id:'motto',name:'鹿鸣广场',short:'鹿鸣',...entranceStop(plaza.dim.x+plaza.dim.mid,plaza.dim.z+12.843),range:6.22,photo:'motto',stamp:'公正诚朴',action:'停在校训墙前',
    intro:'树把影子压在红褐色的墙上，四个银亮的字像是浮在水面。',
    detail:'选一个想带走的字。下次翻开手记，它还会留在这一页。'},
  {id:'avenue',name:'梧桐大道 · 拾叶坡',short:'拾叶',...entranceStop(-14.8,-69),range:6,stamp:'叶脉',action:'拾一片梧桐叶',
    intro:'一边是树和长栏杆，一边是石墙。越往上走，操场上的声音越清楚。',
    detail:'这段坡道是岛上虚构的小路。挑一片叶子夹进书页，留到毕业再打开。想对照老照片，可以去看场边的树列。'},
  {id:'album',name:'旧照展台',short:'旧照',...albumStand,range:5.44,photo:'zhengxin',stamp:'旧影',action:'看展台上的模型',
    intro:'一张小桌子，放得下整幢楼。抬头看两层凸出来的挑台，屋檐转角上还有一道细白边。',
    detail:'这件小模型取材于学校 2019 年的正心楼老照片。楼址和所属校区待考。展台是岛上的一处虚构场景。'},
  {id:'zhixing',name:'知行楼',short:'知行',...classPorch,range:7.58,photo:'zhixing',stamp:'纸翼',action:'折一架纸飞机',
    intro:'抬头是三个深色的字。风从花架里穿过，吹得练习本哗啦响。',
    detail:'下课还有几分钟。用一张写满草稿的纸，试试怎样让它飞得更远。'},
  {id:'pavilion',name:'勖艾亭',short:'勖艾',...entranceStop(pavilion.x,pavilion.z+5.31),range:6.08,photo:'pavilion',stamp:'歇脚',action:'在亭里歇一会儿',
    intro:'从绿叶间钻过去，六根红柱撑起一圈灰瓦。椅背向外弯，书包刚好能塞在脚边。',
    detail:'午休还有一会儿。旁边空着半张长凳，风吹得饭盒的塑料袋沙沙响。'},
  {id:'library',name:'图书馆',short:'借书',...outsideLibrary,range:8.41,photo:'bookFront',stamp:'借阅',action:'去图书馆借书',
    intro:'五盏小灯，一盏跟着一盏。树梢的影子在窗格上晃，书架隔一阵就响一下。',
    detail:'书里夹着前一个人写的借阅卡。挑一本带走，读到第一百零三页，再去至善楼找同桌。'},
  {id:'jingyuan',name:'静远庭院',short:'静远',x:46,z:-148.2,yaw:Math.PI,range:8.05,photo:'yi',stamp:'写生',action:'摊开写生簿',
    intro:'树顶修得圆圆的，午后的影子铺上墙面。换个角度，还能从金色叶隙里看到另一座楼。',
    detail:'天空、石墙、树冠各选一笔。画好以后，可以夹进手记。'},
  {id:'gallery',name:'巴蜀长廊',short:'长廊',...galleryPoint,range:5.39,stamp:'秋光',action:'看一眼树影',photo:'avenue',
    intro:'手掌贴着深色扶手走，乳白色的嵌板一块块从手下过去。',
    detail:'坡道绕过石墙。最后一点阳光落在树梢上，满路的叶子亮起来。'},
  {id:'track',name:'田径场',short:'跑道',...trackPin,range:10.6,photo:'curve',stamp:'一圈',action:'去跑道上',
    intro:'白线绕着球场拐了个弯。弯道尽头，钟楼从树荫里探出来。',
    detail:'跑得快时，远处的楼几乎不动，身旁的树一棵棵地往后退。'},
  {id:'clock',name:'钟楼',short:'钟楼',x:18,z:-178,yaw:-.52,range:6.7,photo:'other',stamp:'五点',action:'对一对钟',
    intro:'在操场那边看过的钟，转到楼前也看得见。两面表盘共用一个傍晚。',
    detail:'钟面旁有深色的檐口。亮灯的时候，走廊里先出现一条细细的橙线。'},
  {id:'bodhi',name:'菩提树',short:'菩提',x:57.54,z:-157.8,yaw:0,range:6.8,photo:'bodhi',stamp:'年轮',action:'坐到树下',
    intro:'树池里的红花围成一圈，根在白灰底下各自分开。风从跑道吹来。',
    detail:'整栋楼的窗格落进枝叶间。坐一小会儿，等一块光斑从左手移到右手。'},
  {id:'hall',name:'至善楼',short:'至善',x:59,z:-184,yaw:0,range:6.4,photo:'anniversary',stamp:'下课',action:'翻开课桌上的纸',
    intro:'穿过三道拱券，抬头是层层走廊。值日的人在擦最后一块黑板。',
    detail:'有三张折过角的纸条。想先拆哪一张？'},
  {id:'quay',name:'江边小站',short:'江边',...entranceStop(-36,41.07,Math.PI-.59),range:6.3,stamp:'渡口',action:'望一会儿嘉陵江',
    intro:'一艘白色小船从桥下经过。汽笛吹过来，钟楼上的灯已经亮了。',
    detail:'这座小码头是岛上虚构的一站。沿着江岸望向远处，对岸还有别的岛。'}
]
export const placeById=Object.freeze(Object.fromEntries(places.map(p=>[p.id,p])))
// A detour across the square. Keep the choice made at the wall.
export const pairStop=Object.freeze({...placeById.motto,
  ...entranceStop(plaza.dim.x+7.309,plaza.dim.z+7.752,Math.atan2(-3.871,5.992)),
  name:'鹿鸣广场 · 花台边',action:'看看两只长颈鹿',range:1.92,pitch:.116,
  intro:'一只抬起头来，一只刚好回头。站在这个角度，中间隔着一丛亮绿的叶子。',
  detail:'「等你等得我都数到第二十三片叶子了。」「那明天，从第二十四片开始数吧。」'})
// Step around the same miniature. It shares an entry and has no extra stamp.
export const modelStop=Object.freeze({...placeById.album,...modelView,name:'展台侧面',
  range:.71,action:'对照旧影',intro:'顺着两道白檐看向楼角。竖排的「正心楼」旁边，有两层小挑台。',
  detail:'放大后，视线会低一些。树梢在楼前合拢，就像翻到了那张 2019 年的旧照。'})
// Walk up to the tree-side exhibition or use the sketchbook action.
// The two viewpoints share the same three colour choices and stamp.
export const artStop=Object.freeze({...placeById.jingyuan,...artView,range:4.36,
  name:'树下画展',short:'画展',action:'看画和调色',
  intro:'画架沿着树下排开，纸角压在木夹子里。中间那一幅，留给你的静远楼。',
  detail:'手记里的写生会挂在这里，只有自己看得见。校园照保留原来的展板，写生可以单独存图。'})
// A detour for the same journal entry. It is not a fifteenth stamp.
export const leafStop=Object.freeze({...placeById.avenue,...entranceStop(groveView.x,groveView.z),
  name:'黄叶步道',short:'黄叶',action:'看看头顶的黄叶',photo:'leaves',
  intro:'阳光从两片叶子之间漏下来。一片已经黄透，另一片的叶脉还是绿的。',
  detail:'这幅校景的拍摄地点和日期待考。游戏把这条小路接在坡顶，和梧桐大道共用一页手记。'})
// Side trip. It can be visited from the album or map without adding another
// stamp, changing old collections or conflating the pavilion with the square.
export const squareStop=Object.freeze({
  id:'xuai',name:'勖艾广场',short:'广场',photo:'xuai',action:'翻看树下的展板',
  x:courtAxis.x,z:courtAxis.z+16.21,yaw:0,range:8.18
})
export const archExit=Object.freeze({...squareStop,z:courtAxis.z-6.33,range:1.21})
export const mapStops=[...places,squareStop,rowStop]
export function nearestPlace({x,z},onlyInRange=false){
  if(onlyInRange){
    if(Math.hypot(x-pairStop.x,z-pairStop.z)<=pairStop.range)return pairStop
    if(Math.hypot(x-modelStop.x,z-modelStop.z)<=modelStop.range)return modelStop
    if(Math.hypot(x-artStop.x,z-artStop.z-1.924)<=artStop.range)return artStop
    if(besideTrees(x,z))return rowStop
    if(Math.abs(x-courtAxis.x)<8.18&&z>=courtAxis.z-7.72&&z<=courtAxis.z+35.14)return z<courtAxis.z-4.81?archExit:squareStop
    const {u,v}=toYard(x,z),d=groveView.z-v
    const offset=u-groveView.x-leftBank(d)
    if(d>=-.7&&d<34.5&&offset>-.1&&offset<4.4)return leafStop
  }
  let best=null,d=Infinity
  for(const p of places){
    const r=Math.hypot(x-p.x,z-p.z)
    if(r<d&&(!onlyInRange||r<=p.range)){best=p;d=r}
  }
  return best
}
export const ORIGIN=entranceStop(0,17)
