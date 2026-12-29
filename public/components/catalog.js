const writingStudyNames=['Blueprint','Proof marks','Terminal','First light','Departures','Orbit','Swiss poster','Comic strip','Signal','Silver type']
// An example is a standalone renderer key, never a published route. Targets are
// for focus and framing within the example. They do not supply its contents.
function componentCatalog({sections,projectStyles,defaults,caseDefaults,routes,flyers,orbitEffects,airportBackgrounds,headerPositions,number,sectionNumber}){
  const entries=[]
  const flight='flight'
  const key=i=>i<26?String.fromCharCode(97+i):'a'+key(i-26)
  const replace=(s,i,c)=>s.slice(0,i)+c+s.slice(i+1)
  function add(group,code,name,style,example,target,hint,params={}){
    entries.push({group,code,name,style,example,target,hint,params})
  }
  function variants(i,group,prefix,example,hint,context,target){
    const [id,name,...styles]=sections[i]
    styles.forEach((style,j)=>{
      const letter=styles.length===1?defaults[i]:key(j)
      const code=prefix+sectionNumber(i)+letter.toUpperCase()
      add(group,code,context||name,style,example,target||'#'+id,hint,{mix:replace(defaults,i,letter)})
    })
  }
  const homeHints={
    intro:'Watch the computer type, smile at the code bubble and glance at the coffee. Pause or replay the scene in either theme.',
    about:'Portrait, a short bio about working across stacks and a link to the résumé.',
    source:'Scroll to drift the faint stars. Hover or tap “open source” to reveal the year. Select any of the eight badges to read about the project.',
    work:'Check the project icons before expanding the cards. Explore six projects, including five CPH app screens and longer Sir and GetPatched captures. Hover to expand. Pan up to one frame, or half a frame on touch. Move toward the top or bottom to scroll, or to the middle to stop. Use ↑ and ↓ on the keyboard.',
    apps:'Swipe or use the arrows to slide the screens in either direction. Choose a device to see the full screenshot.',
    experience:'Hover or focus a row, then open the full role and use Experience to return.',
    explore:'Watch the icons spell “Mark” with one shared Larapack icon. Explore seven highlights including separate ABOUT YOU and SCAYLE links. Hover to pause or use the playback controls.',
    journey:'Move across the word “motion” or press it to replay the lettering.',
    writing:'Scroll up to see the animated headline, then back down to see the article list overlap the lake. Open a post or the full archive.',
    type:'Replay, pause or skip the kinetic typography sequence.',
    contact:'Postmark, email link, social profiles and back-to-top navigation.'
  }
  for(const [id,hint] of Object.entries(homeHints)){
    variants(sections.findIndex(s=>s[0]===id),'Home','P01 ','home-'+id,hint)
  }
  add('Home','P01 14B','Lettering','Gradient mosaic','home-type','#type',
    'Replay the original animation with gradient tiles behind the tumbling PHP letters.',{writingMosaic:'1'})
  add('Home','P01 14C','Lettering','Blueprint','home-blueprint','#type',
    'Watch the headline and three layers assemble. Pause, skip or replay the animation.')
  writingStudyNames.forEach((name,i)=>{
    const study=String(i+1).padStart(2,'0')
    add('Writing studies','W'+study,'Writing',name,'writing-studies','#studies',
      'Replay the lettering, scrub the timeline or use the arrow keys to compare concepts.',{study})
  })

  add('Home','P01 01G','Introduction','Portrait orbit','home-portrait-hero','#intro',
    'Hover over Diderichsen to lift the letters. Click, tap or press Enter to replay the wave. Pause the shapes beside the portrait.')
  add('Home','P01 01H','Introduction','Name in motion','home-motion-hero','#intro',
    'Hover over Diderichsen to tilt the card. Click, tap or press Enter to replay the lettering. Pause the rotating shapes in the corner.')
  add('Home','P01 01I','Introduction','Open orbit','home-open-hero','#intro',
    'Hover over Diderichsen or tap the name to animate the letters. Press the center of the orbit to pause or resume it.')
  add('Home','P01 01J','Introduction + About','Profile in motion','home-profile-hero','#intro',
    'Hover or tap Diderichsen to animate the letters. Pause the shapes beside the photo. The portrait stays still.')
  add('Home','P01 01K','Introduction + About','Stack orbit','home-stack-hero','#intro',
    'Watch twelve technology icons circle the portrait. Pause or resume beside the photo. Tap the surname to replay the letters.')

  orbitEffects.forEach(([style,hint],i)=>add('Home','P01 13A'+(i+1),'Orbit',style,
    'home-apps','#apps',hint+' Use the gallery pause button to hold the scene.',{fall:String(i+1)}))
  add('Home','P01 13A0','Orbit','Original cards','home-apps','#apps',
    'Archived version. Watch the floating screenshot cards on a wide screen.',{fall:'0'})

  const cph='Copenhagen Airport'
  const filmHints=[
    'Airport blue film with the gradient title and five app screens.',
    'Watch the departure board flip and the screens slide into their slots.',
    'Trace the route as the phone flies over a map and the screens form an arc.',
    'Watch a boarding pass unfold into a fan of app screens.',
    'Follow the rotating radar sweep and orbiting screens.',
    'Watch the red title wipe across the screen and the diagonal stack open.',
    'Look through a cabin window as the screens drift through the clouds.',
    'Watch the filmstrip advance through the five passenger screens.',
    'Follow the runway lights into a formation of phones.',
    'Look for the terminal arrows and sliding signs.',
    'Watch the studio turntable rotate the screens into view.'
  ]
  sections[22].slice(2).forEach((style,i)=>{
    const letter=key(i)
    add(cph,'P03 20'+letter.toUpperCase(),'Product film',style,'airport-film','#film',
      filmHints[i]+' Watch the CPH app icon appear, then scrub to 0:08 to compare the screens.',{case:caseDefaults+letter})
  })
  add(cph,'P03 07A','Heading','Classic','airport-hero','.cph-hero','A rainbow beam follows the Play film button. Hover or focus to brighten it. Select it to watch the film and press Escape to return.')
  function project(i,hint){
    const [id,name,...styles]=sections[i]
    styles.forEach((style,j)=>{
      const letter=key(j)
      // These renderers only ship the selected versions.
      if((id==='journey'||id==='articles')&&letter!==caseDefaults[i-17])return
      const target='#'+id+(id==='screens'&&j?'-'+letter:'')
      add(cph,'P03 '+sectionNumber(i)+letter.toUpperCase(),name,style,'airport-'+target.slice(1),target,hint,
        {case:replace(caseDefaults,i-17,letter)})
    })
  }
  project(17,'Compare badge entrances with BG08. Drift is the selected CPH Airport layout.')
  airportBackgrounds.forEach((name,index)=>{
    const cphbg=String(index).padStart(2,'0')
    add(cph,'P03 BG'+cphbg,'Engineering background',name,'airport-role','#role',
      'View this background with 12D. BG08 is the selected airport artwork.',{cphbg})
  })
  project(18,'Hover or focus a screenshot to see it ease forward. Swipe or use the arrows to switch screens. Select the current screen to open the original.')
  project(19,'Choose a topic. Orbit crossfades the centered caption. In Orbit, Dial, Radar and Pulse, clicks restart the 10-second cycle and Pause orbit holds the selection.')
  project(20,'An illustrated boarding pass connects the stages of a journey.')
  add(cph,'P03 09E','Project story','Files','airport-files','#reading-e','Step through the stack of engineering notes.')
  add(cph,'P03 21A','Disclosure','Technical details','airport-details','.brief-details','Expand the technical notes and milestones.')
  project(21,'Illustrated links to related articles.')

  const paper='Paper Flight (library only)'
  routes.forEach((route,i)=>add(paper,'P02 16'+key(i).toUpperCase(),'Flight path',route[0].toUpperCase()+route.slice(1),
    flight,'#top','Press Play or scroll through the phone gates.',{route}))
  flyers.forEach(([flyer,name],i)=>add(paper,'P02 19'+key(i).toUpperCase(),'Flying object',name,
    flight,'#top','Scroll to move the flyer between the phones. Reduced motion keeps it at takeoff.',{flyer}))
  for(const [i,[id,name]] of [['top','Takeoff'],['airport','Airport'],['food','Meal4U'],['grocery','Vigo'],['arrival','Arrival']].entries()){
    add(paper,'P02 F'+number(i),'Flight stop',name,['top','arrival'].includes(id)?flight:'flight-'+id,'#'+id,'Scroll in either direction to see the scene respond.')
  }

  for(const [code,slug,name,hint] of [
    ['CS01','laravel-voyager','Gallery','Play the film and compare the project images in Fan, Stage and Strip.'],
    ['CS02','eupry-compliance-platform','Illustrations','Step through the illustrated cards, rotate the topics and open the technical details.'],
    ['CS06','pricehunter','Project motion film','Play the animated comparison. Seek between the price, delivery cost and total. Reduced motion holds each chapter still.'],
    ['CS05','hackeros','HackerOS film','Play The last lift. Watch the beta window flip to the Copenhagen session, then follow the second user alert into the lift camera. Reduced motion uses still scenes.'],
    ['CS11','hackeros-play','HackerOS gameplay','Play the first shift and jump to a dialogue choice.'],
    ['CS07','avatar-dots-to','Avatar studio','Compare hairstyles, outfit and background in the recording.'],
    ['CS08','sir','Sir guided tour','Follow release notes from request to draft.'],
    ['CS09','shipper','Shipper deployment','Trace the YAML values through the simulated terminal.'],
    ['CS13','hackertxt','HackerTXT policy','Play the film and compare the two policy readers.'],
    ['CS12','hack-it','Hack IT operator console','Open the machine browser concept in the walkthrough to see the full design.'],
    ['CS16','eupry-compliance-platform-current','Eupry monitoring','Play the sample temperature trace and jump to the dashboard.'],
    ['CS15','shipper-current','Shipper configuration','Follow the four highlighted settings from shipper.yml into the plan.'],
    ['CS14','hackeros-current','HackerOS gameplay','Watch the Lost and found case and jump to the report.'],
    ['CS17','hack-it-current','Hack IT film','Play the animated machine browser concept.'],
    ['CS10','puzzible','Original film','Open the original Puzzible video on YouTube.'],
    ['CS04','getpatched','GetPatched film','Watch the backport and simulated server install or select a topic in the centered Project breakdown orbit. The backport illustration, walkthroughs, Patch → Package summary and quality gates remain in this library example.'],
    ['CS03','applicator-dev','Work in progress','Check the open questions and reading placeholder on a project awaiting material.']
  ])add('Case studies',code,'Project page',name,'case-'+slug,'.cph-hero',hint)
  for(const [code,id,name,hint] of [
    ['29A','companion','Related project','Follow the link to explore a related project.'],
    ['30A','sequence','Three steps','Read the steps together or stack them on a narrow screen.'],
    ['31A','night-shift','HackerOS beta','Compare the case counts and open the beta link.'],
    ['32A','still','Image study','Open the full project image.']
  ])add('Case studies','CS '+code,'Proposed section',name,'proposal-'+id,'#'+id,hint)
  add('Case studies','P39 13B','AI Mastery','Field guide carousel','guide-stage','#screens-b','Browse four guides in five positions. Select either repeated outer cover to bring it to the center.')
  add('Case studies','P23 36C','Project stack','Stack text','stack-text','#stack','Resize the preview to see the technology list wrap.')
  for(const [code,name,sample] of [['P03','Airport','airport-stack'],['P23','SCAYLE','stack-stickers']]){
    const hint='Tap to peel and drop, drag to layer stickers, or reset the sheet.'
    add('Case studies',code+' 36A','Project stack',name+' · 02 Paper',sample,'#stack',hint,{stack:'02'})
    add('Case studies',code+' 36B','Project stack',name+' · 01 Vinyl',sample,'#stack',hint,{stack:'01'})
  }
  add('Case studies','P16 37A','Shipper CLI','Supported providers','case-shipper-current','#providers','Pause or resume the moving provider logos. Reduced motion displays a static list.')
  add('Case studies','P12 22A','GetPatched','Release overview','case-getpatched','#releases','Scroll to the totals to see the release, package and CVE counts rise.')
  add('Case studies','P12 23A','GetPatched','Distribution breakdown','case-getpatched','#distribution','Scroll down to grow each distribution bar and count its releases.')
  for(const [code,id,title,hint] of [
    ['24A','feed','Latest public releases','Scroll through the release rows to see them ease into view one by one.'],
    ['25A','coverage','Package coverage','Choose a distribution to show packages with published releases.'],
    ['26A','terminal','APT terminal','Watch the Ubuntu example verify the archive key, add the signed source and review an update. Use Replay to repeat it.'],
    ['28A','gates','Quality gates','Expand a stage to see how Mark reviews a backport.']
  ])add('Case studies','P12 '+code,'GetPatched',title,'case-getpatched','#'+id,hint)
  const archive='Archive'
  for(const [code,id,name] of [['33A','outline','On this page'],['34A','more-reading','Related reading'],['35A','continue-reading','Explore further']]){
    add(archive,'CS '+code,'Suggested links',name,'proposal-'+id,'#'+id,'Follow a link to explore the next section or page.')
  }
  variants(6,archive,'','archive-heading','Archive title, summary and optional action. P05–P11 and all posts, achievements, career chapters and résumé roles use 07A Classic.')
  variants(7,archive,'','archive-catalog','P05–P10 use 08A Classic. Compare card spacing here and rows under Archive layouts.')
  variants(8,archive,'','archive-reading','P11, posts, achievements, career chapters and résumé roles use 09A Classic. Compare article typography, line length and reading surface.')
  const footerHints={
    f:'The shared footer on every page, including Home. Watch the reflections and mast light, then look for a shooting star. Reduced motion keeps the skyline still.',
    g:'Follow the oversized wordmark home. Compare the two colour schemes.',
    h:'Hover or focus Get in touch to tilt the bicycle stamp.',
    i:'Hover or focus a numbered link to turn the star.',
    j:'Hover or focus the links to tilt the wireframe globe.'
  }
  sections[9].slice(2).forEach((style,i)=>{
    const letter=key(i)
    add(archive,'10'+letter.toUpperCase(),'Footer',style,'archive-directory','#directory',
      footerHints[letter]||'Directory links at the foot of an archive page.',{mix:replace(defaults,9,letter)})
  })
  for(const [id,name,style,example,target,hint] of [
    ['01','Search','Filters','archive-filters','.filters','Search, combine filters and reset the project list.'],
    ['02','Writing','Dated rows','archive-posts','.posts','Compact dated links with a reading arrow.'],
    ['03','Chapters','Numbered rows','archive-chapters','.line','Follow a numbered link to a chapter under /career/.'],
    ['04','Registry','Package list','archive-packages','.package','Package links, metadata and related projects.'],
    ['05','Résumé','Employment','archive-employment','#eupry','Select a company name to read about the role and its projects.'],
    ['06','Project','Panorama','archive-panorama','.lead','Lead paragraph, original cover illustration and project role. See AR20 for the complete set.'],
    ['07','Gallery','Screenshots','archive-gallery','.gallery','Select a screenshot to open the original.'],
    ['08','Guide','Command steps','archive-steps','.step','Open a step to inspect sample commands and output.'],
    ['09','Article','Byline','archive-byline','.reader h1','Article title, publication date and author.'],
    ['10','Navigation','Next post','archive-next','.next','Continue reading from the end of the page.'],
    ['11','Milestone','Certificate','archive-certificate','.prose img[src^="/certificates/"]','Certificate preview with a link to the PDF.'],
    ['12','Links','Related work','archive-related','.related','Follow related resources from a project page.'],
    ['22','Interactive','Fuze Tea vending machine','archive-vending','#vending','Press the screen or Play. Watch the sample clip to dispense a bottle, then replay.'],
    ['13','Media','Campaign video','archive-video','.prose video','Use the native playback controls to watch the embedded campaign clip.'],
    ['14','Data','Comparison table','archive-table','.prose table','Compare method coverage. Wide tables scroll horizontally on small screens.'],
    ['15','Gallery','Single image','archive-single','.gallery a:only-child','Open the full-size image from a single wide preview.'],
    ['16','Article','Code block','archive-code','.prose pre','Read syntax-highlighted sample code. Scroll horizontally for long lines.'],
    ['17','Navigation','Archive link','archive-legacy','.legacy','A separate link to older work below the project grid.'],
    ['18','Résumé','Download actions','archive-download','.more','Download the résumé PDF or open the email link.'],
    ['21','Gallery','Ebook covers','archive-guides','.field-guides','Select a cover or title to visit its field guide.'],
    ['20','Artwork','Project and achievement covers','archive-covers','.cover-collection','Scroll through the series. Select a cover to open the full image in a new tab.']
  ]){
    const code='AR'+id
    add(archive,code,name,style,example,target,hint)
    // The same layout changes different elements on cards, rows and prose.
    if(['02','03','04','05'].includes(id)){
      variants(7,'Archive layouts',code+' ',example,'Compare the collection styles on '+style.toLowerCase()+'.',name,target)
    }
    if(id==='09')variants(6,'Archive layouts',code+' ',example,'Compare headings on a single article.','Article heading')
  }

  for(const [letter,slug,company] of [['A','eupry','Eupry'],['B','scayle','ABOUT YOU / SCAYLE'],['C','novasa','Novasa Interactive']]){
    add(archive,'AR19'+letter,'Experience',company,'role-'+slug,'.reader',
      'Read about the role, explore the project links or use Experience to return to the timeline.')
  }

  add('Project lists','P04 08J-P','Collection','Mosaic then pairs','archive-project-paired','#heading',
    'Scroll past Vulns.cc to see paired previews with icons from the project catalog. Hover or focus a card to expand it.')
  add('Project lists','P04 08J+08A','Collection','Mosaic + Classic','archive-project-directory','#heading',
    '07A leads into six Mosaic previews and a Classic grid. Resize the Classic grid to check that each illustration stays fully visible.')
  projectStyles.forEach((style,index)=>{
    const letter=key(index+5)
    add('Project lists','P04 08'+letter.toUpperCase(),'Collection',style,'archive-projects','#catalog',
      'Hover to expand. Move toward the top or bottom to scroll and center the pointer to stop. Use ↑ and ↓ or scroll on touchscreens.',
      {mix:replace(defaults,7,letter)})
  })

  variants(15,'Navigation','','header','Open the project list, résumé or writing samples from the menu. Try the theme switch and Get in touch at phone width.')
  headerPositions.forEach(([header,name,hint],i)=>{
    add('Navigation','HP'+(i+1),'Header position',name,'header-position','#top',hint,{header})
  })
  sections[16].slice(2).forEach((style,i)=>{
    const logo=key(i)
    add('Logos','18'+logo.toUpperCase(),'Logo',style,'header','#top','View the mark at its actual size in the Capsule header.',{logo})
  })
  for(const [id,name,style,example,target,hint,params] of [
    ['01','Entrance','Stagger','home-experience','#experience','Replay to watch the role and company details enter in sequence.'],
    ['02','Theme','Circular reveal','header','#top','Press the sun or moon in the preview to change the theme.'],
    ['03','Page change','Exit and entrance','transition','.cards','Open a project to see the current page lift and fade as the next slides in. Use Back to reverse the motion.'],
    ['04','Logo','Kiln','header','#top','Replay to see the load animation. Hover or focus the logo.'],
    ['05','Preview','Screenshot pan','home-work','.work-preview','Move vertically over a card or focus it and press ↑ or ↓.'],
    ['06','Gallery','Image viewer','home-apps','#apps','Choose Browse to open the viewer, then swipe or use the arrows.'],
    ['07','Flight','Device clearance','flight-airport','#airport','Scroll past the airport phones to see them part for the plane.'],
    ['08','Controls','Layout mixer','home-apps','#apps','Try another layout or header position. Close the panel and use Mix layouts to reopen it. Changes stay in this preview.',{edit:'1'}],
    ['09','Buttons','Calls to action','home-intro','.actions','Hover or focus the primary and secondary actions.'],
    ['10','Navigation','Capsule hover','header','#top','Tap a menu segment at phone width, hover the links or use the Tab key.'],
    ['11','Buttons','Contact beam','header','#top','Hover or focus Get in touch to brighten the moving border. Reduced motion keeps the colors still.']
  ])add('Motion & controls','M'+id,name,style,example,target,hint,params)
  for(const [letter,style] of Object.entries({A:'Orbit',B:'Boarding pass',C:'Terminal',D:'Index',E:'Valley'})){
    add('Error pages','404'+letter,'Page not found',style,'missing-'+letter.toLowerCase(),'#missing','Compare this 404 layout at desktop and phone widths. Use the links to return to the portfolio.')
  }
  add('Motion & controls','M12','Swipe review','Practice cards','swipe','#deck','Open Review media and tap Approve on each item to unlock Keep. Reset reopens an item. Try No film on a film card. Swipe right to keep or approve, left to remove or replace. Try Skip and Undo. Decisions here are temporary.')
  return entries
}
