import {filmArt} from './film-cuts.mjs'
import {cphBrief} from './cph-brief.mjs'
import {projectSections} from './project-sections.mjs'
// Copenhagen Airport is the only project with a custom presentation.
const plane='<svg aria-hidden="true" viewBox="0 0 32 32" width="24" height="24" fill="currentColor"><path d="M29 14c3 0 3 4 0 4l-10 .7-9 12H7l5.5-12-8-.9L2 22H0l1-6-1-6h2l2.5 4.2 8-.9L7 1h3l9 12.3z"/></svg>'
const phone=`<div class="handset" aria-hidden="true">
  <div class="shell">
    ${Array.from({length:13},(_,i)=>`<div style="--z:${i-13}"></div>`).join('')}
    <div class="edge-key"></div><div class="edge-key"></div>
    <div class="glass"><div class="display">
      <img src="/showcase/cph/2.webp" width="460" height="1000" alt="" fetchpriority="high">
      <div class="splash"><span>${plane}</span></div>
    </div></div>
  </div>
</div>`
const glow='<div class="runway" aria-hidden="true"><div></div></div>'
const controls=`<div class="reel-controls">
  <button type="button" class="reel-play" aria-label="Play film"><svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path hidden d="M5 3h3.5v14H5zM12 3h3.5v14H12z"/><path d="M5 3l12 7-12 7z"/></svg></button>
  <input type="range" min="0" max="18" step="0.05" value="0" aria-label="Film position in seconds">
  <output aria-live="off">0:00 / 0:18</output></div>`
const steps=[
  [0,'Find a flight','Start with the flight search. The app brings departures, arrivals and parking together on its home screen.'],
  [4,'Park at the airport','The parking pass puts the car park, booking dates and a QR code in one place.'],
  [2,'Check the gate','The Barcelona flight shows gate A20. Below it, the passenger can check the current security wait. My services supplied flight and queue updates.'],
  [3,'Find a stop nearby','The airport directory pairs opening hours with a location, so passengers can find food or shops near their gate.'],
  [1,'Follow updates','The lock screen shows that check-in is open, the wait at security and the scheduled departure. Passengers can check all three without opening the app.']
]
export function cphPage({p,item,esc,back,details,articles,date,route,next},ids){
  const blocks=projectSections({esc,articles,date,route})
  const store=`<a class="cph-store" href="${esc(item.links[0][0])}">${esc(item.links[0][1])} ↗</a>`
  const tour=layout=>blocks.tour({steps,item,symbol:plane,layout,primary:layout==='a'})
  const firstTour=ids.find(id=>id.startsWith('screens'))
  const inline=ids.includes('film')
  const player=()=>`<p class="sr" id="film-description">An 18-second silent film showing the airport app, five passenger screens, flight information and security wait times.${firstTour?' All screens are also available in the walkthrough.':''}</p>
      <div class="reel-player" data-cut="a">
        <div class="film-set">
          ${glow}
          <div class="film-art" aria-hidden="true"></div>
          <div class="film-camera">${phone}</div>
          <div class="film-word" aria-hidden="true">Copenhagen<br>Airport</div>
          <div class="film-fleet" aria-hidden="true">${steps.map(([i])=>`<img width="460" height="1000" alt="" src="${esc(item.images[i][0])}">`).join('')}</div>
          <div class="film-info" aria-hidden="true"><span>Example &nbsp; / &nbsp; SK1585 &nbsp; / &nbsp; Gate A20</span><strong>CPH ${plane} BCN</strong><span>Security &nbsp; 3–5 min</span></div>
          <div class="film-outro" inert>${plane}<strong>CPH Airport</strong>${store}</div>
        </div>
        ${controls}
      </div>`
  const parts={
    film:()=>`<section class="reel-hero" id="film" data-layout="a" hidden aria-label="CPH Airport product film" aria-describedby="film-description">
      ${filmArt(plane)}
      ${player()}
    </section>`,
    hero:()=>`<div class="cph-hero">
      ${glow}
      <div class="cph-copy">
        <div class="cph-label">${plane} CPH &nbsp; / &nbsp; Mobile app</div>
        <h1>${esc(p.title)}</h1>
        <p>I ran the APIs, servers and admin tools behind flight updates and security wait times.</p>
        <div class="cph-actions">
          <button type="button" class="watch" hidden>
            <span class="watch-beam" aria-hidden="true"><i></i><i></i><i></i><i></i></span>
            <svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M1 1l12 7-12 7z"/></svg>Play film <span>0:18</span></button>
          ${firstTour?`<a href="#${firstTour}">Explore the app ↓</a>`:''}
        </div>
      </div>
      <div class="hero-product">${phone}</div>
    </div>
    <div class="cph-credit"><span>${esc(p.role)} · Novasa Interactive</span>${store}</div>`,
    role:()=>blocks.role({
      art:'/panoramas/copenhagen-airport.webp',
      title:'Behind the departures board',
      summary:'The app shows one departure time. My job was to keep it current, from the scheduled update to the API response.',
      badges:[['clock','Flight times'],['pulse','Security waits'],['api','Mobile APIs'],['server','Servers']]
    }),
    screens:()=>tour('a'),
    'screens-b':()=>tour('b'),
    'screens-c':()=>tour('c'),
    systems:()=>blocks.systems({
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
    journey:()=>blocks.journey({
      eyebrow:'Example flight from the app · SK1585',start:'CPH',end:'BCN',transport:plane,
      stages:[['Check-in','Open'],['Security','3–5 min'],['Gate','A20']]
    }),
    articles:()=>blocks.reading([
      ['interactive-bicycle-ride','bike','Portfolio'],
      ['redis-laravel-locking','lock','Data consistency'],
      ['laravel-10','box','Frameworks']
    ])
  }
  const stories=ids.filter(id=>['board','files','details'].includes(id))
  const content=ids.map(id=>{
    if(stories.includes(id))return id===stories[0]?cphBrief({plane,details},stories):''
    return parts[id]()
  })
  return `<article class="reader cph-reader" data-project-sections>
    ${back}
    ${content.join('\n    ')}
    ${next?`<div class="prose">${next}</div>`:''}
    ${ids.includes('hero')?`<dialog class="cph-reel" aria-label="CPH Airport product film" aria-describedby="film-description">
      <button class="reel-close" type="button" aria-label="Close film" autofocus>×</button>
      ${inline?'':player()}
    </dialog>`:''}
  </article>`
}
