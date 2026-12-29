import study from './plaza.json' with {type:'json'}
import {MURAL} from './plan.js'
import {wallPhotograph} from './plaza-view.js'
import {wallGarden} from './plaza-garden.js'
import {buildMural,flowerStand} from './plaza-stone.js'
import {giraffes} from './plaza-sculpture.js'

const p=study.dim
export function mottoWall(root){
  const b=root.fork('鹿鸣广场 · 校训墙',MURAL)
  buildMural(b,p)
  // Low raised stone and planted island shared by both sculptures.
  flowerStand(b)
  wallGarden(b,p)
  giraffes(b)
  return wallPhotograph(b)
}
