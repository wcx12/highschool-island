// Original vector study of an imagined first room on the next island.
export function roomDrawing(){
  let seed=881
  const r=(lo,hi)=>{seed=seed*48271%2147483647;return Math.round(lo+(hi-lo)*seed/2147483647)}
  function run(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
  const rect=(x,y,w,h,c,rad=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rad+'" fill="'+c+'"/>'
  const dot=(x,y,d,c)=>'<circle cx="'+x+'" cy="'+y+'" r="'+d+'" fill="'+c+'"/>'
  const buildings=run(45,i=>{
    const x=r(20,860),w=r(16,49),y=r(130,249),c=['#52657a','#536e78','#354d68'][i%3]
    let b=rect(x,y,w,303-y,c)+rect(x,y+4,4,293-y,'#b77c6a88')
    for(let yy=y+8;yy<270;yy+=10)for(let k=4;k<w-5;k+=9)if(r(0,8)<2)b+=rect(x+k,yy,4,5,i%5?'#ffca75':'#f18555')
    return b
  })
  const wood=run(153,i=>{
    const x=r(-120,1080),y=r(424,694),s=r(19,264)
    return '<path d="M'+x+' '+y+'q'+(s/2)+' '+r(-6,7)+' '+s+' '+r(-3,4)+'" stroke="'+(i%3?'#33172042':'#ffd39947')+'" stroke-width="'+r(1,3)+'"/>'
  })
  const books=run(9,i=>{
    const h=r(65,130),x=150+i*17
    return rect(x,409-h,16,h,['#904835','#856d52','#394956','#ac754b','#234846'][i%5],2)+
      rect(x+1,418-h,14,1,'#edc78894')+rect(x+1,422-h,14,2,'#edc78894')+
      rect(x+6,430-h,4,r(12,32),'#f2dfb2a6')+rect(x+1,395,14,3,'#c59b75')
  })
  const plant=run(24,i=>{
    const x=r(-77,82),y=r(-105,-21)
    return '<path d="M0 5Q'+x+' '+(y*.57)+' '+x+' '+y+'" stroke="#343b24" fill="none" stroke-width="2"/>'+
      '<path transform="translate('+x+' '+y+') rotate('+r(-63,67)+')" d="M0 8 Q-35 -10 -11 -39 Q-5 -50 7 -53 Q38 -21 2 4Z" fill="'+
      ['#273e37','#3f6a45','#9e9c49','#607942'][i%4]+'"/>'
  })
  return `<svg viewBox="0 0 1100 692" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" class="room-picture">
<defs>
  <linearGradient id="twilight" x2=".09" y2="1"><stop stop-color="#1f3251"/><stop offset=".48" stop-color="#967790"/><stop offset=".75" stop-color="#fcad76"/><stop offset="1" stop-color="#fdcb96"/></linearGradient>
  <linearGradient id="deskwood" x2=".06" y2="1"><stop stop-color="#ab754a"/><stop offset=".46" stop-color="#875135"/><stop offset="1" stop-color="#4d2f2a"/></linearGradient>
  <linearGradient id="deskbook" x2="1" y2="0"><stop stop-color="#174639"/><stop offset=".09" stop-color="#31624e"/><stop offset=".12" stop-color="#235242"/><stop offset="1" stop-color="#183b37"/></linearGradient>
  <linearGradient id="lampmetal" x2="0.8" y2=".1"><stop stop-color="#203934"/><stop offset=".65" stop-color="#3c6653"/><stop offset=".87" stop-color="#6e8960"/><stop offset="1" stop-color="#a6a165"/></linearGradient>
  <radialGradient id="deskshine"><stop stop-color="#ffda89" stop-opacity=".94"/><stop offset=".35" stop-color="#ffb942" stop-opacity=".55"/><stop offset="1" stop-color="#ffae56" stop-opacity="0"/></radialGradient>
  <radialGradient id="dayhaze"><stop stop-color="#fcd090" stop-opacity=".85"/><stop offset="1" stop-color="#fac177" stop-opacity="0"/></radialGradient>
  <radialGradient id="roomshade"><stop offset=".35" stop-color="#0c151b" stop-opacity="0"/><stop offset="1" stop-color="#0a1723" stop-opacity=".62"/></radialGradient>
  <clipPath id="roomview"><path d="M116 0H844V365H116Z"/></clipPath>
</defs>
<path fill="#3b4341" d="M0 0H1100V692H0Z"/>
<g clip-path="url(#roomview)">
  <path fill="url(#twilight)" d="M0 0H880V365H0Z"/>
  ${run(82,i=>dot(r(120,844),r(0,125),i%6?.78:1.33,'#ffedca8c'))}
  <circle cx="633" cy="87" r="29" fill="#ffefc8"/>
  <circle cx="643" cy="80" r="25" fill="#726786"/>
  <path d="M118 194Q204 119 278 163T436 185Q512 135 568 162Q643 192 695 156Q760 90 845 153V287H118Z" fill="#876f7e"/>
  ${buildings}
  <path d="M119 282Q320 219 506 264T846 248V306H119Z" fill="#273f54"/>
  <path d="M117 295H844V371H117Z" fill="#3d6274"/>
  ${run(75,i=>rect(r(110,816),r(298,360),r(1,31),i%5?1:3,i%3?'#839bb866':'#cf926b95'))}
  <path fill="none" stroke="#152f46" stroke-width="12" d="M120 263L845 240M598 256V308M729 245V310M460 256V317"/>
  <path stroke="#f69c54" stroke-width="3" d="M120 258L845 235"/>
  ${run(72,i=>dot(137+i*10,254-i*.319,1.67,'#ffe398'))}
  ${run(76,i=>dot(r(100,890),r(320,371),r(10,32),['#21383b','#244745','#18333b'][i%3]))}
  <path d="M115 0H336L154 365H119ZM573 0H642L462 365H380Z" fill="#dfeaf80b"/>
  <path d="M167 32L413 23M574 3L741 0M755 190L872 178" fill="none" stroke="#dbeaf91b" stroke-width="11"/>
</g>
<g fill="#302c2c">
  <path d="M98 0H127V366H98ZM355 0H382V366H355ZM821 0H852V366H821ZM74 354H876V385H74Z"/>
  <path fill="#93765e" d="M123 0H129V362H123ZM379 0H384V362H379ZM818 0H822V366H818ZM75 354H877V360H75Z"/>
  <path fill="#755c4b" d="M79 383H868V394H79Z"/>
</g>
<path d="M30 1H221Q233 143 133 323L210 517H0V0Z" fill="#313044"/>
<path d="M34 0H92Q99 176 73 287M132 0H173Q186 108 107 306" fill="#433d4f"/>
<path d="M829 0H925L884 304L831 394L801 298Q831 147 829 0Z" fill="#312935"/>
<path d="M877 0H1100V423H877Z" fill="#644c3c"/>
<path d="M893 0H1100V417H893Z" fill="#565144"/>
<g transform="translate(918 138) rotate(8)">
 <path d="M0 0H109V146H0Z" fill="#dec194"/>
 <path d="M0 11H109V31H0Z" fill="#8e3f32"/>
 <text x="54" y="76" text-anchor="middle" font-family="serif" font-size="33" fill="#934b36">九月</text>
 ${run(28,i=>rect(15+i%7*12,90+Math.floor(i/7)*10,5,5,i%7===6?'#b35c3b':'#796250'))}
 <path d="M22 -11H78V7H22Z" fill="#f2d392af"/>
</g>
<path d="M96 375H874L900 423H96Z" fill="#433933"/>
<path d="M0 410H1100V692H0Z" fill="url(#deskwood)"/>
<path d="M0 455H1100M0 530H1100M0 636H1100" stroke="#3b2724" stroke-width="2.5"/>
<path d="M0 458H1100M0 533H1100M0 639H1100" stroke="#c18959" stroke-width="1.3"/>
<g fill="none">${wood}</g>
<g transform="translate(-33 -5) skewX(5)">${books}</g>
<path d="M0 409H298L293 426H0Z" fill="#2f2722"/>
<g transform="translate(842 343)">
  ${plant}
  <path d="M-48 4H47L36 76Q-1 86 -36 75Z" fill="#8d4b37"/>
  <path d="M-48 4H-8L-16 79L-37 75Z" fill="#bb704d"/>
  <rect x="-55" y="-2" width="108" height="18" rx="4" fill="#9c5840"/>
  <path d="M-47 19H39" stroke="#552e2b" stroke-width="3"/>
</g>
<g class="room-light">
 <ellipse cx="441" cy="427" rx="395" ry="248" fill="url(#deskshine)"/>
 <ellipse cx="503" cy="487" rx="377" ry="143" fill="url(#deskshine)"/>
</g>
<ellipse cx="277" cy="471" rx="123" ry="21" fill="#321d2385"/>
<ellipse cx="301" cy="459" rx="92" ry="21" fill="#192727"/>
<ellipse cx="302" cy="449" rx="91" ry="18" fill="url(#lampmetal)"/>
<ellipse cx="304" cy="449" rx="49" ry="11" fill="#182f30"/>
<rect x="291" y="415" width="24" height="35" rx="6" fill="#ab7844"/>
<g stroke-linejoin="round" fill="none">
  <path d="M304 429L249 252L420 167" stroke="#172622" stroke-width="21"/>
  <path d="M311 429L257 254L420 172" stroke="#43644d" stroke-width="12"/>
  <path d="M312 429L258 251L420 170" stroke="#d1af68" stroke-width="3"/>
  <path d="M303 427Q277 495 137 473T39 502" stroke="#232621" stroke-width="5"/>
</g>
${dot(250,254,18,'#634829')+dot(250,254,13,'#9b7141')+dot(250,254,6,'#312e22')}
<g transform="translate(422 169) rotate(-24)">
 <rect x="-23" y="-13" width="44" height="60" rx="14" fill="#405840"/>
 <path d="M-43 15Q0 -1 44 15L83 97L-84 97Z" fill="url(#lampmetal)"/>
 <ellipse cx="0" cy="98" rx="86" ry="25" fill="#a08350"/>
 <ellipse cx="0" cy="97" rx="78" ry="19" fill="#39352e"/>
 <g class="room-light">
   <ellipse cx="0" cy="97" rx="78" ry="20" fill="#ffe193"/>
   <ellipse cx="0" cy="100" rx="32" ry="20" fill="#ffffcc"/>
   <ellipse cx="2" cy="119" rx="166" ry="164" fill="url(#dayhaze)"/>
 </g>
</g>
<g transform="translate(957 461)">
 <ellipse cx="8" cy="5" rx="88" ry="22" fill="#35242382"/>
 <path d="M35 -71Q100 -85 82 -37Q78 -12 42 -10" fill="none" stroke="#c3a672" stroke-width="14"/>
 <path d="M-49 -92Q-48 -7 -38 -2Q-10 15 37 -1Q47 -5 50 -91Z" fill="#e8c58c"/>
 <ellipse cy="-92" rx="50" ry="14" fill="#ffe0a9"/>
 <ellipse cy="-90" rx="45" ry="10" fill="#5a3a27"/>
 <path d="M-30 -56Q0 -46 34 -55M-31 -49Q0 -39 32 -48" fill="none" stroke="#8b4e38" stroke-width="3"/>
</g>
<g transform="translate(620 426) rotate(7)">
 <path d="M-5 7H224L247 182H-3Z" fill="#32221998"/>
 <rect y="15" width="216" height="154" rx="8" fill="#1b322c"/>
 <rect x="7" y="9" width="208" height="151" rx="5" fill="#d6b582"/>
 <rect width="219" height="151" rx="6" fill="url(#deskbook)"/>
 <rect x="33" y="10" width="173" height="130" rx="6" fill="none" stroke="#ce9d5f" stroke-width="2"/>
 <rect x="160" y="0" width="10" height="164" fill="#15342e"/>
 <path d="M131 150V188L140 181L149 187V150Z" fill="#b85130"/>
 <text x="102" y="82" text-anchor="middle" font-family="serif" font-size="26" letter-spacing="6" fill="#efd099">手记</text>
 <path d="M70 96H125" stroke="#daa966" stroke-width="1.3"/>
</g>
<g transform="translate(397 456) rotate(-8)">
 <path d="M-2 7H194L205 135H0Z" fill="#643b2e88"/>
 <rect width="193" height="126" rx="4" fill="#f9dfac"/>
 <path d="M1 123L92 52L192 124" stroke="#d3a369" stroke-width="2" fill="#fae5bb"/>
 <path d="M0 6L83 80Q101 96 116 78L193 0" fill="#8e552877"/>
 <path d="M1 2L83 74Q101 90 116 72L192 2" fill="#fff1cc"/>
 ${dot(100,78,16,'#98422b')+dot(100,76,14,'#b14b2e')+dot(100,76,9,'#934126')}
 <path d="M91 73Q99 76 109 73V81H106V76H94V81H91Z" fill="#ecc680"/>
</g>
<g transform="translate(319 570) rotate(10)">
  <rect x="-3" y="4" width="162" height="13" rx="6" fill="#46282287"/>
  <path d="M-23 6L0 0V12Z" fill="#eac791"/><path d="M-23 6L-17 4V8Z" fill="#233637"/>
  <rect width="151" height="12" rx="2" fill="#275146"/><path d="M2 2H150" stroke="#6a8b67" stroke-width="2"/>
  <rect x="115" width="8" height="12" fill="#cf894b"/>
</g>
<path class="room-dim" d="M0 0H1100V692H0Z" fill="#081c38" opacity=".44"/>
<rect width="1100" height="692" fill="url(#roomshade)"/>
<g class="room-light">${run(49,i=>dot(r(348,632),r(270,489),i%5?.95:1.71,i%4?'#ffefa990':'#ffe9b6ae'))}</g>
</svg>`
}
