// Shared page numbers and layout choices.
const portfolioReview=(()=>{
  const pinned=['/','/projects/copenhagen-airport/']
  const currentPath=location.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/')
  const number=i=>String(i+1).padStart(2,'0')
  const sectionNumber=i=>['17','18','12','13','15','11','05','20'][i-15]||number(i)
  async function populate(select){
    const entries=await (await fetch('/pages.json')).json()
    const labels=new Map(entries.map(([path,title,code])=>[path,code+' · '+title]))
    const groups=new Map([['Portfolio',new Set(pinned)]])
    for(const [path] of entries){
      const parts=path.split('/').filter(Boolean)
      const group=parts.length<2||pinned.includes(path)?'Portfolio':parts[0]
      if(!groups.has(group))groups.set(group,new Set())
      groups.get(group).add(path)
    }
    const lists=[]
    for(const [group,paths] of groups){
      const list=document.createElement('optgroup')
      list.label=group[0].toUpperCase()+group.slice(1)
      for(const path of paths){
        list.append(new Option(labels.get(path),path))
      }
      lists.push(list)
    }
    select.replaceChildren(...lists)
    select.value=currentPath
  }
  // The mixer and component library use the same style names and URL positions.
  const sections = [
    ['intro','Introduction','Studio'],
    ['about','About','Profile'],
    ['work','Projects','Grid'],
    ['experience','Experience','Rows'],
    ['writing','Writing','Sketch'],
    ['contact','Contact','Postcard'],
    ['heading','Heading','Classic','Serif','Center','Inset','Compact'],
    ['catalog','Collection','Classic','Compact','Serif','Panels','Wide'],
    ['reading','Reading','Classic','Book','Narrow','Paper','Large'],
    ['directory','Footer','Classic','Columns','Center','Panel','Index','Harbour','Colophon','Postcard','Ledger','Orbit'],
    ['journey','Journey','Orbit'],
    ['source','Open source','Alpine'],
    ['apps','App screens','Orbit','Dawn','Stack','Stage','Split','Laptop','Studio','Layers'],
    ['type','Lettering','Alpine'],
    ['explore','Explorer','Orbit'],
    ['top','Header','Classic','Capsule','Index','Ribbon','Masthead'],
    ['logo','Logo','Ligature','Fold','Pixel','Loop','Stamp','Cursor','Signature','Peak','Serif','Orbit','Original',
      'Swiss','Editorial','Autograph','Terminal','Groove','Sprint','Pen','Pixel','Contrast','Poster',
      'Rook','Kiln','Beacon','Hare','Keys','Sprout','Spool','Scout','Dock','Tide'],
    ['role','Engineering','Badges','Board','Notes','Drift','Drop','Flip'],
    ['screens','App tour','Fan','Stage','Strip'],
    ['systems','Systems','Orbit','Grid','Rail','Dial','Radar','Pulse'],
    ['journey','Journey','Poster','Pass','Steps'],
    ['articles','Related articles','Sketch','Cards','Index'],
    ['film','Product film','Inline','Board','Route','Ticket','Radar','Poster','Window','Strip','Runway','Signs','Studio']
  ]
  // P04 extends the five shared collection layouts without renumbering them.
  const projectStyles=['Tilt','Trio','Zigzag','Index','Mosaic','Posters','Pairs','Journal','Icons','Cinema']
  // The number is the persistent background ID. Keep the original panorama at 00.
  const airportBackgrounds=[
    'Original','Blue hour','Terminal light','Turbofan','Window seat','Flight details','Live Activities',
    'Shop and dine','Parking P5','Split-flap','Boarding pass','Radar sweep','Gate A20','Øresund map',
    'Baggage tag','Sunset jet','Control tower','Runway 22L','API network','Airport clock','Night routes'
  ]
  const orbitEffects=[
    ['Snow','Watch soft flakes drift past the phones at different depths.'],
    ['Confetti','Watch the little paper strips tumble as they descend.'],
    ['Icons','Look for the tiny app icons rocking from side to side.'],
    ['Stars','Watch four-point stars brighten and fade on the way down.'],
    ['Meteors','Follow the diagonal trails of light toward the globe.']
  ]
  // Header position is independent of the selected 17B design.
  const headerPositions=[
    ['current','Current','Scroll down to let the entire header leave the screen.'],
    ['fixed','Fixed','Scroll down for a shorter fixed bar. Scroll up a little to expand it.'],
    ['reveal','Scroll up','Scroll down to hide the header, then scroll up to bring it back.'],
    ['floating','Floating','Scroll to float the logo, navigation, theme and contact controls together.']
  ]
  const defaults='fegaddaaaaaaaaab'
  const caseDefaults='daaba'
  const airportBackground='08'
  const inLibrary=location.pathname.startsWith('/components/examples/')||window.frameElement?.hasAttribute('data-component-preview')
  const showLibrary=location.hostname.toLowerCase().replace(/\.$/,'')!=='marktopper.com'
  // Explicit review links also power the isolated M08 mixer demo.
  function showSelector(params){
    const edit=params.get('edit')
    return edit==='1'||(showLibrary&&!inLibrary&&edit!=='0')
  }
  if(showLibrary&&!inLibrary){
    for(const slot of document.querySelectorAll('#contact .base,#directory .more,.pagebar,footer .links')){
      const link=document.createElement('a')
      link.href='/components/'
      link.textContent=slot.matches('.pagebar')?'Library':'Components'
      link.dataset.componentLibrary=''
      if(slot.matches('.pagebar'))slot.append(link)
      else slot.lastElementChild.before(link)
    }
  }
  return {populate,number,sectionNumber,currentPath,orbitEffects,airportBackgrounds,headerPositions,sections,projectStyles,defaults,caseDefaults,airportBackground,inLibrary,showLibrary,showSelector}
})()
