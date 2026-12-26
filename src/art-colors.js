// Three independent washes, 27 safe combinations. Store only a three-digit id.
export const washes=[
  {name:'天空',options:[['晴空','#94cbe0'],['晚霞','#f1b99e'],['暮色','#9285ab']]},
  {name:'石墙',options:[['米白','#eedfc2'],['浅赭','#dda388'],['灰蓝','#a0b3bb']]},
  {name:'树冠',options:[['草绿','#779559'],['秋黄','#e7b54d'],['枫红','#c46049']]}
]
export const landscapeKeys=[]
for(let a=0;a<3;a++)for(let b=0;b<3;b++)for(let c=0;c<3;c++){
  const words=washes.map((m,i)=>m.options[[a,b,c][i]][0])
  landscapeKeys.push([''+a+b+c,words[0]+'写生',words[0]+'下，给石墙铺一层'+words[1]+'，树冠留一笔'+words[2]+'。'])
}
