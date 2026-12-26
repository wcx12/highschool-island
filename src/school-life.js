import {entranceStop} from './district.js'
import {PI,lerp,dist} from './math.js'
import {classroom} from './schoolrooms-plan.js'
import {TRACK,lanePoint} from './oval.js'

// Routes and pauses are invented for the game. No student positions or routines are collected.
const walkers=[]
const yard=points=>points.map(([u,v])=>entranceStop(u,v))
const world=points=>points.map(([x,z])=>({x,z}))
function walk(id,role,style,path,speed,scale=1,stop=1.81){
  const points=[...path,...path.slice(1,-1).reverse()]
  const steps=[]
  let t=0
  for(let i=0;i<points.length;i++){
    const a=points[i],b=points[(i+1)%points.length]
    const duration=dist(a,b)/speed
    const pause=i===0||i===path.length-1?stop:0
    const yaw=Math.atan2(a.x-b.x,a.z-b.z)
    steps.push({a,b,yaw,start:t+pause,end:t+pause+duration})
    t+=duration+pause
  }
  walkers.push({id,role,style,scale,speed,points,steps,total:t})
}
walk('hello','带路的同学',1,yard([[1.42,13.97],[1.48,15.93],[3.71,20.05],[5.46,22.93]]),1.09,.962,9.83)
walk('rush','赶课的同学',2,yard([[-2.19,6.445],[-2.37,-9.75],[-6.74,-26.32]]),1.91,1.048,.27)
walk('pal','同行的同学',3,yard([[-3.16,6.58],[-3.39,-9.71],[-7.87,-26.19]]),1.91,.976,.27)
walk('words','值日同学',3,yard([[3.61,-26.4],[10,-26.39],[13.43,-25.22]]),1.22,.958,4.19)
walk('slope','捡叶子的同学',2,yard([[-16.54,-72.5],[-16.82,-62.8],[-17.15,-43.45]]),1.32,1.024,1.47)
walk('climb','抱着书的同学',1,yard([[-13.89,-45.54],[-13.28,-74.9],[-13.65,-101.5]]),1.47,.947,1.95)
walk('album','美术小组',3,yard([[5.11,-79.33],[6.18,-78.87],[9.41,-75.65],[10.13,-64.3]]),1.33,.933,7.61)
walk('fly','折飞机的同学',2,yard([[classroom.u-9.84,-115.87],[classroom.u-9.48,-117.2],[classroom.u-8.76,-121.73]]),1.52,.976,6.45)
walk('read','借书的同学',1,yard([[-69.24,-147.12],[-68.97,-149.68],[-68.2,-155.2]]),1.28,.977,5.94)
walk('lunch','去吃饭的同学',2,yard([[-46.97,-116.26],[-47.38,-107.1],[-41.61,-104.9]]),1.2,1.06,2.24)
walk('sketch','写生小组',3,world([[44.67,-145.43],[42.23,-144.7],[38.31,-144.99]]),1.3,.974,4.15)
walk('shade','拿着水杯的同学',1,world([[55.32,-159.11],[49.4,-160.7],[37.51,-163.6]]),1.18,.944,7.83)
walk('class','窗边的同学',2,world([[61.62,-185.85],[68,-185.93],[86.22,-185.77]]),1.28,1.01,3.64)
walk('hour','等放学的同学',1,world([[20.01,-180.18],[19.22,-177.51],[18.02,-171.04]]),1.16,.994,5.29)
walk('autumn','捡果子的同学',2,world([[-75.4,-138.74],[-61.13,-139.72],[-52.24,-138.51]]),1.15,1.018,2.31)
walk('coach','计时的同学',3,world([[-21.13,-165.79],[-19.14,-164.39],[-11.18,-160.7]]),1.43,.965,8.15)
walk('quay','等船的同学',2,yard([[-38.56,40.82],[-36.17,37.2],[-30.51,36.71]]),1.34,1.067,3.28)
for(const [id,style,offset,lane,speed] of [['run1',1,12,.8,3.23],['run2',2,10.7,1.84,3.13],['run3',3,129,3.91,3.51]]){
  walkers.push({id,role:'田径队',style,offset,lane,speed,scale:.933+style*.023,runner:true})
}
export const pupils=walkers
export function targetAt(route,time){
  if(route.runner)return lanePoint(route.offset+time*route.speed,TRACK.r+route.lane*TRACK.lane)
  const t=time%route.total
  const s=route.steps.find(a=>a.end>t)||route.steps[0]
  const k=Math.max(0,(t-s.start)/(s.end-s.start))
  return {x:lerp(s.a.x,s.b.x,k),z:lerp(s.a.z,s.b.z,k),yaw:s.yaw}
}
const words={
  hello:['第一次来？过了校门，红墙前有四个字。选一个带上吧。','想看江就往回走。小船会从桥底下钻出来。'],
  rush:['慢点慢点，鞋带散了。','校门那边的石柱，回头看才发现有两排。'],
  pal:['你先走，我等他把鞋带系好。','过了红墙，坡上有片黄叶子。'],
  words:['等下拍照，站在墙边，别把长颈鹿挡住啦。','今天擦黑板的那块抹布，拧干了吗？'],
  slope:['这片叶子缺了一角，刚好可以当书签。','再往上走有座亭子，等人刚刚好。'],
  climb:['坡上吹的风把书翻到了结尾。','你也去借书？帮我占一下窗边那个位子。'],
  album:['展台上的楼是按一张老照片做的。你看，窗户也一格格画出来了。','这道屋檐我画歪了三回。要不要一起去写生？'],
  fly:['折宽一点，力气留三成，试试能不能飞到长凳那边。','你先飞一架。我来画线。'],
  read:['我把一张纸条夹在书里了。借完书，去至善楼翻翻看。','别在借阅卡上写答案，下一位会看见的。'],
  lunch:['饭盒里还有半个煎蛋。去勖艾亭坐会儿吗？','听，筷子碰到饭盒的声音。'],
  sketch:['叶子可不止一种绿。试着把树梢涂成金色。','树影是用蓝色画，还是紫色画呢？'],
  shade:['这棵树的影子比教室还宽。','要不要坐会儿？这边还能听见操场的声音。'],
  class:['桌上那张折了角的纸，是留给你的。','擦完最后一块黑板，我们一起回去吧。'],
  hour:['五点还差一刻。把手表和钟楼对一对？','天黑以后可以在这里找星星。'],
  autumn:['走得慢一点，脚底下的叶子才会响。','走到长廊尽头再回头，钟楼像缩小了一半。'],
  coach:['我帮你看秒表。直道上冲刺，拐弯的时候喘口气。','跑完别急着坐下，陪我走半圈吧。'],
  quay:['毕业那天给自己写一句话吧。哪怕只有五个字。','今天的江水真绿。桥那边应该也放学了。']
}
export function reply(id,state,index=0){
  const w=state.wishes||{}
  if(index%2===0){
    if(id==='hello'&&w.motto)return '你带上了「'+w.motto+'」。我把我的那个字写在书包里面了。'
    if(id==='hello'&&state.sky==='shower')return '一起来踩水吧。从这里踩到红墙，谁的鞋先湿？'
    if(id==='hello'&&state.sky==='rain')return '伞先收起来吧。地上那座倒过来的校门，你看见没有？'
    if(id==='hello'&&state.sky==='blue')return '灯都亮了。一起去钟楼下画星图吗？'
    if(id==='fly'&&w.zhixing)return '刚才那架飞得真稳。再来一次，这回换我去捡！'
    if(id==='read'&&w.library)return w.hall==='book'?'你看到我写在页边的那行字了吗？':'翻到第一百零三页。还有，记得看至善楼课桌上的纸条。'
    if(id==='class'&&w.hall==='ball'&&w.hoops)return w.hoops==='three'?'那招再教我一遍，怎么三球都能进？':'你那天还欠我一场呢。下一节体育课接着投。'
    if(id==='class'&&w.hall==='ball')return '收到你的对勾了。下课去球场见！'
    if(id==='class'&&w.hall==='umbrella')return '伞没忘。今天两个人也能一起走。'
    if(id==='hour'&&w.stars)return '上次画的那几颗还在。你还记得先连哪一颗吗？'
    if(id==='coach'&&state.laps>0)return '我记着呢，你已经跑了 '+state.laps+' 圈。再比一次？'
    if(id==='quay'&&w.pool&&!state.ended)return w.pool==='three'?'最后那颗纸星还空着呢。想好了再写，今天先看船。':'大船过去了。游泳馆的那只小纸船，留在你书包里吧。'
    if(id==='quay'&&state.ended)return '船要走了。等到下一座岛，想你的时候就翻翻手记吧。'
    if(id==='shade'&&state.sky==='gold')return '太阳已经快落到钟楼背后了。我们再坐一分钟。'
  }
  const lines=words[id]||['一、二，一、二……一起跑吗？','等我跑完这一圈！']
  return lines[index%lines.length]
}
