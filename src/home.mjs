import {previews} from './previews.mjs'
import {typeFilm,blueprintFilm,explorer} from './features.mjs'
import {apps} from './apps.mjs'
import {source} from './source.mjs'
import {journey,portraitHero} from './journey.mjs'
import jobs from '../content/employment.json' with {type:'json'}
import MarkdownIt from 'markdown-it'
const esc=new MarkdownIt().utils.escapeHtml
export const arrow='<svg class="arrow" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>'
export const icon = path => `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">${path}</svg>`
const portrait = '<span class="portrait"><img src="/work/mark-topper-avatar.jpg" loading="lazy" width="160" height="160" alt="" referrerpolicy="no-referrer"></span>'
const news=icon('<path d="M3 4h15v16H5a2 2 0 0 1-2-2zM18 9h3v9a2 2 0 0 1-2 2h-1M7 8h7M7 12h7M7 16h4"/>')
const key=icon('<circle cx="16" cy="8" r="6"/><path d="M10 9 2 17v5h5v-3h3v-3l3-3M17 7l1-1"/>')
const roles=jobs.map(job=>`
<li><a class="job-link" href="/resume/${esc(job.slug)}/" aria-labelledby="job-${esc(job.slug)}">
  <span class="mono">${esc(job.start+' – '+job.end)}</span>
  <div id="job-${esc(job.slug)}"><h3>${esc(job.title)}</h3>${esc(job.position)}</div>
  <p>${esc(job.description)}</p>${arrow}
</a></li>`).join('')
export function homeComponents({projectCount,articleCount}){
  const bio=`<p id="bio">I build tools for AI coding agents. At <a href="#experience">Eupry</a>, I work on backend systems.</p>
<div class="actions"><a href="#work" class="pill dark">Explore work <span aria-hidden="true">↓</span></a><a href="https://github.com/marktopper">GitHub ${arrow}</a></div>`
  const profile={
    role:'Senior Software Developer at Eupry · Denmark',
    bio:'I’ve spent years building software with PHP and Laravel. These days I work across stacks, from the APIs behind mobile apps to the tools developers use in their terminals.'
  }
  const parts={
    'portrait-hero':portraitHero(bio),
    'motion-hero':journey({intro:'card'}),
    'open-hero':journey({intro:'open'}),
    'profile-hero':journey({intro:'open',profile}),
    'stack-hero':journey({intro:'open',profile,stack:true}),
    intro:`<div class="hero" id="intro" data-layout="f">
<div class="scene"><noscript><picture><source srcset="/studio-night-still.svg" media="(prefers-color-scheme: dark)"><img src="/studio-still.svg" alt="A smiling desktop computer, plant and steaming coffee." width="880" height="560" fetchpriority="high"></picture></noscript></div>
<button hidden class="play icon" aria-label="Pause scene" title="Pause scene"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2h3v12H4zm5 0h3v12H9z"/><path hidden d="M4 2l10 6-10 6z"/></svg></button>
<div class="intro">
<div class="mono country"><i aria-hidden="true"></i>Software engineer &nbsp; / &nbsp; Denmark</div>
<h1>Mark Topper <br>Diderichsen<span>.</span></h1>
${bio}
</div>
</div>`,
    about:`<section id="about" data-layout="e">
<h2>About me</h2>
<div class="profile">${portrait}<div><h3>Mark Topper Diderichsen</h3><p>${profile.role}</p><p>${profile.bio}</p><a class="external" href="/resume/">View résumé ${arrow}</a></div></div>
</section>`,
    work:`<section id="work" data-layout="g">${previews(arrow)}
<div class="more"><a class="pill" href="/projects/">All ${projectCount} projects →</a><a href="/open-source/">Open source</a><a href="/security-work/">Security work</a></div></section>`,
    experience:`<section id="experience" data-layout="a"><h2>Experience</h2><ol>${roles}</ol>
<div class="more"><a class="pill" href="/resume/">Full résumé →</a><a href="/achievements/">Achievements</a><a href="/career/">Career chapters</a></div></section>`,
    writing:`<section id="writing" data-layout="d"><h2>Writing</h2>
<div class="stories">
<a class="story" href="/blog/codex-vaultwarden-local-credential-approvals/"><time class="mono" datetime="2026-12-10">10 Dec 2026</time><span class="cover" aria-hidden="true">${key}</span>Letting Codex Request a Login Without Seeing the Password ${arrow}</a>
<a class="story" href="/blog/developer-news-2026-12-10/"><time class="mono" datetime="2026-12-10">10 Dec 2026</time><span class="cover" aria-hidden="true">${news}</span>Developer news · PHP’s post-quantum status, Go patches, and Laravel 13.46 ${arrow}</a>
</div><div class="more"><a class="pill" href="/blog/">All ${articleCount} posts →</a><a href="/feed.xml">RSS feed</a></div></section>`,
    contact:`<section id="contact" data-layout="d"><h2>Get in touch</h2>
<a class="email" href="mailto:mark@diderichsen.com">mark@diderichsen.com ${arrow}</a>
<div class="postmark"><span>Denmark</span><svg width="118" height="64" viewBox="0 0 118 64" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="85" cy="32" r="30"/><circle cx="85" cy="32" r="25"/><path d="M71 30l29-10-10 25-6-10zM84 35l16-15M1 22q10-6 28 0t33 0M1 32q10-6 28 0t33 0M1 42q10-6 28 0t33 0"/></svg></div>
<div class="social"><a href="https://github.com/marktopper">GitHub ${arrow}</a><a href="https://dk.linkedin.com/in/mark-topper-diderichsen-00754070">LinkedIn ${arrow}</a><a href="https://www.toptal.com/developers/resume/mark-topper-diderichsen">Toptal ${arrow}</a><a href="https://x.com/marktopper">X ${arrow}</a></div>
@contactBase</section>`,
    source:source(),
    apps:apps(),
    explore:explorer(),
    journey:journey(),
    blueprint:blueprintFilm(),
    type:typeFilm()
  }
  for(const id of Object.keys(parts)){
    parts[id]=parts[id].replaceAll('@arrow',arrow).replaceAll('@projectCount',projectCount).replaceAll('@articleCount',articleCount)
  }
  return parts
}

export function homePage(shell,parts,ids,directory=''){
  // Standalone contact previews retain their own sign-off.
  const contactBase=directory?'':'<div class="base"><span>Mark Topper Diderichsen</span><a href="#top">Back to top ↑</a></div>'
  const main=ids.map(id=>{
    if(!Object.hasOwn(parts,id))throw Error('Unknown home section '+id)
    return parts[id].replace('@contactBase',contactBase)
  })
  if(ids.includes('portrait-hero'))shell=shell.replace('/journey.css','/portrait-hero.css')
  const scripts={'stack-hero':'journey','profile-hero':'journey','open-hero':'journey','motion-hero':'journey','portrait-hero':'journey',work:'previews',journey:'journey',source:'source',apps:'apps',type:'features',blueprint:'features',explore:'features'}
  const files=new Set(ids.includes('blueprint')?['blueprint']:[])
  for(const id of ids)if(scripts[id])files.add(scripts[id])
  if(!files.has('journey'))shell=shell.replace('<link rel="stylesheet" href="/journey.css">','')
  return shell.replace('@sections',()=>main.join('\n'))
    .replace('@directory',()=>directory)
    .replace('@scripts',()=>Array.from(files,file=>`<script defer src="/${file}.js"></script>`).join('\n'))
}
