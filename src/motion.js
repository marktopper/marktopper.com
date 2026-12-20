const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const sections = [
  ['intro','Introduction','Harbor','Portrait','Type'],
  ['about','About','Inline','Essay','Principles'],
  ['work','Projects','Gallery','Index','Cases'],
  ['approach','AI approach','Notes','Workflow','Matrix'],
  ['experience','Experience','Rows','Carousel','Timeline'],
  ['writing','Writing','List','Covers','Carousel'],
  ['contact','Contact','Email','Form','Dock']
]
const defaults = 'aaaaaaa'
const valid = value => /^[abc]{7}$/.test(value)
function readMix(params){
  const value=params.get('mix')
  const local=saved('mix')
  return valid(value) ? value : valid(local) ? local : defaults
}
let mix=readMix(preferences)
const mixer = $('#mixer')
const launch = $('.launch')
const select = $('select')
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const variants = 'abc'
const choices = $('.choices')
function save(key,value) {
  try { localStorage.setItem('mt27.'+key,value) } catch { /* The URL still carries the mix. */ }
}
function mixURL(){
  const url = new URL(location.pathname,location.origin)
  url.searchParams.set('mix',mix)
  url.searchParams.set('theme',root.dataset.theme)
  return url
}
function syncURL(clearHash=false,themePicked=false){
  const url=mixURL()
  if(!themePicked && !saved('theme') && !new URLSearchParams(location.search).has('theme'))url.searchParams.delete('theme')
  if(!mixer.hidden)url.searchParams.set('edit','1')
  if(!clearHash)url.hash=location.hash
  history.replaceState(null,'',url)
  $('#link').hidden=true
}
function themeUI(){
  const dark=root.dataset.theme==='dark'
  for(const button of all('.theme'))button.setAttribute('aria-pressed',String(dark))
  $('.scene .still').srcset=dark?'/night-still.svg':'/harbor-still.svg'
  $('.scene .night').media=dark?'all':'not all'
}
for (const button of all('.theme')) button.onclick=()=>{
  root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
  themeUI()
  save('theme',root.dataset.theme)
  syncURL(false,true)
}
systemTheme.onchange=()=>{
  if(!saved('theme') && !new URLSearchParams(location.search).has('theme')){
    root.dataset.theme=systemTheme.matches?'dark':'light'
    themeUI()
  }
}
function animate(el,carousel=false){
  if(!reduced.matches && el.animate) el.animate(
    [{opacity:.32,transform:carousel?'translateX(26px)':'translateY(12px)'},{opacity:1,transform:'translateY(0)'}],
    {duration:420,easing:'cubic-bezier(.22,1,.36,1)'})
}
function carousel(section,slides,enabled){
  const turn=$(section+' .turn')
  turn.hidden=!enabled
  let current=0
  function move(delta){
    current=(current+delta+slides.length)%slides.length
    slides.forEach((s,i)=>s.hidden=enabled && current!==i)
    turn.querySelector('span').textContent=(current+1)+' / '+slides.length
    if(delta)animate(slides[current],true)
  }
  turn.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>move(i?1:-1))
  move(0)
}
function render(changed=-1){
  sections.forEach(([id],i)=>$('#'+id).dataset.layout=mix[i])
  const [hero,about,work,ai,jobs,writing,contact]=mix
  $('.scene').hidden=hero!=='a'
  all('[data-hero]').forEach(el=>el.hidden=el.dataset.hero!==hero)
  $('#bio').hidden=about!=='a'
  $('#about').hidden=about==='a'
  $('.essay').hidden=about!=='b'
  $('.essay .portrait').hidden=hero==='b'
  $('.principles').hidden=about!=='c'
  for(const portrait of all('[data-photo]')){
    if(!portrait.closest('[hidden]') && !portrait.src){
      portrait.onerror=()=>portrait.hidden=true
      portrait.src=portrait.dataset.photo
    }
  }
  all('.case').forEach(el=>el.hidden=work!=='c')
  all('article details').forEach(el=>el.hidden=ai!=='a')
  $('#approach').hidden=ai==='a'
  $('.workflow').hidden=ai!=='b'
  $('.matrix').hidden=ai!=='c'
  if(changed===-1 || changed===4)carousel('#experience',all('#experience li'),jobs==='b')
  if(changed===-1 || changed===5)carousel('#writing',all('.story'),writing==='c')
  $('.email').hidden=contact!=='a'
  $('form').hidden=contact!=='b'
  $('.social').hidden=contact!=='c'
}
$('form').onsubmit=event=>{
  event.preventDefault()
  const data = new FormData(event.currentTarget)
  location.href='mailto:mark@diderichsen.com?subject='+encodeURIComponent(data.get('subject'))+'&body='+encodeURIComponent(data.get('message'))
}
function target(i){
  if(i===1 && mix[i]==='a')return $('#bio')
  if(i===3 && mix[i]==='a')return $('article h3')
  return $('#'+sections[i][0])
}
function showSection(i,scroll=true){
  select.selectedIndex=i
  const [,label,...names]=sections[i]
  choices.setAttribute('aria-label',label+' layout')
  Array.from(choices.children).forEach((b,j)=>{
    b.querySelector('span').textContent=names[j]
    b.setAttribute('aria-pressed',String(variants[j]===mix[i]))
  })
  if(scroll){
    const dest=target(i)
    if(i===3 && mix[i]==='a') $('article details').open=true
    dest.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
    animate(dest)
  }
}
sections.forEach(([,label])=>select.add(new Option(label)))
for(const key of variants){
  const button=document.createElement('button')
  button.innerHTML='<b>'+key.toUpperCase()+'</b><span></span>'
  button.onclick=()=>{
    const i=select.selectedIndex
    mix=mix.slice(0,i)+key+mix.slice(i+1)
    save('mix',mix)
    render(i)
    showSection(i)
    syncURL(true)
  }
  choices.append(button)
}
select.onchange=()=>showSection(select.selectedIndex)
$('#prev').onclick=()=>showSection((select.selectedIndex+sections.length-1)%sections.length)
$('#next').onclick=()=>showSection((select.selectedIndex+1)%sections.length)
function edit(open,focus=true){
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-4
  launch.hidden=open
  mixer.hidden=!open
  root.classList.toggle('editing',open)
  launch.setAttribute('aria-expanded',String(open))
  if(open){
    const i=scrollY<30 ? 0 : atEnd ? sections.length-1 : sections.findLastIndex((_,index)=>target(index).getBoundingClientRect().top<=innerHeight*.32)
    showSection(Math.max(0,i),false)
  }
  if(focus)(open?select:launch).focus({preventScroll:true})
}
launch.onclick=()=>{
  const linked=sections.findIndex(([id])=>'#'+id===location.hash)
  const top=linked>=0?target(linked).getBoundingClientRect().top:-1
  edit(true)
  if(top>=0 && top<innerHeight*.65)showSection(linked,false)
  syncURL()
}
$('#close').onclick=()=>{edit(false);syncURL()}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !mixer.hidden)$('#close').click()
})
$('#reset').onclick=()=>{
  mix=defaults
  save('mix',mix)
  render()
  showSection(0)
  syncURL(true)
  $('[role=status]').textContent='All sections reset to A'
}
let copiedTimer
$('#copy').onclick=async()=>{
  const text=mixURL().href
  try{
    await navigator.clipboard.writeText(text)
    $('#copy').firstChild.textContent='Copied! '
    $('[role=status]').textContent='Mix link copied'
    clearTimeout(copiedTimer)
    copiedTimer=setTimeout(()=>$('#copy').firstChild.textContent='Copy mix link ',1700)
  }catch{
    const input=$('#link')
    input.hidden=false
    input.value=text
    input.select()
  }
}
themeUI()
render()
root.classList.add('ready')
$('aside').hidden=false
edit(preferences.get('edit')==='1',false)
function alignToLink(){
  const id=location.hash.slice(1)
  const index=id==='top'||id==='main'?0:sections.findIndex(([key])=>key===id)
  if(!mixer.hidden && index>=0)showSection(index,false)
}
alignToLink()
window.addEventListener('hashchange',alignToLink)
// A browser history entry can carry its own mix. Viewing it must not
// overwrite the visitor's saved choices.
window.addEventListener('popstate',()=>{
  const params=new URLSearchParams(location.search)
  const next=readMix(params)
  const color=params.get('theme') || saved('theme')
  if(next!==mix){
    mix=next
    render()
  }
  root.dataset.theme=['dark','light'].includes(color) ? color : systemTheme.matches?'dark':'light'
  themeUI()
  $('#link').hidden=true
  edit(params.get('edit')==='1',false)
})
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue
      target.classList.add('arrive')
      observer.unobserve(target)
    }
  })
  all('article, li, .story, footer, section h2, .essay, .matrix').forEach(el => observer.observe(el))
}
