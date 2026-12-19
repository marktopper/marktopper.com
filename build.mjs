import {mkdir,copyFile,writeFile,readFile} from 'node:fs/promises'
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
const jobs = [
 ['Jan 2026 – Present','Eupry','Senior Software Developer','I work on backend services for temperature monitoring, calibration and validation. I also look after deployments, reliability and security.'],
 ['Aug 2022 – Dec 2025','ABOUT YOU / SCAYLE','Lead Full Stack Developer','I led full stack work on commerce systems and took responsibility for deployment pipelines and production reliability on my projects.'],
 ['Mar 2014 – 2022','Novasa Interactive','Software Developer','I built backend services and ran infrastructure for Copenhagen Airport and REMA 1000 with Vigo.']
]
const arrow='<svg class="arrow" aria-hidden="true" viewBox="0 0 20 20"><path d="M3 17 17 3M4 3H17V16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>'
const art=plates()
for (const [i,svg] of art.entries()) await writeFile('dist/'+i+'.svg',svg.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '))
await writeFile('dist/harbor.svg',harbor().replace('<defs>',`<style>@media(prefers-reduced-motion:no-preference){.boat{animation:sail 2.4s ease-out both}@keyframes sail{from{transform:translate(24px,3px)}55%{transform:translate(7px,-2px)}to{transform:none}}}</style><defs>`))
const html=(await readFile('src/index.html','utf8'))
.replaceAll('@arrow',arrow)
.replace('@projects',projects.map(([name,domain,summary,note],i)=>`
<article>
<a href="https://${domain}.dev/"><span class="plate"><img src="/${i}.svg" alt="" width="360" height="200"></span>
<h3>${name} ${arrow}</h3></a>
<p>${summary}</p>
<details><summary aria-label="Engineering note about ${name}"><span aria-hidden="true"></span>Engineering note</summary><p>${note}</p></details>
</article>`).join(''))
.replace('@roles',jobs.map(([date,place,title,description])=>`
<li><span class="mono">${date}</span><div><h3>${place}</h3>${title}</div><p>${description}</p></li>`).join(''))
await writeFile('dist/index.html',html)
for(const file of ['style.css','motion.js','mark.svg'])await copyFile('src/'+file,'dist/'+file)
