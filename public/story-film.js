// The same seekable 18-second clock drives all cuts, including keyboard seeks.
;(()=>{
  const canvas=document.querySelector('[data-story-film]')
  if(!canvas)return
  const {slug,title,scenes}=JSON.parse(canvas.dataset.storyFilm)
  const [accent,...lines]=scenes
  const c=canvas.getContext('2d')
  const white='#fbfcff',dark='#060b16'
  const ease=n=>{n=Math.max(0,Math.min(1,n));return n*n*(3-2*n)}
  const box=(x,y,w,h,color=accent,r=10)=>{
    c.fillStyle=color;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,r);c.fill()
  }
  const type=(text,x,y,size,color=white,width=310)=>{
    c.font='700 '+size+'px system-ui'
    c.textAlign='center';c.textBaseline='middle';c.fillStyle=color
    c.fillText(text,x,y,width)
  }
  const disc=(x,y,r,color=accent)=>box(x,y,r*2,r*2,color,r)
  const line=(points,color=accent,width=3)=>{
    c.strokeStyle=color;c.lineWidth=width;c.beginPath()
    for(const [x,y] of points)c.lineTo(x,y)
    c.stroke()
  }
  const repeat=(n,draw)=>{for(let i=0;i<n;i++)draw(i)}
  const plate=(x,y,w,h)=>box(x,y,w,h,'#192840')
  const shots={
    'dots-to'(s,p){
      box(0,0,292,70,white,35)
      type(['name.dots.to','Request by email','Manual setup'][s],0,0,23,dark)
      repeat(3,i=>disc((i-1)*32,-60-10*Math.sin(i+p*5),7,i===s?white:accent))
      box(0,56,1+220*p,3)
    },
    'poker-engine-saas'(s,p){
      box(0,0,271,151,accent,76);box(0,0,262,142,'#104037',72)
      repeat(3,i=>{
        const x=(i-1)*53
        box(x,60*(1-p),47,65,white,5)
        type(['♠','♥','♦'][i],x,60*(1-p),31,i?'#c83252':dark)
      })
      repeat(6,i=>{
        const a=i*Math.PI/3
        disc(133*Math.cos(a),83*Math.sin(a),11,i%3===s?white:accent)
      })
    },
    'hack-it'(s,p){
      repeat(9,i=>{
        const x=i%3*76-76,y=Math.floor(i/3)*54-54
        const selected=i===[1,4,8][s]
        box(x,y,68,46,selected?accent:'#302640')
        type(String(100*(1+Math.floor(i/3))),x,y,18,selected?dark:white)
      })
      disc(([-15,0,76][s])*p,[-54,0,54][s]+12,6,white)
    },
    'ai-mastery'(s,p){
      repeat(3,i=>{
        c.save();c.translate((i-1)*(40+49*p),i===s?-12:8);c.rotate((i-1)*.14)
        box(0,0,90,133,i===s?accent:'#43314a',6)
        type('0'+(i+1),0,-20,35,i===s?dark:white)
        box(0,31,53,4,i===s?dark:white)
        c.restore()
      })
    },
    pricehunter(s,p){
      repeat(3,i=>{
        const y=(i-1)*54
        const base=[143,165,125][i],shipping=[21,16,66][i]
        type(['A','B','C'][i],-120,y,18)
        const extra=s===0?0:shipping*(s===1?p:1)
        const width=base*(s===0?p:1)
        box(-90+width/2,y,width+1,23,i===0||s<2?accent:'#483e62',4)
        if(extra)box(-90+width+extra/2,y,extra,23,white,4)
        if(s===2&&i===0)type('✓',115,y,24,accent)
      })
    },
    bravefilemanager(s,p){
      repeat(3,i=>{
        const x=(i-1)*(s===0?96:96-76*p),y=(i-1)*(s===2?50:16)
        box(x-12,y-19,40,17,accent,5);box(x,y+5,79,49,['#aa8352','#ffd882','#fff4d3'][i],8)
        if(s===2)box(x,y,44,4,dark)
      })
    },
    designdrop(s,p){
      repeat(3,i=>{
        c.save();c.translate((i-1)*(80+18*p),i===s?-12:10);c.rotate((i-1)*.14)
        box(0,0,87,116,[accent,'#6ce0cc','#ffc459'][i])
        repeat(5,j=>disc(Math.cos(j*1.257+p)*20,Math.sin(j*1.257+p)*20,12,dark))
        disc(0,0,11,white);c.restore()
      })
    },
    lick(s,p){
      repeat(s+1,i=>{
        const x=i===1?35:-20,y=i*54-52+16*(1-p)
        box(x,y,183,45,i===s?accent:'#34253c',21)
        type(['Question?','Reply','Pinned ✓'][i],x,y,18,i===s?dark:white)
      })
    },
    sorgen(s,p){
      for(const sign of [-1,1])disc(sign*(53-23*p),0,59,sign<0?'#377687':'#62aba5')
      type('♡',0,0,76,white)
      if(s===2){box(0,0,105,182,accent,20);box(0,0,96,173,'#183a55',17);type('&',0,0,58,accent)}
    },
    'sms-frl'(s,p){
      box(-82,0,92,66,white);line([[-124,-24],[-82,4],[-40,-24]],dark)
      repeat(3,i=>{
        const y=(i-1)*61
        line([[-35,0],[90,y]],'#34415f')
        if(s)disc(-35+125*p,y*p,6)
        disc(100,y,23,s===2?accent:'#34415f')
        if(s===2)type('✓',100,y,21,dark)
      })
    },
    pixit(s,p){
      repeat(3,i=>{
        c.save();c.translate((i-1)*(s===2?100:52+42*p),0);c.rotate(s===2?0:(i-1)*.17)
        box(0,0,94,113,white,5);box(0,-7,84,86,['#594c92','#ea8c85','#268787'][i],3)
        disc(12,-26,11,'#ffecb3')
        line([[-36,22],[-13,-5],[4,10],[14,2],[36,22]],white)
        if(s===1)box(0,46,1+75*p,5,dark)
        c.restore()
      })
    },
    trackerlie(s,p){
      repeat(3,i=>{
        const x=i*93-93
        plate(x,0,84,146);box(x,-53,48,4,i===s?accent:'#607290')
      })
      const x=-93+93*Math.max(0,s-1+p)
      box(x,-7,72,48,accent);type(s===2?'✓':'#01',x,-7,22,dark)
    },
    'brawl-dots-to'(s,p){
      c.save();c.scale(1+p*.11,1+p*.11)
      if(s===0&&art.naturalWidth)c.drawImage(art,-128,-83,256,166)
      else if(s===1){
        c.beginPath();c.arc(0,0,67,-Math.PI/2,Math.PI*(1.5-.5*p));c.lineWidth=7;c.strokeStyle=accent;c.stroke()
        type('1:00',0,0,38)
      }else repeat(2,i=>{disc(i*102-51,0,43,accent);type('★',i*102-51,0,36,dark)})
      c.restore()
    },
    'applicator-dev'(s,p){
      type('A',0,-12,128,accent)
      repeat(5,i=>disc(i*23-46,72,5,(i+s)%5<1+p*2?white:'#334065'))
    },
    'checklist-dots-to'(s,p){
      repeat(3,i=>{
        const y=i*57-57
        plate(0,y,232,45);box(22,y,133,6,white)
        if(i<=s)line([[-96,y],[-89,y+7],[-89+17*p,y+7-17*p]],accent,5)
      })
    }
  }
  let last
  const art=new Image()
  art.onload=()=>{if(last)canvas.drawFrame(...last)}
  art.src=canvas.dataset.art
  canvas.drawFrame=(time,reduced)=>{
    last=[time,reduced]
    const w=canvas.clientWidth,h=canvas.clientHeight
    if(!w||!h)return
    const ratio=Math.min(devicePixelRatio,2,2200/Math.max(w,h))
    if(canvas.width!==Math.round(w*ratio)||canvas.height!==Math.round(h*ratio)){
      canvas.width=Math.round(w*ratio);canvas.height=Math.round(h*ratio)
    }
    const scene=Math.min(4,Math.floor(time/3.6))
    const local=reduced?2:time-scene*3.6
    const enter=ease(local/.65),leave=scene===4?0:ease((local-3)/.6)
    const p=ease(local/2.5),scale=Math.min(w/375,h/375)
    c.setTransform(ratio,0,0,ratio,w*ratio/2,h*ratio/2)
    const glow=c.createRadialGradient(0,0,0,0,0,scale*255)
    glow.addColorStop(0,accent+'45');glow.addColorStop(1,dark)
    c.fillStyle=dark;c.fillRect(-w,-h,2*w,2*h)
    c.fillStyle=glow;c.fillRect(-w,-h,2*w,2*h)
    c.scale(scale,scale)
    c.save()
    c.globalAlpha=(scene?enter:1)*(1-leave)
    c.translate(0,(1-enter-leave)*22)
    if(scene===0||scene===4){
      if(art.naturalWidth){
        const width=Math.min(310+35*p,180*art.naturalWidth/art.naturalHeight),height=width*art.naturalHeight/art.naturalWidth
        c.save();c.translate(0,-43);c.rotate((1-p)*-.09)
        c.beginPath();c.roundRect(-width/2,-height/2,width,height,16);c.clip()
        c.drawImage(art,-width/2,-height/2,width,height);c.restore()
      }
      type(title,0,83,37)
      type(lines[scene],0,125,18,accent)
    }else{
      type(title,0,-128,18,accent)
      shots[slug](scene-1,p)
      type(lines[scene],0,129,24,white,337)
    }
    c.restore()
    repeat(5,i=>box((i-2)*32,165,24,3,i<=scene?accent:'#384156'))
  }
})()
