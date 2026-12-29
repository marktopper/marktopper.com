// Shared by the homepage film and the seekable Writing studies.
function blueprintTrack(el){
  const [kind,delay,length]=el.dataset.motion.split(' ')
  if(kind==='draw')el.firstElementChild.setAttribute('pathLength',1)
  return seconds=>{
    const t=Math.max(0,Math.min(1,(seconds-delay)/length))
    if(kind==='draw'){
      el.firstElementChild.style.strokeDasharray=t+' 2'
      el.style.opacity=t===0?0:1
      return
    }
    const ease=1-(1-t)**3
    const y=kind==='drop'
      ? -195*(1-ease)+12*Math.sin(4*Math.PI*t)*Math.sin(t*Math.PI)
      : 65*(1-ease)
    el.setAttribute('transform','translate(0 '+y+')')
    el.style.opacity=ease
  }
}
