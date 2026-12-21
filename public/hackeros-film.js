// The last lift. Both layers follow the player clock, including paused seeks.
;(()=>{
  const canvas=document.querySelector('[data-hackeros-film]')
  if(!canvas)return
  const ctx=canvas.getContext('2d')
  const screen=document.createElement('canvas')
  screen.setAttribute('aria-hidden','true')
  screen.style.cssText='position:absolute;pointer-events:none;transform-origin:center;border-radius:4% / 6%;box-shadow:0 2px 0 #699ab8,0 6px 0 #102339,0 24px 70px #000b'
  canvas.after(screen)
  const panel=screen.getContext('2d')
  let last
  const [site,canal,lift]=['previews/hackeros','showcase/hackeros/canal','showcase/hackeros/lift'].map(path=>{
    const image=new Image()
    image.onload=()=>{if(last)canvas.drawFrame(...last)}
    image.src='/'+path+'.webp'
    return image
  })
  const ice='#84eaff',white='#f6fbff',ink='#030912'
  function cover(c,img,w,h,zoom=1,focus=.5){
    if(!img.naturalWidth)return
    const scale=Math.max(w/img.naturalWidth,h/img.naturalHeight)*zoom
    const width=img.naturalWidth*scale,height=img.naturalHeight*scale
    c.drawImage(img,(w-width)*focus,(h-height)*.46,width,height)
  }
  function label(c,s,x,y,size,color=white,mono=false,max=Infinity){
    c.fillStyle=color
    c.textAlign='center'
    c.textBaseline='middle'
    c.font=mono?'600 '+size+'px monospace':'800 '+size+'px system-ui'
    c.fillText(s,x,y,Math.min(max,10000))
  }
  canvas.drawFrame=(t,still)=>{
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    last=[t,still]
    if(still)t=t<3.8?2.3:t<5.4?4.7:t<8?6.7:t<11.4?10:t<14.8?13:17
    const d=Math.min(devicePixelRatio,2,2400/Math.max(w,h))
    const x=w/2,y=h/2,u=Math.min(w/375,h/310)
    const ease=(a,b)=>{
      const v=Math.max(0,Math.min(1,(t-a)/(b-a)))
      return v*v*(3-2*v)
    }
    function size(c,width,height){
      if(c.canvas.width!==Math.round(width*d)||c.canvas.height!==Math.round(height*d)){
        c.canvas.width=Math.round(width*d)
        c.canvas.height=Math.round(height*d)
      }
      c.setTransform(d,0,0,d,0,0)
      c.fillStyle=ink
      c.fillRect(0,0,width,height)
    }
    size(ctx,w,h)
    const enter=1-ease(-.25,2.1),turn=ease(2.85,3.8),alert=ease(5.4,5.95)
    const push=ease(7.25,8.65),end=ease(14,15.25)
    const portrait=h>w
    const width=Math.min(w*.82,h*.98),height=width*.65
    const cy=y-31*u
    // Open on the real beta, flip to the case, then pass through its camera.
    if(t<8.95){
      cover(ctx,canal,w,h,1.12+.05*push,.45)
      ctx.fillStyle='#020a19cf'
      ctx.fillRect(0,0,w,h)
      const glow=ctx.createRadialGradient(x,cy,0,x,cy,width*.83)
      glow.addColorStop(0,'#31c8ff99')
      glow.addColorStop(.64,'#17408844')
      glow.addColorStop(1,'#01132700')
      ctx.fillStyle=glow
      ctx.fillRect(0,0,w,h)
      for(let i=0;i<78;i++){
        const depth=(i%7+1)/7
        ctx.fillStyle='#b9eeff44'
        ctx.fillRect(i*137.1%w,(i*191+t*depth*94*u)%(h+22)-22,1,depth*11*u)
      }
      const c=panel
      size(c,width,height)
      c.save()
      c.scale(width/1000,height/650)
      const front=turn<.5
      const rim=c.createLinearGradient(0,0,1000,650)
      ;['#bdeaff','#163752','#132234','#7edfff'].forEach((color,i)=>rim.addColorStop(i/3,color))
      c.fillStyle=rim
      c.fillRect(0,0,1000,650)
      c.fillStyle='#081529'
      c.beginPath();c.roundRect(3,3,994,644,37);c.fill()
      for(let i=0;i<3;i++){
        c.fillStyle=['#7bdefa','#548ba8','#30506f'][i]
        c.beginPath();c.arc(36+i*24,29,6,0,7);c.fill()
      }
      label(c,front?'play.hackeros.net':'HackerOS   /   SESSION',500,30,22,ice,true)
      c.save()
      c.translate(12,56)
      c.beginPath();c.roundRect(0,0,976,582,26);c.clip()
      if(front){
        cover(c,site,976,582)
      }else{
        cover(c,canal,976,582,1.04+.08*alert)
        c.fillStyle='#06102b66';c.fillRect(0,0,976,582)
        label(c,'02:13',488,163,136)
        label(c,'C O P E N H A G E N',488,257,32,white,true)
        for(let i=0;i<2;i++){
          const a=i?alert:1
          const top=316+i*102+(1-a)*36
          c.globalAlpha=a
          c.fillStyle=i?'#8affdf':'#04101dec'
          c.beginPath();c.roundRect(138,top,700,86,20);c.fill()
          label(c,i?'UNKNOWN':'YOU',310,top+44,38,i?ink:white,true)
          label(c,'● ONLINE',677,top+44,35,i?ink:ice,true)
        }
      }
      c.restore()
      const sheen=c.createLinearGradient(-550+1600*ease(0,2.6),0,-110+1600*ease(0,2.6),-180)
      sheen.addColorStop(0,'#ffffff00');sheen.addColorStop(.5,'#c7eeff30');sheen.addColorStop(1,'#ffffff00')
      c.fillStyle=sheen;c.fillRect(0,0,1000,650)
      c.restore()
      const yaw=still?0:(front?-14-39*enter+28*(1-enter)*ease(1,3)+152*turn:-90+80*(2*turn-1)+10*push)
      const roll=still?0:(-5+10*turn+4*enter)*(1-push)
      const scale=1+1.65*enter+push*1.1-.22*Math.sin(turn*Math.PI)
      Object.assign(screen.style,{width:width+'px',height:height+'px',left:x-width/2+'px',top:cy-height/2+'px',
        transform:'perspective('+width*1.75+'px) rotateZ('+roll+'deg) rotateY('+yaw+'deg) scale('+scale+')',
        opacity:1-ease(7.55,8.05)})
      const beat=t<3.35?0:t<5.4?1:2
      ctx.globalAlpha=[ease(1.95,2.3)*(1-ease(2.8,3.25)),ease(3.35,3.8)*(1-ease(5.1,5.4)),alert*(1-ease(7.25,7.6))][beat]
      label(ctx,['The last lift','You’re alone.','Someone joined.'][beat],x,cy+height/2+57*u,29*u,white,false,w*.92)
      ctx.globalAlpha=1
    }else screen.style.opacity=0
    if(t>=8.05){
      ctx.save()
      const open=ease(8.05,8.95)*(1-end)
      ctx.beginPath();ctx.rect(x*(1-open),0,w*open,h);ctx.clip()
      cover(ctx,lift,w,h,1+.32*(1-ease(8,10.75))+.16*ease(11.4,14),.48)
      const shade=ctx.createLinearGradient(0,0,0,h)
      shade.addColorStop(0,'#000915bd');shade.addColorStop(.55,'#00091500');shade.addColorStop(1,'#000915fa')
      ctx.fillStyle=shade;ctx.fillRect(0,0,w,h)
      label(ctx,'●  CAM 04   /   LIFT',x,Math.max(32,27*u),13*u,ice,true)
      const ask=t>=11.4
      ctx.globalAlpha=ask?ease(11.4,11.85)*(1-ease(13.85,14.25)):ease(8.7,9.25)*(1-ease(11,11.4))
      label(ctx,ask?'Open the doors?':'A courier waits.',x,h-42*u,30*u,white,false,w*.9)
      ctx.restore()
      if(open>0&&open<1){
        ctx.fillStyle=ice
        for(const side of [-1,1])ctx.fillRect(x+side*x*open,0,1.4*u,h)
      }
    }
    if(end>0){
      ctx.globalAlpha=end
      cover(ctx,site,w,h,portrait?1.32:2.1,portrait?.82:1)
      ctx.fillStyle=portrait?'#010b20ba':'#010b2099';ctx.fillRect(0,0,w,h)
      const reveal=ease(14.55,15.6)
      ctx.globalAlpha=reveal
      const mid=portrait?x:w*.34,base=y+(1-reveal)*23*u
      label(ctx,'T H E   L A S T   L I F T',mid,base-51*u,11*u,ice,true)
      label(ctx,'HackerOS',mid,base,51*u,white,false,w*.85)
      label(ctx,'play.hackeros.net',mid,base+51*u,15*u,ice,true)
      ctx.globalAlpha=1
    }
  }
})()
