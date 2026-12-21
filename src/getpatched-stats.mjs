const number=n=>n.toLocaleString('en-US')
const icon=path=>`<svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"><path d="${path}"/></svg>`
const cube=icon('M16 2 29 9v14l-13 7-13-7V9z M3 9l13 7 13-7 M16 16v14')
const symbols=[icon('M2 9l14-7 14 7-14 7z M2 16l14 7 14-7 M2 23l14 7 14-7'),cube,
  icon('M16 2 28 6v8q0 10-12 16Q4 24 4 14V6z M10 15l4 4 8-8')]
export function statsMarkup({checkedAt,total,packages,fixes,versions,matrix,recent}){
  if(![total,packages,fixes].every(n=>Number.isSafeInteger(n)&&n>=0)||!total||
    !versions.every(([name,n])=>typeof name==='string'&&/^(Ubuntu|Debian) [0-9.]+$/.test(name)&&Number.isSafeInteger(n)&&n>0)||
    versions.reduce((sum,[,n])=>sum+n,0)!==total)throw Error('Invalid release totals')
  const date=new Date(checkedAt)
  const source=`<small>Checked ${date.toISOString().slice(0,16).replace('T',' ')} UTC · <a href="https://getpatched.dev/api/public-releases">GetPatched API ↗</a></small>`
  const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')
  if(matrix.length!==packages||!matrix.every(([,row])=>row.length===versions.length&&
    row.every(n=>Number.isSafeInteger(n)&&n>=0))||
    versions.some(([,n],i)=>matrix.reduce((sum,[,row])=>sum+row[i],0)!==n))throw Error('Invalid coverage')
  return {
    feed:`<h2>Latest public releases</h2>
      <ol>${recent.map(item=>`<li><strong>${cube}${escape(item.source)}</strong><span>${escape(item.name)}</span>
        <code>${escape(item.version)}</code>
        <time datetime="${new Date(item.date).toISOString()}">${new Date(item.date).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'short',year:'numeric'})} <span>${new Date(item.date).toISOString().slice(11,16)} UTC</span></time></li>`).join('')}</ol>${source}`,
    coverage:`<h2>Releases by package</h2>
      <label hidden>Distribution <select><option>All versions</option>${versions.map(([name])=>`<option>${name}</option>`).join('')}</select></label>
      <div class="gp-grid" tabindex="0" role="region" aria-label="Public releases by package and distribution">
      <table><thead><tr><th scope="col">Package</th>${versions.map(([name])=>`<th scope="col">${name}</th>`).join('')}</tr></thead>
      <tbody>${matrix.map(([pkg,counts])=>`<tr><th scope="row">${escape(pkg)}</th>${counts.map(n=>`<td><span${n?' class="gp-count"':''}>${n||'–'}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div><p>A dash means no public release appears in the feed.</p>${source}`,
    releases:`<h2>Release overview</h2>
      <dl>${[[total,'Releases'],[packages,'Source packages'],[fixes,'Unique CVEs fixed']].map(([n,label],i)=>
        `<div><dt>${symbols[i]}${label}</dt><dd>${number(n)}</dd></div>`).join('')}</dl>
      <p>A fix can ship on several versions of Linux. Each CVE counts once across all public releases.</p>${source}`,
    distribution:`<div><h2>Package coverage</h2><p>Public releases by distribution version.</p></div>
      <ul>${versions.map(([name,n])=>`<li><span>${name}</span><meter min="0" max="${total}" value="${n}" aria-label="${name} share of public releases"></meter><b>${number(n)}</b></li>`).join('')}</ul>
      ${source}`
  }
}
