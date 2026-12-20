import {readFileSync} from 'node:fs'
import MarkdownIt from 'markdown-it'
const projects=JSON.parse(readFileSync('content/projects.json','utf8'))
const escape=new MarkdownIt().utils.escapeHtml
const controls=label=>`<div class="film-tools" hidden>
  <button type="button" class="film-toggle" aria-label="Pause ${label}">
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M5 3h3.5v14H5zM12 3h3.5v14H12z"/><path hidden d="M5 3l12 7-12 7z"/></svg>
  </button>
  <button type="button" class="film-skip" aria-label="Skip ${label} animation" title="Skip animation">
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="currentColor"><path d="M4 3l9 7-9 7zM14 3h2v14h-2z"/></svg>
  </button>
  <button type="button" class="film-replay" aria-label="Replay ${label}" title="Replay">
    <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 8a7 7 0 1 1 .8 6M3 3v5h5"/></svg>
  </button>
</div>`
const letters=s=>[...s].map(c=>`<span>${c===' '?'&nbsp;':c}</span>`).join('')
export function typeFilm(){
  return `<section id="type" data-layout="a" aria-labelledby="type-title">
    <div class="type-mat">
      <div class="type-screen">
        <h2 id="type-title" aria-label="I write about software, from PHP to AI.">
          <span class="type-lines" aria-hidden="true">
            <span class="type-line"><span class="lead-letters">${letters('I')}</span> <span class="picked">write<svg viewBox="0 0 26 30"><path d="M2 2l21 16-10 1-3 9z" fill="#121622" stroke="#f8fbff" stroke-width="1.4"/></svg></span> <span class="lead-letters">${letters('about')}</span></span>
            <span class="type-line"><span class="spectrum">software,</span> <span class="typed">${letters('from')}</span></span>
            <span class="type-line"><span class="chrome-type">${letters('PHP')}</span> <span class="typed">${letters('to AI.')}</span></span>
          </span>
        </h2>
        <canvas aria-hidden="true"></canvas>
        <div class="tumbling chrome-type" aria-hidden="true">${letters('PHP')}</div>
        <a class="read-film" href="/blog/">Read all @articleCount posts @arrow</a>
        ${controls('lettering')}
      </div>
    </div>
  </section>`
}
const tiles=[
  ['laravel-voyager','#101014'],
  ['copenhagen-airport','#ff723f','M6 30l16-10 1-11q2-9 5 0l1 11 15 10v4l-16-5-1 10 5 4v2l-7-1-8 1v-2l5-4-1-10-15 5z'],
  ['puzzible','#aab4e7'],
  ['eupry-compliance-platform','#ffe74b','M19 11a6 6 0 0 1 12 0v15a10 10 0 1 1-12 0zM25 14v20m10-21h5m-5 7h3'],
  ['outcall','#7364eb'],
  ['rema-1000-med-vigo-online-shop','#efb3ff','M7 17h36l-3 25H10zM17 23V13a8 8 0 0 1 16 0v10'],
  ['cloudcollect','#85d0ff','M16 37h21a8 8 0 0 0 0-16 12 12 0 0 0-23-3 10 10 0 0 0 2 19zM18 28l5 4 9-10']
]
export function explorer(){
  const links=tiles.map(([slug,color,path],i)=>{
    const title=escape(projects.find(p=>p.slug===slug).title)
    const shortName=['Voyager','CPH Airport','Puzzible','Eupry','Outcall','Vigo','CloudCollect'][i]
    const graphic=path?`<svg viewBox="0 0 50 50" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="${path}"/></svg>`:
      `<img loading="lazy" decoding="async" alt="" src="/panoramas/${slug}.webp">`
    const a=2*Math.PI*i/tiles.length-Math.PI/2
    return `<a href="/projects/${slug}/" aria-label="${title}" style="--tile:${color};--start:${a}rad;--dx:${Math.cos(a).toFixed(4)};--dy:${Math.sin(a).toFixed(4)}"><span aria-hidden="true">${graphic}</span><small aria-hidden="true">${shortName}</small></a>`
  }).join('')
  return `<section id="explore" data-layout="a" aria-labelledby="explore-title">
    <div class="explore-mat">
      <div class="project-field">
        <h2 id="explore-title" class="sr">Explore more projects</h2>
        <canvas aria-hidden="true"></canvas>
        <div class="split-word" aria-hidden="true"><span>wo</span><span>rk</span></div>
        <a href="/projects/" class="explore-all">All @projectCount projects @arrow</a>
        <div class="project-tiles">${links}</div>
        <div class="tile-label" aria-hidden="true">Explore a project</div>
        ${controls('projects')}
      </div>
    </div>
  </section>`
}
