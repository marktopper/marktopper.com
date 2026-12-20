const notes=[
  ['01','Timing','A quick answer can be out of date.','Even a response that takes milliseconds can carry an old departure time. I automated updates for flights and security waits.'],
  ['02','Access','One flight, two sides.','Passengers checked a flight on their phones. I looked after the APIs behind those screens and the administration backend.'],
  ['03','Uptime','The airport stays open.','I ran the production servers and monitored the services that supplied time-sensitive information to the app.'],
  ['04','Releases','Updates between departures.','Part of my job was changing the platform while keeping the public service available to passengers.']
]
export function cphBrief({plane,details},ids){
  return `<div class="cph-brief" id="reading">
    ${ids.includes('files')?`<section class="brief-files" id="reading-e" aria-label="Engineering story">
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
    </section>`:''}

    ${ids.includes('details')?`<details class="brief-details"><summary>Technical details &amp; milestones <span aria-hidden="true"></span></summary>
      <div class="prose">${details}</div>
    </details>`:''}
  </div>`
}
