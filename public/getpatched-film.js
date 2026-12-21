// The case-study player owns the clock. Each frame is independent for seeking.
;(() => {
  const canvas=document.querySelector('[data-patch-film]')
  if(!canvas)return
  const ctx=canvas.getContext('2d')
  const logo=new Image()
  let lastFrame
  logo.onload=()=>{if(lastFrame)canvas.drawFrame(...lastFrame)}
  logo.src='/project-icons/getpatched.webp'
  const shots=[
    [0,'01   /   THE RELEASE','Fix today.','Upgrade later.','The fix targets a newer version.','Your team still runs the older one.'],
    [3.6,'02   /   BACKPORT','Bring the fix','back.','Adapt the change to your Ubuntu','or Debian package.'],
    [7.2,'03   /   BUILD','Rebuild the','package.','Document the changes in a','public build recipe.'],
    [10.6,'04   /   REVIEW','Test before','release.','Compare both builds. Check installation','and the software that depends on it.'],
    [14.5,'05   /   DELIVERY','Same release.','New fix.','After approval, update through','a signed APT repository.']
  ]
  const white='#f6f9ff',orange='#ff702e',blue='#9ebaff',mint='#62efc6'
  const line=(points,color,width=2,fill=null)=>{
    ctx.beginPath()
    for(const [x,y] of points)ctx.lineTo(x,y)
    if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
    ctx.strokeStyle=color;ctx.lineWidth=width;ctx.stroke()
  }
  function text(value,x,y,size,color=white,weight=600,mono=false){
    ctx.fillStyle=color
    ctx.font=weight+' '+size+'px '+(mono?'Menlo, monospace':'"Helvetica Neue", Arial, sans-serif')
    ctx.letterSpacing=(mono?1:-size*.035)+'px'
    ctx.fillText(value,x,y)
  }
  function tile(x,y,size,hot,depth=16){
    const w=size,h=w*.51
    const top=[[x-w,y],[x,y-h],[x+w,y],[x,y+h]]
    line([top[0],top[3],top[2],[x+w,y+depth],[x,y+h+depth],[x-w,y+depth]],hot?'#ff8b42':'#668bf7',1.8,hot?'#b63609':'#153798')
    const g=ctx.createLinearGradient(x-w,y-h,x+w,y+h)
    g.addColorStop(0,hot?'#ffbd68':'#658dff')
    g.addColorStop(1,hot?'#ff5100':'#243ea0')
    line(top,hot?'#ffcb94':'#91baff',2,g)
    line([[x,y+h],[x,y+h+depth]],hot?'#ffad63':'#83aaff')
  }
  function server(elapsed,vertical,width,reduced){
    const steps=[
      [0,'Refresh the index','sudo apt-get update','Signed archive verified'],
      [1.65,'Check the source','apt-cache policy libgit2-1.1','Candidate from repo.getpatched.dev'],
      [3.3,'Preview changes','sudo apt-get --simulate install','1 upgrade · 0 removals'],
      [5,'Install the fix','sudo apt-get install','libgit2-1.1 updated']
    ]
    const index=steps.findLastIndex(([at])=>elapsed>=at)
    const [at,title,command,status]=steps[index]
    const age=reduced?2:elapsed-at
    const left=vertical?34:88
    const top=vertical?395:210
    text('06   /   UBUNTU 22.04   ·   SIMULATION',left,vertical?204:122,20,blue,600,true)
    text(title,left,vertical?315:186,vertical?60:56)
    ctx.fillStyle='#030c21'
    ctx.beginPath()
    ctx.roundRect(left,top,width-left*2,vertical?470:330,24)
    ctx.fill()
    const x=left+27
    text('server-01   /   jammy',x,top+55,22,blue,500,true)
    const size=vertical?20:30
    const show=(str,y,delay)=>text(str.slice(0,Math.floor(Math.max(0,age-delay)*68)),x,top+y,size,white,500,true)
    show('$ '+command+(index>1?' '+String.fromCharCode(92):''),126,0)
    if(index>1)show('  --no-remove --only-upgrade libgit2-1.1',174,.46)
    if(age>1.08)text(status,x,top+(vertical?285:238),size,mint,600,true)
    const y=top+(vertical?390:290)
    const length=width-2*x
    line([[x,y],[x+length,y]],'#263865',6)
    const progress=(index+Math.min(1,age/1.2))/4
    line([[x,y],[x+length*progress,y]],orange,6)
  }
  canvas.drawFrame=(seconds,reduced)=>{
    lastFrame=[seconds,reduced]
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const dpr=Math.min(devicePixelRatio,2,2400/Math.max(w,h))
    const W=Math.round(w*dpr),H=Math.round(h*dpr)
    if(canvas.width!==W||canvas.height!==H){canvas.width=W;canvas.height=H}
    const vertical=w/h<1.12
    const width=vertical?650:1280,height=vertical?1080:620
    const scale=Math.min(W/width,H/height)
    const elapsed=seconds-10.5
    seconds*=18/10.5
    const scene=shots.findLastIndex(([start])=>seconds>=start)
    const [start,label,title,accent,a,b]=shots[scene]
    const t=reduced?[2,6.8,10,14.4,18][scene]:seconds
    const ease=(from,to)=>{
      const x=Math.max(0,Math.min(1,(t-from)/(to-from)))
      return x*x*(3-2*x)
    }
    ctx.resetTransform()
    ctx.fillStyle='#061334';ctx.fillRect(0,0,W,H)
    ctx.setTransform(scale,0,0,scale,(W-width*scale)/2,(H-height*scale)/2)
    ctx.lineJoin='round';ctx.lineCap='round'
    const cx=vertical?325:932,cy=vertical?759:312
    const glow=ctx.createRadialGradient(cx,cy,20,cx,cy,425)
    glow.addColorStop(0,'#193d93');glow.addColorStop(1,'#06133400')
    ctx.fillStyle=glow;ctx.fillRect(cx-430,cy-430,860,860)
    for(let i=-11;i<=11;i++)for(let j=-9;j<=9;j++){
      ctx.fillStyle='rgba(154,192,255,'+.32*Math.max(0,1-(i*i+j*j)/115)+')'
      ctx.fillRect(cx+i*35,cy+j*35,2.4,2.4)
    }
    const left=vertical?46:78
    if(logo.naturalWidth)ctx.drawImage(logo,left-7,25,58,58)
    text('GetPatched',left+55,65,32)
    ctx.save()
    if(elapsed>=0){
      server(elapsed,vertical,width,reduced)
      ctx.restore()
      return
    }
    const enter=scene===0||reduced?1:ease(start,start+.38)
    const leave=scene===4||reduced?0:ease(shots[scene+1][0]-.2,shots[scene+1][0])
    ctx.globalAlpha=enter*(1-leave)
    ctx.translate(left,(vertical?144:175)+18*(1-enter-leave))
    text(label,0,0,20,blue,500,true)
    text(title,0,95,76)
    text(accent,0,175,76,orange)
    text(a,0,246,28,'#d7e4ff',400)
    text(b,0,285,28,'#d7e4ff',400)
    ctx.restore()
    ctx.save()
    ctx.translate(cx,cy)
    const lift=ease(.2,1.3)-ease(7.4,8.8)
    const dock=ease(4.1,6.65)
    const ready=ease(14.55,15.7)
    const y=18-40*lift-22*ready
    for(let i=2;i>=1;i--){
      tile(0,y+i*(31+29*lift),202,false,25)
      for(let j=0;j<3;j++)line([[122+j*15,y+i*(31+29*lift)+56-j*7.65],[129+j*15,y+i*(31+29*lift)+52-j*7.65]],blue,4)
    }
    for(let row=0;row<3;row++)for(let col=0;col<3;col++){
      const patch=row===1&&col===1
      if(!patch)tile((col-row)*68,y+(row+col-2)*34.68,65,false)
    }
    const py=y-(1-dock)*(155+(reduced?0:8*Math.sin(t*2)))
    if(dock<1){
      ctx.setLineDash([6,8])
      for(const x of [-65,65])line([[x,py],[x,y]],'#ffa775aa')
      ctx.setLineDash([])
    }
    ctx.shadowColor='#ff5d04';ctx.shadowBlur=scale*(18+22*(1-dock))
    tile(0,py,65,true)
    ctx.shadowBlur=0
    if(scene===0||scene===1&&dock<.8){
      ctx.globalAlpha=1-ease(4,5)
      text('SECURITY FIX',-75,py-55,18,'#ffb785',600,true)
      ctx.globalAlpha=1
    }
    if(scene===2){
      ctx.globalAlpha=1-leave
      for(let i=0;i<3;i++){
        const progress=ease(7.3+i*.55,8.2+i*.55)
        const yy=-200+i*34
        ctx.save()
        ctx.beginPath();ctx.rect(-116,yy-24,235*progress,32);ctx.clip()
        text(['+ source','+ patch','+ build recipe'][i],-113,yy,21,mint,500,true)
        ctx.restore()
      }
    }
    if(scene===3){
      ctx.globalAlpha=enter*(1-leave)
      for(let i=0;i<3;i++){
        const progress=ease(10.85+i*.95,11.45+i*.95)
        const yy=-205+i*43
        text(['Compare builds','Install package','Test dependents'][i],-94,yy,22,progress===1?white:blue,500,true)
        ctx.globalAlpha=progress*(1-leave)
        line([[-138,yy-9],[-130,yy],[-112,yy-19]],mint,5)
        ctx.globalAlpha=enter*(1-leave)
      }
    }
    if(scene===4){
      ctx.globalAlpha=ready
      ctx.translate(0,20*(1-ready))
      line([[-36,-207],[0,-220],[36,-207],[33,-167],[0,-139],[-33,-167]],mint,4,'#0b4054')
      line([[-15,-182],[-4,-171],[16,-193]],mint,6)
      text('SIGNED APT REPOSITORY',-138,211,20,mint,500,true)
    }
    ctx.restore()
    const base=height-34
    for(let i=0;i<5;i++){
      const x=left+i*49
      line([[x,base],[x+36,base]],i<=scene?orange:'#345183',5)
    }
  }
})()
