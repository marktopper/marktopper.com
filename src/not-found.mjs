import {writeFileSync} from 'node:fs'

const home='<a class="home" href="/">Back home <span>↗</span></a>'
const work='<a href="/projects/">Projects ↗</a>'
const writing='<a href="/blog/">Writing ↗</a>'
const actions='<nav>'+home+work+'</nav>'
const designs={
  A:`<div class="orbit" aria-hidden="true">4<img src="/footer/orbit.svg" alt="">4</div>
    <h1>Out of orbit.</h1><p>404 · This page couldn’t be found.</p>${actions}`,
  B:`<article><div class="wing"></div><section>
    <small>CPH &nbsp; ✈ &nbsp; 404 &nbsp; / &nbsp; Flight cancelled</small>
    <h1>Wrong gate.</h1><p>This page is missing. Here are two routes back.</p>
    ${actions}</section></article>`,
  C:`<article><small><i></i><i></i><i></i> mark@portfolio &nbsp; ~</small>
    <section><code>$ open page</code><h1>404<span>_</span></h1>
    <p>Page not found. Try one of these paths.</p>
    <nav><a href="/">~/home</a><a href="/projects/">~/projects</a><a href="/blog/">~/blog</a></nav></section></article>`,
  D:`<article><section><small>Index &nbsp; / &nbsp; Error 404</small><h1>Page<br>missing<span>.</span></h1></section>
    <nav><a href="/"><small>01</small>Home ↗</a><a href="/projects/"><small>02</small>Projects ↗</a>
    <a href="/resume/"><small>03</small>Experience ↗</a><a href="/blog/"><small>04</small>Writing ↗</a></nav></article>`,
  E:`<article><small>404 &nbsp; / &nbsp; Off the map</small>
    <h1>Lost in the valley?</h1><p>There’s no page here, but the view’s worth a stop.</p>
    <nav>${home}${writing}</nav></article>`
}
export const missingPage={code:'E404',title:'404 · Page not found',path:'/404.html',assets:[],
  list:[{key:'design',approved:true,defaultChoice:'404E',name:'404 design',choices:Object.keys(designs).map(letter=>'404'+letter)}]}

function render(letter,example){
  const scene=id=>`<main id="missing" class="${id}">${designs[id]}</main>`
  return `<!doctype html>
<html lang="en"${example?' data-example="missing-'+letter.toLowerCase()+'"':''}>
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>404 · Page not found — Mark Topper Diderichsen</title>
<meta name="robots" content="noindex"><link rel="icon" href="/kiln.png">
<link rel="stylesheet" href="/missing.css">
<script>
try{
  const theme=new URLSearchParams(location.search).get('theme')||localStorage.getItem('mt27.theme')
  document.documentElement.dataset.theme=['dark','light'].includes(theme)?theme:matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'
}catch{}
</script></head><body>
<header><a href="/"><img src="/logos/w.webp" alt="">Mark Topper Diderichsen</a></header>
${scene(letter)}
${example?'':Object.keys(designs).filter(id=>id!==letter).map(id=>'<template id="404'+id+'">'+scene(id)+'</template>').join('')+`
<script src="/approval-state.js"></script><script>
if(approvalState.queueEnabled){
  const page=${JSON.stringify(missingPage)}
  const choice=approvalState.read(page,page.list[0])
  const template=document.getElementById(choice)
  if(template)document.querySelector('main').replaceWith(template.content)
}
</script>`}
</body></html>`
}
export function buildMissing(){
  writeFileSync('dist/404.html',render('E',false))
  for(const id of Object.keys(designs))writeFileSync('dist/components/examples/missing-'+id.toLowerCase()+'.html',render(id,true))
}
