// Only loaded by the component library and its standalone P02 examples.
;(()=>{
  const routes=['glide','weave','loop']
  // Body parts are independent so the flight path and the illustration never
  // compete for the same transform. Keep the original folded plane as the fallback.
  const flyers=[
    ['plane','Paper plane',['plane']],
    ['rocket','Rocket',['exhaust','rocket']],
    ['bird','Hummingbird',['bird','wing']],
    ['star','Shooting star',['star','sparkles']],
    ['koi','Koi',['tail','koi']],
    ['cursor','Pixel cursor',['cursor','pixels']]
  ]
  function flyerPicker(onPick){
    const group=document.querySelector('#flyers')
    const trigger=document.querySelector('#flyer-toggle')
    const plane=document.querySelector('.plane')
    const original=plane?.querySelector('svg')
    const options=flyers.map(([key,name,layers],index)=>{
      const code='19'+'ABCDEF'[index]
      const art='<svg aria-hidden="true" viewBox="0 0 150 88">'+layers.map(part=>
        '<use class="part-'+part+'" href="/components/flight/flyers.svg#'+part+'"/>').join('')+'</svg>'
      const button=document.createElement('button')
      button.type='button'
      button.dataset.flyer=key
      button.title=code+' · '+name
      button.setAttribute('aria-label',button.title)
      button.innerHTML=art+'<span>'+code+'</span><span class="flyer-name">'+name+'</span>'
      group.append(button)
      button.onclick=()=>{
        select(key)
        if(trigger){
          group.hidePopover()
          trigger.focus({preventScroll:true})
        }
        onPick()
      }
      return {key,button,art,code}
    })
    let current
    function select(key){
      const option=options.find(item=>item.key===key)||options[0]
      if(current===option)return
      current=option
      for(const item of options)item.button.setAttribute('aria-pressed',String(item===current))
      if(plane){
        plane.querySelector('.alternate')?.remove()
        original.style.display=current===options[0]?'':'none'
        if(current!==options[0]){
          plane.insertAdjacentHTML('beforeend',current.art)
          plane.lastElementChild.classList.add('alternate')
        }
        plane.dataset.flyer=current.key
      }
      if(trigger){
        trigger.innerHTML=current.art+'<span>'+current.code+'</span>'
        trigger.title='Change flyer · '+current.button.title
        trigger.setAttribute('aria-label',trigger.title)
      }
    }
    function write(url){
      if(current===options[0])url.searchParams.delete('flyer')
      else url.searchParams.set('flyer',current.key)
    }
    return {select,write}
  }
  Object.assign(portfolioReview,{routes,flyers,flyerPicker})
})()
