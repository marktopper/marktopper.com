// The times, flight and queue estimate are a single example from CPH screenshot 2.
const times=[
  ['Departure','15:25','Barcelona is due to leave at 15:25. If that changes, a fast API can still return the old time. I automated the updates that kept it current.'],
  ['Updated','14:42','The small print shows the last update at 14:42. I maintained the APIs that carried flight information from the scheduled updates to the app.'],
  ['Checked','14:43','The phone reads 14:43, a minute after the last update. A passenger heading to the gate can see how recently the app checked the flight.']
]
const trace=[
  ['Schedule','Pick up the change','I automated the scheduled updates for flight times and security waits. This is where a new estimate enters the system.'],
  ['API','Answer the app','I maintained the APIs that returned flight and security information to the app. A quick response only helps if the underlying data is current.'],
  ['Passenger','Make a decision','A passenger can check the departure time and the queue before heading to the gate. I monitored the services that kept those answers available.']
]
const focus=[
  ['Departure','15:25','The scheduled departure for Barcelona. I maintained the APIs that supplied flight information to the app.'],
  ['Last update','14:42','Look just below the airline. This timestamp lets the passenger judge how recent the information is. I automated those scheduled updates.'],
  ['Security','3–5 min','The app shows a three to five minute wait at security. I automated the updates that kept this estimate current.']
]
const notes=[
  ['01','Timing','A quick answer can be out of date.','Even a response that takes milliseconds can carry an old departure time. I automated updates for flights and security waits.'],
  ['02','Access','One flight, two sides.','Passengers checked a flight on their phones. I looked after the APIs behind those screens and the administration backend.'],
  ['03','Uptime','The airport stays open.','I ran the production servers and monitored the services that supplied time-sensitive information to the app.'],
  ['04','Releases','Updates between departures.','Part of my job was changing the platform while keeping the public service available to passengers.']
]
const buttons=(rows,label)=>`<div class="brief-switch" role="group" aria-label="${label}" hidden>${rows.map(([name],i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`
const textPanels=rows=>`<div class="brief-panels" aria-live="polite" aria-atomic="true">${rows.map(([,title,copy],i)=>`<div ${i?'hidden':''}><strong>${title}</strong><p>${copy}</p></div>`).join('')}</div>`

export function cphBrief({plane,details,shot}){
  return `<section class="cph-brief" id="reading" data-brief="a" aria-label="Engineering story">
    <div class="brief-scene brief-board" data-scene="a">
      <div>
        <span class="brief-label">CPH &nbsp; / &nbsp; App example</span>
        <h2>Three times. <br>One flight.</h2>
        ${buttons(times,'Time on the departure board')}
        <div class="brief-panels" aria-live="polite" aria-atomic="true">${times.map(([label,value,copy],i)=>`<p data-time="${value}" ${i?'hidden':''}><span class="sr">${label} ${value}. </span>${copy}</p>`).join('')}</div>
      </div>
      <div class="split-board" aria-hidden="true">
        <div class="split-top">${plane} <span>Barcelona</span> <b>SK1585</b></div>
        <div class="split-digits">${Array.from(times[0][1],d=>`<span>${d}</span>`).join('')}</div>
        <div class="split-bottom"><span>${times[0][0]}</span><span>Gate &nbsp; A20</span></div>
      </div>
    </div>

    <div class="brief-scene brief-trace" data-scene="b">
      <span class="brief-label">Data flow &nbsp; / &nbsp; SK1585</span>
      <h2>Follow a flight update.</h2>
      <div class="brief-track" hidden>
        <p class="track-help">Drag the plane or choose a stage.</p>
        <div class="brief-rail" aria-hidden="true"><div>${plane}</div></div>
        <input type="range" min="0" max="2" step="1" value="0" aria-label="Stage of the flight update" aria-valuetext="Schedule">
        ${buttons(trace,'Flight update stages')}
      </div>
      <div class="trace-caption"><span aria-hidden="true">01</span>${textPanels(trace)}</div>
    </div>

    <div class="brief-scene brief-window" data-scene="c">
      <div class="window-copy">
        <span class="brief-label">Copenhagen &nbsp; / &nbsp; Developer’s note</span>
        <h2>Before the <br>wheels lift <br><em>off.</em></h2>
        <p>On the way to the airport, you check your departure time. In the terminal, you check the queue. I looked after the updates behind both numbers, from the scheduled jobs to the API the app calls.</p>
      </div>
      <div class="cabin">
        <div class="porthole">
          <img width="1000" height="1000" loading="lazy" src="/art/cph-window.webp" alt="Illustration of a plane wing above the Danish coast at sunset">
          <button type="button" class="window-shade" aria-label="Close window shade" hidden><span></span></button>
        </div>
      </div>
    </div>

    <div class="brief-scene brief-lens" data-scene="d">
      <div>
        <span class="brief-label">Screen detail &nbsp; / &nbsp; SK1585</span>
        <h2>Look closer.</h2>
        ${buttons(focus,'Highlight a detail in the app screenshot')}
        ${textPanels(focus)}
        <a href="${shot}">Full screenshot ↗</a>
      </div>
      <div class="lens-crop">
        <img src="${shot}" width="460" height="1000" alt="CPH app showing the 15:25 departure, the last update at 14:42 and a security wait of 3–5 minutes.">
        <div class="lens-ring" aria-hidden="true"><img src="${shot}" alt="" width="460" height="1000"></div>
      </div>
    </div>

    <div class="brief-scene brief-files" data-scene="e">
      <div class="files-title"><span class="brief-label">Novasa Interactive &nbsp; / &nbsp; CPH</span>
        <h2>Notes from <br>the backend.</h2>
        <div class="file-nav" hidden><button type="button" aria-label="Previous note">←</button><span>01 / 04</span><button type="button" aria-label="Next note">→</button></div>
      </div>
      <div class="note-stack" aria-live="polite" aria-atomic="true">
        ${notes.map(([num,label,title,copy],i)=>`<div class="file-note" ${i?'hidden':''}>
          <div class="brief-label">${num} &nbsp; / &nbsp; ${label} ${plane}</div>
          <strong>${title}</strong><p>${copy}</p>
          <span class="brief-label">Mark Topper Diderichsen</span>
        </div>`).join('')}
      </div>
    </div>

    <details class="brief-details"><summary>Technical details &amp; milestones <span aria-hidden="true"></span></summary>
      <div class="prose">${details}</div>
    </details>
  </section>`
}
