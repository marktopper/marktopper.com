import {statsMarkup} from './getpatched-stats.mjs'

async function refresh(){
  try{
    const response=await fetch('/api/getpatched',{signal:AbortSignal.timeout(8500)})
    if(!response.ok)return
    const stats=await response.json()
    const content=statsMarkup(stats)
    for(const section of document.querySelectorAll('[data-release-stats]')){
      if(Date.parse(stats.checkedAt)>Date.parse(section.dataset.checked)){
        section.innerHTML=content[section.dataset.releaseStats]
        section.dataset.checked=stats.checkedAt
      }
    }
  }catch{
    // Keep the dated, server-rendered snapshot if fresh data is unavailable.
  }
}
refresh()
