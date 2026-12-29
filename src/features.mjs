import {blueprintArtwork} from './writing-studies.mjs'
import MarkdownIt from 'markdown-it'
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
export function blueprintFilm(){
  return `<section id="type" data-layout="c" aria-labelledby="blueprint-title">
    <div class="blueprint-screen">
      <h2 id="blueprint-title" aria-label="I write about software, from PHP to AI.">
        <svg viewBox="0 0 1000 500" aria-hidden="true">${blueprintArtwork()}</svg>
      </h2>
      <a class="read-film" href="/blog/">Read all @articleCount posts @arrow</a>
      ${controls('lettering')}
    </div>
  </section>`
}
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
import {entries,fieldIcons} from './project-icons.mjs'
export function explorer(){
  const tiles=entries.filter(item=>item.highlight)
  const field=fieldIcons.join(' ')
  const links=tiles.map(({slug,title:name,highlight:shortName,path},i)=>{
    const title=escape(name)
    const graphic=`<img loading="lazy" decoding="async" alt="" src="${path}">`
    const a=2*Math.PI*i/tiles.length-Math.PI/2
    return `<a href="/projects/${slug}/" aria-label="${title}" style="--tile:white;--start:${a}rad;--dx:${Math.cos(a).toFixed(4)};--dy:${Math.sin(a).toFixed(4)}"><span aria-hidden="true">${graphic}</span><small aria-hidden="true">${shortName}</small></a>`
  }).join('')
  return `<section id="explore" data-layout="a" aria-labelledby="explore-title">
    <div class="explore-mat">
      <div class="project-field">
        <h2 id="explore-title" class="sr">Explore more projects</h2>
        <canvas data-icons="${field}" data-once="${[...new Set(entries.filter(e=>e.icon).map(e=>e.path))].join(' ')}" aria-hidden="true"></canvas>
        <div class="split-word" aria-hidden="true"><span>wo</span><span>rk</span></div>
        <a href="/projects/" class="explore-all">All @projectCount projects @arrow</a>
        <div class="project-tiles">${links}</div>
        <div class="tile-label" aria-hidden="true">Explore a project</div>
        ${controls('projects')}
      </div>
    </div>
  </section>`
}
