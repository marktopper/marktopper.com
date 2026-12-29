import {highlightBlocks} from './highlight.mjs'
import {readFileSync} from 'node:fs'
import {mkdir,writeFile} from 'node:fs/promises'
import {homePage} from './home.mjs'
import {writingStudies} from './writing-studies.mjs'
import {archiveExamples, articleCount} from './archive.mjs'
import {flightPage} from './flight.mjs'

// A library document owns its layout. Only the shared component definitions and
// assets are common to these examples and the compositions in placements.mjs.
export function exampleDocuments(shell,parts){
  const docs=archiveExamples(shell)
  docs['writing-studies']=writingStudies(articleCount)
  docs.swipe=readFileSync('src/todo/index.html','utf8')
    .replace('<head>','<head>@metadata')
    .replace('<title>Review queue · Mark Topper</title>','')
    .replace('<h1>Review queue</h1>','<h1>Practice · No changes saved</h1>')
    .replace('</head>','<style>#mode,footer,.tools{display:none!important}</style></head>')
  for(const id of Object.keys(parts))docs['home-'+id]=homePage(shell,parts,[id])
  docs['home-writing']=homePage(shell,parts,['type','writing'])
  docs.header=homePage(shell,parts,[])
  docs['header-position']=homePage(shell,parts,['intro','work','experience','writing'])
  // The multi-section gallery fixture also exercises entrances from above and below.
  docs.clearance=homePage(shell,parts,['work','apps','experience'])
  docs.flight=flightPage(['airport','food','grocery'])
  for(const id of ['airport','food','grocery'])docs['flight-'+id]=flightPage([id])
  return docs
}

function exampleDocument(key,html){
  const title=key.replaceAll('-',' ')+' · Component library'
  const meta=`<meta name="robots" content="noindex"><title>${title}</title>`
  // Open the role and return to the timeline without loading a public page.
  html=html.replaceAll(/href="\/resume\/([a-z-]+)\/"/g,'href="/components/examples/role-$1.html"')
  // Keep the interactive header inside the standalone library.
  if(key==='header'||key==='header-position'){
    html=html.replace('href="/projects/"','href="/components/examples/archive-projects.html"')
      .replace('href="/resume/"','href="/components/examples/archive-employment.html"')
      .replace('href="/blog/"','href="/components/examples/archive-posts.html"')
  }
  // Footer-only examples hide the site header, so use the document's top.
  if(key==='archive-directory'||key==='home-contact')html=html.replaceAll('href="#top"','href="#"')
  // A standalone example has no neighboring home sections to jump to.
  if(key.startsWith('home-')||key==='clearance'){
    for(const id of ['work','experience','writing']){
      if(!html.includes(`id="${id}"`))html=html.replaceAll(`href="#${id}"`,`href="/components/examples/home-${id}.html"`)
    }
  }
  return html.replace('@metadata',meta)
    .replace('<head>',`<head>
<script>
  if(location.hostname.toLowerCase().replace(/\\.$/,'')==='marktopper.com'){
    document.documentElement.hidden=true
    location.replace('/')
  }
</script>`)
    .replace('<html lang="en"',`<html lang="en" data-example="${key}"`)
    .replace('</head>','<link rel="stylesheet" href="/components/example.css"></head>')
}

export async function buildExamples(shell,parts){
  const dir='dist/components/examples'
  await mkdir(dir,{recursive:true})
  for(const [key,doc] of Object.entries(exampleDocuments(shell,parts))){
    await writeFile(dir+'/'+key+'.html',highlightBlocks(exampleDocument(key,doc)))
  }
}
