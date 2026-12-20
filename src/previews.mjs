// Decorative marks drawn here. Only the product screenshots show actual UI.
const marks={
  'rema-1000-med-vigo-online-shop':'<path fill="#165699" d="M7 10h10l4 7h38l-8 22H23l-8-24H7z"/><path fill="#fff" d="M26 23h23l-1 4H27zm3 8h17l-2 4H30z"/><g fill="#e23b45"><circle cx="28" cy="50" r="6"/><circle cx="48" cy="50" r="6"/></g>',
  shipper:'<path fill="#193d82" d="m12 26 20 9v23l-20-9z"/><path fill="#3378ea" d="m52 26-20 9v23l20-9z"/><path fill="#6ba6ff" d="m12 26-10-9 20-9 10 9zM32 17l10-9 20 9-10 9z"/><path fill="#a5ceff" d="m12 26 20 9-9 10-20-9zm40 0-20 9 9 10 20-9z"/>',
  sir:'<path fill="#123d34" d="M5 13q13 2 27 13 14-11 27-13v38q-13-2-27-13Q18 49 5 51z"/><rect x="26" y="23" width="12" height="18" rx="4" fill="#c49a46"/>',
  getpatched:'<g transform="rotate(-42 32 32)"><rect x="2" y="20" width="60" height="24" rx="12" fill="#ff6022"/><rect x="22" y="22" width="20" height="20" rx="5" fill="#152744"/><path stroke="white" stroke-width="4" d="M26 32h12m-6-6v12"/></g>',
  hackeros:'<path fill="#112e48" d="m32 3 24 10v17Q54 49 32 61 10 49 8 30V13z"/><path fill="none" stroke="#38dfbc" stroke-width="5" d="m20 20 10 10-10 10m12 0h12"/>',
  testparity:'<path fill="#007d8a" d="M8 52V26h10v26zm19 0V10h10v42zm19 0V19h10v33z"/><path fill="#27c4c5" d="M8 26h10v14H8zm19-16h10v14H27zm19 9h10v17H46z"/>',
  'vulns-cc':'<path fill="#18202c" d="M3 9h14l16 35-6 13z"/><path fill="#fb493f" d="M46 9h15L38 57H27z"/>',
  'dots-to':'<circle cx="16" cy="32" r="9" fill="#4a3294"/><circle cx="37" cy="21" r="9" fill="#f06465"/><circle cx="45" cy="43" r="9" fill="#ffaf42"/>',
  'brawl-dots-to':'<path stroke="#63371e" stroke-width="6" stroke-linecap="round" d="M10 55 48 9m6 46L16 9"/><path fill="#c56c17" d="M8 13 20 4q6 13 13 14L18 31zm48 0L44 4q-6 13-13 14l15 13z"/>',
  mathphp:'<path fill="#6e42d5" d="M10 6h44v13h-7v-5H24l17 18-17 18h23v-5h7v13H10v-6l19-20-19-20z"/>',
  'laravel-voyager':'<path fill="#1c679e" d="M5 42h54L47 54H16zM29 5v33H9z"/><path fill="#39bad1" d="M34 10v28h22z"/><path fill="none" stroke="#195d93" stroke-width="4" d="M9 58q6-5 12 0t12 0 12 0 12 0"/>',
  outcall:'<path fill="#f74052" d="M4 23 58 7 40 56 26 34z"/><path fill="#980c32" d="m26 34 32-27-25 34-7 12z"/><path fill="#ffe3e4" d="M26 34 15 28 58 7z"/><path fill="#cf082e" d="m33 41 25-34-18 49z"/>',
  autoagents:'<path fill="none" stroke="#085432" stroke-width="4" d="M12 47 32 12l20 35z"/><g fill="#159758"><circle cx="32" cy="12" r="9"/><circle cx="12" cy="47" r="9"/><circle cx="52" cy="47" r="9"/></g><circle cx="32" cy="35" r="9" fill="#073b28" stroke="#bbf596" stroke-width="4"/>',
  'copenhagen-airport':'<path fill="#2144bc" d="M6 22 10 18l21 6L46 9c7-7 14-1 8 6L39 32l7 22-5 4-13-17-10 9 1 8-4 3-5-10-9-5 3-4 7 1 10-10z"/>',
  autoskills:'<path fill="#381e91" d="m3 41 29 15 29-15v5L32 62 3 46z"/><path fill="#7750e9" d="m3 29 29 15 29-15v6L32 51 3 35z"/><path fill="#9172ff" d="m3 18 29-16 29 16-29 16z"/><path fill="#4021ae" d="M3 18l29 16v6L3 24z"/><path fill="#6640e0" d="M61 18 32 34v6l29-16z"/><path fill="white" d="m32 7 3 8 11 3-11 3-3 8-3-8-11-3 11-3z"/>'
}
const image=(src,width,height)=>`<img loading="lazy" src="${src}" width="${width}" height="${height}" alt="">`
const screen=(slug,height)=>image('/previews/'+slug+'.webp',1280,height)
const projects=[
  ['outcall','Outcall','Agent infrastructure','Choose which files and network destinations a coding agent can reach.',screen('outcall',3110)],
  ['autoagents','AutoAgents','Developer tools','Find specialist agents for the stack in your repository.',screen('autoagents',2476)],
  ['copenhagen-airport','Copenhagen Airport','Mobile APIs','The services behind flight updates and security wait times.',
    '<span class="window-phones">'+[0,2,1].map(n=>image('/showcase/cph/'+n+'.webp',460,1000)).join('')+'</span>'],
  ['autoskills','AutoSkills','Developer tools','Match reusable skills, rules and tools to a project.',screen('autoskills',2356)],
  ['rema-1000-med-vigo-online-shop','REMA 1000 with Vigo','Grocery delivery','APIs for grocery orders, local deliveries and customer support.',
    image('/showcase/rema-home.webp',990,688)+image('/showcase/rema-web.webp',1076,786)],
  ['shipper','Shipper CLI','Developer tools','Preview a Laravel deployment from a YAML file before making changes.',screen('shipper',2803)],
  ['sir','Sir.sh','Personal AI','I’m building a local AI assistant that brings decisions back to you.',screen('sir',2617)],
  ['getpatched','GetPatched','Package maintenance','Backport security fixes to Ubuntu and Debian packages while teams prepare to upgrade.',screen('getpatched',845)],
  ['hackeros','HackerOS','Browser game','Investigate cybersecurity cases on a simulated desktop.',
    image('/showcase/hackeros/canal.webp',816,459)+image('/showcase/hackeros/lift.webp',1440,810)],
  ['testparity','TestParity','Developer tools','See which lines a file’s own tests cover and which other tests reach by accident.',screen('testparity',3000)],
  ['vulns-cc','Vulns.cc','Security','Compare what different sources say about the same vulnerability.',screen('vulns-cc',3000)],
  ['dots-to','Dots.to','Subdomains','Free subdomains for personal projects, set up by email.',image('/panoramas/dots-to.webp',1536,564)],
  ['brawl-dots-to','brawl.dots.to','Browser game','Wildwood Arena, a WebGL duel in a woodland ring. View the source on GitHub.',
    image('/previews/brawl.svg',1280,832),'https://github.com/marktopper/brawl.dots.to'],
  ['mathphp','MathPHP','PHP library','Evaluate formulas written as text and limit how much work a calculation can take.',screen('mathphp',3000)],
  ['laravel-voyager','Laravel Voyager','Open source','I maintained this Laravel admin panel and added multilingual support and Composer plugins.',
    image('/showcase/voyager/database-manager.png',2224,1540)+image('/showcase/voyager/media_manager.png',2206,1148)]
]
// The project directory can also supply a panorama and initials for older work.
export function previewFrame(slug,name,arrow,panorama='',initials=''){
  const media=projects.find(project=>project[0]===slug)?.[4]
  const still=!media||['dots-to','brawl-dots-to','getpatched'].includes(slug)
  const mark=marks[slug]?`<svg viewBox="0 0 64 64" width="44" height="44">${marks[slug]}</svg>`:initials
  return `<span class="preview-frame" aria-hidden="true">
        <span class="preview-brand"><span class="preview-mark">${mark}</span><b>${name}</b></span>
        <span class="preview-window"><span class="preview-scroll${still?' still':''}">${media||panorama}</span></span>
        ${still?'':'<span class="preview-track"></span>'}<span class="preview-open">${arrow}</span>
      </span>`
}
export function previews(arrow){
  const cards=projects.map(([slug,name,category,summary,,href='/projects/'+slug+'/'],i)=>{
    return `<a class="work-preview" data-project="${slug}" href="${href}">
      ${previewFrame(slug,name,arrow)}
      <span class="preview-copy">
        <span class="preview-type mono"><span>${String(i+1).padStart(2,'0')}</span> ${category}</span>
        <strong role="heading" aria-level="3">${name} ${arrow}</strong>
        <span class="preview-summary">${summary}</span>
      </span>
    </a>`
  }).join('')
  return `<div class="work-heading"><h2>Selected work</h2></div>
    <div class="work-previews">${cards}</div>`
}
