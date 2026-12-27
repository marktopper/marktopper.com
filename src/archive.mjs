import {teaMachine} from './tea.mjs'
import {stackBoard,stackText} from './stack.mjs'
import {suggestion} from './approvals.mjs'
import {proposal,previewSection} from './project-review.mjs'
import {previewFrame} from './previews.mjs'
import {arrow} from './home.mjs'
import {metadata,origin} from './seo.mjs'
import {homeSections,caseSections,projectOverrides,isClassicArchive,omittedProjectBlocks} from './placements.mjs'
import {casePage} from './cph.mjs'
import {readFileSync, mkdirSync, writeFileSync, cpSync} from 'node:fs'
import MarkdownIt from 'markdown-it'

const read = name => JSON.parse(readFileSync('content/'+name+'.json','utf8'))
const projects = read('projects')
const examples = read('examples')
const articles = read('articles').sort((a,b)=>Date.parse(b.date)-Date.parse(a.date))
const milestones = read('achievements')
const chapters = read('chapters')
const jobs = read('employment')
const archived = read('archive')
const codes=read('page-codes')
const {captions,attributes} = read('catalog')
const {composer,javascript} = read('packages')
const packages = [...composer,...javascript].flatMap(group=>group.entries)
export const projectCount = projects.length
export const articleCount = articles.length
const md = new MarkdownIt({html:false})
const esc = value => md.utils.escapeHtml(String(value))
const inline = text => md.renderInline(text)
const para = text => text ? '<p>'+inline(text)+'</p>' : ''
const list = items => items?.length ? '<ul>'+items.map(x=>'<li>'+inline(x)+'</li>').join('')+'</ul>' : ''
const link = (href,label) => `<a href="${esc(href)}">${esc(label)}</a>`
const dateFormat = new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Europe/Copenhagen'})
const date = post => dateFormat.format(new Date(post.date))
const kind = post => post.slug.startsWith('developer-news-')?'Developer news':'Articles'
const route = (section,p) => '/'+section+'/'+p.slug+'/'
const titleFor = new Map([
  ...projects.map(p=>[route('projects',p),p.title]),
  ...milestones.map(m=>[route('achievements',m),m.title]),
  ['/resume/#eupry','DevOps and security at Eupry'],['/open-source/','Open-source packages'],
  ['/achievements/','All milestones'],['/security-work/','Security work']
])
function related(paths,label){
  if(!paths.length)return ''
  return '<h2>'+esc(label)+'</h2><div class="related">'+paths.map(path=>{
    if(!titleFor.has(path))throw Error('Missing related item '+path)
    return link(path,titleFor.get(path)+' →')
  }).join('')+'</div>'
}
function heading(title,subtitle,extra='',id=''){
  return `<div class="mast"${id?` id="${id}"`:''}><h1>${esc(title)}<span>.</span></h1><p>${esc(subtitle)}</p>${extra}</div>`
}
function filters(isBlog,records=projects){
  const options=values=>values.map(v=>`<option>${esc(v)}</option>`).join('')
  const categories=isBlog?['Articles','Developer news']:[...new Set(records.map(p=>p.category))]
  const extra=isBlog?options([...new Set(articles.map(a=>a.date.slice(0,4)))]):attributes.map(([tag,label])=>`<option value="${tag}">${esc(label)}</option>`).join('')
  return `<form class="filters" role="search" hidden>
    <input type="search" name="q" aria-label="Search ${isBlog?'post titles':'projects'}" placeholder="Search ${isBlog?'titles':'projects or technologies'}…">
    <select name="category" aria-label="${isBlog?'Post type':'Category'}"><option value="">${isBlog?'All posts':'All categories'}</option>${options(categories)}</select>
    <select name="filter" aria-label="${isBlog?'Year':'Project type'}"><option value="">${isBlog?'All years':'All types'}</option>${extra}</select>
    <button type="reset">Reset</button><output role="status"></output>
  </form>`
}
function picture(p,primary=false){
  return `<img class="panorama" src="/panoramas/${p.slug}.webp" width="1024" height="376" alt="" ${primary?'fetchpriority="high"':'loading="lazy"'}>`
}
function cards(records,section,href=p=>route(section,p),style=''){
  const mosaic=style==='j'
  const picker=style==='picker'
  const grid=mosaic?'<div class="cards showcase" data-project-list data-style="j">':
    picker?'<div class="cards" data-project-list>':'<div class="cards">'
  return grid+records.map((p,i)=>{
    const title=esc(p.title)
    const category=esc(p.category||p.date)
    const summary=esc(captions[p.slug]||p.description)
    let content=`<span class="mono">${category}</span><h2>${title}</h2><p>${summary}</p>`
    if(picker||mosaic){
      const frame=previewFrame(p.slug,title,arrow,picture(p))
      content=`${picker?`<template>${frame}</template>`:frame}
        <div class="project-copy">
          <span class="mono"><span class="project-number" aria-hidden="true" data-number="${String(i+1).padStart(2,'0')}"></span>${category}</span>
          <h2>${title} ${arrow}</h2><p>${summary}</p>
        </div>`
    }
    return `<a class="entry${mosaic?' work-preview':''}"${mosaic&&i>=6?' data-paired':''} href="${href(p)}"${style?' data-project="'+esc(p.slug)+'"':''}
      data-category="${esc(p.category||'')}" data-filter="${esc(p.tags?.join(' ')||'')}"
      data-extra="${esc([p.role,p.tech?.join(' '),p.description].join(' '))}">
      <div class="crop">${picture(p)}</div>${content}</a>`
  }).join('')+'</div>'
}
// Only the original library combination switches to Classic after Vulns.
function projectDirectory(records,classicTail=false){
  const first=classicTail?6:records.length
  return heading('Projects',records.length+' projects across developer tools, open source, security, platforms and apps.','','heading')+
    filters(false,records)+'<div id="catalog" class="project-directory">'+
    cards(records.slice(0,first),'projects',undefined,'j')+
    (classicTail?cards(records.slice(first),'projects',undefined,'a'):'')+'</div>'
}
const writing = records=>records.map(p=>`<a class="entry line" href="${route('blog',p)}" data-category="${kind(p)}" data-filter="${p.date.slice(0,4)}">
  <time class="mono" datetime="${p.date}">${date(p)}</time><span>${esc(p.title)}</span><span aria-hidden="true">→</span></a>`).join('')
// Restore the return URL as soon as the browser parses the link, even if
// a long article is still arriving. The plain href remains usable without JS.
function backLink(section,label){
  return `<a class="back" href="/${section}/">← ${esc(label)}</a><script>
    {
      const query=new URLSearchParams()
      for(const field of ['q','category','filter']){
        if(preferences.get(field))query.set(field,preferences.get(field))
      }
      previewQuery(query,preferences)
      document.currentScript.previousElementSibling.search=query.toString()
    }
  </script>`
}
function nextLink(records,i,section){
  const next=records[(i+1)%records.length]
  return `<div class="next"><span class="mono">Next ${section==='blog'?'post':section==='career'?'chapter':'project'}</span>${link(route(section,next),next.title+' →')}</div>`
}
function fieldGuides({heading,text,images,links}){
  const covers=new Map(images.map(([file,title])=>[title,file]))
  return `<h2>${esc(heading)}</h2>${para(text)}
    <div class="field-guides">${links.map(([href,label])=>{
      const [title,summary]=label.split(' · ')
      const cover=covers.get(title)
      if(!cover)throw Error('Missing field guide cover for '+title)
      return `<a href="${esc(href)}">
        <img src="${esc(cover)}" width="432" height="648" alt="" loading="lazy">
        <span><strong>${esc(title)}&nbsp;<span aria-hidden="true">→</span></strong>${esc(summary)}</span>
      </a>`
    }).join('')}</div>`
}
function example(item){
  if(!item)return ''
  if(item.layout==='field-guides'&&item.images?.length&&item.links?.length)return fieldGuides(item)
  const {heading,text,images=[],links=[],table,steps,video}=item
  const cells=(row,tag)=>'<tr>'+row.map(x=>`<${tag}>${esc(x)}</${tag}>`).join('')+'</tr>'
  return `<h2>${esc(heading)}</h2>${para(text)}
    ${images.length?`<div class="gallery">${images.map(([file,caption])=>`
      <a href="${esc(file)}"><img loading="lazy" src="${esc(file)}" alt=""><span>${esc(caption)} →</span></a>`).join('')}</div>`:''}
    ${video?`<video controls muted playsinline preload="none" aria-label="Sample iced tea campaign clip" src="${esc(video)}"></video>`:''}
    ${table?`<table><thead>${cells(table[0],'th')}</thead><tbody>${table.slice(1).map(row=>cells(row,'td')).join('')}</tbody></table>`:''}
    ${steps?steps.map(([name,command,label,sample,note])=>`<details class="step"><summary><span aria-hidden="true"></span>${esc(name)} · ${esc(label)}</summary><pre><code>${esc(command?command+'\n'+sample:sample)}</code></pre>${para(note)}</details>`).join(''):''}
    ${links.length?'<div class="related">'+links.map(([href,label])=>link(href,label+' →')).join('')+'</div>':''}`
}
function visibleExample(slug,omit){
  const item=examples[slug]
  if(!item||omit.includes('example'))return
  const visible={...item}
  for(const field of omit)delete visible[field]
  return visible
}
function projectLead(p){
  const intro=p.description.replace('Pick a task below to explore examples from the registry.','Explore tasks in the AutoSkills registry.')
  return `<p class="lead">${inline(intro)}</p>${picture(p,true)}
    <div class="meta">${esc(p.role||'')}${p.tags.includes('development')?' · In development':''}${p.tags.includes('archived')?' · Archived':''}</div>`
}
// The library still renders the complete archive disclosure. On case pages
// keep only material the hero, walkthroughs and note cards don't already show.
function projectBody(p,omit=[],story){
  const compact=story!==undefined
  let item=visibleExample(p.slug,omit)
  if(story){
    const shown=new Set(story.files.map(([, ,title,text],i)=>i?[title,text].filter(Boolean).join(' '):text))
    const remaining=text=>!shown.has(text)
    const primary=story.mainLink?.[0]
    p={...p,
      context:remaining(p.context)?p.context:'',details:p.details.filter(remaining),
      sections:p.sections?.map(s=>({...s,paragraphs:s.paragraphs.filter(remaining)})).filter(s=>s.href||s.paragraphs.length),
      repository:primary==='https://github.com/'+p.repository?null:p.repository,
      link:primary===p.link?null:p.link,video:primary===p.video?.url?null:p.video}
    if(item){
      const seen=new Set(['a','b'].flatMap(layout=>story.tour(layout).item.images.map(([src])=>src)))
      item={...item,text:remaining(item.text)?item.text:'',
        // Book covers also identify the product links below the walkthrough.
        images:item.layout==='field-guides'?item.images:item.images?.filter(([src])=>!seen.has(src)),
        links:item.links?.filter(([href])=>href!==primary)}
      if(!item.text&&!item.images?.length&&!item.links?.length&&!item.video&&!item.steps&&!item.table)item=null
    }
    if(p.slug==='fuzetea')item=null // The vending machine plays the sample clip.
    if(p.slug==='getpatched')item=null // Live release stats replace the dated snapshot.
  }
  const screen=p.image && !['eventcloud','rema-1000-med-vigo-online-shop'].includes(p.slug)
  const studio=p.studio
  const github='https://github.com/'+p.repository
  const actions=[
    p.repository && link(github,'Source on GitHub →'),
    p.link && p.link!==github && link(p.link,'Visit '+p.title+' →'),
    p.video && link(p.video.url,p.video.title+' · '+p.video.duration+' →')
  ].filter(Boolean)
  const practice=omit.includes('practice')?'':`${p.context||p.details.length?'<h2>'+esc(p.detailsHeading||'In practice')+'</h2>':''}
    ${para(p.context)}${list(p.details.map(x=>x.replace('For the checkout example above','For a checkout issue')))}`
  const details=`${practice}
    ${(p.sections||[]).map(s=>'<h2>'+esc(s.heading)+'</h2>'+s.paragraphs.map(para).join('')+(s.href?link(s.href,s.action):'')).join('')}
    ${studio?'<h2>'+esc(studio.heading||'At Ulties')+'</h2>'+para(studio.description)+list(studio.details):''}
    ${!compact&&p.tech?.length?'<p class="meta">'+esc(p.tech.join(' · '))+'</p>':''}
    ${related(milestones.filter(m=>m.projects.includes(p.slug)).map(m=>route('achievements',m)),'Milestones')}`
  if(p.slug==='copenhagen-airport')return details
  return `${compact?(p.slug==='getpatched'?para(p.description):''):projectLead(p)}
    ${actions.length?'<div class="related">'+actions.join('')+'</div>':''}
    ${screen&&!compact?`<img src="${p.image}" alt="${esc(p.imageAlt||p.title+' preview')}" loading="lazy">`:''}
    ${example(item)}
    ${details}`
}
function certificate(m){
  const c=m.certificate
  const base=c && '/certificates/'+c.name.toLowerCase()
  return c?`<img src="${base}-${m.date}.webp" alt="${esc(c.title+', '+c.issued)}">${link(base+'-mark-topper-diderichsen-'+m.date+'.pdf','View certificate (PDF)')}`:''
}
function achievementBody(m){
  return `<p class="lead">${esc(m.description)}</p>${picture(m,true)}
    ${m.story.split('\n\n').map(para).join('')}
    ${certificate(m)}
    ${m.slug==='toptal'?link('https://www.toptal.com/developers/resume/mark-topper-diderichsen','Toptal profile →'):''}
    ${['open-source','package-downloads','packagist-9-5-million'].includes(m.slug)?link('/open-source/','Browse packages →'):''}
    ${related(m.projects.map(slug=>'/projects/'+slug+'/'),'Related work')}`
}
const registry=(name,id,groups,url)=>`<h2 id="${id}">${name}</h2>`+groups.map(g=>`<h3>${esc(g.title)}</h3>`+g.entries.map(([pkg,info,slug])=>
    `<div class="package">${link(url+pkg,pkg+' →')}<span>${esc(info)} ${slug?link('/projects/'+slug+'/','Project →'):''}</span></div>`).join('')).join('')
function packagePage(){
  return heading('Open source',packages.length+' PHP and JavaScript packages I’ve published or helped maintain.')+
    '<div class="prose"><p>As a '+link('/projects/laravel-voyager/','Laravel Voyager maintainer')+', I wanted developers to extend the admin panel without maintaining a private copy. That’s where the first two packages come in.</p>'+
    registry('Packagist','composer',composer,'https://packagist.org/packages/')+
    registry('npm','npm',javascript,'https://www.npmjs.com/package/')+
    link('/achievements/package-downloads/','The 1.8 million download milestone →')+
    '<h2>Latest download count</h2>'+link('/achievements/packagist-9-5-million/','Over 9.5 million Packagist downloads →')+'</div>'
}
const resumeActions='<div class="more"><a class="pill" href="/resume.pdf" download>Download résumé (PDF) ↓</a><a href="mailto:mark@diderichsen.com">mark@diderichsen.com</a><a href="https://github.com/marktopper">GitHub →</a></div>'
const employment=jobs.map(j=>`
    <h3 id="${esc(j.slug)}">${esc(j.position)} · ${link(route('resume',j),j.company)}</h3>
    <div class="mono">${esc(j.start+' – '+j.end)}</div>${list(j.details)}`).join('')
function rolePage(job,backPath){
  const back=`<a class="back" href="${backPath}">← Experience</a>`
  const work=job.work.map(([slug,label])=>{
    const project=projects.find(p=>p.slug===slug)
    return `<a class="entry role-project" href="${route('projects',project)}">
      <span class="role-art">${picture(project)}</span>
      <span>${esc(label)}<small>${esc(captions[slug])}</small></span>${arrow}
    </a>`
  }).join('')
  const body=`<p class="lead">${esc(job.intro)}</p>
    <h2>${esc(job.heading)}</h2>${job.story.map(para).join('')}
    <h2>${job.work.length===1?'Project':'Projects'}</h2>${work}
    <div class="related">${link('/career/'+job.chapter+'/','Career chapter →')}${link('/resume/#'+job.slug,'Full résumé →')}</div>`
  return reader('resume',job,job.position+' · '+job.start+' – '+job.end,body,back)
}
function resume(){
  return heading('Mark Topper Diderichsen','Senior software developer in Denmark. I work on backend systems, infrastructure and application security.',
  resumeActions)+
  '<div class="prose"><h2>Experience</h2>'+employment+
  `<h2>Tools &amp; practice</h2><p>I build backend services with PHP, Laravel, MySQL and Redis, and work across the stack with TypeScript and React. I lead engineering teams and run production services using Docker, AWS, automated tests and CI/CD. I also integrate language models into developer tools and use AI agents for research, implementation, testing and code review.</p>
  <h2>Selected projects</h2>${read('selected').map(p=>'<p>'+link('/projects/'+p.slug+'/',p.label)+' · '+esc(p.caption)+'</p>').join('')}
  ${related(['laravel-certification','toptal','voyager','capture-the-flag'].map(s=>'/achievements/'+s+'/'),'Selected milestones')}
  <h2>Education</h2><p><a href="/achievements/web-integration/">Web integration</a>, Copenhagen Technical School and Roskilde Technical School, 2011–2013. <a href="/achievements/assistant-teaching/">Assistant teacher in Roskilde</a>, 2013–2014.</p></div>`
}

const featured=['getpatched','hackeros','sir','testparity','shipper','vulns-cc','hackertxt','dots-to']
const rank=p=>featured.includes(p.slug)?featured.indexOf(p.slug):featured.length
const sorted=projects.toSorted((a,b)=>rank(a)-rank(b))
const legacy='<div class="legacy"><h2>Archive</h2>'+link(route('archive',archived),archived.title+' →')+'</div>'
const chapterRows=records=>records.map((ch,i)=>`<a class="line" href="${route('career',ch)}"><span class="mono">Chapter ${i+1}</span><span>${esc(ch.title)}</span><span>→</span></a>`).join('')
const articleText=post=>md.render(post.content.replace(/^# [^\n]+\n+/,''))
  .replaceAll('href="/"','href="https://marktopper.com/"')
  .replaceAll('href="/#city"','href="/career/"')
function reader(section,p,meta,body,back=''){
  const byline=section==='blog'?`<time datetime="${esc(p.date)}">${esc(meta)}</time> · ${link('/','Mark Topper Diderichsen')}`:esc(meta)
  return `<article class="reader">
      ${back}
      <div class="mono">${byline}</div><h1>${esc(p.title)}</h1>
      <div class="prose">${body}</div></article>`
}

export const directoryFooter=`<footer id="directory" data-layout="f">
    <a class="brand" href="/" aria-label="Mark Topper Diderichsen">Mark Topper<span> Diderichsen</span></a>
    <a class="post-contact" href="mailto:mark@diderichsen.com">Get in touch ${arrow}</a>
    <div class="more">
    <a href="/projects/">Projects</a><a href="/blog/">Writing</a><a href="/resume/">Résumé</a>
    <a href="/achievements/">Achievements</a><a href="/career/">Career chapters</a>
    <a href="/open-source/">Open source</a><a href="/security-work/">Security work</a>
    <a href="/feed.xml">RSS</a><a class="return-top" href="#top">Back to top ↑</a></div>
    <div class="footer-art" aria-hidden="true">
      <svg class="harbour-lights" viewBox="0 115 800 152" fill="none">
        <defs>
          <linearGradient id="meteor-tail"><stop stop-color="#bceaff" stop-opacity="0"/><stop offset="1" stop-color="#fff"/></linearGradient>
          <radialGradient id="mast-light"><stop stop-color="white"/><stop offset=".25" stop-color="#ffd59f"/><stop offset="1" stop-color="#ffac59" stop-opacity="0"/></radialGradient>
        </defs>
        <circle class="beacon" cx="616" cy="158" r="5" fill="url(#mast-light)"/>
        <path class="meteor" d="M385 119l45 12" stroke="url(#meteor-tail)" stroke-linecap="round"/>
        <g stroke="#c1ecff" stroke-width="1" stroke-linecap="round">
          <path class="glints" d="M38 245h10m54 7h12m81-6h5m77 12h8m39-11h13m67 9h6m43-11h8m38 12h14m100-8h8m78 7h12m35-10h8"/>
          <path class="glints late" d="M70 257h9m38-12h6m35 6h13m70 7h10m51-13h6m52 8h13m65-6h7m66 5h8m65-8h11m52 15h15m84-9h9"/>
        </g>
      </svg>
    </div>
  </footer>`

function archiveFrame(home){
  const archiveScript=readFileSync('src/archive.js','utf8')
  const shell=home.split('<main id="main">')[0]
    .replace('<link rel="stylesheet" href="/journey.css">','')
    .replace('<link rel="stylesheet" href="/source.css">','')
    .replace('<link rel="stylesheet" href="/apps.css">','')
    .replace('<link rel="stylesheet" href="/features.css">','')
    .replace('<link rel="stylesheet" href="/previews.css">','')
    .replace('<body>','<body class="library">')
    .replace('</head>','<link rel="stylesheet" href="/archive.css"></head>')
    .replace('href="#top"','href="/"')
  const mixer=home.slice(home.indexOf('<aside aria-label="Layout mixer"'),home.indexOf('</aside>')+8)
  const scripts=`${mixer}<script>${archiveScript}</script><script defer src="/motion.js"></script></body></html>`
  return (body,{caseStudy=false,footer=true,classic}={})=>{
    const film=body.includes('class="recording"')?'recording':body.includes('data-story-film')?'story':body.includes('data-hackeros-film')?'hackeros':body.includes('data-patch-film')?'getpatched':null
    const caseShell=film?shell.replace('</head>',`${film==='recording'?'<link rel="stylesheet" href="/recording.css">':''}<script defer src="/${film}-film.js"></script></head>`):shell
    const caseHead=body.includes('class="stack-board"')?caseShell.replace('</head>','<link rel="stylesheet" href="/stack.css"><script defer src="/stack.js"></script></head>'):caseShell
    const pageHead=caseStudy?
      caseHead.replace('</head>','<link rel="stylesheet" href="/cph.css"><link rel="stylesheet" href="/film.css"><link rel="stylesheet" href="/project-sections.css"><link rel="stylesheet" href="/cph-brief.css"><script defer src="/cph-brief.js"></script><script defer src="/project-sections.js"></script><script defer src="/cph.js"></script></head>'):shell
    const head=body.includes('data-project-list')?pageHead.replace('</head>',
      '<link rel="stylesheet" href="/previews.css"><link rel="stylesheet" href="/project-list.css"><script defer src="/previews.js"></script></head>'):pageHead
    const layout=classic?` data-classic="${classic}" data-heading="a" data-layout="a"`:''
    return head.replace('</head>','<link rel="stylesheet" href="/approval.css"></head>')+'<main id="main"'+layout+'>'+body+'</main>'+(footer?directoryFooter:'')+scripts
  }
}

export function buildArchive(home){
  cpSync('public','dist',{recursive:true})
  cpSync('src/archive.css','dist/archive.css')
  cpSync('src/project-list.css','dist/project-list.css')
  for(const name of ['getpatched-stats.mjs','cph.css','film.css','cph.js','project-sections.css','project-sections.js'])cpSync('src/'+name,'dist/'+name)
  const frame=archiveFrame(home)
  const paths=['/']
  const directory=[['/','Home']]
  function page(path,title,body,record){
    if(paths.includes(path))throw Error('Duplicate route '+path)
    paths.push(path)
    directory.push([path,title])
    const classic=isClassicArchive(path,codes[path])&&codes[path]
    const html=frame(body,{caseStudy:body.includes('data-project-sections'),classic})
    const head=metadata(path,{title,record,caption:path.startsWith('/projects/')?captions[record?.slug]:undefined})
    mkdirSync('dist'+path,{recursive:true})
    writeFileSync('dist'+path+'index.html',html.replace('@metadata',()=>head))
  }
  function detail(section,label,p,meta,body,next=''){
    if(section==='projects'){
      const path=route(section,p)
      const omit=omittedProjectBlocks[p.slug]||[]
      // The CPH film and tours own their media, independently of archive prose.
      const item=p.slug==='copenhagen-airport'?examples[p.slug]:visibleExample(p.slug,omit)
      const study=casePage({p,articles,date,route,next,item,esc,back:backLink(section,label),
        details:body,extras:story=>projectBody(p,omit,story),code:codes[path],caption:captions[p.slug]},projectOverrides[p.slug]||caseSections)
      return page(path,p.title,study,p)
    }
    page(route(section,p),p.title,reader(section,p,meta,body+next,backLink(section,label)),p)
  }
  page('/projects/','Projects',projectDirectory(sorted)+legacy)
  page(route('archive',archived),archived.title,'<article class="reader">'+backLink('projects','Projects')+'<div class="mono">Archive</div><h1>'+esc(archived.title)+'</h1><div class="prose">'+para(archived.description)+para(archived.detail)+'</div></article>',archived)
  sorted.forEach((p,i)=>detail('projects','Projects',p,p.category,projectBody(p,omittedProjectBlocks[p.slug]),nextLink(sorted,i,'projects')))
  page('/blog/','Writing',heading('Writing',articleCount+' posts on software engineering, developer tools and security.','<a class="rss" href="/feed.xml">Subscribe via RSS →</a>')+
    filters(true)+'<div class="posts">'+writing(articles)+'</div>')
  articles.forEach((post,i)=>{
    const body=articleText(post)
    detail('blog','Writing',post,date(post),body+nextLink(articles,i,'blog'))
  })
  page('/achievements/','Achievements',heading('Achievements','Certifications, open-source milestones, education and community events.')+cards(milestones,'achievements'))
  for(const m of milestones)detail('achievements','Achievements',m,m.date+' · '+m.issuer,achievementBody(m))
  page('/open-source/','Open source',packagePage())
  page('/resume/','Résumé',resume())
  page('/security-work/','Security work',heading('Security work','My 2027 focus is GetPatched, a security patch service, and HackerOS, a browser game for learning cybersecurity.')+
    cards(projects.filter(p=>p.category==='Security'),'projects')+
    related(milestones.filter(m=>m.slug==='cybersecurity'||m.issuer.startsWith('Security')).map(m=>route('achievements',m)),'Milestones')+
    '<div class="more"><a href="/blog/">Read the engineering archive →</a></div>')
  page('/career/','Career chapters',heading('Career chapters','From my first open-source contributions to the systems I work on today.')+
    chapterRows(chapters))
  chapters.forEach((ch,i)=>{
    const job=jobs.find(j=>j.chapter===ch.slug)
    detail('career','Career chapters',ch,'Chapter '+(i+1)+' of '+chapters.length,
      '<p class="lead">'+esc(ch.intro)+'</p>'+
      (job?'<h2>'+esc(job.company)+'</h2><p class="meta">'+esc([job.position,job.start+' – '+job.end].join(' · '))+'</p>':'')+
      ch.story.split('\n\n').map(para).join('')+related(ch.links,'Explore this chapter')+nextLink(chapters,i,'career'))
  })
  const timeline=homeSections.includes('experience')?'/#experience':'/resume/'
  for(const job of jobs)page(route('resume',job),job.title+' · Experience',rolePage(job,timeline),job)
  const rss=articles.slice(0,30).map(p=>{
    const url=origin+route('blog',p)
    return `<item><title>${esc(p.title)}</title><link>${url}</link><guid>${url}</guid><pubDate>${new Date(p.date).toUTCString()}</pubDate></item>`
  }).join('')
  writeFileSync('dist/feed.xml',`<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>Mark Topper Diderichsen</title><link>${origin}/blog/</link><description>Engineering notes and developer news</description>${rss}</channel></rss>`)
  writeFileSync('dist/robots.txt',`User-agent: *\nAllow: /\n\nSitemap: ${origin}/sitemap.xml\n`)
  writeFileSync('dist/sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+paths.map(path=>'<url><loc>'+origin+path+'</loc></url>').join('')+'</urlset>')
  // Page references stay fixed when the archive grows or the menu is reordered.
  const entries=directory.map(([path,title])=>{
    if(!codes[path])throw Error('Missing review code for '+path+' in content/page-codes.json')
    return [path,title,codes[path]]
  })
  writeFileSync('dist/pages.json',JSON.stringify(entries))
  console.log('Generated',paths.length,'pages')
}

// These compositions deliberately don't call page(), detail() or read the published HTML.
// Use the same renderers with small, explicit selections of public sample data.
export function archiveExamples(shell){
  const frame=archiveFrame(shell)
  const project=slug=>projects.find(p=>p.slug===slug)
  const post=articles.find(p=>p.slug==='redis-laravel-locking')
  const prose=content=>`<div class="prose">${content}</div>`
  const sample=(slug,field)=>{
    const {heading,text,[field]:content}=examples[slug]
    return prose(example({heading,text,[field]:content}))
  }
  const coverCodes=read('cover-codes')
  const covers=(label,items)=>`<h2>${label}</h2><div class="cards">${items.map(item=>`
    <a class="entry" href="/panoramas/${item.slug}.webp" target="_blank" rel="noopener">
      ${picture(item)}<span class="mono">${esc(coverCodes[item.slug])}</span>
      ${esc(item.title)} ${arrow}
    </a>`).join('')}</div>`
  const projectSamples=['getpatched','hackeros','sir','testparity','shipper','vulns-cc','hackertxt','dots-to','copenhagen-airport','rema-1000-med-vigo-online-shop','eupry-compliance-platform','laravel-voyager','autoagents','autoskills'].map(project)
  const samples={
    covers:'<div class="cover-collection">'+covers('Projects',projects)+covers('Achievements',milestones)+'</div>',
    heading:heading('Projects','Selected software projects and development tools.'),
    projects:cards(projectSamples,'projects',undefined,'picker'),
    'project-directory':projectDirectory(projectSamples,true),
    'project-paired':projectDirectory(projectSamples),
    catalog:cards(sorted.slice(0,6),'projects'),
    reading:reader('blog',post,date(post),articleText(post)),
    directory:'',
    filters:filters(false)+cards(sorted,'projects'),
    posts:'<div class="posts">'+writing(articles.slice(0,6))+'</div>',
    chapters:chapterRows(chapters.slice(0,5)),
    packages:prose(registry('Packagist','composer',composer.slice(0,2),'https://packagist.org/packages/')),
    employment:prose(employment),
    panorama:'<article class="reader">'+prose(projectLead(project('shipper')))+'</article>',
    gallery:sample('meal4u','images'),
    guides:prose(example(examples['ai-mastery'])),
    steps:sample('shipper','steps'),
    byline:reader('blog',post,date(post),''),
    next:prose(nextLink(articles,0,'blog')),
    certificate:prose(certificate(milestones.find(m=>m.slug==='laravel-certification'))),
    related:prose(related(['/projects/laravel-voyager/','/open-source/'],'Related work')),
    vending:teaMachine,
    video:sample('fuzetea','video'),
    table:sample('testparity','table'),
    single:sample('eventcloud','images'),
    code:prose(articleText(post)),
    legacy,
    download:resumeActions
  }
  const docs={}
  for(const [name,body] of Object.entries(samples)){
    docs['archive-'+name]=frame(body,{footer:name==='directory'})
  }
  for(const job of jobs){
    docs['role-'+job.slug]=frame(rolePage(job,'/components/examples/home-experience.html'),{footer:false})
  }
  // Forward and Back must work even when none of these projects has a public route.
  const cardsForMotion=sorted.slice(0,3)
  docs.transition=frame(cards(cardsForMotion,'projects',p=>'/components/examples/transition-'+p.slug+'.html'),{footer:false})
  for(const p of cardsForMotion){
    docs['transition-'+p.slug]=frame(reader('projects',p,p.category,projectLead(p),
      link('/components/examples/transition.html','← Projects')),{footer:false})
  }

  for(const [id,title,links] of [
    ['outline','On this page',[['#part-one','The request'],['#part-two','The decision']]],
    ['more-reading','Related reading',articles.slice(0,2).map(p=>[route('blog',p),p.title])],
    ['continue-reading','Explore further',[['/projects/','Projects']]]
  ]){
    const sample=id==='outline'?'<h2 id="part-one">The request</h2><p>What does the agent need?</p><h2 id="part-two">The decision</h2><p>Who can approve the request?</p>':''
    docs['proposal-'+id]=frame('<article class="reader">'+suggestion(id,title,links)+sample+'</article>',{footer:false})
  }
  for(const slug of ['hackeros','cloudcollect','eventcloud']){
    const media=examples[slug].images
    for(const option of proposal(slug,media,esc).additions){
      if(option.id==='companion'&&slug!=='hackeros')continue
      docs['proposal-'+option.id]=frame(`<article class="reader cph-reader">${previewSection(option)}</article>`,{caseStudy:true,footer:false})
    }
  }
  docs['guide-stage']=frame(casePage({p:project('ai-mastery'),articles,date,route,esc,item:examples['ai-mastery'],
    back:'',next:'',details:'',caption:captions['ai-mastery']},['screens-b']),{caseStudy:true,footer:false})
  for(const sample of ['laravel-voyager','eupry-compliance-platform','applicator-dev','getpatched','hackeros','pricehunter','avatar-dots-to','sir','shipper','puzzible','hackeros-play','hack-it','hackertxt','hackeros-current','shipper-current','eupry-compliance-platform-current','hack-it-current']){
    const clip=sample==='hackeros-play'?'hackeros-original':sample==='shipper'?'shipper-original':undefined
    const slug=sample==='hackeros-play'?'hackeros':sample.replace(/-current$/,'')
    const originalFilm=['laravel-voyager','hackeros','eupry-compliance-platform','hack-it'].includes(sample)
    const p=project(slug)
    const body=casePage({p,clip,originalFilm,articles,date,route,esc,item:examples[slug],back:'',next:'',
      code:codes[route('projects',p)],caption:captions[slug],details:projectBody(p)},
      ['hero',...(sample==='shipper-current'?['providers']:[]),...(slug==='getpatched'?['releases','feed','terminal','distribution','coverage','gates']:[]),'role','screens','screens-b','screens-c','systems','journey','files','details','articles'])
    docs['case-'+sample]=frame(body,{caseStudy:true,footer:false})
  }
  const stackExample=content=>frame('<article class="reader cph-reader">'+content+'</article>',{caseStudy:true,footer:false})
  docs['stack-stickers']=stackExample(stackBoard(project('scayle-commerce-engine'),esc))
  docs['airport-stack']=stackExample(stackBoard(project('copenhagen-airport'),esc))
  docs['stack-text']=stackExample(stackText(project('scayle-commerce-engine'),esc))
  const p=project('copenhagen-airport')
  const props={p,articles,date,route,esc,item:examples[p.slug],back:'',next:'',details:projectBody(p)}
  for(const id of ['film','hero','role','screens','screens-b','screens-c','systems','journey','files','details','articles']){
    docs['airport-'+id]=frame(casePage(props,[id]),{caseStudy:true,footer:false})
  }
  return docs
}
