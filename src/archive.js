const button=document.querySelector('.theme')
function updateTheme(color){
  root.dataset.theme=color
  button.setAttribute('aria-pressed',String(color==='dark'))
}
button.onclick=()=>{
  updateTheme(root.dataset.theme==='dark'?'light':'dark')
  try {localStorage.setItem('mt27.theme',root.dataset.theme)}catch{}
  const url=new URL(location.href)
  url.searchParams.set('theme',root.dataset.theme)
  history.replaceState(null,'',url)
}
systemTheme.onchange=()=>{
  if(!saved('theme') && !new URLSearchParams(location.search).has('theme'))updateTheme(systemTheme.matches?'dark':'light')
}
updateTheme(root.dataset.theme)
root.classList.add('ready')
// Carry only archive filters through a detail page and back.
function archiveQuery(url){
  const search=new URLSearchParams()
  for(const key of ['q','category','filter']){
    const value=url.searchParams.get(key)
    if(value)search.set(key,value)
  }
  return search.toString()
}
const back=document.querySelector('.back')
if(back)back.search=archiveQuery(new URL(location.href))
const form=document.querySelector('.filters')
if(form){
  const entries=[...document.querySelectorAll('.entry')]
  const fields=['q','category','filter'].map(name=>form.elements.namedItem(name))
  const normalize=text=>text.normalize('NFKD').replace(/\p{M}/gu,'').toLowerCase()
  const labels=entries.map(e=>normalize(e.textContent+' '+(e.dataset.extra||'')))
  function filter(){
    const [query,category,type]=fields.map(field=>field.value.trim())
    const words=normalize(query).split(/\s+/)
    let count=0
    entries.forEach((row,i)=>{
      row.hidden=Boolean((category && row.dataset.category!==category)||
        (type && !row.dataset.filter.split(' ').includes(type))||
        !words.every(word=>labels[i].includes(word)))
      if(!row.hidden)count++
    })
    form.querySelector('output').textContent=count?count+' of '+entries.length:'No matches. Try another search or reset.'
    const url=new URL(location.href)
    for(const field of fields){
      if(field.value)url.searchParams.set(field.name,field.value)
      else url.searchParams.delete(field.name)
    }
    const archiveSearch=archiveQuery(url)
    for(const entry of entries)entry.search=archiveSearch
    history.replaceState(null,'',url)
  }
  for(const field of fields)field.value=preferences.get(field.name)||''
  form.oninput=filter
  form.onsubmit=e=>e.preventDefault()
  form.onreset=event=>{
    event.preventDefault()
    for(const field of fields)field.value=''
    filter()
  }
  form.hidden=false
  filter()
}
