import {borderBeam} from './src/beam.mjs'
import {metadata,origin} from './src/seo.mjs'
import {source} from './src/source.mjs'
import {homeComponents,homePage,arrow,icon} from './src/home.mjs'
import {homeSections} from './src/placements.mjs'
import {buildExamples} from './src/examples.mjs'
import {mkdir,rm,copyFile,writeFile,readFile} from 'node:fs/promises'
import {buildArchive, directoryFooter, projectCount, articleCount} from './src/archive.mjs'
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
.replace('@borderBeam',borderBeam)
.replaceAll('@arrow',arrow)
.replaceAll('@moon',icon('<path class="moon" d="M21 14A9 9 0 0 1 10 3a9 9 0 1 0 11 11Z"/><g class="sun"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></g>'))
.replace('@sliders',icon('<path d="M3 7h3m5 0h10M3 17h10m5 0h3"/><circle cx="8.5" cy="7" r="2.5"/><circle cx="15.5" cy="17" r="2.5"/>'))
const parts=homeComponents({projectCount,articleCount})
function frontPage(ids,components=parts){
  let html=homePage(shell,components,ids,directoryFooter)
  for(const [id,dest] of [['work','/projects/'],['experience','/resume/'],['writing','/blog/']]){
    if(!ids.includes(id))html=html.replaceAll(`href="#${id}"`,`href="${dest}"`)
  }
  return html
}
await writeFile('dist/index.html',frontPage(homeSections).replace('@metadata',()=>metadata('/')))
// The experiment is deliberately outside the public directory and sitemap.
const previewIds=['stack-hero',...homeSections.filter(id=>!['intro','about','journey'].includes(id))]
// The portrait shows the stack. Link the story to published work instead.
const preview=frontPage(previewIds,{...parts,source:source([
  ['MobileDetect','larapack-mobiledetect'],['Larapack DD','larapack-dd'],
  ['Hooks','larapack-hooks'],['MathPHP','mathphp'],
  ['TestParity','testparity'],['Outcall','outcall'],
  ['Shipper CLI','shipper'],['GetPatched','getpatched']
])})
const previewMeta=`<title>Mark Topper Diderichsen · Stack orbit</title>
<meta name="robots" content="noindex">
<link rel="canonical" href="${origin}/">`
await mkdir('dist/hero-test',{recursive:true})
await writeFile('dist/hero-test/index.html',preview.replace('@metadata',previewMeta))
for(const file of ['previews.js','previews.css','style.css','layouts.css','motion.js','journey.js','journey.css','source.js','source.css','apps.css','apps.js','features.css','features.js','valley.svg','mark.svg','mark-light.svg'])await copyFile('src/'+file,'dist/'+file)

buildArchive(shell)
// Remove retired outputs on incremental builds too.
for(const file of ['components/examples/airport-board.html','fly.js','flyers.css','flyers.svg']){
  await rm('dist/'+file,{force:true})
}
for(const dir of ['flight','ride'])await rm('dist/'+dir,{recursive:true,force:true})
await buildExamples(shell,parts)
