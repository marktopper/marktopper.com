const number=n=>n.toLocaleString('en-US')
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
      <ol>${recent.map(item=>`<li><strong>${escape(item.source)}</strong><span>${escape(item.name)}</span>
        <time>${new Date(item.date).toISOString().slice(0,16).replace('T',' ')} UTC</time>
        <code>${escape(item.version)}</code></li>`).join('')}</ol>${source}`,
    coverage:`<h2>Package coverage</h2>
      <p>Public releases per source package. A dash means no release appears in the feed.</p>
      <label hidden>Distribution <select><option>All versions</option>${versions.map(([name])=>`<option>${name}</option>`).join('')}</select></label>
      <div class="gp-grid" tabindex="0" role="region" aria-label="Public releases by package and distribution">
      <table><thead><tr><th scope="col">Package</th>${versions.map(([name])=>`<th scope="col">${name}</th>`).join('')}</tr></thead>
      <tbody>${matrix.map(([pkg,counts])=>`<tr><th scope="row">${escape(pkg)}</th>${counts.map(n=>`<td><span${n?' class="gp-count"':''}>${n||'–'}</span></td>`).join('')}</tr>`).join('')}</tbody></table></div>${source}`,
    releases:`<h2>Public releases</h2>
      <dl>${[[total,'Releases'],[packages,'Source packages'],[fixes,'Unique CVEs fixed']].map(([n,label])=>
        `<div><dt>${label}</dt><dd>${number(n)}</dd></div>`).join('')}</dl>
      <p>A fix can ship on several versions of Linux. Each CVE counts once across all public releases.</p>${source}`,
    distribution:`<h2>Releases by distribution</h2>
      <ul>${versions.map(([name,n])=>`<li><span>${name}</span><meter min="0" max="${total}" value="${n}" aria-label="${name} share of public releases"></meter><b>${number(n)}</b></li>`).join('')}</ul>
      ${source}`
  }
}
