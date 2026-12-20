import {readFileSync} from 'node:fs'
import MarkdownIt from 'markdown-it'
const escape=new MarkdownIt().utils.escapeHtml
const projects=JSON.parse(readFileSync('content/projects.json','utf8'))
const examples=JSON.parse(readFileSync('content/examples.json','utf8'))
const features=[
  ['copenhagen-airport',[2,0,1,3,4],'I ran the APIs and infrastructure that supplied flight updates and security wait times.'],
  ['rema-1000-med-vigo-online-shop',[0,1,2],'I built services for grocery orders, in-store purchase checks and customer support.'],
  ['meal4u',[0,1,2],'The mobile ordering flow takes diners from nearby restaurants to choosing toppings for each pizza.'],
  ['sorgen',[0],'This phone preview comes from the one-page website introducing a Danish app about grief.']
]
const shots=features.flatMap(([slug,indexes,credit])=>indexes.map(index=>{
  const [src,caption]=examples[slug].images[index]
  return {src,caption:escape(caption),slug,credit,title:escape(projects.find(p=>p.slug===slug).title)}
}))
const desktops=['outcall','autoagents','autoskills'].map(slug=>{
  const project=projects.find(p=>p.slug===slug)
  return {slug,title:escape(project.title),caption:escape(project.title+' on desktop'),src:'/previews/'+slug+'.webp',credit:escape(project.description.split(' Pick a task')[0])}
})
const gallery=[...shots,...desktops]
// Each desktop travels between two pairs of phones. Indices match the viewer.
const devices=[
  [11,'sorgen'],[shots.length,'desktop'],[0,'flight'],
  [8,'food'],[shots.length+1,'desktop'],[5,'shop'],
  [4,'flight'],[shots.length+2,'desktop'],[9,'food']
]
const arrow=direction=>`<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${direction<0?'M20 12H4m7-7-7 7 7 7':'M4 12h16M13 5l7 7-7 7'}"/></svg>`

export function apps(){
  const orbit=devices.map(([index,style])=>{
    const shot=gallery[index]
    return `<button hidden type="button" class="device ${style}" data-shot="${index}" aria-label="View ${shot.title} — ${shot.caption}">
      <span><img loading="lazy" decoding="async" alt="" src="${shot.src}"></span></button>`
  }).join('')
  const satellites=[1,6,3,10,7,2].map((n,i)=>`<img alt="" loading="lazy" src="${shots[n].src}" style="--i:${i}">`).join('')
  const screens=desktops.map(({src},i)=>`<img loading="lazy" decoding="async" alt="" src="${src}" data-screen="${i}">`).join('')
  const views=gallery.map(({title,caption,src,slug,credit},i)=>`<figure hidden${i>=shots.length?' class="desktop-image"':''}>
    <div class="app-image"><img loading="lazy" src="${src}" alt="${caption}"></div>
    <figcaption><small>${String(i+1).padStart(2,'0')} / ${gallery.length}</small>
      <h3>${title}</h3><strong>${caption}</strong><p>${credit}</p>
      <a href="/projects/${slug}/">View project @arrow</a>
      <a href="${src}" target="_blank" rel="noopener">Original image @arrow</a>
    </figcaption></figure>`).join('')
  return `<section id="apps" data-layout="a" aria-labelledby="apps-title">
  <div class="app-stage">
    <div class="orbit-sky" aria-hidden="true"></div>
    <div class="app-intro">
      <h2 id="apps-title">Behind the <span>screens.</span></h2>
      <div class="app-controls" hidden>
        <button type="button" aria-label="Previous screens" data-step="-1">${arrow(-1)}</button>
        <button type="button" class="browse-apps">Browse ${gallery.length} screens</button>
        <button type="button" aria-label="Next screens" data-step="1">${arrow(1)}</button>
      </div>
      <div class="app-fallback">${[...new Map(gallery.map(shot=>[shot.slug,shot.title]))].map(([slug,title])=>`<a href="/projects/${slug}/">${title} @arrow</a>`).join('')}</div>
    </div>
    <div class="app-sky">
      <div class="app-cards" aria-hidden="true">${satellites}</div>
      <button type="button" class="computer" hidden><span class="display">${screens}</span></button>
      <div class="app-fan">${orbit}</div>
      <div class="app-globe" aria-hidden="true"></div>
    </div>
    <button type="button" class="app-pause" hidden aria-label="Pause gallery motion"><svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="currentColor"><path d="M4 2h3v12H4zm5 0h3v12H9z"/><path hidden d="M4 2l10 6-10 6z"/></svg></button>
  </div>
  <dialog aria-label="App screenshots" class="app-view">
    <button type="button" autofocus aria-label="Close screenshots" class="app-close">×</button>
    <div aria-live="polite" aria-atomic="true">${views}</div>
    <div class="app-nav">
      <button type="button" aria-label="Previous screenshot" data-step="-1">${arrow(-1)}</button>
      <button type="button" aria-label="Next screenshot" data-step="1">${arrow(1)}</button>
    </div>
  </dialog>
  </section>`
}
