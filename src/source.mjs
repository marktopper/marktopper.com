import {entries} from './project-icons.mjs'

const badges=[
  ['Voyager','laravel-voyager','#80caff'],
  ['Larapack','larapack-hooks','#ffd85b'],
  ['MathPHP','mathphp','#70ebbb'],
  ['Letterstack','letterstack-app','#ff887a'],
  ['GetPatched','getpatched','#ffda59'],
  ['Outcall','outcall','#ffb8df'],
  ['Sir','sir','#63dcff'],
  ['TestParity','testparity','#ceb5ff']
]
function rack(index){
  return '<div class="rack">'+badges.slice(index,index+4).map(([label,slug,color],i)=>{
    const icon=entries.find(item=>item.slug===slug).path
    return `<a href="/projects/${slug}/" style="--paint:${color};--angle:${(index?[8,-6,10,-8]:[-9,6,-7,8])[i]}deg;--delay:${100+i*115+index*15}ms">
      <span><img src="${icon}" alt="" width="32" height="32">${label}</span></a>`
  }).join('')+'</div>'
}
// Split only ordinary prose so the year button reveals as one unit.
function prose(text){
  return text.split(' ').map(word=>'<span>'+word+'</span>').join(' ')
}
// Position decorative stars in the margins of the project story.
function stars(){
  const points=[
    [6,12,25],[19,6,14],[32,13,34],[49,7,18],[64,12,27],[79,6,15],[94,11,30],
    [10,92,17],[24,86,32],[40,94,22],[55,87,15],[71,92,35],[88,86,21],[97,94,13]
  ]
  return `<div class="repo-stars" aria-hidden="true">${points.map(([x,y,size],i)=>
    `<svg viewBox="0 0 24 24" style="left:${x}%;top:${y}%;--size:${size};--tilt:${i*17%40-20}deg">
      <path d="M12 2 15.1 8.5 22.3 9.5 17 14.6 18.3 21.8 12 18.4 5.7 21.8 7 14.6 1.7 9.5 8.9 8.5Z"/>
    </svg>`).join('')}</div>`
}
export function source(){
  return `<section id="source" data-layout="a" aria-label="Open source">
    <div class="valley">
      <div class="folio">
        ${stars()}
        <div class="anecdote">
          <p>${prose('When I solve the same problem twice, I start wondering')} <strong>${prose('who else')}</strong> ${prose('could use the solution.')}</p>
          <p>${prose('That’s how my')} <button type="button" class="year" aria-expanded="false" aria-controls="year-note" disabled>open source</button> ${prose('work grew from a handful of')} <strong>${prose('PHP packages')}</strong> ${prose('into tools for testing code, patching software and running')} <strong>${prose('AI agents.')}</strong></p>
          <div id="year-note" hidden>✦ &nbsp; First contributions · 2012</div>
        </div>
        ${rack(0)}${rack(4)}
      </div>
    </div>
  </section>`
}
