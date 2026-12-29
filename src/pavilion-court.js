// A shallow scenic backdrop. Only the stripe pattern, diagonal handrails
// and cap stones visible through the benches are suggested. Dark planting
// beyond the screen closes the view. The space behind it is not explorable.
export function backdrop(b){
  const z=-5.43
  b.box(0,1.463,z-.206,14.68,3.55,.322,'#090609','grain')
  for(let i=0;i<26;i++){
    const y=2.074-.089*i
    b.box(0,y,z,14.64,.042,.095,'#0e0d12')
    b.box(-.12,y+.018,z+.047,2.64,.016,.012,i%3?'#2e2c37':'#43424d')
  }
  b.box(0,2.12,z-.015,14.67,.035,.155,'#282932','metal')
  for(let i=0;i<3;i++){
    const y=2.148+.36*i
    b.box(0,y+.163,z-.016,14.64,.333,.121,'#464852','grain')
    b.quad([-2,y,z+.049],[1.21,y,z+.049],[1.21,y+.333,z+.049],[-2,y+.333,z+.049],
      i%2?'#787786':'#565865','grain',null,null,[.56,.68,.99,.71])
  }
  // Rather than filling every gap with leaves, let skylight reach the
  // carved transom and let the overhanging cap cast a line of shade.
  b.box(0,3.323,z-.013,14.65,.197,.155,'#403c42','grain')
  b.box(0,3.458,z-.045,14.69,.081,.288,'#b4b4a5','stone')
  for(let i=-6;i<=6;i++)b.box(i*.336,3.334,z+.093,.097,.18,.121,'#393835')
  for(const s of [-1,1]){
    const x=s<0?-5.718:4.163,t=-3.399
    b.box(x,.656,t,4.2,2.71,.246,'#49423b','stone')
    b.box(x,1.906,t+.006,4.284,.088,.315,'#302c2b','grain')
    b.box(x,1.018,t+.145,4.16,1.66,.084,'#958567','stone')
    b.quad([x-2.08,1.282,t+.19],[x+2.08,1.282,t+.19],[x+2.08,1.86,t+.19],[x-2.08,1.86,t+.19],
      '#9c865f','grain',null,null,[1,.91,.23,.29])
    for(let i=-1;i<=1;i++){
      b.box(x+i*1.382,.975,t+.205,1.358,.582,.04,'#d3c4ac','stone')
    }
    b.box(x,.119,t+.168,4.24,.846,.236,'#655e54','stone')
    b.box(x,.603,t+.252,4.251,.15,.27,'#808079','grain')
    b.box(x,.691,t+.273,4.26,.045,.29,'#b6b8b1','grain')
    for(let i=-2;i<=2;i++)b.box(x+i*.83,.026,t+.309,.125,.992,.079,'#756f64','grain')
  }
  const line=(x,t,offset)=>[x,2.088-.56*x+offset,t]
  const bar=(lo,hi,t,off,w,h,ink)=>b.beam(line(lo,t,off),line(hi,t,off),w,h,ink,'metal')
  bar(-2.019,1.641,-4.827,-1.122,.267,.228,'#282420')
  bar(-2.019,1.641,-4.641,-1.013,.053,.034,'#151319')
  bar(-2.019,1.641,-4.629,-.985,.042,.009,'#696366')
  bar(-1.838,.643,-4.652,0,.056,.047,'#221e29')
  bar(-1.838,.643,-4.639,.019,.056,.011,'#635f65')
  bar(-1.838,.534,-4.65,-.167,.047,.022,'#3c3942')
  for(let i=0;i<19;i++){
    const x=.544-.124*i,s=i%5===0?.041:.021
    b.beam(line(x,-4.66,-1.06),line(x,-4.66,.002),s,s,'#25222d','metal')
  }
}
