import {readFileSync} from 'node:fs'
import plans from '../content/project-review.json' with {type:'json'}
import {icon} from './project-sections.mjs'
const stories=JSON.parse(readFileSync('content/project-stories.json','utf8'))
const previews=['autoagents','autoskills','getpatched','hackeros','outcall','shipper','sir']
const samples=['laravel-voyager','vulns-cc','testparity','mathphp']
const disclosures={
  'hack-it':'AI-generated redesign concept with sample machines and player progress.',
  puzzible:'Illustrated screens inspired by the final seconds of the Puzzible film.',
  'letterstack-app':'Screenshots from Letterstack’s public demo with sample data.',
  'laravel-voyager':'AI-generated cover with sample data. Screenshots from the Voyager 1.8 documentation.',
  eventcloud:'Fictional listings, sample prices and AI-generated profile photos.',
  corescue:'Campaign concept with AI-generated mockup and portraits.',
  'sms-frl':'Prototype with sample data.',
  uptimemonitor:'Dashboard designs with sample data.',
  meal4u:'Sample menu and promotional offer.',
  sir:'The AgenticOS dashboard is a concept.',
  fuzetea:'The demonstration uses a replacement clip.',
  'brawl-dots-to':'Wildwood Arena title screen.'
}
const posts={
  php:['php-8-5-upgrade-guide','api','PHP'],
  framework:['laravel-10','box','Laravel'],
  lock:['redis-laravel-locking','database','Data consistency'],
  voyager:['using-policies-in-laravel-voyager','shield','Voyager'],
  analytics:['setup-google-analytics-for-laravel-voyager','pulse','Voyager'],
  agent:['codex-vaultwarden-local-credential-approvals','key','Agent approvals'],
  design:['flat-design-vs-realism','tools','Design'],
  images:['smartcrop','box','Images'],
  shop:['add-social-buttons-to-geekshop-product','tools','Commerce'],
  build:['total-rebuild-of-webman-io','server','Web development']
}
const reading={
  backend:['lock','framework','php'],php:['php','framework','lock'],
  voyager:['voyager','analytics','framework'],design:['design','build','images'],
  visual:['build','images','design'],shop:['shop','design','build'],
  agents:['agent','lock','build'],security:['agent','voyager','lock'],pending:[]
}
const plain=value=>value.replace(/\[([^\]]+)\]\([^)]+\)/g,'$1').replace(/\*\*|`/g,'')
  .replace('For the checkout example above','For a checkout issue')
  .replace('Pick a task below to explore examples from the registry.','Explore tasks in the AutoSkills registry.')
function mediaFor(p,item){
  const media=[]
  if(previews.includes(p.slug))media.push(['/previews/'+p.slug+'.webp',p.slug==='sir'?'Morning briefing':p.title+' website'])
  if(samples.includes(p.slug))media.push(['/previews/'+(p.slug==='laravel-voyager'?'voyager':p.slug)+'.webp',p.title+' · Sample data'])
  if(p.slug==='brawl-dots-to')media.push(['/previews/brawl.webp','Wildwood Arena title screen'],['/previews/brawl-arena.webp','Briarback entering the woodland arena'])
  media.push(...(item?.images||[]))
  if(p.image&&!['eventcloud','rema-1000-med-vigo-online-shop'].includes(p.slug))media.push([p.image,p.imageAlt||p.title+' preview'])
  return media.map(([url,alt])=>{
    const tall=/\/(eventcloud-marketplace|corescue|autoagents|autoskills|shipper|outcall|mobile)\.webp$/.test(url)
    const wide=/\/(voyager|uptimemonitor|sms-frl|hackeros|lick|letterstack)\/|\/(rema-(home|list|web|basket)|gallery|spread|desktop|larapack|sir|pricehunter)\.webp$|^\/previews\//.test(url)
    return [url,alt,null,null,tall?'tall':wide?'wide':'']
  })
}

// Editorial content is separate from the page composition and its review codes.
export function projectStory({p,item,caption}){
  const {from,to,stages,reading:group,captions,noteIntro}=stories[p.slug]
  const pending=group==='pending'
  const art='/panoramas/'+p.slug+'.webp'
  const media=mediaFor(p,item)
  const disclosure=disclosures[p.slug]||(samples.includes(p.slug)?'AI-generated mockup with sample data.':'')
  const cover=[art,p.title+' illustration']
  const description=plain(p.description)
  const title=p.detailsHeading||'A work in progress'
  const portrait=['puzzible','rema-1000-med-vigo-online-shop','meal4u','sorgen','fuzetea','ai-mastery'].includes(p.slug)
  const status=p.tags.includes('development')?'In development':p.tags.includes('archived')?'Archived':''
  const glyphs=['box','tools','pulse']
  const stagesWithIcons=stages.map(([label,copy],i)=>[glyphs[i],label,copy])
  const topics=[...stagesWithIcons,['api','Project',caption],['server','Scope',p.role],
    status?['clock','Status',status]:['box','Field',p.category]]
  const notes=[noteIntro||p.context,...p.details,...(p.sections||[]).flatMap(s=>s.paragraphs),
    p.studio?.description,item?.text,...stages.map(s=>s[1]),description].filter(Boolean).map(plain)
  const files=notes.slice(0,4).map((text,i)=>{
    const label=i===0?'Context':'Project notes'
    const lead=text.match(/^(.{12,77}?[.?!]) (.{30,})$/)
    return ['0'+(i+1),label,...(i===0?[title,text]:lead?[lead[1],lead[2]]:['',text])]
  })
  const mainLink=p.slug==='takfordinindsats'&&item?.links?.length?[item.links[0][0],'Tak For Din Indsats · Contact']:
    p.video?[p.video.url,p.video.title]:p.link?[p.link,p.slug==='sir'?'Read the AgenticOS proposal':p.link.startsWith('https://github.com/')?'Source on GitHub':'Visit '+p.title]:
    p.repository?['https://github.com/'+p.repository,'Source on GitHub']:item?.links?.[0]
  const label=pending?'In development':p.category

  // The three layouts start at different points. Keep every available original
  // in technical details, including the rest of a gallery with over five images.
  const tour=(layout,walkthrough=false)=>{
    const start=layout==='a'?0:Math.max(0,media.length-5)
    const images=media.slice(start,start+5)
    const frames=[...images]
    const cards=[...stages,[p.title,caption],[p.tech?.[0]||label,description]]
    const selected=walkthrough&&plans[p.slug][0]===layout&&images.length>=3
    while(!selected&&frames.length<5){
      const index=frames.length-images.length
      frames.push([...cover,cards[index][0],glyphs[index%3]])
    }
    const steps=frames.map(([,alt,card],i)=>{
      if(card)return [i,card,cards[i-images.length][1]]
      const [headline,...copy]=alt.split(' · ')
      const note=captions?.[start+i]
      return [i,headline,note||copy.join(' · ')||stages[i%3][1]]
    })
    const heading=selected&&item?.heading?item.heading:layout==='a'?item?.heading||p.title:layout==='b'?from+' → '+to:title
    return {steps,item:{images:frames,heading},disclosure,label:media.length?'Project walkthrough':'Illustrated overview'}
  }
  return {
    media,cover,caption,files,tour,mainLink,from,to,label,portrait,pending,disclosure,
    symbol:p.slug==='hack-it'?'<img class="hack-mark" src="/project-icons/hack-it.webp" width="32" height="32" alt="">':icon('box'),
    credit:[p.role,status].filter(Boolean).join(' · '),
    role:{layout:'d',art,title,summary:description,badges:[...stagesWithIcons,['api',p.tech?.[0]||label]]},
    systems:{title:pending?'Open questions':plans[p.slug][1],topics},
    journey:{eyebrow:p.title+(pending?' · In development':' · At a glance'),start:from,end:to,transport:icon(group==='visual'?'pulse':group==='shop'?'box':'api'),
      stages:stages.map(([value],i)=>['0'+(i+1),value])},
    articles:reading[group].map(key=>posts[key])
  }
}
