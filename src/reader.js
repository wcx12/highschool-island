import {indoorWalk} from './indoor-walk.js'
import {views,aisleStep,aisleTarget,lookLimit} from './reading-route.js'

export function makeReader(camera,scene,canvas,hooks){
  return indoorWalk(camera,scene,canvas,hooks,{
    views,step:aisleStep,goalFor:aisleTarget,lookLimit,selector:'#shelf span',
    target:(x,y,z)=>y<2.94&&(x<-4.96||z<-17.92||z>2.35||y<1.14)?'item':null
  })
}
