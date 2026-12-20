export const plane=`<div class="plane">
    <svg viewBox="0 0 150 88" width="150" height="88">
      <defs>
        <linearGradient id="topWing" x2=".6" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#deeaff"/></linearGradient>
        <linearGradient id="bottomWing" x2=".14" y2="1"><stop stop-color="#fbfdff"/><stop offset="1" stop-color="#fff7df"/></linearGradient>
        <linearGradient id="fold" x2="1" y2=".16"><stop stop-color="#5a7db4"/><stop offset="1" stop-color="#c1dffe"/></linearGradient>
      </defs>
      <g stroke-width=".8" stroke-linejoin="round">
        <path d="M6 4 146 41 35 44Z" fill="url(#topWing)" stroke="#bed2ee"/>
        <path d="m35 44 111-3L30 71Z" fill="url(#fold)" stroke="#7e9bc6"/>
        <path d="m30 71 20-19 96-11Z" fill="#355990" stroke="#7096c4"/>
        <path d="M50 52 146 41 9 84Z" fill="url(#bottomWing)" stroke="#cdddf6"/>
        <path d="M35 44 146 41 50 52" fill="none" stroke="white" stroke-width="1.3"/>
        <path d="m28 10 25 33-9 .7L20 8z" fill="#ff613b"/>
        <path d="m32 66 8-6 7 12-9 3z" fill="#ff613b"/>
      </g>
    </svg>
  </div>`
const labels={airport:'F02 · Airport',food:'F03 · Meal4U',grocery:'F04 · Vigo'}
const stops={
  airport:`<article id="airport">
      <div class="stage" aria-hidden="true">
        <div class="device cph"><img src="/showcase/cph/2.webp" alt=""></div>
        <div class="device cph"><img src="/showcase/cph/4.webp" alt=""></div>
      </div>
      <div class="copy">
        <small>01 &nbsp; / &nbsp; Aviation</small>
        <h3>Copenhagen<br>Airport</h3>
        <p>I ran the APIs and infrastructure that kept passengers up to date on flight changes and security wait times.</p>
        <a href="/projects/copenhagen-airport/">Explore the app <span>↗</span></a>
      </div>
    </article>`,
  food:`<article id="food">
      <div class="stage" aria-hidden="true">
        <div class="device menu"><img src="/studio/meal4u/nearby.webp" alt=""></div>
        <div class="device menu"><img src="/studio/meal4u/menu.webp" alt=""></div>
      </div>
      <div class="copy">
        <small>02 &nbsp; / &nbsp; Food delivery</small>
        <h3>Meal4U</h3>
        <p>A postcode brings up nearby restaurants. Diners can compare delivery times, pick a pizza and choose the toppings.</p>
        <a href="/projects/meal4u/">See the ordering flow <span>↗</span></a>
      </div>
    </article>`,
  grocery:`<article id="grocery">
      <div class="stage" aria-hidden="true">
        <div class="device grocery"><img src="/showcase/rema-phone.webp" alt=""></div>
        <div class="device list"><img src="/showcase/rema-shared.webp" alt=""><img src="/showcase/rema-offers.webp" alt=""></div>
      </div>
      <div class="copy">
        <small>03 &nbsp; / &nbsp; Groceries</small>
        <h3>REMA 1000<br>with Vigo</h3>
        <p>I built services for grocery orders, in-store purchase checks and customer support across Denmark.</p>
        <a href="/projects/rema-1000-med-vigo-online-shop/">View the project <span>↗</span></a>
      </div>
    </article>`,
}
// The path is calculated from the included gates. Library examples choose their own stops.
export function flightPage(ids){
  return `<!doctype html>
<html lang="en" data-route="glide">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Paper flight · Mark Topper</title>
<meta name="description" content="Fly through three mobile projects from Mark Topper’s portfolio, from the airport to the dinner table.">
<link rel="icon" type="image/png" sizes="64x64" href="/kiln.png">
<link rel="stylesheet" href="/flight/flight.css">
<link rel="stylesheet" href="/kiln.css">
<link rel="stylesheet" href="/transitions.css">
<link rel="stylesheet" href="/flight/flyers.css">
<script>
  // Stage the first frame only briefly if scripts or styles are slow to load.
  if(window.IntersectionObserver){
    document.documentElement.classList.add('preparing')
    setTimeout(()=>document.documentElement.classList.remove('preparing'),700)
  }
</script>
<script defer src="/entrances.js"></script>
<script defer src="/review.js"></script>
<script defer src="/flight/flight.js"></script>
</head>
<body>
<a class="skip" href="#work">Skip to selected work</a>
<header>
  <a class="brand" href="/" aria-label="Mark Topper portfolio"><img src="/logos/w.webp" width="48" height="31" alt=""></a>
  <button type="button" id="flyer-toggle" popovertarget="flyers" hidden>19A</button>
  <div id="flyers" popover role="group" aria-label="19 · Flying object"></div>
  <nav aria-label="Flight path" hidden>
    <button data-choice="glide" aria-pressed="true"><b>A</b> Glide</button>
    <button data-choice="weave" aria-pressed="false"><b>B</b> Weave</button>
    <button data-choice="loop" aria-pressed="false"><b>C</b> Loop</button>
  </nav>
  <div class="tools" hidden>
    <button id="theme" aria-label="Dark mode" aria-pressed="false"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path class="moon" d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 1v3m0 16v3M1 12h3m16 0h3M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2"/></g></svg></button>
    <button id="play"><svg viewBox="0 0 20 20" fill="currentColor" aria-hidden="true"><path d="M5 3l12 7-12 7Z"/><path hidden d="M4 3h4v14H4zm8 0h4v14h-4z"/></svg><span>Play flight</span></button>
  </div>
</header>
<main id="top">
  <div class="departure">
    <div class="sky" aria-hidden="true"></div>
    <div class="identity">
      <h1>Mark <span>Topper</span></h1>
      <p>Backend engineer in Denmark.</p>
    </div>
    <a class="go" href="#work"><span>Explore the work</span> <span aria-hidden="true">↓</span></a>
  </div>
  <section id="work" aria-labelledby="selected">
    <h2 id="selected">Selected work</h2>
${ids.map(id=>stops[id]).join('\n')}
  </section>
  <footer>
    <div class="coast" aria-hidden="true"></div>
    <div class="arrival" id="arrival">
      <h2>Get in touch</h2>
      <a class="email" href="mailto:mark@diderichsen.com">mark@diderichsen.com <span>↗</span></a>
    </div>
    <div class="links"><a href="/">← Portfolio</a><a href="/projects/">All projects</a><a href="#top">Back to top ↑</a></div>
  </footer>
</main>
<div class="flight" aria-hidden="true">
  <svg class="wake"><path class="shade"/><path class="dashes"/></svg>
  ${plane}
</div>
<aside hidden aria-label="Flight review">
  <select id="pages" aria-label="Choose page"><option value="/flight/">P02 · Paper Flight</option></select>
  <select id="stops" aria-label="Choose flight section">
    <option value="top">F01 · Takeoff</option>
    ${ids.map(id=>`<option value="${id}">${labels[id]}</option>`).join('\n')}
    <option value="arrival">F05 · Arrival</option>
  </select>
  <a id="apply" href="/">Fly on home</a>
  <button id="collapse" aria-expanded="true" aria-label="Toggle flight review">×</button>
</aside>
</body></html>
`
}
