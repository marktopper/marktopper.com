import {statsMarkup} from './getpatched-stats.mjs'

const motionPreference=matchMedia('(prefers-reduced-motion: reduce)')
const sections=[...document.querySelectorAll('[data-release-stats]')]
const originalLists=new Map()
const subscriptions=new Map()
const seen=new Set()
const running=new Set()
const format=new Intl.NumberFormat('en-US')

function count(node){
  const final=node.textContent
  const total=Number(final.replaceAll(',',''))
  if(!total)return
  // Leave the actual value available to assistive technology throughout.
  const value=document.createElement('span')
  value.className='sr'
  value.textContent=final
  const display=document.createElement('span')
  display.setAttribute('aria-hidden','true')
  node.replaceChildren(value,display)
  const start=performance.now()
  let frame
  function finish(){
    cancelAnimationFrame(frame)
    node.textContent=final
    running.delete(finish)
  }
  function step(now){
    const t=Math.max(0,(now-start)/1050)
    if(t>=1||!node.isConnected)return finish()
    display.textContent=format.format(Math.floor(total*(1-(1-t)**3)))
    frame=requestAnimationFrame(step)
  }
  running.add(finish)
  step(start)
}

function animate(node,frames,duration){
  const effect=node.animate(frames,{duration,easing:'cubic-bezier(.2,.8,.2,1)'})
  const stop=()=>effect.cancel()
  running.add(stop)
  effect.onfinish=effect.oncancel=()=>running.delete(stop)
}

function stage(section){
  if(!window.onPortfolioEntry||motionPreference.matches||!Element.prototype.animate)return
  const cancel=[]
  subscriptions.set(section,cancel)
  let next=0
  section.querySelectorAll('dd,li').forEach((node,index)=>{
    const key=section.id+':'+index
    if(seen.has(key))return
    const meter=node.querySelector('meter')
    const stagger=()=>{
      const now=performance.now()
      const delay=Math.min(440,Math.max(0,next-now))
      next=now+delay+95
      return delay
    }
    node.classList.add('before-entry')
    cancel.push(window.onPortfolioEntry(node,()=>{
      seen.add(key)
      if(node.matches('dd'))count(node)
      else if(meter){
        animate(meter,[{transform:'scaleX(0)',transformOrigin:'left'},{transform:'scaleX(1)',transformOrigin:'left'}],1000)
        count(node.querySelector('b'))
      }else{
        animate(node,[{opacity:0,transform:'translateY(16px)'},{opacity:1,transform:'translateY(0)'}],620)
      }
    },stagger))
  })
}

for(const section of sections){
  originalLists.set(section,section.querySelector('dl,ol,ul')?.innerHTML)
  stage(section)
}
motionPreference.addEventListener('change',()=>{
  if(!motionPreference.matches)return
  for(const stop of running)stop()
  for(const cancel of subscriptions.values())cancel.forEach(remove=>remove())
  subscriptions.clear()
})

async function refresh(){
  try{
    const response=await fetch('/api/getpatched',{signal:AbortSignal.timeout(8500)})
    if(!response.ok)return
    const stats=await response.json()
    const content=statsMarkup(stats)
    for(const section of sections){
      if(Date.parse(stats.checkedAt)>Date.parse(section.dataset.checked)){
        const select=section.querySelector('select')
        const choice=select?.value
        const focused=select===document.activeElement
        const template=document.createElement('template')
        template.innerHTML=content[section.dataset.releaseStats]
        const list=template.content.querySelector('dl,ol,ul')
        section.dataset.checked=stats.checkedAt
        if(list&&list.innerHTML===originalLists.get(section)){
          section.querySelector('small').replaceWith(template.content.querySelector('small'))
          continue
        }
        subscriptions.get(section)?.forEach(remove=>remove())
        section.replaceChildren(template.content)
        stage(section)
        if(select){
          const updated=section.querySelector('select')
          updated.closest('label').hidden=false
          updated.value=choice
          if(updated.selectedIndex<0)updated.selectedIndex=0
          updated.dispatchEvent(new Event('change',{bubbles:true}))
          if(focused)updated.focus({preventScroll:true})
        }
      }
    }
  }catch{
    // Keep the dated, server-rendered snapshot if fresh data is unavailable.
  }
}
const filter=document.querySelector('#coverage label')
if(filter)filter.hidden=false
refresh()

document.addEventListener('change',event=>{
  if(!event.target.matches('#coverage select'))return
  const index=event.target.selectedIndex
  for(const row of document.querySelectorAll('#coverage tr')){
    for(const cell of row.cells)cell.hidden=!!index&&cell.cellIndex!==0&&cell.cellIndex!==index
    row.hidden=!!index&&row.cells[index].textContent==='–'
  }
})

const terminal=document.querySelector('.gp-console')
if(terminal){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)')
  const button=document.querySelector('#terminal button')
  const lines=terminal.querySelectorAll('code > span')
  function play(){
    observer.disconnect()
    delete terminal.dataset.waiting
    for(const [i,line] of lines.entries()){
      for(const effect of line.getAnimations())effect.cancel()
      if(!reduced.matches)line.animate([{opacity:0},{opacity:1}],{duration:240,delay:i*200,fill:'backwards'})
    }
  }
  button.hidden=reduced.matches
  button.onclick=play
  reduced.onchange=()=>{button.hidden=reduced.matches;if(reduced.matches)play()}
  const threshold=.12
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.isIntersecting&&entry.intersectionRatio>=threshold))play()
  },{threshold})
  if(!reduced.matches){
    terminal.dataset.waiting=''
    observer.observe(terminal)
  }
}
