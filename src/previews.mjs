import {entries} from './project-icons.mjs'

// Key by registry ID so the ABOUT YOU highlight cannot replace SCAYLE.
const appIcons=new Map(entries.map(({id,path})=>[id,path]))

const image=(src,width,height)=>`<img loading="lazy" src="${src}" width="${width}" height="${height}" alt="">`
const screen=(slug,height)=>image('/previews/'+slug+'.webp',1280,height)
const sample=slug=>image('/previews/'+slug+'.webp',1536,1024)
const phones=order=>'<span class="window-phones">'+order.map(n=>image('/showcase/cph/'+n+'.webp',460,1000)).join('')+'</span>'
const directoryMedia=new Map([
  ['eupry-compliance-platform',screen('eupry-compliance-platform',688)],
  ['sir',screen('sir',832)],
  ['getpatched',screen('getpatched',845)],
  ['copenhagen-airport',phones([0,2,1])],
  ['laravel-voyager',sample('voyager')],
  ['hackeros',screen('hackeros',832)],
  ['testparity',sample('testparity')],
  ['vulns-cc',sample('vulns-cc')],
  ['dots-to',image('/panoramas/dots-to.webp',1536,564)],
  ['brawl-dots-to',image('/previews/brawl.svg',1280,832)],
  ['mathphp',sample('mathphp')],
  ['autoagents',screen('autoagents',2476)],
  ['autoskills',screen('autoskills',2356)]
])
const selectedWork=[
  ['outcall','Outcall','Agent infrastructure','Choose which files and network destinations a coding agent can reach.',screen('outcall',3110)],
  ['copenhagen-airport','Copenhagen Airport','Mobile APIs','The services behind flight updates and security wait times.',
    phones([0,2,1,3,4])],
  ['rema-1000-med-vigo-online-shop','REMA 1000 with Vigo','Grocery delivery','APIs for grocery orders, local deliveries and customer support.',
    image('/showcase/rema-home.webp',990,688)+image('/showcase/rema-web.webp',1076,786)],
  ['shipper','Shipper CLI','Developer tools','Preview a Laravel deployment from a YAML file before making changes.',screen('shipper',2803)],
  ['sir','Sir AgenticOS','Personal AI','I’m designing a local system that keeps watch over my projects between conversations.',screen('sir-tall',1800)],
  ['getpatched','GetPatched','Package maintenance','Backport security fixes to Ubuntu and Debian packages while teams prepare to upgrade.',screen('getpatched-tall',2548)],
]
// The project directory can also supply a panorama for older work.
export function previewFrame(slug,name,arrow,panorama=''){
  const selected=selectedWork.find(project=>project[0]===slug)?.[4]
  const media=panorama?directoryMedia.get(slug)??selected:selected
  const still=!media||['dots-to','brawl-dots-to','getpatched','eupry-compliance-platform'].includes(slug)&&!!panorama
  const icon=appIcons.get(slug)
  if(!icon)throw Error('Missing project card icon for '+slug)
  return `<span class="preview-frame" aria-hidden="true">
        <span class="preview-brand"><span class="preview-mark" style="background-image:url(${icon})"></span><b>${name}</b></span>
        <span class="preview-window"><span class="preview-scroll${still?' still':''}">${media||panorama}</span></span>
        ${still?'':'<span class="preview-track"></span>'}<span class="preview-open">${arrow}</span>
      </span>`
}
export function previews(arrow){
  const cards=selectedWork.map(([slug,name,category,summary],i)=>{
    return `<a class="work-preview" data-project="${slug}" href="/projects/${slug}/">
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
