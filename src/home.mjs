import {previews} from './previews.mjs'
import {typeFilm,explorer} from './features.mjs'
import {apps} from './apps.mjs'
import {source} from './source.mjs'
import {journey} from './journey.mjs'
const jobs = [
 ['Jan 2026 – Present','Eupry','Senior Software Developer','I work on backend services for temperature monitoring, calibration and validation. I also look after deployments, reliability and security.'],
 ['Aug 2022 – Dec 2025','ABOUT YOU / SCAYLE','Lead Full Stack Developer','I led full stack work on commerce systems and took responsibility for deployment pipelines and production reliability on my projects.'],
 ['Mar 2014 – 2022','Novasa Interactive','Software Developer','I built backend services and ran infrastructure for Copenhagen Airport and REMA 1000 with Vigo.']
]
export const arrow='<svg class="arrow" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>'
export const icon = path => `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">${path}</svg>`
const portrait = '<span class="portrait"><img src="/work/mark-topper-avatar.jpg" loading="lazy" width="160" height="160" alt="" referrerpolicy="no-referrer"></span>'
const bike=icon('<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="M5 16 9 8l4 8H5m8 0 4-8H9L8 5m-2 0h4m9 11L16 4h3"/>')
const key=icon('<circle cx="16" cy="8" r="6"/><path d="M10 9 2 17v5h5v-3h3v-3l3-3M17 7l1-1"/>')
const roles=jobs.map(([date,place,title,description],i)=>`
<li><strong class="stamp" aria-hidden="true">${["Eu","SC","N"][i]}</strong><span class="mono">${date}</span><div><h3>${place}</h3>${title}</div><p>${description}</p></li>`).join('')
export function homeComponents({projectCount,articleCount}){
  const parts={
    intro:`<div class="hero" id="intro" data-layout="f">
<div class="scene"><noscript><picture><source srcset="/studio-night-still.svg" media="(prefers-color-scheme: dark)"><img src="/studio-still.svg" alt="A smiling desktop computer, plant and steaming coffee." width="880" height="560" fetchpriority="high"></picture></noscript></div>
<button hidden class="play icon" aria-label="Pause scene" title="Pause scene"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2h3v12H4zm5 0h3v12H9z"/><path hidden d="M4 2l10 6-10 6z"/></svg></button>
<div class="intro">
<div class="mono country"><i aria-hidden="true"></i>Software engineer &nbsp; / &nbsp; Denmark</div>
<h1>Mark Topper <br>Diderichsen<span>.</span></h1>
<p id="bio">I build tools for AI coding agents. At <a href="#experience">Eupry</a>, I work on backend systems.</p>
<div class="actions"><a href="#work" class="pill dark">Explore work <span aria-hidden="true">↓</span></a><a href="https://github.com/marktopper">GitHub ${arrow}</a></div>
</div>
</div>`,
    about:`<section id="about" data-layout="e">
<h2>About me</h2>
<div class="profile">${portrait}<div><h3>Mark Topper Diderichsen</h3><p>Senior Software Developer at Eupry · Denmark</p><p>I work with PHP, Laravel, MySQL and Redis on the backend, and TypeScript and React on the frontend.</p><a class="external" href="/resume/">View résumé ${arrow}</a></div></div>
</section>`,
    work:`<section id="work" data-layout="g">${previews(arrow)}
<div class="more"><a class="pill" href="/projects/">All ${projectCount} projects →</a><a href="/open-source/">Open source</a><a href="/security-work/">Security work</a></div></section>`,
    experience:`<section id="experience" data-layout="a"><h2>Experience</h2><ol>${roles}</ol>
<div class="more"><a class="pill" href="/resume/">Full résumé →</a><a href="/achievements/">Achievements</a><a href="/ride/">Career chapters</a></div></section>`,
    writing:`<section id="writing" data-layout="d"><h2>Writing</h2>
<div class="stories">
<a class="story" href="/blog/interactive-bicycle-ride/"><time class="mono" datetime="2026-12-15">15 Dec 2026</time><span class="cover" aria-hidden="true">${bike}</span>Turning My Portfolio Into an Interactive Bicycle Ride ${arrow}</a>
<a class="story" href="/blog/codex-vaultwarden-local-credential-approvals/"><time class="mono" datetime="2026-12-10">10 Dec 2026</time><span class="cover" aria-hidden="true">${key}</span>Letting Codex Request a Login Without Seeing the Password ${arrow}</a>
</div><div class="more"><a class="pill" href="/blog/">All ${articleCount} posts →</a><a href="/feed.xml">RSS feed</a></div></section>`,
    contact:`<footer id="contact" data-layout="d"><h2>Get in touch</h2>
<a class="email" href="mailto:mark@diderichsen.com">mark@diderichsen.com ${arrow}</a>
<div class="postmark"><span>Denmark</span><svg width="118" height="64" viewBox="0 0 118 64" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="85" cy="32" r="30"/><circle cx="85" cy="32" r="25"/><path d="M71 30l29-10-10 25-6-10zM84 35l16-15M1 22q10-6 28 0t33 0M1 32q10-6 28 0t33 0M1 42q10-6 28 0t33 0"/></svg></div>
<div class="social"><a href="https://github.com/marktopper">GitHub ${arrow}</a><a href="https://dk.linkedin.com/in/mark-topper-diderichsen-00754070">LinkedIn ${arrow}</a><a href="https://www.toptal.com/developers/resume/mark-topper-diderichsen">Toptal ${arrow}</a><a href="https://x.com/marktopper">X ${arrow}</a></div>
<div class="base"><span>Mark Topper Diderichsen</span><a href="#top">Back to top ↑</a></div>
</footer>`,
    source:source(),
    apps:apps(),
    explore:explorer(),
    journey:journey(),
    type:typeFilm()
  }
  for(const id of Object.keys(parts)){
    parts[id]=parts[id].replaceAll('@arrow',arrow).replaceAll('@projectCount',projectCount).replaceAll('@articleCount',articleCount)
  }
  return parts
}

export function homePage(shell,parts,ids){
  const main=ids.filter(id=>id!=='contact').map(id=>{
    if(!Object.hasOwn(parts,id))throw Error('Unknown home section '+id)
    return parts[id]
  })
  const scripts={work:'previews',journey:'journey',source:'source',apps:'apps',type:'features',explore:'features'}
  const files=new Set(ids.map(id=>scripts[id]).filter(Boolean))
  if(ids.includes('apps'))files.add('fly')
  return shell.replace('@sections',()=>main.join('\n'))
    .replace('@contact',()=>ids.includes('contact')?parts.contact:'')
    .replace('@scripts',()=>Array.from(files,file=>`<script defer src="/${file}.js"></script>`).join('\n'))
}
