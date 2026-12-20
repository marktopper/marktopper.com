import MarkdownIt from 'markdown-it'

// One public origin for all deployments, including local builds and preview URLs.
export const origin='https://marktopper-com-2027.vercel.app'
const name='Mark Topper Diderichsen'
const home=origin+'/'
const md=new MarkdownIt({html:false})
const esc=md.utils.escapeHtml
const author={
  '@type':'Person','@id':home+'#person',name,url:home,
  image:origin+'/work/mark-topper-avatar.jpg',
  jobTitle:'Senior Software Developer',worksFor:{'@type':'Organization',name:'Eupry'},
  sameAs:['https://github.com/marktopper','https://dk.linkedin.com/in/mark-topper-diderichsen-00754070',
    'https://www.toptal.com/developers/resume/mark-topper-diderichsen','https://x.com/marktopper']
}
const site={'@type':'WebSite','@id':home+'#website',url:home,name,inLanguage:'en'}
const landing={
  '/':['Mark Topper Diderichsen · AI tools and backend engineering',
    'Mark Topper Diderichsen is a software engineer in Denmark. Explore his tools for AI coding agents, backend work at Eupry and writing on PHP and Laravel.'],
  '/projects/':['Software projects',
    'Explore Mark’s software projects, from Copenhagen Airport’s mobile APIs to open-source Laravel packages and development tools for AI agents.'],
  '/blog/':['Engineering articles and developer news',
    'Read Mark’s notes on building software, from Laravel and Redis to AI coding agents, alongside weekly updates on languages, frameworks and developer tools.'],
  '/resume/':['Software engineering résumé',
    'Mark Topper Diderichsen’s experience at Eupry, ABOUT YOU, SCAYLE and Novasa Interactive, with selected projects, technical skills and a downloadable résumé.'],
  '/achievements/':['Certifications and milestones',
    'Explore Mark’s certifications, teaching experience, open-source milestones and community events, including Laravel and cybersecurity.'],
  '/open-source/':['Open-source PHP and JavaScript packages',
    'Browse the PHP and JavaScript packages Mark published or helped maintain, including extensions for Laravel Voyager, with links to Packagist and npm.'],
  '/security-work/':['Security projects',
    'Explore Mark’s security projects, including GetPatched and HackerOS, and his experience with cybersecurity training and capture the flag events.'],
  '/career/':['Career chapters',
    'Follow Mark’s career from open-source contributions and Laravel Voyager to mobile services, international commerce and backend development at Eupry.']
}

// Use editorial summaries where a post opens with a question, code or a personal aside.
const summaries={
  'developer-news-2026-12-10':'PHP’s post-quantum support depends on its linked libraries, Go patches need rebuilt binaries, and Laravel adds a queue hook inside workers.',
  'developer-news-2026-11-05':'A look at Go’s JSON v2 guide and Cloudflare D1 result limits, with questions to test when an API or report handles large inputs.',
  'developer-news-2026-10-29':'Node.js 26 enters long-term support, Go explains a certificate update, and Cloudflare limits how long dashboard build logs are available.',
  'developer-news-2026-10-08':'Rust 1.99 stabilizes a C interoperability feature, Cloudflare revises Durable Objects, and Go explains its experimental SIMD library.',
  'developer-news-2026-09-17':'Node.js adds a benchmark runner, Cloudflare introduces permissions for individual Workers, and PHP releases its third 8.6 beta.',
  'developer-news-2026-09-03':'Go publishes a guide to goroutine leaks, Cloudflare enforces D1 free-plan limits, and PHP patches database drivers.',
  'developer-news-2026-08-27':'Rust adds integer formatting for buffers, Laravel adds an Eloquent shortcut for locking rows, and Node.js 24 supports test-scoped logs.',
  'developer-news-2026-08-20':'Go 1.27 adds UUID support, Cloudflare updates TCP forwarding in Workers, and PHP opens the first 8.6 beta for testing.',
  'developer-news-2026-08-13':'Laravel adds a global queue pause switch. Cloudflare announces shared model access and prepaid credits for Workers AI and external providers.',
  'developer-news-2026-07-30':'Node.js issues security updates, Laravel adds calendar-month file logging, and Cloudflare updates the protocol used by its product-specific MCP servers.',
  'developer-news-2026-07-23':'Laravel introduces a model attribute for binding URLs to records, and Next.js fixes an authorization issue affecting some App Router applications.',
  'developer-news-2026-01-01':'Ruby 4.0 ships with a new experimental JIT compiler and a way to isolate Ruby definitions inside a process.',
  'developer-news-2024-10-03':'Cloudflare opens a public beta for searchable Workers logs and makes expanded Node.js compatibility generally available.',
  'interactive-bicycle-ride':'How I built a scrollable bicycle ride through Copenhagen and made the illustrated streets, lights and buildings run smoothly on a phone.',
  'codex-vaultwarden-local-credential-approvals':'How a local MCP broker lets me approve a single Vaultwarden login for Codex while keeping the password out of the agent’s context.',
  'php-8-5-upgrade-guide':'A guide to PHP 8.5 syntax, engine changes and compatibility issues, with a plan for testing an upgrade before deploying it.',
  'redis-laravel-locking':'How to use Redis locks in Laravel to stop concurrent requests from updating the same data at once, with examples and common pitfalls.',
  'laravel-10':'A developer’s look at Laravel 10, including PHP requirements, validation, Eloquent and testing changes.',
  'allowing-geekshop-admin-to-change-role-assigned-to-a-user':'How to let a GeekShop administrator change a user’s assigned role and give another account administrator access.',
  'total-rebuild-of-webman-io':'Why I moved webman.io from Canvas to Laravel and Voyager and how that changed the way I managed the site.',
  'add-social-buttons-to-geekshop-product':'Add Facebook, Twitter and Pinterest sharing buttons to product pages in the default GeekShop theme.',
  'make-custom-404-page-in-geekshop':'Customize the page a visitor sees when a product is missing in GeekShop by updating the product controller and error view.',
  'using-policies-in-laravel-voyager':'Use Laravel policies in Voyager to control which users can edit particular pages in the admin panel.',
  'setup-google-analytics-for-laravel-voyager':'A walkthrough of setting up Google Analytics in the Laravel Voyager dashboard, starting with a Google API client ID.',
  'gta-5-secrets':'How I built an interactive map of hidden locations in GTA 5 without using Google Maps.',
  'flat-design-vs-realism':'A look back at the way inTacto used an interactive website to tell the story of flat design and realism on the web.',
  smartcrop:'SmartCrop is a PHP helper for WideImage that crops and resizes images based on their dimensions and resolution. See the project and source code.'
}

const projectSummaries={
  hackeros:'HackerOS is a free browser game where players learn cybersecurity by investigating fictional cases on a simulated desktop.',
  lick:'Lick pairs live chat with a forum so a quick question can become a titled, categorized discussion that people can find and reply to later.',
  'eupry-compliance-platform':'Mark’s backend engineering work at Eupry spans software architecture, DevOps, reliability and security for a GxP temperature compliance platform.',
  'copenhagen-airport':'How Mark maintained the APIs, scheduled updates and servers that supplied flight information and security wait times to the Copenhagen Airport app.',
  'rema-1000-med-vigo-online-shop':'Mark built APIs, infrastructure and customer support tools for REMA 1000 with Vigo, a marketplace connecting grocery customers with local shoppers.',
  'laravel-voyager':'Mark maintained the Laravel Voyager admin panel, adding multilingual support, Composer plugins and automated tests while managing releases and contributions.',
  outcall:'Outcall lets developers control which files and network destinations a coding agent can access while it works unattended.',
  autoskills:'AutoSkills matches the technologies in a repository with reusable instructions, rules and tools for AI coding assistants.',
  sir:'Mark is building Sir, a personal AI assistant that can work on his computer and bring decisions back to him.',
  'vulns-cc':'Vulns.cc lets readers compare sources side by side when security reports describe the same vulnerability differently.',
  getpatched:'Mark is building GetPatched to bring security fixes from newer releases to selected Ubuntu and Debian packages while teams prepare for an upgrade.',
  pricehunter:'PriceHunter compares prices across EU countries, including shipping costs, so shoppers can see when buying abroad is cheaper.',
  takfordinindsats:'A website redesign concept for Tak For Din Indsats, a Danish organization that helps veterans and frontline staff find support for work-related stress.',
  eventcloud:'Event Cloud lets Western Australian event planners compare and book musicians, photographers and other vendors in one place.',
  fuzetea:'A web application for the Danish launch of Fuze Tea connected a vending machine campaign with social sharing.',
  designdrop:'Design Drop is a graphic resource library with asset previews and a backend designed to support creators and subscriptions.',
  sorgen:'The website for &Sorgen introduces a free Danish grief support app for young people aged 14 to 25 and explains how friends and family can help.',
  corescue:'The team developed the name, visual identity, copy and website for CoRESCUE, an open-source emergency ventilator initiative.'
}

const sentences=new Intl.Segmenter('en',{granularity:'sentence'})
function excerpt(text){
  const first=text.replace(/^#+ [^\n]+\n+/,'').trim().split(/\n\s*\n/)[0]
  const plain=md.utils.unescapeAll(md.renderInline(first).replace(/<[^>]*>/g,'')).replace(/\s+/g,' ').trim()
  if(plain.length<=170)return plain
  let summary=''
  for(const {segment} of sentences.segment(plain)){
    if(summary.length+segment.length>170)break
    summary+=segment
  }
  return summary.trim().length>=75?summary.trim():plain.slice(0,166).replace(/\s+\S*$/,'').replace(/[,.:;]$/,'')+'…'
}

export function metadata(path,{title,record,caption}={}){
  const url=origin+path
  const [section,slug]=path.split('/').slice(1)
  const article=section==='blog'&&!!record
  const overview=landing[path]
  const summary=article?summaries[slug]:section==='projects'?projectSummaries[slug]:undefined
  const description=overview?.[1]||summary||excerpt(record.description||record.intro||record.content)
  let subject=overview?.[0]||title
  if(article)subject=title.replace(/^Developer news · /,'')
  if(caption)subject=title+' · '+caption.replace(/\.$/,'')
  if(section==='career'&&slug)subject=title+' · Career chapters'
  const pageTitle=path==='/'||subject.length>55?subject:subject+' — '+(subject.length>38?'Mark Topper':name)
  const panorama=slug&&['projects','achievements'].includes(section)
  const illustration=article&&slug==='interactive-bicycle-ride'
  const image=origin+(panorama?'/panoramas/'+slug+'.webp':illustration?'/art/railway-lantern.webp':'/portfolio.png')
  const alt=panorama?title+' illustration':illustration?'Railway lantern from the Copenhagen bicycle ride':name+' · Software engineer in Denmark'
  const page={
    '@type':path==='/'?'ProfilePage':overview&&!['/resume/','/security-work/'].includes(path)?'CollectionPage':'WebPage',
    '@id':url+'#webpage',url,name:subject,description,inLanguage:'en',isPartOf:site
  }
  if(path==='/')page.mainEntity=author
  if(article)page.mainEntity={
    '@type':'BlogPosting','@id':url+'#post',headline:title,description,
    datePublished:record.date,author:{'@type':'Person','@id':author['@id'],name,url:home},
    mainEntityOfPage:{'@id':page['@id']},url,inLanguage:'en',image:illustration?image:undefined
  }
  if(path!=='/'){
    const parent=section==='archive'?'projects':section
    const trail=[[home,'Home']]
    if(slug)trail.push([home+parent+'/',landing['/'+parent+'/'][0]])
    trail.push([url,title])
    page.breadcrumb={'@type':'BreadcrumbList',itemListElement:trail.map(([item,name],i)=>
      ({'@type':'ListItem',position:i+1,name,item}))}
  }
  const json=JSON.stringify({'@context':'https://schema.org',...page}).replaceAll('<','\\u003c')
  return `<title>${esc(pageTitle)}</title>
<meta name="description" content="${esc(description)}">
<link rel="canonical" href="${esc(url)}">
<meta property="og:site_name" content="${name}">
<meta property="og:type" content="${article?'article':path==='/'?'profile':'website'}">
<meta property="og:url" content="${esc(url)}">
<meta property="og:title" content="${esc(subject)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:image" content="${esc(image)}">
<meta property="og:image:alt" content="${esc(alt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:creator" content="@marktopper">${article?'\n<meta property="article:published_time" content="'+esc(record.date)+'">':''}
<script type="application/ld+json">${json}</script>`
}
