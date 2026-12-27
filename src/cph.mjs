import {teaMachine} from './tea.mjs'
import {stackText} from './stack.mjs'
import {filmMode} from './recordings.mjs'
import filmStories from '../content/film-stories.json' with {type:'json'}
import pinnedStills from '../content/film-stills.json' with {type:'json'}
import {reviewTemplate,proposal,previewSection} from './project-review.mjs'
import {demos} from './getpatched-demo.mjs'
import snapshot from '../content/getpatched-stats.json' with {type:'json'}
import {statsMarkup} from './getpatched-stats.mjs'
import {borderBeam} from './beam.mjs'
import {filmArt} from './film-cuts.mjs'
import {cphBrief} from './cph-brief.mjs'
import {icon,projectSections} from './project-sections.mjs'
import {projectStory} from './project-story.mjs'
const plane='<svg aria-hidden="true" viewBox="0 0 32 32" width="24" height="24" fill="currentColor"><path d="M29 14c3 0 3 4 0 4l-10 .7-9 12H7l5.5-12-8-.9L2 22H0l1-6-1-6h2l2.5 4.2 8-.9L7 1h3l9 12.3z"/></svg>'
const device=(image,mark,airportSplash=false)=>`<div class="handset" aria-hidden="true">
  <div class="shell">
    ${Array.from({length:13},(_,i)=>`<div style="--z:${i-13}"></div>`).join('')}
    <div class="edge-key"></div><div class="edge-key"></div>
    <div class="glass"><div class="display">
      <img src="${image}" width="460" height="1000" alt="" fetchpriority="high">
      <div class="splash">${!airportSplash ? `<span>${mark}</span>` : '<img src="/project-icons/copenhagen-airport.webp" alt="" style="position:static;width:50%;height:auto;border-radius:22%">'}</div>
    </div></div>
  </div>
</div>`
const glow='<div class="runway" aria-hidden="true"><div></div></div>'
const controls=`<div class="reel-controls">
  <button type="button" class="reel-play" aria-label="Play film"><svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path hidden d="M5 3h3.5v14H5zM12 3h3.5v14H12z"/><path d="M5 3l12 7-12 7z"/></svg></button>
  <input type="range" min="0" max="18" step="0.05" value="0" aria-label="Film position in seconds">
  <output aria-live="off">0:00 / 0:18</output></div>`
const airportSteps=[
  [0,'Find a flight','Start with the flight search. The app brings departures, arrivals and parking together on its home screen.'],
  [4,'Park at the airport','The parking pass puts the car park, booking dates and a QR code in one place.'],
  [2,'Check the gate','The Barcelona flight shows gate A20. Below it, the passenger can check the current security wait. My services supplied flight and queue updates.'],
  [3,'Find a stop nearby','The airport directory pairs opening hours with a location, so passengers can find food or shops near their gate.'],
  [1,'Follow updates','The lock screen shows that check-in is open, the wait at security and the scheduled departure. Passengers can check all three without opening the app.']
]
export function casePage(props,ids){
  const {p,item,esc,back,details,articles,date,route,next,code='P03'}=props
  const story=p.slug==='copenhagen-airport'?null:projectStory(props)
  const blocks=projectSections({esc,articles,date,route})
  const symbol=story?story.symbol:plane
  const [url,label]=(story?story.mainLink:item.links[0])||[]
  const store=url?`<a class="cph-store" href="${esc(url)}">${esc(label)} →</a>`:''
  const image=story?(story.media[p.slug==='puzzible'?2:0]||story.cover)[0]:'/showcase/cph/2.webp'
  const phone=device(esc(image),symbol)
  const longest=Math.max(...p.title.split(' ').map(word=>word.length))
  const size=Math.min(6.6,81/longest).toFixed(2)
  const tour=layout=>blocks.tour({...(story?story.tour(layout,true):{steps:airportSteps,item}),symbol,layout,primary:layout==='a'})
  const filmTitle=story?esc(p.title):'CPH Airport'
  const frames=story?story.tour('a').item.images:airportSteps.map(([i])=>item.images[i])
  const reviewLinks=[['hero','heading','07A'],['vending','vending','38A'],['providers','providers','37A'],['releases','releases','22A'],['feed','feed','24A'],['role','role','12D'],['terminal','terminal','26A'],['screens','screens','13A'],
    ['screens-b','screens-b','13B'],['screens-c','screens-c','13C'],['systems','systems','15A'],['gates','gates','28A'],['distribution','distribution','23A'],['coverage','coverage','25A'],
    ['journey','journey','11B'],['files','reading-e','09E'],['stack','stack','36C'],['details','technical','21A'],['articles','articles','05A'],['companion','companion','29A']]
  const count=story?story.media.length:airportSteps.length
  const mediaNote=count?count+(count===1?' project visual':' project visuals'):'Illustrations only · Screenshots needed'
  const firstTour=ids.find(id=>id.startsWith('screens'))
  const inline=ids.includes('film')
  const exploreTarget=firstTour||ids.find(id=>['releases','providers','systems'].includes(id))
  const film=p.slug==='hackeros'?'hackeros':p.slug==='getpatched'?'patch':null
  const mode=props.originalFilm?{}:filmMode(props.clip||p.slug)
  const scenes=filmStories[p.slug]
  const player=()=>scenes?`<p class="sr" id="film-description">An 18-second silent film. ${filmTitle}. ${esc(scenes.slice(1).join('. '))}.</p>
    <div class="reel-player">
      <canvas data-story-film="${esc(JSON.stringify({slug:p.slug,title:p.title,scenes}))}" data-art="${p.slug==='brawl-dots-to'?'/previews/brawl.webp':'/panoramas/'+p.slug+'.webp'}" aria-hidden="true" style="position:absolute;width:100%;height:calc(100% - 92px);top:0"></canvas>
      ${controls}
    </div>`:film?`<p class="sr" id="film-description">An 18-second silent film. ${film==='hackeros'?'HackerOS — The last lift. Copenhagen, 02:13. You’re alone, but a second user comes online. A lift camera reveals a courier holding an envelope. Do you open the doors?':'GetPatched backports a fix, rebuilds and tests the package, then publishes a signed release. A simulated Ubuntu server refreshes APT, checks the candidate and upgrades libgit2.'}</p>
    <div class="reel-player">
      <canvas data-${film}-film aria-hidden="true" style="position:absolute;width:100%;height:calc(100% - 92px);top:0"></canvas>
      ${controls}
    </div>`:`<p class="sr" id="film-description">${story?'An 18-second illustrated overview of '+filmTitle+'.':'An 18-second silent film showing the airport app, five passenger screens, flight information and security wait times.'}${firstTour&&!story?' All screens are also available in the walkthrough.':''}</p>
      <div class="reel-player" data-cut="a">
        <div class="film-set">
          ${glow}
          <div class="film-art" aria-hidden="true"></div>
          <div class="film-camera">${story ? phone : device(esc(image),symbol,true)}</div>
          <div class="film-word" aria-hidden="true">${story?filmTitle:'Copenhagen<br>Airport'}</div>
          <div class="film-fleet" aria-hidden="true">${frames.map(([file,,card,glyph,format],i)=>{
            const src=esc(file)
            if(!story)return `<img width="460" height="1000" alt="" src="${src}">`
            if(!card)return `<img class="${format}" alt="" src="${src}">`
            const art=i===0||i===3?`<img alt="" src="${src}">`:icon(glyph)
            return `<div class="film-card">${art}<span>${esc(card)}</span></div>`
          }).join('')}</div>
          <div class="film-info" aria-hidden="true">
            ${story?`<span>${esc(story.label)}</span><strong>${esc(story.from)} ${symbol} ${esc(story.to)}</strong><span>${esc(story.caption)}</span>`:
              `<span>Example &nbsp; / &nbsp; SK1585 &nbsp; / &nbsp; Gate A20</span><strong>CPH ${plane} BCN</strong><span>Security &nbsp; 3–5 min</span>`}</div>
          <div class="film-outro" inert>${symbol}<strong>${filmTitle}</strong>${store}</div>
        </div>
        ${story?.disclosure?`<small class="film-credit">${esc(story.disclosure)}</small>`:''}
        ${controls}
      </div>`
  const parts={
    vending:()=>teaMachine,
    companion:()=>previewSection(proposal(p.slug,story.media,esc).additions.find(a=>a.id==='companion')),
    providers:providerStrip,
    film:()=>`<section class="reel-hero" id="film" data-layout="a" hidden aria-label="${filmTitle} product film" aria-describedby="film-description">
      ${story?'':filmArt(symbol)}
      ${player()}
    </section>`,
    hero:()=>`<div class="cph-hero" id="heading">
      ${glow}
      <div class="cph-copy">
        <div class="cph-label">${symbol} ${story?esc(story.label):'CPH &nbsp; / &nbsp; Mobile app'}</div>
        <h1>${esc(p.title)}</h1>
        <p>${story?esc(story.caption):'I ran the APIs, servers and admin tools behind flight updates and security wait times.'}</p>
        <div class="cph-actions">
          ${mode.none?'':mode.external?`<a class="watch" data-original-film href="${esc(p.video.url)}" target="_blank" rel="noopener">${borderBeam}Original film on YouTube ↗ <span>${esc(p.video.duration)}</span></a>`:`<button type="button" class="watch" hidden>
            ${borderBeam}
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M1 1l12 7-12 7z"/></svg>Play film <span>${mode.duration||'0:18'}</span></button>`}
          ${exploreTarget?`<a href="#${exploreTarget}">${story?'Explore the project':'Explore the app'} ↓</a>`:''}
        </div>
      </div>
      <div class="hero-product${story?.portrait?' tall-device':''}">${phone}</div>
    </div>
    <div class="cph-credit"><span>${story?esc(story.credit):esc(p.role)+' · Novasa Interactive'}</span>${store}</div>
    ${story?.disclosure?`<p class="story-credit">${esc(story.disclosure)}</p>`:''}`,
    role:()=>blocks.role(story?.role||{
      layout:'d',background:'08',
      art:'/showcase/cph/backgrounds/08.webp',
      title:'Behind the departures board',
      summary:'The app shows one departure time. My job was to keep it current, from the scheduled update to the API response.',
      badges:[['clock','Flight times'],['pulse','Security waits'],['api','Mobile APIs'],['server','Servers']]
    }),
    screens:()=>tour('a'),
    'screens-b':()=>tour('b'),
    'screens-c':()=>tour('c'),
    stack:()=>stackText(p,esc),
    systems:()=>blocks.systems(story?.systems||{
      title:'What I worked on',
      topics:[
        ['api','APIs','I maintained the services the mobile app called for flight information and security wait times.'],
        ['clock','Schedules','I automated the scheduled updates that kept departure times and queue estimates current.'],
        ['server','Servers','I ran the production infrastructure behind the mobile services.'],
        ['pulse','Monitoring','I monitored the services that passengers relied on for time-sensitive information.'],
        ['tools','Admin','I owned the administration backend as well as the APIs used by the app.'],
        ['ship','Releases','I updated the platform while keeping the public service running.']
      ]
    }),
    journey:()=>blocks.journey(story?.journey||{
      eyebrow:'Example flight from the app · SK1585',start:'CPH',end:'BCN',transport:plane,
      stages:[['Check-in','Open'],['Security','3–5 min'],['Gate','A20']]
    }),
    articles:()=>blocks.reading(story?.articles||[
      ['php-8-5-upgrade-guide','api','PHP'],
      ['redis-laravel-locking','lock','Data consistency'],
      ['laravel-10','box','Frameworks']
    ])
  }
  const stories=ids.filter(id=>['files','details'].includes(id))
  const stats=p.slug==='getpatched'?statsMarkup(snapshot):{}
  // Keep the stack between the notes and their resource links.
  const embeddedStack=ids.includes('files')&&ids.includes('stack')
  const content=ids.map(id=>{
    if(id==='stack'&&embeddedStack)return ''
    if(stories.includes(id))return id===stories[0]?cphBrief({stack:embeddedStack?parts.stack():'',plane:symbol,details,extras:props.extras?.(story),esc,notes:story?.files,project:story&&p.title},stories):''
    if(Object.hasOwn(demos,id))return demos[id]
    if(Object.hasOwn(stats,id)){
      return `<section id="${id}" data-release-stats="${id}" data-checked="${snapshot.checkedAt}">${stats[id]}</section>`
    }
    return parts[id]()
  })
  return `<article class="reader cph-reader" data-project-sections="${code}"${story?' data-story="'+esc(p.slug)+'" style="--title-size:'+size+'cqw"':''}>
    ${back}
    ${back?reviewTemplate({p,story,esc,code,links:reviewLinks.filter(([key])=>ids.includes(key))}):''}
    ${back?`<nav class="story-review" aria-label="Project review" data-screens="${count}" data-pending="${!!story?.pending}"><b>${code}</b>
      ${reviewLinks.filter(([key])=>ids.includes(key)).map(([,id,key])=>`<a href="#${id}">${key}</a>`).join('')}
      <span>${mediaNote}${story?.pending?' · Project details and articles needed':''}</span></nav>`:''}
    ${ids.some(id=>Object.hasOwn(stats,id)||id==='terminal')?'<script type="module" src="/getpatched-stats.js"></script>':''}
    ${content.join('\n    ')}
    ${next?`<div class="prose">${next}</div>`:''}
    ${ids.includes('hero')&&!mode.none&&!mode.external?`<dialog class="cph-reel" aria-label="${filmTitle} product film" aria-describedby="film-description">
      <button class="reel-close" type="button" aria-label="Close film" autofocus>×</button>
      ${inline?'':mode.markup?mode.markup:pinnedStills.includes(p.slug)?
        player().replaceAll('/panoramas/','/film-stills/'):player()}
    </dialog>`:''}
  </article>`
}

// Provider names and artwork from https://shippercli.com/providers
function providerStrip(){
  const providers=[
    ['coolify','Coolify',true],['ploi','Ploi'],['forge','Forge'],['easypanel','EasyPanel'],
    ['cpanel','cPanel'],['vitodeploy','VitoDeploy',true],['ftp','FTP/FTPS',true]
  ]
  const logos=providers.map(([id,name,mark])=>{
    const night=['ploi','forge','easypanel'].includes(id)
    const logo=(theme,ext)=>`<img data-logo="${theme}" src="/providers/${id}${theme==='dark'?'-dark':''}.${ext}" alt="${mark?'':name}">`
    return `<li>${logo(night?'light':'both',id==='ploi'?'webp':'svg')}${night?logo('dark',id==='ploi'?'png':'svg'):''}${mark?name:''}</li>`
  }).join('')
  return `<section class="provider-strip" id="providers" aria-labelledby="provider-title">
    <h2 id="provider-title">Supported providers</h2>
    <a href="https://shippercli.com/providers">Compare providers →</a>
    <button type="button" hidden>Pause</button>
    <div><ul>${logos}</ul><ul aria-hidden="true">${logos}</ul></div>
  </section>`
}
