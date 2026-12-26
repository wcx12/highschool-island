import {indoorWalk} from './indoor-walk.js'
import {classViews,roomStep,roomGoal,aimRoom} from './class-plan.js'
export function pupil(camera,scene,canvas,hooks){
  return indoorWalk(camera,scene,canvas,hooks,{
    views:classViews,step:roomStep,goalFor:roomGoal,lookLimit:aimRoom,
    selector:'#changeSeat span',eye:1.473,
    target:(x,y,z)=>{
      if(z< -4.36&&x>1.1&&x<6.1&&y>1&&y<2.65)return 'board'
      if(x<.265&&y>1)return 'window'
      if(y<1.09&&x>.53&&x<6.487&&z> -4.14&&z<3.48)return 'item'
      return null
    }
  })
}
