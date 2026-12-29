// An invented walk around the end of Zhishan, linking the two photo studies.
// The arch at the end is an interpretation of the 2020 view at Xü'ai Square.
// X/Z in the field frame. Local +Z runs from the arch towards the camera.
export const courtAxis=Object.freeze({x:107.4,z:-221.7})
export const archHalf=2.31
export const archDepth=3.14
export const passageHeight=1.39744
export const archRise=2.25914
export const portico=Object.freeze({rim:0.4159,cap:5.1381,edge:9.23536,side:4.23862,deck:6.19472,roof:11.51743})
export const courtCamera=Object.freeze({
  width:500,height:240,x:-0.43138,y:0.20911,z:43.41743,yaw:1.2566,pitch:7.75726,roll:0.24702,
  f:339.43878,cx:10.15963,cy:9.27506
})
export const courtPath=[
  [79.7,129.6,-239.7,-224.18], // Upper landing at the garden
  [96.1,122.4,-226.14,-175.9], // Covered passage and square
  [92.2,123.1,-186.19,-173.16]
]
export const courtBeds=[]
const {x:X,z:Z}=courtAxis
for(const sign of [-1,1]){
  for(const [k,L] of [[6.65,6.15],[14.77,8.57],[24.64,8.13],[33.54,7.43]]){
    const w=sign>0?4.85:2.63
    const x=X+sign*(8.24+w/2)
    courtBeds.push({x,z:Z+k,w,d:L,h:.62,sign})
  }
}
export const courtSeats=[
  [X+7.81,Z+14.78,1],[X-7.81,Z+24.75,-1],
  [X+7.81,Z+33.67,1]
]
export const archWalls=[
  [X-12.5,X-archHalf,Z-archDepth-.61,Z+.99,5.39],
  [X+archHalf,X+15.9,Z-archDepth-.61,Z+.99,5.39],
  [X+13.23,X+16.6,Z+.68,Z+34.31,8.6],
  ...courtBeds.map(({x,z,w,d})=>[x-w/2-.07,x+w/2+.07,z-d/2-.07,z+d/2+.07,1.5]),
  ...courtSeats.map(([x,z])=>[x-.41,x+.41,z-1.253,z+1.253,1.14])
]
export function underArch(x,z){
  return Math.abs(x-X)<archHalf&&z>=Z-archDepth-.29&&z<=Z+.61
}
export function archCeiling(x,z,r,h){
  const v=z-Z
  if(v< -5.66-r||v>1.08+r)return false
  const d=Math.abs(x-X)
  if(d>portico.edge+.51+r||h>portico.roof+.093+r)return false
  // Above the passage, the overhanging floor and eaves extend farther
  // towards the garden than the masonry at street level.
  if(h>=4.72-r)return true
  if(v< -archDepth-r-.43||v>r+.74||d>archHalf+r)return false
  return meetsArch(d,r,h)
}
// For an offset already clipped to the opening, evaluate only the curve.
// Applying the spatial bounds twice could reject an edge after rounding.
export function meetsArch(d,r,h){
  const u=Math.min(1,(d+r)/archHalf)
  const ceiling=passageHeight+archRise*Math.sqrt(1-u*u)
  const allowance=d<.34+r?.263:.095
  return (h<0?1.89:h)>=ceiling-allowance
}

// From above, cut the structure down to its footprint when it would
// conceal the player. Indoors or in first person the full vault stays up.
// Clip the projected extent of the walker against the occupied portions
// of the arch. The upper flight of windows is set back from the fascia.
export function archOccludes(p,camera,floor){
  const x=p.x-X,z=p.z-Z
  const bx=camera.x-X,by=camera.y-floor,bz=camera.z-Z
  if(Math.abs(x)>50||Math.abs(z)>41||by<=1.75)return false
  const dx=bx-x,dz=bz-z
  const margin=.213,feet=.202,head=1.703
  function hit(l,r,b,t,f,k){
    const x0=l-margin,x1=r+margin,z0=f-margin,z1=k+margin
    if(x<x0&&bx<x0||x>x1&&bx>x1||z<z0&&bz<z0||z>z1&&bz>z1)return false
    let first=Math.max(0,(b-head)/(by-head)),last=Math.min(1,(t-feet)/(by-feet))
    if(dx>1e-8){first=Math.max(first,(x0-x)/dx);last=Math.min(last,(x1-x)/dx)}
    if(dx< -1e-8){first=Math.max(first,(x1-x)/dx);last=Math.min(last,(x0-x)/dx)}
    if(dz>1e-8){first=Math.max(first,(z0-z)/dz);last=Math.min(last,(z1-z)/dz)}
    if(dz< -1e-8){first=Math.max(first,(z1-z)/dz);last=Math.min(last,(z0-z)/dz)}
    return first<=last
  }
  // Coping, recessed wall, projecting belt course and roof.
  return hit(-9.56,9.56,4.82,5.38,-3.81,1.06)
    ||hit(-9.33,9.33,5.34,6.28,-3.48,.841)
    ||hit(-9.48,9.48,5.57,6.51,-5.146,-.571)
    ||hit(-9.36,9.36,6.47,10.26,-4.57,-1.71)
    ||hit(-9.62,9.62,8.012,8.221,-5.08,-1.33)
    ||hit(-9.64,9.64,9.863,10.14,-5.34,-1.067)
    ||hit(-9.64,9.64,10.11,11.54,-3.69,-1.122)
    // Recesses between side screens, front columns and garden piers.
    ||hit(-9.53,-2.3,.01,4.99,-3.19,.433)
    ||hit(2.3,9.53,.01,4.99,-3.19,.433)
    ||hit(-9.53,-8.09,.01,4.99,-3.71,.968)
    ||hit(8.09,9.53,.01,4.99,-3.71,.968)
    ||hit(2.3,4.13,.01,4.99,.4,.968)
    ||hit(-4.13,-2.3,.01,4.99,.4,.968)
    ||hit(3.51,4.96,.01,4.99,-3.71,-3.13)
    ||hit(-4.96,-3.51,.01,4.99,-3.71,-3.13)
    ||hit(-12.51,-9.20,.01,4.7,-3.168,.447)
    ||hit(9.20,15.91,.01,4.7,-3.168,.447)
    // Four bands follow the curved opening, keeping the passage clear.
    ||hit(-2.36,2.36,3.22,4.99,-3.49,.714)
    ||hit(1.25,2.36,2.63,4.09,-3.34,.59)
    ||hit(-2.36,-1.25,2.63,4.09,-3.34,.59)
    ||hit(1.94,2.33,1.39,3.36,-3.34,.59)
    ||hit(-2.33,-1.94,1.39,3.36,-3.34,.59)
}
