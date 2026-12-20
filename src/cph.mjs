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
  <button type="button" class="reel-play" aria-label="Pause film"><svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3h3.5v14H5zM12 3h3.5v14H12z"/><path hidden d="M5 3l12 7-12 7z"/></svg></button>
  <input type="range" min="0" max="18" step="0.05" value="0" aria-label="Film position in seconds">
  <output aria-live="off">0:00 / 0:18</output></div>`
const steps=[
  [0,'Find a flight','Start with the flight search. The app brings departures, arrivals and parking together on its home screen.'],
  [4,'Park at the airport','The parking pass puts the car park, booking dates and a QR code in one place.'],
  [2,'Check the gate','The Barcelona flight shows gate A20. Below it, the passenger can check the current security wait. My services supplied flight and queue updates.'],
  [3,'Find a stop nearby','The airport directory pairs opening hours with a location, so passengers can find food or shops near their gate.'],
  [1,'Follow updates','The lock screen shows that check-in is open, the wait at security and the scheduled departure. Passengers can check all three without opening the app.']
]
export function cphPage({p,item,esc,back,details}){
  const shots=steps.map(([i,title,description],index)=>{
    const [url,caption]=item.images[i]
    return `<figure data-step="${index}">
      <a class="capture" href="${esc(url)}" aria-label="Open original image — ${esc(caption)}">
        <img src="${esc(url)}" alt="${esc(caption)}" width="460" height="1000"></a>
      <figcaption><span class="stop-number">0${index+1} / 05</span><h3>${title}</h3>
        <p>${description}</p><a class="original-shot" href="${esc(url)}">View full screenshot ↗</a></figcaption>
    </figure>`
  }).join('')
  const store=`<a class="cph-store" href="${esc(item.links[0][0])}">${esc(item.links[0][1])} ↗</a>`
  return `<article class="reader cph-reader">
    ${back}
    <div class="cph-hero">
      ${glow}
      <div class="cph-copy">
        <div class="cph-label">${plane} CPH &nbsp; / &nbsp; Mobile app</div>
        <h1>${esc(p.title)}</h1>
        <p>I ran the APIs, servers and admin tools behind flight updates and security wait times.</p>
        <div class="cph-actions">
          <button type="button" class="watch" hidden><svg width="14" height="16" viewBox="0 0 14 16" aria-hidden="true"><path fill="currentColor" d="M1 1l12 7-12 7z"/></svg>Play film <span>0:18</span></button>
          <a href="#screens">Explore the app ↓</a>
        </div>
      </div>
      <div class="hero-product">${phone}</div>
    </div>
    <div class="cph-credit"><span>${esc(p.role)} · Novasa Interactive</span>${store}</div>
    <section class="cph-tour" id="screens" aria-label="Airport app walkthrough">
      <div class="tour-head"><div class="cph-label">${plane} App walkthrough</div>
        <h2>${esc(item.heading)}</h2>
      </div>
      <div class="cph-deck">${shots}
      <div class="tour-controls" hidden>
        <button type="button" aria-label="Previous app screen">←</button>
        <div class="tour-dots">${steps.map(([,title],i)=>`<button type="button" aria-label="${i+1}. ${title}"></button>`).join('')}</div>
        <button type="button" aria-label="Next app screen">→</button>
      </div>
      </div>
      <span class="sr" role="status"></span>
    </section>
    <div class="cph-lights"><img src="/panoramas/copenhagen-airport.webp" alt="" width="1024" height="376" loading="lazy"></div>
    <div class="prose">${details}</div>
    <dialog class="cph-reel" aria-label="CPH Airport product film" aria-describedby="film-description">
      <p class="sr" id="film-description">An 18-second silent film showing the airport app, five passenger screens, flight information and security wait times. All screens are also available in the walkthrough.</p>
      <button class="reel-close" type="button" aria-label="Close film" autofocus>×</button>
      <div class="film-set">
        ${glow}
        <div class="film-camera">${phone}</div>
        <div class="film-word" aria-hidden="true">Copenhagen<br>Airport</div>
        <div class="film-fleet" aria-hidden="true">${steps.map(([i])=>`<img width="460" height="1000" alt="" src="${esc(item.images[i][0])}">`).join('')}</div>
        <div class="film-info" aria-hidden="true"><span>Example &nbsp; / &nbsp; SK1585 &nbsp; / &nbsp; Gate A20</span><strong>CPH ${plane} BCN</strong><span>Security &nbsp; 3–5 min</span></div>
        <div class="film-outro">${plane}<strong>CPH Airport</strong>${store}</div>
      </div>
      ${controls}
    </dialog>
  </article>`
}
