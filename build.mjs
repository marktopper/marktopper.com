import {previews} from './src/previews.mjs'
import {typeFilm,explorer} from './src/features.mjs'
import {apps} from './src/apps.mjs'
import {source} from './src/source.mjs'
import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises'
import {buildArchive, projectCount, articleCount} from './src/archive.mjs'
import {journey} from './src/journey.mjs'
import {introArt} from './src/intro-art.mjs'
import {harbor, plates} from './src/art.mjs'
await mkdir('dist',{recursive:true})
const projects = [
 ['Outcall','www.outcall','Run coding agents in a container and choose which files and network destinations they can reach.',
 'I built Outcall after coming back to my desk one too many times to find an agent waiting for approval. I can share a single project folder and allow access to GitHub while keeping other outbound connections blocked.'],
 ['AutoAgents','autoagents','Find specialist agents that fit both your repository and the coding assistant you use.',
 'A Laravel project and a frontend library need different kinds of help. I built a registry that considers the stack first, then narrows the choices to definitions the assistant can read.'],
 ['AutoSkills','autoskills','Match a project with reusable instructions, conventions and tools for AI assistants.',
 'For a release, a tool can list the changes, a skill can guide the draft and a rule can keep product names consistent. I built AutoSkills so developers can choose each piece separately.']
]
const cases = [
 'I wanted to step away from my desk without leaving a coding agent waiting for an approval. I built a container setup that lets me decide what to share before the run starts.',
 'Choosing an agent involves two questions. Does it understand the project, and can my assistant read its instructions? I brought those choices together in a single registry.',
 'When different repositories use the same release process, each team can keep its own writing rules. I made those rules available separately from the steps in the process.'
]
const jobs = [
 ['Jan 2026 – Present','Eupry','Senior Software Developer','I work on backend services for temperature monitoring, calibration and validation. I also look after deployments, reliability and security.'],
 ['Aug 2022 – Dec 2025','ABOUT YOU / SCAYLE','Lead Full Stack Developer','I led full stack work on commerce systems and took responsibility for deployment pipelines and production reliability on my projects.'],
 ['Mar 2014 – 2022','Novasa Interactive','Software Developer','I built backend services and ran infrastructure for Copenhagen Airport and REMA 1000 with Vigo.']
]
const arrow='<svg class="arrow" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>'
const art=plates()
for (const [i,svg] of art.entries()) await writeFile('dist/'+i+'.svg',svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
const icon = path => `<svg width="20" height="20" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round">${path}</svg>`
const controls = '<div class="turn" hidden><button class="icon" aria-label="Previous slide">←</button><span class="mono" aria-live="polite"></span><button class="icon" aria-label="Next slide">→</button></div>'
const portrait = '<span class="portrait"><img src="/work/mark-topper-avatar.jpg" loading="lazy" width="160" height="160" alt="" referrerpolicy="no-referrer"></span>'
for(const scene of ['harbor','bridge','mill','studio','wave'])for(const night of [true,false]){
  const palette=scene==='harbor'?(night?'night':'harbor'):scene+(night?'-night':'')
  const drawing=['studio','wave'].includes(scene)?introArt(scene,night):harbor(night,scene)
  const svg=drawing.replace(/\d+\.\d{4,}/g,value=>String(Number(Number(value).toFixed(2))))
  await writeFile('dist/'+palette+'.svg',svg)
  await writeFile('dist/'+palette+'-still.svg',svg.replace(/<style>.*?<\/style>/s,'').replaceAll(/ style="animation-delay:[^"]*"/g,''))
}
const flight=await readFile('public/flight/index.html','utf8')
const plane=flight.match(/<div class="plane">[\s\S]*?<\/div>/)[0]
const html=(await readFile('src/index.html','utf8'))
.replace('@previews',previews(arrow))
.replace('@typeFilm',typeFilm())
.replace('@explorer',explorer())
.replace('@apps',apps())
.replace('@paperPlane','<div id="paper-plane" aria-hidden="true" hidden><svg class="trail"><path/></svg>'+plane+'</div>')
.replace('@source',source())
.replace('@journey',journey())
.replaceAll('@arrow',arrow)
.replaceAll('@projectCount',projectCount)
.replaceAll('@articleCount',articleCount)
.replaceAll('@controls',controls)
.replace('@bike',icon('<circle cx="5" cy="16" r="4"/><circle cx="19" cy="16" r="4"/><path d="M5 16 9 8l4 8H5m8 0 4-8H9L8 5m-2 0h4m9 11L16 4h3"/>'))
.replace('@key',icon('<circle cx="16" cy="8" r="6"/><path d="M10 9 2 17v5h5v-3h3v-3l3-3M17 7l1-1"/>'))
.replaceAll('@portrait',portrait)
.replaceAll('@moon',icon('<path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g>'))
.replace('@sliders',icon('<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>'))
.replace('@projects',projects.map(([name,domain,summary,note],i)=>`
<article>
<a href="/projects/${name.toLowerCase()}/"><span class="plate"><img src="/${i}.svg" alt="" width="360" height="200" loading="lazy" decoding="async"></span>
<h3>${name} ${arrow}</h3></a>
<p>${summary}</p>
<p class="case" hidden>${cases[i]}</p>
${i===0?`<p class="context" hidden>${note}</p><a class="external" hidden href="https://${domain}.dev/">Visit ${name} ${arrow}</a>`:''}
</article>`).join(''))
.replace('@roles',jobs.map(([date,place,title,description],i)=>`
<li><strong class="stamp" aria-hidden="true">${["Eu","SC","N"][i]}</strong><span class="mono">${date}</span><div><h3>${place}</h3>${title}</div><p>${description}</p></li>`).join(''))
await writeFile('dist/index.html',html)
for(const file of ['fly.js','previews.js','previews.css','style.css','layouts.css','motion.js','journey.js','journey.css','source.js','source.css','apps.css','apps.js','features.css','features.js','valley.svg','mark.svg','mark-light.svg'])await copyFile('src/'+file,'dist/'+file)

await buildArchive(html)
