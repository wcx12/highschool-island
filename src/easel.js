// The board can show only the 27 combinations from the sketchbook. Never
// accept URLs, file contents, the postcard, or an arbitrary image as input.
// A single canvas holds the current work. Late decodes cannot replace a
// newer choice, reopen a hidden board or touch a disposed scene.
export function makeEasel(decode,paint,show){
  let wanted=null,ready=null,failed=null,pending=null,serial=0,disposed=false
  async function load(code,id,refresh){
    try{
      const image=await decode(code)
      if(disposed||id!==serial)return
      paint(image)
      ready=code
    }catch{
      if(disposed||id!==serial)return
      failed=code
    }
    pending=null
    show(wanted!==null&&wanted===ready)
    if(wanted===code)refresh?.(failed===code)
  }
  function update(code,refresh){
    if(disposed)return
    wanted=typeof code==='string'&&/^[012]{3}$/.test(code)?code:null
    show(wanted!==null&&ready===wanted)
    if(!wanted||wanted===pending)return
    if(pending){serial++;pending=null}
    if(wanted===ready||wanted===failed)return
    pending=wanted
    failed=null
    load(wanted,++serial,refresh)
  }
  return {update,dispose(){disposed=true;serial++;show(false)}}
}
