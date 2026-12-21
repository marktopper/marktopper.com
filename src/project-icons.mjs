import {readFileSync} from 'node:fs'
import MarkdownIt from 'markdown-it'

const escape=new MarkdownIt().utils.escapeHtml
const read=name=>JSON.parse(readFileSync('content/'+name+'.json','utf8'))
const titles=new Map(read('projects').map(p=>[p.slug,p.title]))
export const entries=Object.entries(read('project-icons')).map(([id,item])=>{
  const slug=item.project??id
  const title=item.title??titles.get(slug)
  if(!titles.has(slug)||(item.highlight&&!item.included))throw Error('Invalid Explorer entry '+id)
  return {id,slug,title,...item,path:'/project-icons/'+(item.icon??id)+'.'+(item.format??'webp')}
})
const covered=new Set(entries.map(e=>e.slug))
if(covered.size!==titles.size)throw Error('Missing Explorer entries')
export const fieldIcons=[...new Set(entries.filter(e=>e.included).map(e=>e.path))]

export function iconPage(){
  const rows=entries.map(({slug,title,path,source,kind,included,highlight,icon,verified=false})=>
    `<li data-verified="${verified}" data-kind="${kind}" data-state="${highlight?'highlighted':included?'field':'excluded'}">
      <img width="58" height="58" alt="" src="${path}">
      <div><a href="/projects/${slug}/">${escape(title)}</a><br>
      <a class="source" href="${escape(source)}">${icon?'Shared Larapack · ':''}${kind}${kind==='Illustration'?' fallback':''} ↗</a>
      <small>${verified?'✓ Verified':'Unverified'}</small></div>
      <span>Included <b>${included?'Yes':'No'}</b></span>
      <span>Highlighted <b>${highlight?'Yes':'No'}</b></span>
    </li>`).join('')
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex"><title>Project icons · Mark Topper</title>
<style>
:root{color-scheme:light dark;font:16px/1.5 system-ui;background:light-dark(#fafaf7,#101927);color:light-dark(#101927,#f5f7fb)}
body{max-width:920px;margin:auto;padding:4vw}nav,section{display:flex;gap:12px;flex-wrap:wrap;justify-content:space-between}
h1{font-size:clamp(36px,6vw,72px);letter-spacing:-.06em;margin:36px 0 0}
a{color:inherit;text-underline-offset:4px}div a{font-weight:650;text-decoration:none}a:hover{text-decoration:underline}
.source{font-size:14px;font-weight:400;color:light-dark(#34549b,#abc9ff)}
small{display:inline-block;font-size:13px;margin-left:6px;opacity:.8}
[data-verified=true] small{font-weight:650;opacity:1;color:light-dark(#006a4e,#79edbf)}
@media(max-width:800px){section>:is(input,select){flex-basis:40%}}
ul{padding:0}li{display:grid;grid-template-columns:auto 1fr 130px 160px;gap:16px;align-items:center;padding:16px 0;border-top:1px solid #8794ab55}
img{border-radius:23%}span{font-size:14px}input,select{font:inherit;border:1px solid #8794ab99;padding:10px;border-radius:10px;flex:1;min-width:0}
[hidden]{display:none}
@media(max-width:680px){li{grid-template-columns:58px 1fr;gap:6px 12px}div{overflow-wrap:anywhere}span{grid-column:2}section{flex-direction:column}}
</style></head>
<body hidden><nav><a href="/components/">← Library</a><a href="/#explore">View Explorer ↗</a></nav>
<h1>Project icons</h1>
<p>${titles.size} projects · ${fieldIcons.length} distinct icons in the opening animation · ${entries.filter(e=>e.highlight).length} highlighted in the final ring</p>
<p>Open a project by name or check the source below it. Illustrations stand in for missing icons.</p>
<section><input type="search" aria-label="Search projects" placeholder="Search projects">
<select aria-label="Placement"><option value="">All placements</option><option value="highlighted">Highlighted</option><option value="field">Opening only</option><option value="excluded">Excluded</option></select>
<select aria-label="Artwork"><option value="">All artwork</option>${[...new Set(entries.map(e=>e.kind))].sort().map(k=>'<option>'+k+'</option>').join('')}</select>
<select aria-label="Verification"><option value="">All statuses</option><option value="true">Verified</option><option value="false">Unverified</option></select></section>
<p role="status"></p><ul>${rows}</ul>
<script src="/review.js"></script><script>
if(!portfolioReview.showLibrary){
  document.body.replaceChildren()
  location.replace('/')
}else{
  document.body.hidden=false
  const [query,placement,art,verification]=document.querySelectorAll('input,select')
  function filter(){
    let count=0
    for(const row of document.querySelectorAll('li')){
      row.hidden=!row.querySelector('a').textContent.toLowerCase().includes(query.value.trim().toLowerCase())
        || !!(placement.value && placement.value!==row.dataset.state)
        || !!(art.value && art.value!==row.dataset.kind)
        || !!(verification.value && verification.value!==row.dataset.verified)
      if(!row.hidden)count++
    }
    document.querySelector('[role=status]').textContent=count+' shown'
  }
  document.addEventListener('input',filter)
  filter()
}
</script></body></html>`
}
