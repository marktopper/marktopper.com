import {borderBeam} from './src/beam.mjs'
import {metadata} from './src/seo.mjs'
import {homeComponents,homePage,arrow,icon} from './src/home.mjs'
import {plane} from './src/flight.mjs'
import {homeSections} from './src/placements.mjs'
import {buildExamples} from './src/examples.mjs'
import {mkdir,rm,copyFile,writeFile,readFile} from 'node:fs/promises'
import {buildArchive, projectCount, articleCount} from './src/archive.mjs'
import {introArt} from './src/intro-art.mjs'
await mkdir('dist',{recursive:true})
for(const night of [true,false]){
  const palette=night?'studio-night':'studio'
  const drawing=introArt(night)
  const svg=drawing.replace(/\d+\.\d{4,}/g,value=>String(Number(Number(value).toFixed(2))))
  await writeFile('dist/'+palette+'.svg',svg)
  await writeFile('dist/'+palette+'-still.svg',svg.replace(/<style>.*?<\/style>/s,'').replaceAll(/ style="animation-delay:[^"]*"/g,''))
}
const shell=(await readFile('src/index.html','utf8'))
.replace('@paperPlane','<div id="paper-plane" aria-hidden="true" hidden><svg class="trail"><path/></svg>'+plane+'</div>')
.replace('@borderBeam',borderBeam)
.replaceAll('@arrow',arrow)
.replaceAll('@moon',icon('<path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g>'))
.replace('@sliders',icon('<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>'))
const parts=homeComponents({projectCount,articleCount})
let html=homePage(shell,parts,homeSections,{flight:true})
for(const [id,dest] of [['work','/projects/'],['experience','/resume/'],['writing','/blog/']]){
  if(!homeSections.includes(id))html=html.replaceAll(`href="#${id}"`,`href="${dest}"`)
}
await writeFile('dist/index.html',html.replace('@metadata',()=>metadata('/')))
for(const file of ['fly.js','previews.js','previews.css','style.css','layouts.css','motion.js','journey.js','journey.css','source.js','source.css','apps.css','apps.js','features.css','features.js','valley.svg','mark.svg','mark-light.svg'])await copyFile('src/'+file,'dist/'+file)

buildArchive(shell)
// Remove retired outputs on incremental builds too.
await rm('dist/components/examples/airport-board.html',{force:true})
await rm('dist/flight',{recursive:true,force:true})
await buildExamples(shell,parts)
