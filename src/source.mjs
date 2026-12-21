// Each badge opens a project that uses the named technology.
const badges = [
  ['PHP','larapack-dd','#87caff','M8 6 2 12l6 6m8-12 6 6-6 6M14 4l-4 16'],
  ['MySQL','copenhagen-airport','#ffcc58','M4 6a8 3 0 1 0 16 0 8 3 0 1 0-16 0v12c0 4 16 4 16 0V6M4 12c0 4 16 4 16 0'],
  ['React','scayle-commerce-engine','#71eff6','M1 12a11 4 0 1 0 22 0 11 4 0 1 0-22 0M6.5 2.5a11 4 60 1 0 11 19 11 4 60 1 0-11-19M6.5 21.5a11 4 -60 1 0 11-19 11 4 -60 1 0-11 19'],
  ['Laravel','larapack-mobiledetect','#ff7064','M12 2 3 7v10l9 5 9-5V7ZM3 7l9 5 9-5m-9 5v10M8 4l9 5'],
  ['Composer','larapack-hooks','#ffe14b','M4 8l8-5 8 5-8 5zM4 12l8 5 8-5M4 16l8 5 8-5'],
  ['Docker','capture-it','#65bdff','M2 12h16l4-3c0 9-16 15-20 3ZM5 9h1m3 0h1m3 0h1M9 6h1m3 0h1'],
  ['Hooks','voyager-hooks','#6ced9c','M10 5a2 2 0 1 0 4 0 2 2 0 1 0-4 0m2 2v3c0 3 6 1 6 6a6 6 0 0 1-12 0l3 2'],
  ['Doctrine','doctrine-dbal-timestamp-type','#ccb1ff','M6 3H4v18h2M18 3h2v18h-2M9 8l6 4-6 4']
]
function rack(index,projects){
  return '<div class="rack">'+badges.slice(index,index+4).map(([name,slug,color,path],i)=>{
    const [label,target]=projects?.[index+i]??[name,slug]
    const icon=projects?'':`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>`
    return `<a href="/projects/${target}/" style="--paint:${color};--angle:${[-9,7,-12,8][i]*(index?-1:1)}deg;--delay:${100+i*115+index*15}ms">
      <span>${icon}${label}</span></a>`
  }).join('')+'</div>'
}
// Split only ordinary prose. Links and buttons reveal as single units.
function prose(text){
  return text.split(' ').map(word=>'<span>'+word+'</span>').join(' ')
}
export function source(projects){
  return `<section id="source" data-layout="a" aria-label="Open source">
    <div class="valley">
      <div class="folio">
        <div class="floret" aria-hidden="true"></div>
        <div class="spark" aria-hidden="true"></div>
        <div class="anecdote">
          <p>${prose('I started contributing to')} <button type="button" class="year" aria-expanded="false" aria-controls="year-note" disabled>open source.</button> ${prose('One of my early')} <strong><span>PHP</span> <span>packages</span></strong> ${prose('helped Laravel tell a phone from a tablet.')}</p>
          <p>${prose('Later, I maintained')} <a class="voyager" href="/projects/laravel-voyager/"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 17h18l-3 4H6zM5 14l7-12v12zM15 5l5 9h-5z"/></svg>Voyager</a> ${prose('and built a')} <strong>${prose('plugin system')}</strong> ${prose('so teams could add features without editing the admin panel.')}</p>
          <div id="year-note" hidden>✦ &nbsp; First contributions · 2012</div>
        </div>
        ${rack(0,projects)}${rack(4,projects)}
      </div>
    </div>
  </section>`
}
