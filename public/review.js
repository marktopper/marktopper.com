// The same page numbers and route names appear in both review panels.
const portfolioReview=(()=>{
  const pinned=['/','/flight/','/projects/copenhagen-airport/']
  const currentPath=location.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/')
  const routes=['glide','weave','loop']
  const number=i=>String(i+1).padStart(2,'0')
  async function populate(select){
    const entries=await (await fetch('/pages.json')).json()
    const names=new Map(entries)
    names.set('/flight/','Paper Flight')
    const groups=new Map([['Portfolio',new Set(pinned)]])
    for(const [path] of entries){
      const parts=path.split('/').filter(Boolean)
      const group=parts.length<2||pinned.includes(path)?'Portfolio':parts[0]
      if(!groups.has(group))groups.set(group,new Set())
      groups.get(group).add(path)
    }
    const lists=[]
    let index=0
    for(const [group,paths] of groups){
      const list=document.createElement('optgroup')
      list.label=group[0].toUpperCase()+group.slice(1)
      for(const path of paths){
        list.append(new Option('P'+number(index++)+' · '+names.get(path),path))
      }
      lists.push(list)
    }
    select.replaceChildren(...lists)
    select.value=currentPath
  }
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
        '<use class="part-'+part+'" href="/flight/flyers.svg#'+part+'"/>').join('')+'</svg>'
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
    return {select,write,get label(){return current.button.title}}
  }
  return {populate,routes,number,currentPath,flyerPicker}
})()
