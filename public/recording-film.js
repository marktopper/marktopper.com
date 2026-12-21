;(()=>{
  const dialog=document.querySelector('.cph-reel')
  const video=dialog.querySelector('video')
  const watch=document.querySelector('.cph-hero .watch')
  const chapters=[...dialog.querySelectorAll('[data-seek]')]
  watch.hidden=false
  watch.onclick=()=>{
    dialog.showModal()
    video.currentTime=0
    video.play().catch(()=>video.focus())
  }
  dialog.querySelector('.reel-close').onclick=()=>dialog.close()
  dialog.onclose=()=>{
    video.pause()
    watch.focus({preventScroll:true})
  }
  for(const button of chapters)button.onclick=()=>{
    video.currentTime=Number(button.dataset.seek)
  }
  function mark(){
    const active=chapters.findLast(button=>Number(button.dataset.seek)<=video.currentTime)
    for(const button of chapters)button.setAttribute('aria-current',String(button===active))
  }
  video.ontimeupdate=mark
  mark()
})()
