import plans from '../content/project-review.json' with {type:'json'}
import projects from '../content/projects.json' with {type:'json'}
import stages from '../content/project-stories.json' with {type:'json'}

const bySlug=new Map(projects.map(p=>[p.slug,p]))
const keepReading=new Set(['laravel-voyager','larapack-hooks','voyager-hooks','outcall','autoagents','autoskills','sir','trackerlie','scayle-commerce-engine','cloudcollect','shipper','worksome-laravel-devops','poker-engine-saas'])
const tourCodes={a:'screens',b:'screens-b',c:'screens-c'}

export function proposal(slug,media,esc){
  const [layout,title,other,why]=plans[slug]
  const companion=bySlug.get(other)
  const cuts={}
  const additions=[]
  const add=(code,id,after,reason,body)=>additions.push({code,id,after,reason,body})
  const related=after=>add('29A','companion',after,'Give readers a related project to explore.',`
    <a class="companion-link" href="/projects/${other}/">
      <img src="/panoramas/${other}.webp" loading="lazy" alt="">
      <span><small>Related project</small><strong>${esc(companion.title)} →</strong>${esc(why)}</span>
    </a>`)
  if(slug==='copenhagen-airport'||slug==='getpatched'){
    related('reading')
    return {cuts,additions}
  }
  const beta=slug==='hackeros',pending=slug==='applicator-dev'
  if(layout==='none'){
    const reason=media.length?'Show the available imagery once, without filler slides.':'There are no product screens for this walkthrough.'
    for(const id of Object.values(tourCodes))cuts[id]=reason
  }else{
    for(const [letter,id] of Object.entries(tourCodes)){
      if(letter!==layout&&!(slug==='rema-1000-med-vigo-online-shop'&&letter==='a'))
        cuts[id]='The same material appears in 13'+layout.toUpperCase()+'.'
    }
  }
  cuts.journey='The same three stages already appear in the breakdown.'
  if(!keepReading.has(slug))cuts.articles=pending?'There are no articles here yet.':'The suggested articles cover broader topics. The project link below is a closer match.'
  if(pending){
    cuts.role='The hero already explains the development status.'
    cuts.systems='These questions are still unanswered.'
    cuts['reading-e']='The note cards repeat the open questions.'
  }else if(beta){
    cuts.systems='The beta introduction and the mission notes already explain the game.'
    cuts.journey='The case preview shows what a decision means in the game.'
    add('31A','night-shift','heading','Give players a starting point in the public beta.',`
      <div class="night-copy"><small>HackerOS &nbsp; / &nbsp; Public beta</small>
      <h2>Night Shift</h2><p>Mira needs your help. Somewhere on a donation disk is a missing ledger. Who will you trust with the evidence?</p>
      <dl>${[['27','Cases'],['13','Tools'],['3','Endings']].map(([n,k])=>`<div><dt>${k}</dt><dd>${n}</dd></div>`).join('')}</dl>
      <a href="https://play.hackeros.net/">Play free in Chrome on desktop →</a></div>`)
  }else if(!media.length&&stages[slug]){
    cuts.systems='The three steps below can be read together without waiting for the orbit.'
    cuts.journey='The proposed sequence already includes each of these steps.'
    add('30A','sequence','systems','Let readers compare all three steps at once.',`
      <h2>${esc(title)}</h2><ol>${stages[slug].stages.map(([label,copy],i)=>`
        <li><small>0${i+1}</small><h3>${esc(label)}</h3><p>${esc(copy)}</p></li>`).join('')}</ol>`)
  }else if(media.length>0&&media.length<=2){
    add('32A','still','screens','Let visitors inspect the original artwork at their own pace.',`
      <h2>${esc(title)}</h2><div class="still-grid">${media.map(([url,alt])=>`
        <a href="${esc(url)}"><img loading="lazy" src="${esc(url)}" alt=""><span>${esc(alt)} →</span></a>`).join('')}</div>`)
  }
  related('articles')
  return {cuts,additions}
}

export function previewSection({id,body}){
  return `<section class="project-option" id="${id}">${body}</section>`
}

export function reviewTemplate({p,story,esc,code,links}){
  const {cuts,additions}=proposal(p.slug,story?.media||[],esc)
  const items=links.map(([,id,key])=>[id,key,cuts[id]||''])
  const plan=JSON.stringify(items)
  const anchor=id=>links.some(([,target])=>target===id||id==='reading')?id:id==='articles'?'reading':'role'
  const proposed=additions.filter(a=>!links.some(([,id])=>id===a.id))
  return `<template id="project-plan" data-plan="${esc(plan)}">
    <div class="plan-bar"><b>${code} · Section review</b>
      <label>View <select aria-label="Project view"><option value="review">Review</option><option value="proposed">Proposed</option><option value="current">Current</option></select></label>
      <button type="button">Copy feedback</button>
      <details><summary>Jump to project</summary><div>${projects.map(project=>`<a href="/projects/${project.slug}/">${esc(project.title)}</a>`).join('')}</div></details>
      <textarea hidden readonly aria-label="Project feedback"></textarea>
    </div>
    ${proposed.map(a=>`<template data-after="${anchor(a.after)}" data-number="${a.code}" data-reason="${esc(a.reason)}">${previewSection(a)}</template>`).join('')}
  </template><script defer src="/project-review.js"></script>`
}
