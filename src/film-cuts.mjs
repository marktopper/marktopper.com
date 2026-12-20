// Scenic layers are decorative. The same text description, phone and app
// captures remain available in each cut and when the player enters the dialog.
export function filmArt(plane){
  const tiles=text=>[...text].map((letter,i)=>`<i style="--slot:${i}">${letter}</i>`).join('')
  const stripe=`<span class="film-stripe">${plane} CPH &nbsp; / &nbsp; Copenhagen Airport</span>`
  const artwork={
    b:'<div class="board-lines"></div>',
    c:`<svg class="route-lines" viewBox="0 0 1000 500" preserveAspectRatio="none" fill="none" stroke="currentColor">
      <path d="M-20 305Q420 385 370 510 M-40 90Q490 390 1060 12 M490 -10Q427 223 760 510 M180 -10Q199 302 1030 370" opacity=".27"/>
      <path d="M85 367Q376 -75 915 149" stroke-dasharray="6 8" stroke-width="2"/>
      <path d="M85 367Q376 -75 915 149" pathLength="1" stroke-dasharray="1" stroke-width="3" class="route-ink"/>
      <circle cx="85" cy="367" r="8" fill="currentColor"/><circle cx="915" cy="149" r="8" fill="currentColor"/>
    </svg><div class="route-plane">${plane}</div>`,
    d:'<div class="ticket-lines"></div>',
    e:'<div class="scope-dial"></div>',
    f:'<div class="poster-type">CPH</div>',
    g:'<div class="porthole"><div></div></div>',
    h:'<div class="strip-holes"></div>',
    i:'<div class="tarmac"></div>',
    j:`<div class="terminal-arrows">${plane}${plane}${plane}</div>`,
    k:'<div class="plinth"></div>'
  }
  const titles={
    b:`<span>${plane} &nbsp; Departures</span><b>${tiles('COPENHAGEN')}</b><b>${tiles('AIRPORT')}</b>`,
    c:'<b>CPH</b><span>Copenhagen Airport</span>',
    d:`<b>${stripe}<strong>CPH ${plane} BCN</strong><small>Example &nbsp; / &nbsp; SK1585 &nbsp; / &nbsp; Gate A20</small></b><i></i>`,
    e:`${plane}<b>CPH</b><span>Copenhagen Airport</span>`,
    f:'Copenhagen<br><em>Airport</em>',
    g:'<b>CPH</b><span>Copenhagen Airport</span>',
    h:'<span>01 &nbsp; / &nbsp; CPH</span>Copenhagen<br><em>Airport</em>',
    i:`${plane}<b>CPH</b><span>Copenhagen Airport</span>`,
    j:`<strong>↗</strong><b>Copenhagen<br>Airport</b>${plane}`,
    k:`<i>${plane}</i><span>Copenhagen Airport</span>`
  }
  return Object.keys(titles).map(key=>`<template data-cut="${key}"><div>${artwork[key]}</div><div>${titles[key]}</div></template>`).join('')
}
