const machine=document.querySelector('#vending')
if(machine){
  const video=machine.querySelector('video')
  const status=machine.querySelector('output')
  const screen=machine.querySelector('.tea-screen')
  const button=machine.querySelector('.tea-start')
  const prompt=screen.textContent
  const hint=status.textContent
  let reset
  function state(mode,label,message,caption=prompt){
    clearTimeout(reset)
    machine.dataset.state=mode
    status.textContent=message
    button.textContent=label
    screen.textContent=caption
    screen.setAttribute('aria-label',mode==='playing'?'Pause video':caption)
  }
  function failed(){
    state('failed','Retry','The clip couldn’t load. Try again.','Press to retry')
  }
  async function toggle(){
    if(!video.paused&&!video.error){video.pause();return}
    if(video.error)video.load()
    if(video.ended)video.currentTime=0
    state('playing','Pause','Loading…')
    try{await video.play()}catch(error){if(error.name!=='AbortError')failed()}
  }
  video.onplaying=()=>state('playing','Pause','Playing…')
  video.onerror=failed
  video.onpause=()=>{
    if(!video.ended&&!video.error)state('paused','Resume','Paused','Press to resume')
  }
  video.onended=()=>{
    state('served','Replay','Your tea is ready!','Enjoy your iced tea!')
    reset=setTimeout(()=>state('ready','Play',hint),5500)
  }
  video.controls=false
  screen.onclick=button.onclick=toggle
  screen.hidden=button.hidden=false
  state('ready','Play',hint)
}
