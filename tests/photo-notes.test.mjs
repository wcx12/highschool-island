import {test} from 'node:test'
import {strict as assert} from 'node:assert'
import {SHOTS} from '../src/plan.js'
import {photoNotes} from '../src/photo-notes.js'

test('each view cites a source, notes known details and uncertainty, and has a second view',()=>{
  assert.deepEqual(Object.keys(photoNotes).sort(),Object.keys(SHOTS).sort())
  for(const [key,n] of Object.entries(photoNotes)){
    assert.notEqual(n.related,key)
    assert.ok(Object.hasOwn(SHOTS,n.related))
    assert.ok(n.author.trim(),key)
    assert.match(n.seen,/\S+。$/u,key)
    assert.match(n.limit,/\S+。$/u,key)
    assert.notEqual(n.seen,n.limit)
    assert.match(n.when,/20\d\d 年/)
    assert.match(n.when,/拍摄|相机/)
  }
})
test('outbound sources are fixed HTTPS links without tracking or credentials',()=>{
  const unique=new Set()
  for(const {href,source} of Object.values(photoNotes)){
    for(const link of [href,source].filter(Boolean)){
      const u=new URL(link)
      assert.equal(u.protocol,'https:')
      assert.equal(u.search+u.hash+u.username+u.password+u.port,'')
      assert.ok(['bashu.com.cn','www.bashu.com.cn','cq.cnr.cn','mediabluk.cnr.cn','m.91goodschool.com'].includes(u.hostname))
      assert.equal(link,u.href)
      unique.add(link)
    }
  }
  assert.equal(unique.size,32)
})
test('A shared building name is not a campus attribution or a camera timestamp',()=>{
  const {zhixing,zhengxin}=photoNotes
  assert.equal(zhixing.source,'https://bashu.com.cn/BsNew/9003')
  assert.equal(zhengxin.source,'https://bashu.com.cn/BsNew/9005')
  assert.match(zhixing.href,/\/files\/image\/20230914\/\d+\.jpg$/)
  assert.match(zhengxin.href,/\/files\/image\/20190503\/\d+\.jpg$/)
  assert.match(zhixing.when,/页面.*2019 年.*路径.*2023 年.*拍摄日.*校区待考/)
  assert.match(zhixing.limit,/黄花园.*张家花园.*照片未标校区.*游戏创作/)
  assert.match(zhengxin.when,/相机记录.*2019 年 4 月 30 日.*5 月 3 日.*校区归属待考/)
  assert.match(zhengxin.limit,/模型/)
  assert.equal(zhixing.related,'zhengxin')
  assert.equal(zhengxin.related,'zhixing')
})
test('Jingyuan page and image dates stay separate and each study leads to the other',()=>{
  const {jia,yi}=photoNotes
  assert.equal(jia.source,'https://bashu.com.cn/BsNew/8992')
  assert.equal(jia.source,yi.source)
  assert.equal(jia.related,'yi')
  assert.equal(yi.related,'jia')
  assert.match(jia.href,/\/up\/img\/20110414\d+\.jpg$/)
  assert.match(yi.href,/\/files\/image\/20230914\/\d+\.jpg$/)
  assert.match(jia.when,/2011 年 4 月 14 日.*拍摄日待考/)
  assert.match(yi.when,/2011 年.*文件路径含 2023 年.*拍摄日待考/)
  assert.match(jia.seen,/竖排.*甲/)
  assert.match(yi.seen,/横排.*乙/)
  assert.match(yi.seen,/斜影.*圆树.*画架.*展板/)
  assert.match(yi.limit,/原创.*虚构.*楼间距.*待考/)
})
test('The two field sources credit both the photo and its page with distinct dates',()=>{
  for(const [key,code,dates] of [['curve',9002,/2018.*上午.*2019/],['straight',8994,/2013.*下午.*2011/]]){
    assert.equal(photoNotes[key].source,'https://bashu.com.cn/BsNew/'+code)
    assert.match(photoNotes[key].href,/^https:\/\/bashu\.com\.cn\/.+\.jpg$/)
    assert.match(photoNotes[key].when,dates)
    assert.match(photoNotes[key].when,/未经独立校准/)
    assert.match(photoNotes[key].limit,/估算|没有实测/)
  }
  assert.equal(photoNotes.curve.related,'straight')
  assert.equal(photoNotes.straight.related,'curve')
})
test('press credits, secondary collections, uncertain affiliation and dating are explicit',()=>{
  const keys=pred=>Object.keys(photoNotes).filter(k=>pred(photoNotes[k])).sort()
  assert.deepEqual(keys(n=>n.source?.includes('cnr.cn')),['bodhi','gate','motto'])
  assert.deepEqual(keys(n=>n.source?.includes('bashu.com.cn')),['avenue','bookSide','curve','drizzle','jia','lantern','pavilion','reverse','row','straight','xuai','yi','zhengxin','zhixing'])
  assert.equal(photoNotes.pavilion.source,'https://bashu.com.cn/BsNew/8990')
  assert.equal(photoNotes.pavilion.href,'https://bashu.com.cn/up/img/20110414145239752264.jpg')
  assert.match(photoNotes.pavilion.when,/页面标注 2011 年 4 月 14 日.*未注明拍摄日/)
  assert.match(photoNotes.pavilion.limit,/没有实测尺寸/)
  assert.equal(photoNotes.avenue.source,'https://bashu.com.cn/BsNew/8991')
  assert.match(photoNotes.avenue.href,/\/files\/image\/20230914\/\d+\.jpg$/)
  assert.match(photoNotes.avenue.when,/2011.*2023.*拍摄日待考/)
  assert.match(photoNotes.avenue.limit,/估算.*没有实测.*创作/)
  assert.equal(photoNotes.bookSide.source,'https://bashu.com.cn/BsNew/9000')
  assert.match(photoNotes.bookSide.href,/\/files\/image\/20190410\/\d+\.jpg$/)
  assert.match(photoNotes.bookSide.when,/2013.*未经独立校准.*2019/)
  assert.match(photoNotes.bookSide.seen,/红色.*五盏/)
  assert.match(photoNotes.bookFront.seen,/深色.*圖書館.*五盏/)
  assert.match(photoNotes.bookFront.limit,/无法确定.*没有实测.*创作/)
  assert.equal(photoNotes.row.source,'https://bashu.com.cn/BsNew/9078')
  assert.match(photoNotes.row.href,/\/files\/image\/20201004\/\d+\.JPG$/)
  for(const [key,day] of [['lantern',2],['row',2],['xuai',3],['drizzle',3]]){
    assert.ok(photoNotes[key].when.includes('相机记录为 2020 年 10 月 '+day+' 日'))
    assert.match(photoNotes[key].when,/照片修改.*网页刊出.*10 月 4 日.*未经独立校准/)
  }
  assert.match(photoNotes.row.seen,/两面钟盘/)
  assert.match(photoNotes.row.limit,/估算.*临时布景.*创作/)
  assert.equal(photoNotes.lantern.source,'https://bashu.com.cn/BsNew/9078')
  assert.match(photoNotes.lantern.href,/\/files\/image\/20201004\/\d+\.JPG$/)
  assert.equal(photoNotes.reverse.source,'https://bashu.com.cn/BsNew/8988')
  assert.match(photoNotes.reverse.href,/\/files\/image\/20230914\/\d+\.jpg$/)
  assert.match(photoNotes.reverse.when,/2011.*2023.*拍摄日待考/)
  assert.equal(photoNotes.xuai.source,'https://bashu.com.cn/BsNew/9078')
  assert.match(photoNotes.xuai.href,/\/files\/image\/20201004\/\d+\.JPG$/)
  for(const k of ['gate','bodhi','motto']){
    assert.match(photoNotes[k].href,/^https:\/\/mediabluk\.cnr\.cn\//)
    assert.match(photoNotes[k].source,/\/t20230912_526417442\.shtml$/)
    assert.match(photoNotes[k].author,/巴蜀中学供图/)
  }
  assert.deepEqual(keys(n=>n.href.includes('91goodschool')),['bookFront','overlook'])
  assert.deepEqual(keys(n=>n.when.includes('二手')),['bookFront','overlook'])
  assert.match(photoNotes.leaves.when,/地点.*待考/)
  assert.match(photoNotes.zhengxin.when,/归属待考/)
  assert.match(photoNotes.festival.when,/2019.*2023.*待考/)
  assert.equal(photoNotes.festival.href,photoNotes.anniversary.href)
})
