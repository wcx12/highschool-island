import {rng} from './math.js'

// All bindings, drawings and titles are invented for the game.
export function readingPaint(palette){
  palette.illustration('bindings',palette.low?768:1536,palette.low?512:1024,(g,w,h)=>{
    const r=rng(7983),inks=['#a34027','#ffcb47','#dceebc','#277363','#fffaed','#fffbee','#e9e5d1','#548cbe','#7eb742','#232f4f','#cedadd','#ffdb9e','#833b49']
    g.scale(w/1536,h/1024)
    g.fillStyle='#381e17';g.fillRect(0,0,1536,1024)
    for(let row=0;row<8;row++){
      let x=0,code=row,k=0
      const y=128*(row+1)-2
      while(x<1536){
        const wc=Math.floor(r(6,19)),series=row<3||k>0
        if(!series){
          code=Math.floor(r(0,inks.length))
          k=r()<.18?Math.floor(r(3,13)):0
        }
        k--
        const col=row<3?['#8dc951','#ebeee9','#e6ebfb'][row]:inks[code]
        const hh=series?91+r(-2,2):r(66,111)
        g.fillStyle=col;g.fillRect(x,y-hh,wc-1,hh)
        g.fillStyle='rgba(57,19,10,.21)';g.fillRect(x,y-hh,2.25,hh)
        g.fillStyle='rgba(255,255,247,.53)';g.fillRect(x+wc-2,y-hh,1.3,hh)
        g.fillStyle='#3b2827ad';g.fillRect(x+2,y-hh+4,wc-4,1)
        g.fillStyle=row===0?'#cce590':'#381c1b8a'
        for(let i=0;i<6;i++){
          const line=x+wc/2-r(1,2)
          g.fillRect(line,y-hh+12+i*5,r(2,4),r(1,3.7))
        }
        g.fillStyle='#fef7ee';g.fillRect(x+.7,y-21,wc-2,15)
        g.fillStyle=r()<.11?'#215b34':'#cf343a';g.fillRect(x+.7,y-18,wc-2,2.4)
        x+=wc
      }
    }
  },{bright:true})
  palette.illustration('riverPainting',palette.low?384:768,palette.low?384:768,(g,w,h)=>{
    const r=rng(14238)
    const mist=g.createLinearGradient(0,0,0,h)
    mist.addColorStop(0,'#f6f3ef');mist.addColorStop(.39,'#fcfaff');mist.addColorStop(.86,'#e6eafa')
    g.fillStyle=mist;g.fillRect(0,0,w,h)
    for(let j=0;j<6;j++){
      const base=h*(.355+j*.097)
      const wash=g.createLinearGradient(0,base-h*.063,0,base+h*.15)
      wash.addColorStop(0,['#e2e3f5','#d3d9ec','#c0cee8','#acbde5','#899fcb','#697dac'][j])
      wash.addColorStop(1,'#e6effb')
      g.fillStyle=wash
      g.beginPath();g.moveTo(0,h)
      let flick=0
      for(let x=0;x<=w;x+=1){
        const t=x/w
        flick=.84*flick+r(-.003,.003)
        const ridge=.054*Math.cos(10*t+4*j)+.027*Math.sin(29*t+j*.51)+.009*Math.sin(81*t+j*4)+flick
        g.lineTo(x,base+h*ridge)
      }
      g.lineTo(w,h);g.closePath();g.fill()
    }
    g.lineCap='round'
    for(let j=0;j<32;j++){
      let x=r(0,w),y=r(.1,.64)*h
      g.strokeStyle='rgba(152,156,186,.075)';g.lineWidth=r(1.1,5.1)
      g.beginPath();g.moveTo(x,y);g.quadraticCurveTo(x+45,y-7,x+120,y+1);g.stroke()
    }
    for(let [x,y,a] of [[.48,.28,.023],[.57,.257,.02],[.621,.295,.015]]){
      x*=w;y*=h;a*=w
      g.strokeStyle='#6c7592';g.lineWidth=1.8
      g.beginPath();g.moveTo(x-a,y-a*.3);g.quadraticCurveTo(x-a*.6,y-a*.4,x,y)
      g.quadraticCurveTo(x+a*.31,y-a*.83,x+a,y-a*.65);g.stroke()
    }
    g.fillStyle='#a4473e';g.fillRect(w*.89,h*.71,w*.027,h*.041)
  },{bright:true})
  palette.illustration('grainTable',512,256,(g,w,h)=>{
    g.fillStyle='#fff5dc';g.fillRect(0,0,w,h)
    const r=rng(6731)
    for(let i=0;i<750;i++){
      const y=r(0,h)
      g.strokeStyle=r()<.35?'#fffaf045':'#501d0d19'
      g.lineWidth=r(.3,1.8)
      g.beginPath();g.moveTo(0,y);g.bezierCurveTo(121,y+r(-6,7),387,y+r(-4,6),w,y);g.stroke()
    }
    const reflection=g.createLinearGradient(0,0,w,0)
    for(const [at,d] of [[0,.44],[.31,.32],[.56,.04],[.75,.11],[1,.44]])reflection.addColorStop(at,'rgba(98,48,21,'+d+')')
    g.fillStyle=reflection;g.fillRect(0,0,w,h)
  },{rough:.33})
}
