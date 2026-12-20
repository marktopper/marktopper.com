// Each entry opens an actual portfolio page. Keep references stable across reorders.
function componentCatalog({sections,defaults,caseDefaults,routes,flyers,number,sectionNumber}){
  const entries=[]
  const airport='/projects/copenhagen-airport/'
  const post='/blog/redis-laravel-locking/'
  const flight='/flight/'
  const key=i=>i<26?String.fromCharCode(97+i):'a'+key(i-26)
  const replace=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1)
  function add(group,code,name,style,path,target,hint,params={}){
    entries.push({group,code,name,style,path,target,hint,params})
  }
  function variants(i,group,prefix,path,hint,context,target){
    const [id,name,...styles]=sections[i]
    styles.forEach((style,j)=>{
      const letter=styles.length===1?defaults[i]:key(j)
      const code=prefix+sectionNumber(i)+letter.toUpperCase()
      add(group,code,context||name,style,path,target||'#'+id,hint,{mix:replace(defaults,i,letter)})
    })
  }
  const homeHints={
    intro:'Animated desktop illustration with a still version and a pause button.',
    about:'Portrait, short biography and external profile links.',
    source:'Hover or tap “open source” to reveal the year. Explore the technology badges.',
    work:'Hover over a card or focus it and use the arrow keys to pan its screenshot.',
    apps:'Select a device or choose Browse to inspect the original screenshots.',
    experience:'Scroll through the staggered company marks, roles and dates.',
    explore:'Watch the tiles form a ring. Hover to pause or use the playback controls.',
    journey:'Move across the word “motion” or press it to replay the lettering.',
    writing:'Illustrated links with dates and a link to the full writing archive.',
    type:'Replay, pause or skip the kinetic typography sequence.',
    contact:'Postmark, email link, social profiles and back-to-top navigation.'
  }
  for(const [id,hint] of Object.entries(homeHints)){
    variants(sections.findIndex(s=>s[0]===id),'Home','P01 ','/',hint)
  }

  const cph='Copenhagen Airport'
  add(cph,'P03 20A','Product film','Inline',airport,'.reel-hero','Play, pause or scrub the 18-second product film.')
  add(cph,'P03 07A','Heading','Classic',airport,'.cph-hero','The product hero opens the film in a full-screen player.')
  function project(i,hint){
    const [id,name,...styles]=sections[i]
    styles.forEach((style,j)=>{
      const letter=key(j)
      // These renderers only ship the selected versions.
      if((id==='journey'||id==='articles')&&letter!==caseDefaults[i-17])return
      const target='#'+id+(id==='screens'&&j?'-'+letter:'')
      add(cph,'P03 '+sectionNumber(i)+letter.toUpperCase(),name,style,airport,target,hint,
        {case:replace(caseDefaults,i-17,letter)})
    })
  }
  project(17,'Engineering summary, artwork and responsibility badges. Replay to compare entrances.')
  project(18,'Swipe between app screens, use the arrows or open an original screenshot.')
  project(19,'Choose a topic. Orbit, Dial, Radar and Pulse also cycle while in view.')
  project(20,'An illustrated boarding pass connects the stages of a journey.')
  add(cph,'P03 09A','Project story','Board',airport,'#reading','Switch between flight events to update the split-flap time.')
  add(cph,'P03 09E','Project story','Files',airport,'#reading-e','Step through the stack of engineering notes.')
  add(cph,'P03 21A','Disclosure','Technical details',airport,'.brief-details','Expand the technical notes and milestones.')
  project(21,'Illustrated links to related articles.')

  const paper='Paper Flight'
  routes.forEach((route,i)=>add(paper,'P02 16'+key(i).toUpperCase(),'Flight path',route[0].toUpperCase()+route.slice(1),
    flight,'#top','Press Play or scroll through the phone gates.',{route}))
  flyers.forEach(([flyer,name],i)=>add(paper,'P02 19'+key(i).toUpperCase(),'Flying object',name,
    flight,'#top','Scroll to move the flyer between the phones. Reduced motion keeps it at takeoff.',{flyer}))
  for(const [i,[id,name]] of [['top','Takeoff'],['airport','Airport'],['food','Meal4U'],['grocery','Vigo'],['arrival','Arrival']].entries()){
    add(paper,'P02 F'+number(i),'Flight stop',name,flight,'#'+id,'Scroll in either direction to see the scene respond.')
  }

  const archive='Archive'
  variants(6,archive,'','/projects/','Archive title, summary and optional action.')
  variants(7,archive,'','/projects/','Browse the project cards and compare spacing and typography.')
  variants(8,archive,'',post,'Article typography, line length and reading surface.')
  variants(9,archive,'','/projects/','Directory links at the foot of an archive page.')
  for(const [id,name,style,path,target,hint] of [
    ['01','Search','Filters','/projects/','.filters','Search, combine filters and reset the project list.'],
    ['02','Writing','Dated rows','/blog/','.posts','Compact dated links with a reading arrow.'],
    ['03','Chapters','Numbered rows','/ride/','.line','A numbered list of career chapters.'],
    ['04','Registry','Package list','/open-source/','.package','Package links, metadata and related projects.'],
    ['05','Résumé','Employment','/resume/','#eupry','Role history, dates and responsibilities.'],
    ['06','Project','Panorama','/projects/shipper/','.lead','Lead paragraph, wide illustration, role and links.'],
    ['07','Gallery','Screenshots','/projects/meal4u/','.gallery','Select a screenshot to open the original.'],
    ['08','Guide','Command steps','/projects/shipper/','.step','Open a step to inspect sample commands and output.'],
    ['09','Article','Byline',post,'.reader h1','Title, publication date, author and article introduction.'],
    ['10','Navigation','Next post',post,'.next','Continue reading from the end of the page.'],
    ['11','Milestone','Certificate','/achievements/laravel-certification/','.prose img[src^="/certificates/"]','Achievement narrative with supporting credentials.'],
    ['12','Links','Related work','/projects/laravel-voyager/','.related','Follow related resources from a project page.'],
    ['13','Media','Campaign video','/projects/fuzetea/','.prose video','Use the native playback controls to watch the embedded campaign clip.'],
    ['14','Data','Comparison table','/projects/testparity/','.prose table','Compare method coverage. Wide tables scroll horizontally on small screens.'],
    ['15','Gallery','Single image','/projects/eventcloud/','.gallery a:only-child','Open the full-size image from a single wide preview.'],
    ['16','Article','Code block',post,'.prose pre','Read formatted sample code. Scroll horizontally for long lines.'],
    ['17','Navigation','Archive link','/projects/','.legacy','A separate link to older work below the project grid.'],
    ['18','Résumé','Download actions','/resume/','.more','Download the résumé PDF or open the email link.']
  ]){
    const code='AR'+id
    add(archive,code,name,style,path,target,hint)
    // The same layout changes different elements on cards, rows and prose.
    if(['02','03','04','05'].includes(id)){
      variants(7,'Archive layouts',code+' ',path,'Compare the collection styles on '+style.toLowerCase()+'.',name,target)
    }
    if(id==='09')variants(6,'Archive layouts',code+' ',path,'Compare headings on a single article.','Article heading')
  }

  variants(15,'Navigation','','/','Compare the navigation, theme switch and contact action.')
  sections[16].slice(2).forEach((style,i)=>{
    const logo=key(i)
    add('Logos','18'+logo.toUpperCase(),'Logo',style,'/','#top','View the mark at its actual size in the Capsule header.',{logo})
  })
  for(const [id,name,style,path,target,hint,params] of [
    ['01','Entrance','Stagger', '/','#experience','Replay to watch the role and company details enter in sequence.'],
    ['02','Theme','Circular reveal','/','#top','Press the sun or moon in the preview to change the theme.'],
    ['03','Page change','Forward and back','/projects/','.cards','Open a project inside the preview, then use Back to see the reverse transition.'],
    ['04','Logo','Kiln','/','#top','Replay to see the load animation. Hover or focus the logo.'],
    ['05','Preview','Screenshot pan','/','.work-preview','Move vertically over a card or focus it and press ↑ or ↓.'],
    ['06','Gallery','Image viewer','/','#apps','Choose Browse to open the viewer, then swipe or use the arrows.'],
    ['07','Flight','Device clearance','/','#apps','Scroll through the gallery to move the devices around the plane.',{fly:'glide'}],
    ['08','Controls','Layout mixer','/','#apps','Try another layout or flying object. Changes here stay in this preview.',{edit:'1'}],
    ['09','Buttons','Calls to action','/','.actions','Hover or focus the primary and secondary actions.'],
    ['10','Navigation','Capsule hover','/','#top','Move between the menu links or use the Tab key.']
  ])add('Motion & controls','M'+id,name,style,path,target,hint,params)
  return entries
}
