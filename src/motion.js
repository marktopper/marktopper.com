const $ = selector => document.querySelector(selector)
const all = selector => [...document.querySelectorAll(selector)]
const library = document.body.classList.contains('library')
const reader = $('.reader')
const classicArchive=$('#main').dataset.classic
const archiveSections=[6,reader?8:7]
// Preserve the original section numbers and letter positions in shared links.
// The final mix letter controls header 17. Section 16 is retired.
const {defaults,defaultHeader,caseDefaults,airportBackground,projectStyles,headerPositions}=portfolioReview
const projectList=$('[data-project-list]')
const projectDirectory=$('.project-directory')
const sections=portfolioReview.sections.slice()
if(projectList&&!projectDirectory)sections[7]=[...sections[7],...projectStyles]
const mixPreference='mix.17b'
const fixed=i=>sections[i].length===3
function normalizeMix(value){
  if(!validMix(value))return
  // Seven-letter links predate the archive, gallery and header controls.
  if(value.length===7)return defaults
  return Array.from(defaults,(key,i)=>(fixed(i)||(!portfolioReview.inLibrary&&i===9))?key:value[i]||key).join('')
}
function readMix(params){
  // Explicit previews can still show earlier headers. Local experiments must not override 17B.
  const shared=normalizeMix(params.get('mix'))
  if(shared)return shared
  if(portfolioReview.inLibrary)return defaults
  const stored=normalizeMix(saved(mixPreference)) || normalizeMix(saved('mix')) || defaults
  return stored.slice(0,15)+defaults[15]
}
let mix=readMix(preferences)
// Keep the original mix encoding stable, even when a project reuses home section numbers.
const projectPage=$('[data-project-sections]')
const preserveAnchor=classicArchive||(projectPage&&!portfolioReview.inLibrary)
const projectCode=projectPage?.dataset.projectSections||'P03'
const projectIndices=[17,18,19,20,21,22].filter(i=>projectPage&&target(i))
const defaultLogo='w'
const logoPath=key=>key==='k'?'/mark.svg':'/logos/'+key+'.webp'
const header=$('#top')
const positionChoice=$('#header-position')
headerPositions.forEach(([key,name,hint],i)=>{
  const option=new Option('HP'+(i+1)+' · '+name,key)
  option.title=hint
  positionChoice.add(option)
})
let logo,projectMix,fall,cphbg
function readExtras(params){
  positionChoice.value=portfolioReview.inLibrary&&validHeader(params.get('header'))?params.get('header'):defaultHeader
  cphbg=portfolioReview.inLibrary&&validCphBg(params.get('cphbg'))?params.get('cphbg'):airportBackground
  const requested=params.get('fall')
  fall=portfolioReview.inLibrary ? (requested==='0'||validFall(requested)?requested:'1')
    : [requested,saved('fall')].find(validFall)||'1'
  logo=validLogo(params.get('logo'))?params.get('logo'):defaultLogo
  // The optional sixth letter is the film. Five-letter links retain the original cut.
  const value=portfolioReview.inLibrary&&validCase(params.get('case'))?params.get('case'):caseDefaults
  projectMix=value[0]+'a'+value[2]+'ba'+value.slice(5)
}
readExtras(preferences)
function picked(i){
  // Project-only styles travel in shared links but do not style other archives.
  if(i===7&&!projectList&&mix[i]>'e')return defaults[i]
  if(i===22)return projectMix[5]||'a'
  return i===16?logo:i>=17?projectMix[i-17]:mix[i]
}
const mixer = $('#mixer')
const launch = $('.launch')
const select = $('#sections')
const pages = $('#pages')
if(!portfolioReview.inLibrary){
  $('.position-bar').hidden=true
  launch.lastChild.textContent=' Review pages'
  $('aside').setAttribute('aria-label','Page review')
}
const sectionLabel=i=>sections[i][1]
function choiceCode(i){
  const number=portfolioReview.sectionNumber(i)
  return number+picked(i).toUpperCase()+' · '+sectionLabel(i)
}
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const variants = logoKeys
const choices = $('.choices')
const orbit=$('#apps')
// The artwork can be chosen independently of 12A–F.
const airportRole=$('#role[data-cph-bg]')
const backgroundBar=document.createElement('div')
const backgroundChoice=document.createElement('select')
if(airportRole&&portfolioReview.inLibrary){
  backgroundBar.className='background-picker'
  backgroundBar.hidden=true
  backgroundBar.innerHTML='<label for="airport-bg">Background</label><button aria-label="Previous background">←</button>'
  backgroundChoice.id='airport-bg'
  portfolioReview.airportBackgrounds.forEach((name,i)=>{
    const id=String(i).padStart(2,'0')
    backgroundChoice.add(new Option('BG'+id+' · '+name,id))
  })
  const next=document.createElement('button')
  next.textContent='→'
  next.setAttribute('aria-label','Next background')
  backgroundBar.append(backgroundChoice,next)
  choices.after(backgroundBar)
  function changeBackground(step){
    const count=backgroundChoice.length
    backgroundChoice.selectedIndex=(backgroundChoice.selectedIndex+step+count)%count
    cphbg=backgroundChoice.value
    renderBackground()
    showSection(17,false)
    syncURL()
    history.replaceState(null,'','#role')
    const bounds=airportRole.getBoundingClientRect()
    if(bounds.top<0||bounds.bottom>mixer.getBoundingClientRect().top+1||bounds.bottom<innerHeight*.25)
      airportRole.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
    $('#mixer [role=status]').textContent=backgroundChoice.selectedOptions[0].text
  }
  backgroundBar.querySelector('button').onclick=()=>changeBackground(-1)
  next.onclick=()=>changeBackground(1)
  backgroundChoice.onchange=()=>changeBackground(0)
}
function renderBackground(){
  if(!airportRole)return
  backgroundChoice.value=cphbg
  if(airportRole.dataset.cphBg===cphbg)return
  const image=airportRole.querySelector('img')
  airportRole.dataset.cphBg=cphbg
  image.src=cphbg==='00'?'/panoramas/copenhagen-airport.webp':'/showcase/cph/backgrounds/'+cphbg+'.webp'
}
const effects=document.createElement('div')
if(orbit){
  effects.className='orbit-effects'
  effects.setAttribute('role','group')
  effects.setAttribute('aria-label','13A · Falling effects')
  portfolioReview.orbitEffects.forEach(([name,hint],i)=>{
    const button=document.createElement('button')
    const key=String(i+1)
    button.innerHTML='<b>13A'+key+'</b><span>'+name+'</span>'
    button.title=hint
    button.onclick=()=>{
      fall=key
      save('fall',fall)
      renderOrbit()
      syncURL()
      history.replaceState(null,'','#apps')
      orbit.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
    }
    effects.append(button)
  })
  choices.after(effects)
}
function renderOrbit(){
  if(orbit.dataset.layout!==mix[12])orbit.dataset.layout=mix[12]
  if(orbit.dataset.fall!==fall)orbit.dataset.fall=fall
  effects.hidden=mix[12]!=='a'
  Array.from(effects.children).forEach((button,i)=>button.setAttribute('aria-pressed',String(fall===String(i+1))))
}
// Public pages keep numbered review links. Layout choices live in standalone examples.
const active=!portfolioReview.inLibrary?[]
  :projectPage?[22,17,19,9].filter(i=>target(i))
  :library?[...archiveSections,9].filter(i=>target(i)):orbit?[12]:[]
const hasVariations=active.length>0
const initial=active[0]
const jump=$('#jump-section')
if(active.length<=1){
  select.hidden=$('#prev').hidden=$('#next').hidden=true
  jump.hidden=!hasVariations
  choices.hidden=!hasVariations
  jump.onclick=()=>{
    showSection(initial)
    if(preserveAnchor)history.replaceState(null,'','#'+target(initial).id)
  }
}
const selected=()=>active[select.selectedIndex]
function save(key,value) {
  if(portfolioReview.inLibrary)return
  try { localStorage.setItem('mt27.'+key,value) } catch { /* The URL still carries the mix. */ }
}
function mixURL(path=location.href){
  const url = new URL(path,location.origin)
  // Strip retired homepage options from newly shared links.
  url.searchParams.delete('fly')
  url.searchParams.delete('flyer')
  url.searchParams.set('mix',mix)
  url.searchParams.set('header',positionChoice.value)
  url.searchParams.set('logo',logo)
  url.searchParams.set('case',projectMix)
  if(airportRole)url.searchParams.set('cphbg',cphbg)
  else url.searchParams.delete('cphbg')
  if(validFall(fall))url.searchParams.set('fall',fall)
  else url.searchParams.delete('fall')
  url.searchParams.delete('brief')
  url.searchParams.set('theme',root.dataset.theme)
  if(url.searchParams.get('edit')!=='0')url.searchParams.delete('edit')
  return url
}
const internalLinks=all('a[href^="/"]').filter(link=>{
  if(link.origin!==location.origin||link.pathname==='/components/')return false
  return link.pathname.endsWith('/')||link.pathname.startsWith('/components/examples/')
})
function syncLinks(params){
  for(const link of internalLinks){
    const query=new URLSearchParams(link.search)
    previewQuery(query,params)
    if(!portfolioReview.inLibrary){
      if(query.has('case'))query.set('case',caseDefaults)
      if(query.has('cphbg'))query.set('cphbg',airportBackground)
    }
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
const scene=['studio','studio-night','A smiling desktop computer, plant and steaming coffee.']
if($('.scene')){
  const image=new Image(880,560)
  image.fetchPriority='high'
  $('.scene').append(image)
}
function setScene(){
  if(!$('.scene'))return
  const play=$('.play')
  play.hidden=reduced.matches
  const image=$('.scene img')
  const stem=scene[Number(root.dataset.theme==='dark')]
  const file='/'+stem+(paused||reduced.matches?'-still':'')+'.svg'
  image.alt=scene[2]
  if(image.getAttribute('src')!==file)image.src=file
  play.title=paused?'Play scene':'Pause scene'
  play.setAttribute('aria-label',play.title)
  all('.play path').forEach((path,i)=>path.toggleAttribute('hidden',i!==Number(paused)))
}
if($('.play'))$('.play').onclick=()=>{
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
let themeTransition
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
  // A class also works in engines that support transitions without named types.
  root.classList.add('changing-theme')
  const transition=document.startViewTransition(change)
  themeTransition=transition
  const clear=()=>{
    if(transition!==themeTransition)return
    root.classList.remove('changing-theme')
    themeTransition=null
  }
  transition.finished.then(clear,clear)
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
// Keep a fast sequence of picker changes from replaying stale entrances.
let previewQueue=[]
function previewEntry(el,delay=0){
  if(el.hidden||reduced.matches||!el.animate||!window.onPortfolioEntry)return
  previewQueue.push(window.onPortfolioEntry(el,()=>{
    if(el.matches('.arrive,.revealed')&&el.getAnimations().length)return
    el.animate([{opacity:.42,transform:'translateY(16px)'},{opacity:1,transform:'none'}],
      {id:'layout-preview',duration:500,easing:enterEase,fill:'backwards'})
  },()=>delay))
}
// Sticky positioning preserves the space above the hero when switching modes.
const headerNav=header.querySelector('nav')
const topLinks=all('a[href="#top"]')
let lastScroll=0
function sizeHeader(){
  if(positionChoice.value==='current')return
  root.style.setProperty('--header-height',header.offsetHeight+'px')
  header.style.setProperty('--bar-width',root.clientWidth+'px')
  header.style.setProperty('--row-offset',Math.max(0,headerNav.offsetTop-7)+'px')
}
function onHeaderScroll(){
  const y=Math.max(0,scrollY)
  const past=y>header.offsetHeight
  const mode=positionChoice.value
  header.classList.toggle('scrolled',y>2)
  header.classList.toggle('compact',mode==='floating'&&past)
  if(mode==='fixed'){
    // A little travel in either direction filters trackpad jitter.
    const short=header.classList.contains('condensed')
    if(!past||(!short&&y-lastScroll>=24)||(short&&lastScroll-y>=24)){
      header.classList.toggle('condensed',past&&!short)
      lastScroll=y
    }else lastScroll=short?Math.max(y,lastScroll):Math.min(y,lastScroll)
    return
  }
  if(positionChoice.value!=='reveal')return
  if(!past||Math.abs(y-lastScroll)>10){
    header.classList.toggle('retracted',past&&y>lastScroll)
    lastScroll=y
  }
}
function applyHeaderPosition(){
  if(root.dataset.header===positionChoice.value){
    sizeHeader()
    return
  }
  const pinned=positionChoice.value!=='current'
  root.dataset.header=positionChoice.value
  header.classList.toggle('pinned',pinned)
  header.classList.remove('retracted','scrolled','compact','condensed')
  // An empty fragment targets the document start even when #top is already in view.
  for(const link of topLinks)link.setAttribute('href',pinned?'#':'#top')
  window.removeEventListener('scroll',onHeaderScroll)
  if(!pinned)return
  sizeHeader()
  lastScroll=0
  onHeaderScroll()
  window.addEventListener('scroll',onHeaderScroll,{passive:true})
}
const headerSize=new ResizeObserver(sizeHeader)
headerSize.observe(header)
headerSize.observe(headerNav)
headerSize.observe(root)
positionChoice.onchange=()=>{
  applyHeaderPosition()
  syncURL()
  $('#mixer [role=status]').textContent=positionChoice.selectedOptions[0].title
}
function render(replayFilm=false){
  renderBackground()
  header.dataset.layout=mix[15]
  const brand=$('#logo img')
  brand.setAttribute('src',logoPath(logo))
  brand.toggleAttribute('data-logo',logo!=='k')
  brand.toggleAttribute('data-wordmark',logoGroups.names.includes(logo))
  applyHeaderPosition()
  for(const i of projectIndices){
    if(i===22)target(i).selectCut?.(picked(i),replayFilm)
    else if((i===17||i===19)&&target(i).dataset.layout!==picked(i))target(i).dataset.layout=picked(i)
  }
  if(library){
    const settled=projectPage||projectDirectory||classicArchive
    $('#main').dataset.heading=settled?'a':mix[6]
    $('#main').dataset.layout=settled?'a':picked(reader?8:7)
    if(projectList)projectList.showLayout?.(picked(7))
    const footer=$('#directory')
    if(footer&&footer.dataset.layout!==mix[9]){
      footer.dataset.layout=mix[9]
      // Keep reading and keyboard order aligned with the signature's position.
      const signature=footer.querySelector('.brand')
      if(mix[9]==='g')footer.append(signature)
      else if(mix[9]==='h')footer.querySelector('.post-contact').after(signature)
      else if(footer.firstElementChild!==signature)footer.prepend(signature)
    }
    return
  }
  if(orbit)renderOrbit()
  setScene()
}
function target(i){
  if(i===18)return $('.cph-tour')
  if(i===6)return $('.mast')||$('.reader h1')
  if(i===7)return $('.cards,.posts,#main>.prose,#main>.line')
  if(i===8)return $('.reader .prose')
  return $('#'+sections[i][0])
}
function showSection(i,scroll=true){
  if(!hasVariations)return
  active.forEach((index,j)=>select.options[j].textContent=choiceCode(index))
  select.selectedIndex=active.indexOf(i)
  $('#link').hidden=true
  const label=sectionLabel(i)
  const names=sections[i].slice(2)
  choices.setAttribute('aria-label',label+' layout')
  jump.textContent=choiceCode(i)+' ↗'
  choices.dataset.count=names.length
  Array.from(choices.children).forEach((b,j)=>{
    b.hidden=j>=names.length
    b.querySelector('span').textContent=names[j]||''
    b.setAttribute('aria-pressed',String(variants[j]===picked(i)))
  })
  backgroundBar.hidden=i!==17
  mixer.classList.toggle('engineering-preview',i===17&&!!airportRole)
  mixer.classList.toggle('film-preview',i===22)
  mixer.classList.toggle('systems-preview',i===19)
  if(i===17&&!mixer.hidden&&airportRole){
    // Show the page selector too when all Engineering controls fit.
    const bottom=backgroundBar.offsetTop+backgroundBar.offsetHeight
    mixer.scrollTop=bottom>mixer.clientHeight?$('.bar').offsetTop-6:0
  }
  if((i===19||i===22)&&!mixer.hidden&&mixer.scrollHeight>mixer.clientHeight){
    // Leave the layout buttons in view. Page and header controls remain scrollable.
    mixer.scrollTop=$('.bar').offsetTop-6
  }
  // Keep the animated row above the floating mixer on short review screens.
  if(i===17&&!mixer.hidden){
    const role=target(i)
    const gap=parseFloat(getComputedStyle(root).scrollPaddingTop)||0
    const room=mixer.getBoundingClientRect().top-gap
    // Notes places the art above the copy on phones. Align that image first.
    const imageFirst=role.dataset.layout==='c'&&role.clientWidth<=690
    role.style.scrollMarginTop=imageFirst?'0px':Math.min(0,room-role.offsetHeight)+'px'
  }
  previewQueue.forEach(cancel=>cancel())
  previewQueue=[]
  if(scroll){
    const dest=target(i)
    dest.scrollIntoView({block:'start',behavior:reduced.matches?'instant':'smooth'})
    // A long archive can exceed the viewport many times over.
    previewEntry(dest.matches('.posts,.cards,.prose')?dest.firstElementChild||dest:dest)
  }
}
// Preserve old #heading, #catalog and #reading links after a page is settled.
if(library)for(const i of classicArchive?[...archiveSections,...active]:active){
  const dest=target(i)
  if(dest&&!dest.id)dest.id=sections[i][0]
}
active.forEach(i=>{
  select.add(new Option(choiceCode(i),sections[i][1]))
})
const buttonCount=Math.max(0,...active.map(i=>sections[i].length-2))
for(const key of variants.slice(0,buttonCount)){
  const button=document.createElement('button')
  button.innerHTML='<b>'+key.toUpperCase()+'</b><span></span>'
  button.onclick=()=>{
    const i=selected()
    if(button.hidden)return
    if(i>=17){
      projectMix=projectMix.slice(0,i-17)+key+projectMix.slice(i-16)
    }else{
      mix=mix.slice(0,i)+key+mix.slice(i+1)
      save(mixPreference,mix)
    }
    render(i===22)
    showSection(i)
    syncURL(true)
    if(i===9||i>=17)history.replaceState(null,'','#'+target(i).id)
    if(!reduced.matches)target(i).querySelectorAll('article,li,.story,.entry,.package,.social a,.profile>div').forEach((el,j)=>{
      if(j<6)previewEntry(el,50*j)
    })
  }
  choices.append(button)
}
select.onchange=()=>showSection(selected())
$('#prev').onclick=()=>showSection(active[(select.selectedIndex+active.length-1)%active.length])
$('#next').onclick=()=>showSection(active[(select.selectedIndex+1)%active.length])
let loading=false
async function loadPages(){
  if(portfolioReview.inLibrary||loading||pages.length>1)return
  loading=true
  try{
    await portfolioReview.populate(pages)
    if($('.profile-hero'))pages.add(new Option('P01 01J · Profile in motion',portfolioReview.currentPath,true,true))
  }catch{ $('#mixer [role=status]').textContent='Page list unavailable. Reopen to retry.' }
  loading=false
}
pages.add(new Option(document.title,portfolioReview.currentPath))
function openPage(path){
  const url=mixURL(path)
  if(!themeChoice(new URLSearchParams(location.search)))url.searchParams.delete('theme')
  url.searchParams.set('edit','1')
  location.assign(url)
}
if(portfolioReview.inLibrary)$('.pagebar').hidden=true
else pages.onchange=()=>openPage(pages.value)
function edit(open,focus=true){
  const atEnd=scrollY+innerHeight>=document.documentElement.scrollHeight-4
  launch.hidden=open
  mixer.hidden=!open
  if(!open&&projectPage)target(17)?.style.removeProperty('scroll-margin-top')
  root.classList.toggle('editing',open)
  launch.setAttribute('aria-expanded',String(open))
  if(open){
    if(focus)mixer.scrollTop=0
    loadPages()
    const i=scrollY<30 ? initial : atEnd ? active.at(-1) : active.findLast(index=>target(index).getBoundingClientRect().top<=innerHeight*.32)
    showSection(i??initial,false)
  }
  const control=hasVariations?(select.hidden?jump:select):$('#close')
  if(focus)(open?control:launch).focus({preventScroll:true})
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
  mix=defaults
  positionChoice.value=defaultHeader
  logo=defaultLogo
  projectMix=caseDefaults
  cphbg=airportBackground
  fall='1'
  save('fall',fall)
  save(mixPreference,mix)
  render()
  showSection(initial)
  syncURL(true)
  $('#mixer [role=status]').textContent='Layouts reset.'
}
// Other pages export the full set of picks. On a project, report its mounted variants.
function projectGroup(number,label,variants){
  const shown=variants.filter(([,selector])=>!projectPage||$(selector))
  if(!shown.length)return ''
  return shown.map(([letter])=>projectCode+' '+number+letter).join(' + ')+
    ' · '+label+' — '+shown.map(([,,name])=>name).join(', ')
}
async function copySelection(button,includePicks){
  button.dataset.label ||= button.firstChild.textContent
  const url=mixURL()
  // A settled page can open on a section that no longer has mixer controls.
  const linked=document.getElementById(url.hash.slice(1))
  if(hasVariations&&!(preserveAnchor&&linked))url.hash=target(selected()).id
  else if(!linked)url.hash=''
  url.searchParams.set('edit',includePicks?'1':'0')
  let text=url.href
  if(includePicks){
    const nameHero=$('.profile-hero')
    const codes=sections.map((entry,i)=>{
      if(nameHero&&i===0)return 'P01 01J · Introduction + About — Profile in motion'
      if(nameHero&&(i===1||i===10))return ''
      if(i===12&&!orbit)return ''
      if(i===12&&picked(i)==='a'&&validFall(fall))return 'P01 13A'+fall+' · Orbit — '+portfolioReview.orbitEffects[Number(fall)-1][0]
      if(i===18)return projectGroup('13',entry[1],[
        ['A','#screens',entry[2]],['B','#screens-b',entry[3]],['C','#screens-c',entry[4]]
      ])
      if(projectCode!=='P03'&&i>=6&&i<=8)return ''
      if(classicArchive&&i>=6&&i<=8){
        if(!archiveSections.includes(i))return ''
        return classicArchive+' '+portfolioReview.sectionNumber(i)+'A · '+entry[1]+' — '+entry[2]
      }
      if(projectDirectory&&(i===6||i===7))return ''
      if(projectList&&i===7&&mix[i]>'e')return 'P04 08'+mix[i].toUpperCase()+' · Collection — '+projectStyles[variants.indexOf(mix[i])-5]
      if(i===8)return '09'+mix[i].toUpperCase()+' · Reading — '+entry[2+variants.indexOf(mix[i])]
      const prefix=i>=17?projectCode+' ':i<6||i>=10&&i<15?'P01 ':''
      return prefix+choiceCode(i)+' — '+entry[fixed(i)?2:2+variants.indexOf(picked(i))]
    }).filter((_,i)=>!projectPage||i<17||projectIndices.includes(i))
    if(projectDirectory||!portfolioReview.inLibrary){
      codes.push('P04 07A · Heading — Classic','P04 08J + P04 08A · Collection — Mosaic + Classic')
    }
    if(airportRole||!projectPage)codes.push('P03 BG'+cphbg+' · Engineering background — '+portfolioReview.airportBackgrounds[Number(cphbg)])
    if(!projectPage||$('.cph-hero'))codes.push(projectCode+' 07A · Heading — Classic')
    const story=projectGroup('09','Project story',[['E','.brief-files','Files']])
    if(story)codes.push(story)
    if(projectPage&&$('.brief-details'))codes.push(projectCode+' 21A · Disclosure — Technical details')
    codes.push(positionChoice.selectedOptions[0].text.replace(' · ',' · Header position — '))
    const pageName=pages.selectedOptions[0]?.textContent||document.title
    text=[pageName+' · '+root.dataset.theme,...codes.filter(Boolean),url.href].join('\n')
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
function restoreSelector(params,initialLoad=false){
  // Keep the launcher available after collapsing review and following a hash link.
  const available=(params.get('edit')??preferences.get('edit'))==='1'
  $('aside').hidden=!available
  root.classList.toggle('can-mix',available)
  const open=available&&params.get('edit')==='1'
  edit(open,open&&initialLoad&&!portfolioReview.inLibrary)
}
restoreSelector(preferences,true)
function alignToLink(){
  const id=location.hash.slice(1)
  for(const link of all('#top nav a')){
    const section=link.pathname===location.pathname&&link.hash&&link.hash===location.hash
    const archive=!link.hash&&location.pathname.startsWith(link.pathname)
    if(section||archive)link.setAttribute('aria-current',!section&&link.pathname===location.pathname?'page':'location')
    else link.removeAttribute('aria-current')
  }
  const index=id==='top'||id==='main'?initial:active.find(i=>sections[i][0]===id||(id&&target(i)?.id===id))
  if(!mixer.hidden && index!==undefined)showSection(index,false)
}
alignToLink()
window.addEventListener('hashchange',alignToLink)
window.addEventListener('popstate',()=>{
  const params=new URLSearchParams(location.search)
  syncLinks(params)
  mix=readMix(params)
  readExtras(params)
  render()
  followPreference()
  $('#link').hidden=true
  restoreSelector(params)
  alignToLink()
})
// Keep native summary semantics and ease both directions, including reversals.
for(const details of all('details.step')){
  const summary=details.querySelector('summary')
  // A note gets one entrance. Reopening its disclosure must not replay it offscreen.
  details.addEventListener('toggle',()=>{
    if(!details.open)details.querySelectorAll('p.revealed').forEach(note=>note.classList.remove('revealed'))
  })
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
