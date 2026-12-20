// Home flight uses the live layout as its map, including the offset Split gallery.
;(()=>{
  const layer=document.querySelector('#paper-plane')
  const plane=layer.querySelector('.plane')
  const trail=layer.querySelector('path')
  const fan=document.querySelector('.app-fan')
  const cards=[...document.querySelectorAll('.preview-frame,.plate')]
  const limit=x=>Math.min(1,Math.max(0,x))
  const smooth=x=>limit(x)**2*(3-2*limit(x))
  const turn=Math.PI*2
  let frame=0,last=0,x,y,angle=0,previousScroll=scrollY,reverse=false
  let wake=[]
  function draw(now){
    frame=0
    const dt=Math.min(64,now-last)
    last=now
    const width=root.clientWidth
    const route=root.dataset.fly
    const weave=route==='weave',loop=route==='loop'
    const level=innerHeight*(root.classList.contains('editing') ? .32 : .44)
    // Only the standalone gallery examples need to steer through the phone row.
    const box=fan?.getBoundingClientRect()
    let lane=0,gate=0,span=0,approach=0
    if(box){
      span=Math.max(150,box.height*.85)
      gate=box.top+box.height*.34
      const offset=(level-gate)/span
      approach=smooth(1.55-Math.abs(offset))
      lane=box.left+box.width*(.5+(weave ? .046 : .018)*Math.sin(Math.PI*offset))
    }
    const progress=scrollY/Math.max(620,innerHeight)
    const phase=progress*turn*(weave ? .69 : .36)
    const margin=Math.max(34,width*.055)
    const bend=Math.tanh(2.6*Math.cos(phase))/Math.tanh(2.6)
    const amplitude=Math.min(92,innerHeight*.11,width*.19)
    // Loop flies a small circle at each turn, Weave crosses more frequently.
    const roll=phase*4
    const radius=loop ? amplitude : 0
    const sweep=width/2+(width/2-margin-radius)*bend+radius*Math.cos(roll)
    const arc=level+(loop ? radius*Math.sin(roll) : -.6*amplitude*Math.cos(phase))
    const frames=cards.map(card=>card.getBoundingClientRect())
    // Draw the route into each visible row, including asymmetric F and H.
    let waypoint=sweep,closest=Infinity
    for(const frame of frames){
      if(!frame.width)continue
      const distance=Math.abs(level-frame.top-frame.height/2)
      const score=distance+Math.abs(frame.left+frame.width/2-sweep)*.12
      if(score>=closest)continue
      closest=score
      const focus=smooth(1.45-distance/Math.max(125,frame.height*.75))
      const inside=Math.min(frame.right-frame.width*.18,Math.max(frame.left+frame.width*.18,sweep))
      waypoint=sweep+(inside-sweep)*focus
    }
    const tx=waypoint+(lane-waypoint)*approach
    // Follow the row partway down the viewport before leaving through the gap.
    const ty=arc+(gate-arc)*approach*.77
    const response=1-Math.exp(-dt/86)
    x??=tx
    y??=ty
    const dx=tx-x,dy=ty-y
    x+=dx*response
    y+=dy*response
    if(Math.abs(scrollY-previousScroll)>3){
      reverse=scrollY<previousScroll
      previousScroll=scrollY
    }
    const heading=loop ? Math.atan2(Math.cos(roll),-Math.sin(roll)-1.4*Math.sin(phase)*(1-bend*bend)) : Math.atan2(.45,-Math.sin(phase))
    const aim=heading+(Math.PI/2-heading)*approach+(reverse?Math.PI:0)
    const delta=Math.atan2(Math.sin(aim-angle),Math.cos(aim-angle))
    angle+=delta*response
    // Open only as the nose enters the phone row. Superimpose on carousel motion.
    const gap=box?smooth(1.18-Math.abs((y-gate)/span)):0
    fan?.toggleAttribute('data-passing',gap>.01)
    fan?.style.setProperty('--clearance',gap.toFixed(3))
    cards.forEach((card,i)=>{
      const r=frames[i]
      const near=r.width>0 && y>r.top-36 && y<r.bottom+20 && x>r.left-80 && x<r.right+80
      const tile=card.closest('.work-preview')||card
      tile.classList.toggle('flyover',near)
    })
    plane.style.transform='translate3d('+x+'px,'+y+'px,0) translate(-50%,-50%) rotate('+angle+'rad)'
    // Plot the actual recent path. Let the trail drain completely at rest.
    wake=wake.filter(p=>now-p.time<340)
    if(Math.hypot(dx,dy)>1)wake.push({time:now,x,y})
    trail.setAttribute('d',wake.length>1?'M'+wake.map(p=>p.x.toFixed(1)+' '+p.y.toFixed(1)).join(' L'):'')
    const moving=Math.hypot(dx,dy)>.25||Math.abs(delta)>.008||wake.length>0
    layer.classList.toggle('resting',!moving&&(!box||gap<.15||y<box.top+18))
    plane.toggleAttribute('data-moving',moving)
    if(moving)schedule()
  }
  function schedule(){
    if(!layer.hidden&&!frame)frame=requestAnimationFrame(draw)
  }
  function reset(){
    cancelAnimationFrame(frame)
    frame=0
    plane.removeAttribute('data-moving')
    layer.hidden=!root.dataset.fly||reduced.matches
    wake=[]
    previousScroll=scrollY
    reverse=false
    x=y=undefined
    fan?.removeAttribute('data-passing')
    fan?.style.removeProperty('--clearance')
    cards.forEach(card=>(card.closest('.work-preview')||card).classList.remove('flyover'))
    schedule()
  }
  new MutationObserver(reset).observe(root,{attributes:true,attributeFilter:['data-fly']})
  new ResizeObserver(schedule).observe(document.body)
  reduced.addEventListener('change',reset)
  addEventListener('scroll',schedule,{passive:true})
  addEventListener('resize',schedule)
  fan?.addEventListener('animationend',schedule)
  reset()
})()
