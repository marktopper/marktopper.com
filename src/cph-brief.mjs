// The times, flight and queue estimate are a single example from CPH screenshot 2.
const times=[
  ['Departure','15:25','Barcelona is due to leave at 15:25. If that changes, a fast API can still return the old time. I automated the updates that kept it current.'],
  ['Updated','14:42','The small print shows the last update at 14:42. I maintained the APIs that carried flight information from the scheduled updates to the app.'],
  ['Checked','14:43','The phone reads 14:43, a minute after the last update. A passenger heading to the gate can see how recently the app checked the flight.']
]
const notes=[
  ['01','Timing','A quick answer can be out of date.','Even a response that takes milliseconds can carry an old departure time. I automated updates for flights and security waits.'],
  ['02','Access','One flight, two sides.','Passengers checked a flight on their phones. I looked after the APIs behind those screens and the administration backend.'],
  ['03','Uptime','The airport stays open.','I ran the production servers and monitored the services that supplied time-sensitive information to the app.'],
  ['04','Releases','Updates between departures.','Part of my job was changing the platform while keeping the public service available to passengers.']
]
const buttons=(rows,label)=>`<div class="brief-switch" role="group" aria-label="${label}" hidden>${rows.map(([name],i)=>`<button type="button" aria-pressed="${i===0}">${name}</button>`).join('')}</div>`
export function cphBrief({plane,details},ids){
  return `<section class="cph-brief" id="reading" aria-label="Engineering story">
    ${ids.includes('board')?`<div class="brief-scene brief-board" data-scene="a">
      <div>
        <span class="brief-label"><span class="case-code">09A</span>CPH &nbsp; / &nbsp; App example</span>
        <h2>Three times. <br>One flight.</h2>
        ${buttons(times,'Time on the departure board')}
        <div class="brief-panels" aria-live="polite" aria-atomic="true">${times.map(([label,value,copy],i)=>`<p data-time="${value}" ${i?'hidden':''}><span class="sr">${label} ${value}. </span>${copy}</p>`).join('')}</div>
      </div>
      <div class="split-board" aria-hidden="true">
        <div class="split-top">${plane} <span>Barcelona</span> <b>SK1585</b></div>
        <div class="split-digits">${Array.from(times[0][1],d=>`<span>${d}</span>`).join('')}</div>
        <div class="split-bottom"><span>${times[0][0]}</span><span>Gate &nbsp; A20</span></div>
      </div>
    </div>`:''}

    ${ids.includes('files')?`<div class="brief-scene brief-files" id="reading-e" data-scene="e">
      <div class="files-title"><span class="brief-label"><span class="case-code">09E</span>Novasa Interactive &nbsp; / &nbsp; CPH</span>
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
    </div>`:''}

    ${ids.includes('details')?`<details class="brief-details"><summary>Technical details &amp; milestones <span aria-hidden="true"></span></summary>
      <div class="prose">${details}</div>
    </details>`:''}
  </section>`
}
