// Curatorial text and outbound links only. No external photograph is embedded
// or prefetched. Page dates are kept separate from camera metadata.
const cnr='https://cq.cnr.cn/cqjy/2021jyyw/20230912/t20230912_526417442.shtml'
const press=id=>'https://mediabluk.cnr.cn/record/img/cnr/CNRCDP/2023/0912/'+id+'.jpg'
const campus=id=>'https://bashu.com.cn/BsNew/'+id
const survey='https://m.91goodschool.com/news/12027-10302955.html'
const article='央广网 · 巴蜀中学供图'
const partner='好学校 · 公开图集'
const announcement='校庆报道刊于 2023 年 9 月，未注明拍摄日。'
const older='校方页面标注 2011 年，拍摄时间待考。'
const later='校方页面标注 2019 年，拍摄时间待考。'
const secondary='2024 年二手图集，拍摄时间待考。'
const jubilee='照片里有九十周年布景。页面标注 2019 年，图像归档路径含 2023 年，拍摄日待考。'
function note(author,href,when,seen,limit,related,source){
  return {author,href,when,seen,limit,related,source}
}
export const photoNotes={
  gate:note(article,press('163082f3baef42309a3a42de9223579c10'),announcement,
    '从街面正看，青灰色门楣略微后弯。金色校名下，两根带竖槽的柱子框住远处的钟楼。',
    '门洞前后的距离和山坡接法经过调整。旧校门没有套用到这张图里。','reverse',cnr),
  reverse:note('巴蜀中学 · 校门组图第三张',campus(8988),older,
    '从广场斜看出去，几排门柱没有重合。右边老树修剪成层，浅色铺地里嵌着深色小方石。',
    '看不见的枝根、街道和车辆由游戏补画。可以从校外再看同一排柱子。','gate'),
  bodhi:note(article,press('c56b41b6cddf4205bf3af28b68f176fd10'),announcement,
    '从树池侧面仰望，左边的树干刷了白，几根斜撑穿进枝叶。右边的钟面从长檐后露出来。',
    '树冠、钟面和楼廊依照不同角度的照片调过比例。枝条分叉、远景和树下木座经过创作。','other',cnr),
  other:note('巴蜀中学 · 至善楼第二张',campus(9004),later,
    '站到钟楼一端，能同时看见两面钟和竖排楼名。小树的长方形树池与菩提树的方形树池一前一后。',
    '走廊退进的深度、塔身的转角和逆光方向都只能估算。转到树的另一侧，楼檐与钟楼的重叠会改变。','bodhi'),
  anniversary:note('巴蜀中学 · 至善楼第一张',campus(9004),jubilee,
    '正对树干，身后的拱券、楼名、窗列和花池给出了比例线索。',
    '这里收起了校庆字牌。低垂的枝叶参考图中的轮廓，树下被挡住的部分依靠其他角度和创作补全。','festival'),
  festival:note('巴蜀中学 · 至善楼第一张',campus(9004),jubilee,
    '从同一个机位看树下的校庆花台。金色数字前的细条弯成一圈圈弧线。',
    '数字与花台重新绘制，字形使用设备字体。布景只在这一页出现。','anniversary'),
  curve:note('巴蜀中学 · 钟楼第一张',campus(9002),'相机记录为 2018 年 6 月 26 日，页面标注 2019 年。',
    '从弯道看过去，红跑道落在树荫里，球门紧挨着绿坡，远处的钟楼照到阳光。',
    '弯道和直道取自不同年份的图，共用一个游戏场地。圈长、坡高和树影都经过估算。','straight'),
  straight:note('巴蜀中学 · 室外运动场',campus(8994),'相机记录为 2013 年 10 月 8 日，页面标注 2011 年。',
    '沿六条白线往前看，近处有矮台和树，远处能看到橙色高楼的圆角与浅色底座。',
    '短虚线、边带和高楼的相对大小参照照片。远楼的层数、进深和花木种类没有实测。','curve'),
  overlook:note(partner,survey,secondary,
    '换到高处往下看，树池的四条边、楼门上的拱和外廊窗格都能看得更清楚。',
    '这张图用来核对树和楼的位置关系。远处树群为创作，无法从转载照片确认相机所在的楼层。','bodhi'),
  motto:note(article,press('1cdb9350b76e41848419ffcda2cf080d10'),announcement,
    '低处斜看过去，四个浅色校训字排在红褐石墙上，旁边有两只长颈鹿造型。',
    '墙面分缝、字距和台沿按照片估计。字形和圆章由游戏重绘。两栋远楼只在这幅取景里补画，楼高、位置和石面倒影均为推想。','gate',cnr),
  avenue:note('巴蜀中学 · 巴蜀长廊',campus(8991),older,
    '低头顺着栏板往远处看。左侧是能透光的浅色嵌板和金黄的树，右侧石墙高低错落。',
    '楼名和栏杆的折角提供视线参照。墙高、树距、折角后的坡度为估算，圆纹和种植池为创作。另一条黄叶路的位置未能核实。','leaves'),
  leaves:note('巴蜀中学 · 网站存图','https://www.bashu.com.cn/up/img/20110414145316131897.jpg','文件名含 2011 年。地点与拍摄日都待考。',
    '右侧分叉的树干、黄绿相间的逆光树叶和弯道白墙是这幅习作的主要线索。',
    '游戏中通往坡顶的路和墙面水彩均为创作。照片未能证明这里就是巴蜀长廊。','avenue'),
  pavilion:note('巴蜀中学 · 勖艾亭',campus(8990),older,
    '从一侧看六角亭的翘檐，深色木靠背连着红柱，黑底金字的匾挂在檐下。',
    '看得见的轮廓帮助确定檐口的斜率。屋脊花纹、背面和亭边小径经过处理。','avenue'),
  jia:note('巴蜀中学 · 静远楼第一张',campus(8992),older,
    '隔着逆光的黄叶看竖排楼名。转角有一面切平的墙，两边伸出浅色挑板。',
    '近处的枝叶、楼板进深和院落关系为估计。转到乙楼可以比较不同的楼名排法。','yi'),
  yi:note('巴蜀中学 · 静远楼第二张',campus(8992),older,
    '从接近正面的角度看，三个石框居中，窄长的竖格夹在中间。圆树排在楼前。',
    '楼前陈设和树下空间为创作。不同照片不能合成一份准确的院落平面图。','jia'),
  nocturne:note('巴蜀中学 · 钟楼第二张',campus(9002),'相机记录为 2018 年 12 月 20 日晚，页面标注 2019 年。',
    '夜色里能看清发光的钟盘、月亮和外廊下的几扇亮窗。白天从弯道还能找到这座塔。',
    '星点、灯光和窗帘由游戏生成，指针仅作构图。','curve'),
  bookSide:note('巴蜀中学 · 图书馆第一张',campus(9000),'相机记录为 2013 年 10 月 9 日，页面标注 2019 年。',
    '从侧面沿檐口看过去，红色楼名下有五处壁灯，前景的树干向两边分叉。',
    '只按可见的墙面和窗列调过比例。右侧远景及背后立面为创作。','bookFront'),
  bookFront:note(partner,survey,secondary,
    '从门廊正面看，五根柱子的底座、壁灯、压顶与窗扇可以和校方的斜侧照片交叉比对。',
    '这张二手照片里楼名字色偏深。门廊以外的建筑深度和相邻空间没有可靠依据。','bookSide'),
  readingHall:note('巴蜀中学 · 图书馆第二张',campus(9000),later,
    '空阅览室里，顶灯和两边的书架向里收拢，长桌边摆着半圆靠背椅。',
    '仅参考公开空室图里的桌椅、窗光和书架。书名、插画、布局与借阅故事为创作。','bookFront'),
  zhixing:note('巴蜀中学 · 知行楼',campus(9003),later,
    '仰头看，横排楼名顺着浅色墙面延伸。上面有金属栏杆，近处露出一角木色构件。',
    '校方只展示了局部。游戏把近处的构件画成花架，整栋楼的体量和院子均为估算。','zhengxin'),
  zhengxin:note('巴蜀中学 · 正心楼',campus(9005),'相机记录为 2019 年 4 月 30 日，校区归属待考。',
    '仰看深色挑檐、石板转角、竖排楼名和两层小挑台。',
    '照片只作旧影研究。散步时可以在展台前看模型，没有把这座楼安放到黄花园的街道上。','zhixing'),
  pool:note('巴蜀中学 · 室内运动场',campus(8993),older,
    '空场照片中，红色圆角窗、明暗相间的灯带和六排浮标都映在水里。',
    '水面和纸船由游戏模拟。无法从照片确认泳道宽度、水深或改造前后的样貌。','readingHall')
}
