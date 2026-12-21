// The last lift. Derive every shot from the shared player clock so seeks
// and orientation changes work even when playback is paused.
;(()=>{
  const canvas=document.querySelector('[data-hackeros-film]')
  if(!canvas)return
  const ctx=canvas.getContext('2d')
  let last
  const [canal,lift]=['canal','lift'].map(name=>{
    const image=new Image()
    image.onload=()=>{if(last)canvas.drawFrame(...last)}
    image.src='/showcase/hackeros/'+name+'.webp'
    return image
  })
  const mint='#70ffdc',white='#f6fbff',ink='#030912'
  canvas.drawFrame=(t,still)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    last=[t,still]
    // Hold one fully revealed frame per story beat in reduced motion.
    if(still)t=t<3.8?2:t<5.4?5:t<8?7:t<11.4?10:t<14.8?13:17
    const d=Math.min(devicePixelRatio,2,2400/Math.max(w,h))
    if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){
      canvas.width=Math.round(w*d)
      canvas.height=Math.round(h*d)
    }
    ctx.setTransform(d,0,0,d,0,0)
    const u=Math.min(w/375,h/290),x=w/2,y=h/2
    const ease=(a,b)=>{
      const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
      return v*v*(3-2*v)
    }
    const rect=(left,top,width,height,color)=>{
      ctx.fillStyle=color
      ctx.fillRect(left,top,width,height)
    }
    const text=(s,cy,size,color=white,mono=false,cx=x)=>{
      ctx.textAlign='center'
      ctx.textBaseline='middle'
      ctx.font=mono?'600 '+size*u+'px monospace':'bold '+size*u+'px system-ui'
      ctx.fillStyle=color
      ctx.fillText(s,cx,cy,w*.9)
    }
    const photo=(image,zoom,focus)=>{
      if(!image.naturalWidth)return
      const scale=Math.max(w/image.naturalWidth,h/image.naturalHeight)*zoom
      const width=image.naturalWidth*scale,height=image.naturalHeight*scale
      ctx.drawImage(image,(w-width)*focus,(h-height)*.46,width,height)
    }
    rect(0,0,w,h,ink)
    if(t<8){
      photo(canal,still?1:1+.105*ease(0,8),.42)
      if(!still){
        for(let i=0;i<100;i++){
          const depth=(i%7)/7
          rect((i*137.1)%w,((i*191+t*(100+depth*160)*u)%(h+24))-24,1,(4+depth*9)*u,'#bcddff42')
        }
      }
      rect(0,0,w,h,'rgba(3,5,20,'+(.18+.64*ease(3,3.8))+')')
      if(t<3.8){
        ctx.globalAlpha=1-ease(2.95,3.7)
        text('02:13',y,64)
        text('C O P E N H A G E N',y+48*u,11,mint,true)
      }else{
        const joined=t>=5.4
        text('HackerOS   /   SESSION',y-82*u,12,mint,true)
        for(let i=0;i<2;i++){
          if(i&&!joined)continue
          const cy=y+(-37+i*43)*u
          const p=i?ease(5.4,5.75):1
          ctx.globalAlpha=p
          const left=x-133*u+(still?0:(1-p)*15*u)
          rect(left,cy-19*u,266*u,38*u,i?'#113d42':'#121e2e')
          rect(left,cy-19*u,2*u,38*u,i?mint:'#758699')
          text(i?'UNKNOWN':'YOU',cy,14,white,true,left+56*u)
          text('● ONLINE',cy,12,mint,true,left+217*u)
        }
        ctx.globalAlpha=1
        text(joined?'Two users online.':'You’re alone.',y+71*u,24)
      }
    }else{
      photo(lift,still?1:1.13-.13*ease(8,13),.49)
      const shade=ctx.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#000915ae')
      shade.addColorStop(.48,'#00091500')
      shade.addColorStop(1,'#000915fc')
      rect(0,0,w,h,shade)
      if(t<14.8){
        text('●  CAM 04   /   LIFT',Math.max(30,26*u),12,mint,true)
        text(t<11.4?'A courier waits.':'Open the doors?',h-40*u,29)
        if(!still){
          const door=x*(1-ease(8,8.85)+ease(14,14.8))
          for(const side of [0,w-door]){
            rect(side,0,door,h,'#09131d')
            rect(side===0?door:side,0,door?1:0,h,'#377b82')
          }
        }
      }else{
        rect(0,0,w,h,'#02101bf0')
        ctx.globalAlpha=still?1:ease(14.8,15.25)
        text('T H E   L A S T   L I F T',y-48*u,11,mint,true)
        text('HackerOS',y,54)
        text('play.hackeros.net',y+52*u,14,mint,true)
      }
    }
    ctx.globalAlpha=1
  }
})()
