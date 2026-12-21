// Project content lives in the case study. Each block can be placed independently.
const paths={
  api:'M8 6 2 12l6 6m8-12 6 6-6 6M14 3l-4 18',
  clock:'M12 2a10 10 0 1 0 .01 0M12 6v6l4 2',
  server:'M3 3h18v7H3zM3 14h18v7H3zM6 6.5h2M6 17.5h2',
  pulse:'M1 12h6l3-9 4 18 3-9h6',
  tools:'M3 6h7m4 0h7M3 18h2m4 0h12M3 12h12m4 0h2M10 4v4h4V4zM5 16v4h4v-4zM15 10v4h4v-4z',
  ship:'M3 12a9 9 0 1 0 3-6L3 9m0-6v6h6m0 4 2 2 5-6',
  bike:'M5 12a4 4 0 1 0 .01 0M19 12a4 4 0 1 0 .01 0M5 16l4-8h7l-4 8H5m7 0L7 5H5m14 11L15 4h3',
  key:'M14 13a6 6 0 1 0-3-3L2 19v3h4v-3h3v-3zM17 7h.01',
  shield:'M12 2 3 6v5q0 7 9 11 9-4 9-11V6Z M8 12l3 3 5-6',
  database:'M3 6a9 4 0 1 0 18 0 9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0',
  lock:'M4 10h16v12H4zM7 10V7a5 5 0 0 1 10 0v3M12 15v2',
  box:'M2 7l10-5 10 5v10l-10 5-10-5zM2 7l10 5 10-5m-10 5v10M7 5l10 5'
}
export const icon=name=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[name]}"/></svg>`

export function projectSections({esc,articles,date,route}){
  return {
    tour:({steps,item,symbol,layout,primary,disclosure,label="App walkthrough"})=>{
      const shots=steps.map(([i,title,description],index)=>{
        const [url,caption,card,glyph,format]=item.images[i]
        const media=card?`<span class="story-card">
          ${index===0||index===3?`<img src="${esc(url)}" alt="" loading="lazy">`:icon(glyph)}
          <span>${esc(card)}</span></span>`:
          `<img${format?' class="'+format+'"':''} src="${esc(url)}" alt="${esc(caption)}" width="460" height="1000" loading="lazy">`
        return `<figure data-step="${index}">
          <a class="capture" href="${esc(url)}" aria-label="Open original image — ${esc(caption)}">
            ${media}</a>
          <figcaption><span class="stop-number">${String(index+1).padStart(2,'0')} / ${String(steps.length).padStart(2,'0')}</span><h3>${esc(title)}</h3>
            <p>${esc(description)}</p><a class="original-shot" href="${esc(url)}">${card?'View illustration':label==='App walkthrough'?'View full screenshot':'View full image'} ↗</a></figcaption>
        </figure>`
      }).join('')
      return `    <section class="cph-tour" id="screens${primary?'':'-'+layout}" data-layout="${layout}" aria-label="${esc(label)} · ${{a:'Fan',b:'Stage',c:'Strip'}[layout]}">
          <div class="tour-head"><div class="cph-label"><span class="case-code">13${layout.toUpperCase()}</span>${symbol} ${esc(label)}</div>
            <h2>${esc(item.heading)}</h2>
            ${disclosure?`<p class="story-credit">${esc(disclosure)}</p>`:''}
          </div>
          <div class="cph-deck">${shots}
          <div class="tour-controls" hidden>
            <button type="button" aria-label="Previous ${label==='App walkthrough'?'app screen':'slide'}">←</button>
            <div class="tour-dots">${steps.map(([,title],i)=>`<button type="button" aria-label="${i+1}. ${esc(title)}"></button>`).join('')}</div>
            <button type="button" aria-label="Next ${label==='App walkthrough'?'app screen':'slide'}">→</button>
          </div>
          </div>
          <span class="sr" role="status"></span>
        </section>`
    },
    role:({art,title,summary,badges,layout="a",background})=>`
      <section id="role" class="case-role" data-layout="${layout}"${background?' data-cph-bg="'+background+'"':''} aria-labelledby="role-title">
        <img src="${esc(art)}" width="1024" height="376" alt="" loading="lazy">
        <div><h2 id="role-title">${esc(title)}</h2><p>${esc(summary)}</p></div>
        <div class="case-badges">${badges.map(([symbol,text],i)=>`<span style="--entry-ms:${75*i}">${icon(symbol)}${esc(text)}</span>`).join('')}</div>
      </section>`,
    systems:({title,topics})=>`
      <section id="systems" class="case-systems" data-layout="a" aria-labelledby="systems-title">
        <div class="case-head"><h2 id="systems-title">${esc(title)}</h2>
          <button type="button" class="spin-toggle" hidden aria-pressed="false">Pause orbit</button>
        </div>
        <div class="case-console">
          <div class="case-track"><div class="case-tiles">${topics.map(([symbol,label,text],i)=>`
            <div style="--angle:${i/topics.length}turn">
              <button type="button" disabled aria-pressed="${i===0}">${icon(symbol)}<span>${esc(label)}</span></button>
              <p>${esc(text)}</p>
            </div>`).join('')}
          </div></div>
          <div class="case-notes" aria-live="off" aria-atomic="true" hidden></div>
        </div>
      </section>`,
    journey:({eyebrow,start,end,transport,stages})=>`
      <section id="journey" class="case-journey" data-layout="b" aria-labelledby="journey-title">
        <span class="mono">${esc(eyebrow)}</span>
        <h2 id="journey-title">${esc(start)} <span aria-hidden="true">${transport}</span> <span class="sr">to</span> ${esc(end)}</h2>
        <div class="case-stages">${stages.map(([label,value])=>`<div><span>${esc(label)}</span><strong>${esc(value)}</strong></div>`).join('')}</div>
      </section>`,
    reading:links=>`
      <section id="articles" class="case-reading" data-layout="a" aria-labelledby="articles-title">
        <h2 id="articles-title">Related articles</h2>
        ${links.length?'':'<p>Related writing to be added. <a href="/blog/">Browse all articles →</a></p>'}
        <div>${links.map(([slug,symbol,topic])=>{
          const post=articles.find(a=>a.slug===slug)
          if(!post)throw Error('Missing related article '+slug)
          return `<a href="${esc(route('blog',post))}">
            <span class="case-doodle">${icon(symbol)}</span>
            <span><span class="mono">${esc(topic)} · <time datetime="${esc(post.date)}">${date(post)}</time></span>
            <strong>${esc(post.title)}</strong></span><span aria-hidden="true">↗</span></a>`
        }).join('')}</div>
      </section>`
  }
}
