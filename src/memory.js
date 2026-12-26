// The player's own writing is kept separately from these fixed, fictional memories.
import {dutyNotes} from './duty.js'
import {basketNotes} from './hoops.js'
import {waterNotes} from './boat.js'
import {flightNotes} from './glide.js'
import {chartMemories} from './star-path.js'
import {landscapeKeys} from './art-colors.js'
export const fragments={
  jingyuan:landscapeKeys,
  stars:chartMemories,
  pool:waterNotes,
  hoops:basketNotes,
  duty:dutyNotes,
  zhixing:flightNotes,
  library:[
    ['flood','水位线','借了《水位线》。第一页写着，水涨的时候，山也跟着变矮了一点。'],
    ['nest','巢','借了《巢》。夹在书里的草穗，长得像从书脊里钻出来的。'],
    ['atlas','沿街画册','借了《沿街画册》。从坡顶往下画，画到江边刚好剩半格。']
  ],
  motto:[
    ['公','公','讨论到一半，等最后排的同学把话讲完。'],
    ['正','正','把一道自己也没想明白的题圈起来，明天再问一次。'],
    ['诚','诚','跟同桌说一声，昨天那袋橘子其实甜得很。'],
    ['朴','朴','旧书包洗一洗，等到上大学也背着吧。']
  ],
  avenue:[
    ['green','初秋','叶尖还绿着，风一吹就像要从书里飞起来。'],
    ['gold','深秋','叶子黄得正好。收起来时，小心别压断了叶柄。'],
    ['umber','冬初','有半片被踩皱了，摊平后多出几条细线。']
  ],
  pavilion:[
    ['share','分半盒饭','饭盒往中间挪一点。说好了，最后一块留给去买水的人。'],
    ['wait','留个位置','把书包抱到膝盖上。等一会儿，好像听见脚步声了。'],
    ['breeze','听风','风吹过来，屋檐上的叶子擦了一下灰瓦。']
  ],
  hall:[
    ['umbrella','带伞','窗台那把蓝伞我借走了。明早要是没下雨，你就等我一起走。'],
    ['book','还书','借你的书放回课桌了。第一百零三页的铅笔印千万别擦，考完再看。'],
    ['ball','打球','最后一节课的纸条只画了一颗篮球。你在旁边添了一个对勾。']
  ],
  bodhi:[
    ['birds','听鸟叫','树冠里先是一声，过了一会儿，楼顶那边又回了一声。'],
    ['shadow','数光斑','从书脊数到指尖，一共八块。风吹过来，还得从头数。'],
    ['sun','等夕阳','太阳越过钟楼的时候，树影已经伸到了操场边。']
  ],
  clock:[['five','五点整','时针落在五上，分针刚好竖直。操场上有人在喊最后一局。']]
}
export function cleanFragments(raw){
  const result={}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return result
  for(const [id,items] of Object.entries(fragments)){
    if(Object.hasOwn(raw,id)&&items.some(([key])=>key===raw[id]))result[id]=raw[id]
  }
  return result
}
export const fragment=(state,id)=>fragments[id]?.find(([key])=>state.wishes[id]===key)
export const leafColors={green:['#7c8d3d','#49582f'],gold:['#d9a53e','#84572b'],umber:['#b9683d','#743623']}
