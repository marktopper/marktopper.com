import {statsMarkup} from './getpatched-stats.mjs'

async function refresh(){
  try{
    const response=await fetch('/api/getpatched',{signal:AbortSignal.timeout(8500)})
    if(!response.ok)return
    const stats=await response.json()
    const content=statsMarkup(stats)
    for(const section of document.querySelectorAll('[data-release-stats]')){
      if(Date.parse(stats.checkedAt)>Date.parse(section.dataset.checked)){
        const select=section.querySelector('select')
        const choice=select?.value
        const focused=select===document.activeElement
        section.innerHTML=content[section.dataset.releaseStats]
        if(select){
          const updated=section.querySelector('select')
          updated.closest('label').hidden=false
          updated.value=choice
          if(updated.selectedIndex<0)updated.selectedIndex=0
          updated.dispatchEvent(new Event('change',{bubbles:true}))
          if(focused)updated.focus({preventScroll:true})
        }
        section.dataset.checked=stats.checkedAt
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
  const lines=terminal.querySelectorAll('code span')
  function play(){
    observer.disconnect()
    delete terminal.dataset.waiting
    for(const [i,line] of lines.entries()){
      for(const effect of line.getAnimations())effect.cancel()
      if(!reduced.matches)line.animate([{opacity:0},{opacity:1}],{duration:240,delay:i*650,fill:'backwards'})
    }
  }
  button.hidden=reduced.matches
  button.onclick=play
  reduced.onchange=()=>{button.hidden=reduced.matches;if(reduced.matches)play()}
  const observer=new IntersectionObserver(entries=>{
    if(entries.some(entry=>entry.intersectionRatio>=.35))play()
  },{threshold:.35})
  if(!reduced.matches){
    terminal.dataset.waiting=''
    observer.observe(terminal)
  }
}
