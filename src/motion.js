const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const library = document.body.classList.contains('library')
const reader = $('.reader')
const sections = [
  ['intro','Introduction','Harbor','Portrait','Type','Bridge','Mill','Studio','Index','Wave'],
  ['about','About','Inline','Essay','Principles','Letter','Profile'],
  ['work','Projects','Gallery','Index','Cases','Prints','Feature','Stack','Grid','Spread'],
  ['experience','Experience','Rows','Carousel','Timeline','Badges','Ledger'],
  ['writing','Writing','List','Covers','Carousel','Sketch','Journal'],
  ['contact','Contact','Email','Form','Dock','Postcard','Links'],
  ['heading','Heading','Classic','Serif','Center','Inset','Compact'],
  ['catalog','Collection','Classic','Compact','Serif','Panels','Wide'],
  ['reading','Reading','Classic','Book','Narrow','Paper','Large'],
  ['directory','Footer','Classic','Columns','Center','Panel','Index'],
  ['journey','Journey','Orbit','Paper','Parade','Serif','Wide'],
  ['source','Open source','Alpine','Print','Poster','Dusk','Wide'],
  ['apps','App screens','Orbit','Dawn','Stack','Stage','Split'],
  ['type','Lettering','Alpine','Print','Center','Blue','Wide'],
  ['explore','Explorer','Orbit','Ink','Halo','Dial','Strip']
]
const defaults = 'aeaaaaaaaaaaaaa'
function normalizeMix(value){
  if(/^[abc]{7}$/.test(value))return (value.slice(0,3)+value.slice(4)).padEnd(defaults.length,'a')
  if(/^[a-h][a-e][a-h][a-e]{7,12}$/.test(value))return value.padEnd(defaults.length,'a')
}
function readMix(params){
  return normalizeMix(params.get('mix')) || normalizeMix(saved('mix')) || defaults
}
let mix=readMix(preferences)
const mixer = $('#mixer')
const launch = $('.launch')
const select = $('#sections')
const pages = $('#pages')
const fly=$('#fly')
function flightChoice(params){
  const key=params.get('fly')
  fly.value=portfolioReview.routes.includes(key)?key:''
  root.dataset.fly=fly.value
}
flightChoice(preferences)
function choiceCode(i){
  return portfolioReview.number(i)+mix[i].toUpperCase()+' · '+sections[i][1]
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const variants = 'abcdefgh'
const choices = $('.choices')
const active=library?[6,reader?8:7,9]:[0,1,11,2,12,3,14,10,4,13,5]
const selected=()=>active[select.selectedIndex]
function save(key,value) {
  try { localStorage.setItem('mt27.'+key,value) } catch { /* The URL still carries the mix. */ }
}
function mixURL(path=location.href){
  const url = new URL(path,location.origin)
  url.searchParams.set('mix',mix)
  url.searchParams.set('theme',root.dataset.theme)
  url.searchParams.delete('edit')
  if(fly.value)url.searchParams.set('fly',fly.value)
  else url.searchParams.delete('fly')
  return url
}
const internalLinks=all('a[href^="/"]').filter(link=>link.origin===location.origin && link.pathname.endsWith('/'))
function syncLinks(params){
  for(const link of internalLinks){
    const query=new URLSearchParams(link.search)
    previewQuery(query,params)
    const search=query.toString()
    if(search!==link.search.slice(1))link.search=search
  }
}
function syncURL(clearHash=false,themePicked=false){
  const url=mixURL()
  if(!themePicked && !themeChoice(new URLSearchParams(location.search)))url.searchParams.delete('theme')
  if(!mixer.hidden)url.searchParams.set('edit','1')
  if(clearHash)url.hash=''
  history.replaceState(null,'',url)
  syncLinks(url.searchParams)
  $('#link').hidden=true
}
let paused=saved('pause')==='yes'
const scenes={
  a:['harbor','night','Copenhagen’s waterfront and a sailboat.'],
  d:['bridge','bridge-night','A train crosses the sound above a sailboat.'],
  e:['mill','mill-night','A windmill on the Danish coast.'],
  f:['studio','studio-night','A smiling desktop computer, plant and steaming coffee.'],
  h:['wave','wave-night','']
}
// Request only the active scene, even for a saved layout or theme.
if(!library){
  const image=new Image(880,560)
  image.fetchPriority='high'
  $('.scene').append(image)
}
function setScene(){
  if(library)return
  const scene=scenes[mix[0]]
  $('.scene').hidden=!scene
  const play=$('.play')
  play.hidden=!scene||reduced.matches
  if(!scene)return
  const image=$('.scene img')
  const stem=scene[Number(root.dataset.theme==='dark')]
  const file='/'+stem+(paused||reduced.matches?'-still':'')+'.svg'
  image.alt=scene[2]
  if(image.getAttribute('src')!==file)image.src=file
  play.title=paused?'Play scene':'Pause scene'
  play.setAttribute('aria-label',play.title)
  all('.play path').forEach((path,i)=>path.toggleAttribute('hidden',i!==Number(paused)))
}
if(!library)$('.play').onclick=()=>{
  paused=!paused
  save('pause',paused?'yes':'no')
  setScene()
}
function themeUI(){
  const dark=root.dataset.theme==='dark'
  for(const button of all('.theme')){
    button.setAttribute('aria-pressed',String(dark))
    button.title=dark?'Switch to light mode':'Switch to dark mode'
  }
  setScene()
}
for(const button of all('.theme'))button.onclick=()=>{
  const change=()=>{
    root.dataset.theme=root.dataset.theme==='dark'?'light':'dark'
    themeUI()
    save('theme',root.dataset.theme)
    syncURL(false,true)
  }
  if(reduced.matches||!document.startViewTransition)return change()
  const box=button.getBoundingClientRect()
  root.style.setProperty('--origin',(box.x+box.width/2)+'px '+(box.y+box.height/2)+'px')
  document.startViewTransition(change)
}
function followPreference(){
  applyTheme(new URLSearchParams(location.search))
  themeUI()
}
systemTheme.onchange=followPreference
window.addEventListener('pageshow',()=>{
  pages.value=portfolioReview.currentPath
  followPreference()
})
reduced.onchange=()=>{
  setScene()
  if(reduced.matches)document.getAnimations().forEach(a=>a.cancel())
}
const enterEase='cubic-bezier(.16,1,.3,1)'
const changeEase='cubic-bezier(.37,0,.18,1)'
function animate(el,direction=0){
  if(!el||reduced.matches||!el.animate)return
  el.animate([{opacity:.42,transform:direction?'translateX('+direction*Math.min(innerWidth*.04,28)+'px)':'translateY(16px)'},{opacity:1,transform:'none'}],
    {duration:500,easing:enterEase})
}
function carousel(section,slides,enabled){
  const turn=$(section+' .turn')
  turn.hidden=!enabled
  let current=0
  const track=slides[0].parentElement
  function move(delta){
    const from=delta?track.getBoundingClientRect().height:0
    track.getAnimations?.().forEach(animation=>animation.cancel())
    current=(current+delta+slides.length)%slides.length
    slides.forEach((s,i)=>s.hidden=enabled && current!==i)
    turn.querySelector('span').textContent=(current+1)+' / '+slides.length
    if(delta&&!reduced.matches&&track.animate){
      const to=track.getBoundingClientRect().height
      if(from!==to)track.animate([{height:from+'px',overflow:'clip'},{height:to+'px',overflow:'clip'}],
        {duration:420,easing:changeEase})
      animate(slides[current],delta)
    }
  }
  turn.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>move(i?1:-1))
  move(0)
}
function render(changed=-1){
  if(library){
    $('#main').dataset.heading=mix[6]
    $('#main').dataset.layout=mix[reader?8:7]
    $('#directory').dataset.layout=mix[9]
    return
  }
  active.forEach(i=>$('#'+sections[i][0]).dataset.layout=mix[i])
  const [hero,about,work,jobs,writing,contact]=mix
  setScene()
  all('[data-hero]').forEach(el=>el.hidden=el.dataset.hero!==hero)
  $('#bio').hidden=about!=='a' && about!=='e'
  $('#about').hidden=about==='a'
  for(const [j,name] of ['essay','principles','dispatch','profile'].entries())$('.'+name).hidden=about!==variants[j+1]
  all('#about .portrait').forEach(el=>el.hidden=hero==='b')
  if((changed===-1||changed===2)&&typeof showProjectPreviews==='function')showProjectPreviews(work)
  all('.case').forEach(el=>el.hidden=work!=='c')
  all('.work article:first-child :is(.context,.external)').forEach(el=>el.hidden=work!=='e')
  if(changed===-1 || changed===3)carousel('#experience',all('#experience li'),jobs==='b')
  if(changed===-1 || changed===4)carousel('#writing',all('.story'),writing==='c')
  $('.email').hidden=!'ade'.includes(contact)
  $('#contact form').hidden=contact!=='b'
  $('.social a:first-child').hidden=contact!=='c'
  $('.copyEmail').hidden=contact!=='e'
  $('.postmark').hidden=contact!=='d'
}
if(!library){
  $('.copyEmail').onclick=async event=>{
    const button=event.currentTarget
    try{
      await navigator.clipboard.writeText('mark@diderichsen.com')
      button.textContent='Email copied'
    }catch{button.textContent='Select the address above to copy'}
    setTimeout(()=>button.textContent='Copy email',2200)
  }
  $('#contact form').onsubmit=event=>{
    event.preventDefault()
    const data=new FormData(event.currentTarget)
    location.href='mailto:mark@diderichsen.com?subject='+encodeURIComponent(data.get('subject'))+'&body='+encodeURIComponent(data.get('message'))
  }
}
function target(i){
  if(i===1 && mix[i]==='a')return $('#bio')
  if(i===6)return $('.mast')||$('.reader h1')
  if(i===7)return $('.cards,.posts,#main>.prose,#main>.line')
  if(i===8)return $('.reader .prose')
  return $('#'+sections[i][0])
}
function showSection(i,scroll=true){
  active.forEach((index,j)=>select.options[j].textContent=choiceCode(index))
  select.selectedIndex=active.indexOf(i)
  $('#link').hidden=true
  const [,label,...names]=sections[i]
  choices.setAttribute('aria-label',label+' layout')
  choices.dataset.count=names.length
  Array.from(choices.children).forEach((b,j)=>{
    b.hidden=j>=names.length
    b.querySelector('span').textContent=names[j]||''
    b.setAttribute('aria-pressed',String(variants[j]===mix[i]))
  })
  if(scroll){
    const dest=target(i)
    dest.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
    animate(dest)
  }
}
active.forEach(i=>{
  if(library){
    const dest=target(i)
    if(dest&&!dest.id)dest.id=sections[i][0]
  }
  select.add(new Option(choiceCode(i),sections[i][1]))
})
for(const key of variants){
  const button=document.createElement('button')
  button.innerHTML='<b>'+key.toUpperCase()+'</b><span></span>'
  button.onclick=()=>{
    const i=selected()
    if(button.hidden)return
    mix=mix.slice(0,i)+key+mix.slice(i+1)
    save('mix',mix)
    render(i)
    showSection(i)
    syncURL(true)
    if(!reduced.matches)target(i).querySelectorAll('article,li,.story,.entry,.package,.index-links a,.social a,.profile>div').forEach((el,j)=>{
      if(j<6&&!el.hidden)el.animate([{opacity:.3,transform:'translateY(19px)'},{opacity:1,transform:'none'}],
        {duration:540,delay:50*j,easing:enterEase,fill:'backwards'})
    })
  }
  choices.append(button)
}
select.onchange=()=>showSection(selected())
$('#prev').onclick=()=>showSection(active[(select.selectedIndex+active.length-1)%active.length])
$('#next').onclick=()=>showSection(active[(select.selectedIndex+1)%active.length])
let loading=false
async function loadPages(){
  if(loading||pages.length>1)return
  loading=true
  try{
    await portfolioReview.populate(pages)
  }catch{ $('#mixer [role=status]').textContent='Page list unavailable. Reopen to retry.' }
  loading=false
}
pages.add(new Option(document.title,portfolioReview.currentPath))
function openPage(path){
  const url=mixURL(path)
  if(path==='/flight/'&&fly.value)url.searchParams.set('route',fly.value)
  if(!themeChoice(new URLSearchParams(location.search)))url.searchParams.delete('theme')
  url.searchParams.set('edit','1')
  location.assign(url)
}
pages.onchange=()=>openPage(pages.value)
$('#flight-page').onclick=()=>openPage('/flight/')
if(library){
  $('.flightbar label').textContent='16 · On home'
  fly.title='Paper flight on the homepage'
}
fly.onchange=()=>{
  root.dataset.fly=fly.value
  syncURL()
  if(library)openPage('/')
}
function edit(open,focus=true){
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-4
  if(open){
    $('aside').hidden=false
    root.classList.add('can-mix')
  }
  launch.hidden=open
  mixer.hidden=!open
  root.classList.toggle('editing',open)
  launch.setAttribute('aria-expanded',String(open))
  if(open){
    loadPages()
    const i=scrollY<30 ? active[0] : atEnd ? active.at(-1) : active.findLast(index=>target(index).getBoundingClientRect().top<=innerHeight*.32)
    showSection(i??active[0],false)
  }
  if(focus)(open?select:launch).focus({preventScroll:true})
}
launch.onclick=()=>{
  const linked=active.find(i=>'#'+sections[i][0]===location.hash)
  const top=linked!==undefined?target(linked).getBoundingClientRect().top:-1
  edit(true)
  if(top>=0 && top<innerHeight*.65)showSection(linked,false)
  syncURL()
}
$('#close').onclick=()=>{edit(false);syncURL()}
document.addEventListener('keydown',e=>{
  if(e.key==='Escape' && !mixer.hidden && !document.querySelector('dialog[open]'))$('#close').click()
})
$('#reset').onclick=()=>{
  flightChoice(new URLSearchParams())
  mix=defaults
  save('mix',mix)
  render()
  showSection(active[0])
  syncURL(true)
  $('#mixer [role=status]').textContent='Layouts reset. About uses E and all other sections use A.'
}
async function copySelection(button,includePicks){
  button.dataset.label ||= button.firstChild.textContent
  const url=mixURL()
  url.hash=target(selected()).id
  let text=url.href
  if(includePicks){
    url.searchParams.set('edit','1')
    const codes=sections.map((entry,i)=>choiceCode(i)+' — '+entry[2+variants.indexOf(mix[i])])
    const flight=fly.selectedOptions[0].textContent
    codes.push('16'+(fly.value?flight.replace(' · ',' · Paper flight — '):' · Paper flight — Off'))
    const pageName=pages.selectedOptions[0]?.textContent||document.title
    text=[pageName+' · '+root.dataset.theme,...codes,url.href].join('\n')
  }
  try{
    await navigator.clipboard.writeText(text)
    button.firstChild.textContent='Copied! '
    $('#mixer [role=status]').textContent=includePicks?'Picks copied':'Mix link copied'
    setTimeout(()=>button.firstChild.textContent=button.dataset.label,1700)
  }catch{
    const input=$('#link')
    input.hidden=false
    input.value=text
    input.select()
  }
}
$('#copy').onclick=()=>copySelection($('#copy'),false)
$('#picks').onclick=()=>copySelection($('#picks'),true)
themeUI()
render()
syncLinks(preferences)
root.classList.add('ready')
const startEditing=preferences.get('edit')==='1'
const compactFlight=startEditing&&!library&&fly.value&&matchMedia('(max-height:600px)').matches
edit(startEditing,startEditing&&!compactFlight)
if(compactFlight)edit(false,false)
function alignToLink(){
  const id=location.hash.slice(1)
  const index=id==='top'||id==='main'?active[0]:active.find(i=>sections[i][0]===id||(id&&target(i)?.id===id))
  if(!mixer.hidden && index!==undefined)showSection(index,false)
}
alignToLink()
window.addEventListener('hashchange',alignToLink)
window.addEventListener('popstate',()=>{
  const params=new URLSearchParams(location.search)
  flightChoice(params)
  syncLinks(params)
  const next=readMix(params)
  if(next!==mix){
    mix=next
    render()
  }
  followPreference()
  $('#link').hidden=true
  edit(params.get('edit')==='1',false)
  alignToLink()
})
if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(entries=>{
    for(const {target,isIntersecting} of entries){
      if(!isIntersecting)continue
      target.classList.add('arrive')
      observer.unobserve(target)
    }
  })
  all('.work article,#experience li,.story,footer,section:not(#journey,#type,#explore) h2,.essay,.dispatch,.profile,.principles details,.entry,.package,.prose h2,.prose h3,.step,.gallery a,.next,#main>.line,.reader .panorama,.more,.related,.index-links a').forEach(el=>observer.observe(el))
}
// Keep the illustration attached to its card while the pointer moves.
for(const plate of all('.plate')){
  plate.onpointermove=event=>{
    if(reduced.matches||event.pointerType!=='mouse')return
    const box=plate.getBoundingClientRect()
    plate.style.setProperty('--pitch',(0.5-(event.clientY-box.top)/box.height)*10+'deg')
    plate.style.setProperty('--yaw',((event.clientX-box.left)/box.width-0.5)*12+'deg')
  }
  plate.onpointerleave=()=>{
    plate.style.removeProperty('--pitch')
    plate.style.removeProperty('--yaw')
  }
}

// Keep native summary semantics and ease both directions, including reversals.
for(const details of all('.principles details,details.step')){
  const summary=details.querySelector('summary')
  let tween,closing=false
  summary.addEventListener('click',event=>{
    if(reduced.matches||!details.animate)return
    event.preventDefault()
    const from=details.getBoundingClientRect().height
    const expand=!details.open||closing
    tween?.cancel()
    details.open=expand
    const to=details.getBoundingClientRect().height
    details.open=true
    closing=!expand
    tween=details.animate([{height:from+'px',overflow:'clip'},{height:to+'px',overflow:'clip'}],
      {duration:expand?440:320,easing:changeEase})
    const current=tween
    tween.onfinish=tween.oncancel=()=>{
      if(current!==tween)return
      details.open=expand
      closing=false
    }
  })
}
