const number=n=>n.toLocaleString('en-US')
export function statsMarkup({checkedAt,total,packages,fixes,versions}){
  if(![total,packages,fixes].every(n=>Number.isSafeInteger(n)&&n>=0)||!total||
    !versions.every(([name,n])=>typeof name==='string'&&/^(Ubuntu|Debian) [0-9.]+$/.test(name)&&Number.isSafeInteger(n)&&n>0)||
    versions.reduce((sum,[,n])=>sum+n,0)!==total)throw Error('Invalid release totals')
  const date=new Date(checkedAt)
  const source=`<small>Checked ${date.toISOString().slice(0,16).replace('T',' ')} UTC · <a href="https://getpatched.dev/api/public-releases">GetPatched API ↗</a></small>`
  return {
    releases:`<h2>Public releases</h2>
      <dl>${[[total,'Releases'],[packages,'Source packages'],[fixes,'Unique CVEs fixed']].map(([n,label])=>
        `<div><dt>${label}</dt><dd>${number(n)}</dd></div>`).join('')}</dl>
      <p>A fix can ship on several versions of Linux. Each CVE counts once across all public releases.</p>${source}`,
    distribution:`<h2>Releases by distribution</h2>
      <ul>${versions.map(([name,n])=>`<li><span>${name}</span><meter min="0" max="${total}" value="${n}" aria-label="${name} share of public releases"></meter><b>${number(n)}</b></li>`).join('')}</ul>
      ${source}`
  }
}
