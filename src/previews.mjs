// Decorative marks drawn here. Only the product screenshots show actual UI.
const marks={
  outcall:'<path fill="#f74052" d="M4 23 58 7 40 56 26 34z"/><path fill="#980c32" d="m26 34 32-27-25 34-7 12z"/><path fill="#ffe3e4" d="M26 34 15 28 58 7z"/><path fill="#cf082e" d="m33 41 25-34-18 49z"/>',
  autoagents:'<path fill="none" stroke="#085432" stroke-width="4" d="M12 47 32 12l20 35z"/><g fill="#159758"><circle cx="32" cy="12" r="9"/><circle cx="12" cy="47" r="9"/><circle cx="52" cy="47" r="9"/></g><circle cx="32" cy="35" r="9" fill="#073b28" stroke="#bbf596" stroke-width="4"/>',
  'copenhagen-airport':'<path fill="#2144bc" d="M6 22 10 18l21 6L46 9c7-7 14-1 8 6L39 32l7 22-5 4-13-17-10 9 1 8-4 3-5-10-9-5 3-4 7 1 10-10z"/>',
  autoskills:'<path fill="#381e91" d="m3 41 29 15 29-15v5L32 62 3 46z"/><path fill="#7750e9" d="m3 29 29 15 29-15v6L32 51 3 35z"/><path fill="#9172ff" d="m3 18 29-16 29 16-29 16z"/><path fill="#4021ae" d="M3 18l29 16v6L3 24z"/><path fill="#6640e0" d="M61 18 32 34v6l29-16z"/><path fill="white" d="m32 7 3 8 11 3-11 3-3 8-3-8-11-3 11-3z"/>'
}
const projects=[
  ['outcall','Outcall','Agent infrastructure','Choose which files and network destinations a coding agent can reach.',3110],
  ['autoagents','AutoAgents','Developer tools','Find specialist agents for the stack in your repository.',2476],
  ['copenhagen-airport','Copenhagen Airport','Mobile APIs','The services behind flight updates and security wait times.'],
  ['autoskills','AutoSkills','Developer tools','Match reusable skills, rules and tools to a project.',2356]
]
export function previews(arrow){
  const rail=projects.map(([,name],i)=>`<button type="button"><span class="mono">0${i+1}</span>${name}</button>`).join('')
  const cards=projects.map(([slug,name,category,summary,height],i)=>{
    const image=height?`<img data-src="/previews/${slug}.webp" width="1280" height="${height}" alt="">`:
      `<span class="window-phones">${[0,2,1].map(n=>`<img data-src="/showcase/cph/${n}.webp" width="460" height="1000" alt="">`).join('')}</span>`
    return `<a class="work-preview" data-project="${slug}" href="/projects/${slug}/">
      <span class="preview-frame" aria-hidden="true">
        <span class="preview-brand"><span class="preview-mark"><svg viewBox="0 0 64 64" width="44" height="44">${marks[slug]}</svg></span><b>${name}</b></span>
        <span class="preview-window"><span class="preview-scroll">${image}</span></span>
        <span class="preview-track"></span><span class="preview-open">${arrow}</span>
      </span>
      <span class="preview-copy">
        <span class="preview-type mono"><span>0${i+1}</span> ${category}</span>
        <strong role="heading" aria-level="3">${name} ${arrow}</strong>
        <span class="preview-summary">${summary}</span>
      </span>
    </a>`
  }).join('')
  return `<div class="work-heading"><h2>Selected work</h2><div class="work-index" role="group" aria-label="Jump to a project" hidden>${rail}</div></div>
    <div class="work-previews" hidden>${cards}</div>`
}
