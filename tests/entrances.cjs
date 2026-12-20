const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:390,height:540}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(7500)
  page.setDefaultNavigationTimeout(30000)
  await page.addInitScript(()=>{
    window.starts=[]
    addEventListener('animationstart',event=>starts.push({target:event.target,name:event.animationName}),true)
  })
  const scroll=(selector,offset=120)=>page.locator(selector).first().evaluate((el,offset)=>{
    scrollBy({top:el.getBoundingClientRect().top-offset,behavior:'instant'})
  },offset)
  const started=(selector,name)=>page.waitForFunction(([selector,name])=>
    starts.some(entry=>entry.target===document.querySelector(selector)&&entry.name===name),[selector,name])
  const untouched=async selector=>{
    const clean=await page.locator(selector).evaluateAll(els=>els.length>0&&els.every(el=>
      !el.matches('.arrive,.revealed')&&!starts.some(entry=>entry.target===el)))
    assert.ok(clean,'Premature or missing target '+selector)
  }
  await page.goto(base+'/')
  await started('.intro h1','lift')
  await started('#logo img','kiln-write')
  await untouched('.portrait,.preview-window,.preview-copy,#contact .social a')
  await scroll('.portrait',490)
  await started('.portrait','lift')
  await untouched('.profile .external')
  await scroll('.profile .external')
  await started('.profile .external','lift')
  await scroll('.work-preview',465)
  await started('.preview-frame','lift')
  await untouched('.preview-copy')
  await scroll('.preview-copy')
  await started('.preview-copy','lift')
  await scroll('#about')
  await scroll('.preview-copy')
  await page.waitForTimeout(300)
  assert.equal(await page.evaluate(()=>starts.filter(e=>e.target===document.querySelector('.preview-copy')).length),1)
  await untouched('#contact .social a')
  await scroll('.ride-actions')
  await page.waitForFunction(()=>document.querySelector('.ride-actions.entry-wait'))
  await scroll('#writing')
  await page.waitForTimeout(300)
  await untouched('.ride-actions')
  await scroll('.ride-actions')
  await started('.ride-actions','lift')
  await scroll('#contact')
  await started('#contact .social a','lift')

  await page.goto(base+'/?mix=fegaddaaaaaafaaa')
  const readable=await page.evaluate(async()=>{
    const cards=[...document.querySelectorAll('.preview-frame,.preview-copy')]
    const grid=document.querySelector('.work-previews')
    let visible=0
    for(let i=0;i<50;i++){
      scrollBy({top:90,behavior:'instant'})
      await new Promise(requestAnimationFrame)
      const bounds=grid.getBoundingClientRect()
      if(bounds.top>0)continue
      if(bounds.bottom<innerHeight)break
      if(cards.some(el=>{
        const rect=el.getBoundingClientRect()
        return rect.bottom>0&&rect.top<innerHeight&&Number(getComputedStyle(el).opacity)>.3
      }))visible++
      else return false
    }
    return visible>0
  })
  assert.ok(readable,'Project grid blank during a fling')
  await page.goto(base+'/components/examples/clearance.html?mix=fegaddaaaaaafaaa')
  await scroll('.app-fan',517)
  await page.waitForTimeout(300)
  await untouched('.app-fan')
  await scroll('.app-fan .device:not([inert])')
  await started('.app-fan','launch-phones')

  // Loading at a fragment must leave skipped reveals available for scrolling up.
  // Test the public layout. The preview launcher covers the tour button at this scroll offset.
  await page.goto(base+'/projects/copenhagen-airport/?edit=0#articles')
  await started('#articles h2','appear')
  await untouched('.cph-copy h1,.hero-product .handset,.case-stages>div')
  await scroll('.case-journey h2 svg',545)
  await page.waitForTimeout(140)
  await untouched('.case-journey h2 svg')
  await scroll('.case-journey h2 svg')
  await started('.case-journey h2 svg','depart')
  await scroll('.case-stages')
  await started('.case-stages>div','lift')
  await scroll('#screens .cph-deck figcaption')
  const activeCaption='#screens .cph-deck [aria-current=true]+figcaption'
  await started(activeCaption,'lift')
  await scroll('#screens .tour-controls',490)
  const next=await page.locator('#screens .tour-controls>button:last-child').boundingBox()
  assert.ok(next.y>=0&&next.y+next.height<=540,JSON.stringify(next))
  await page.mouse.click(next.x+next.width/2,next.y+next.height/2)
  await page.waitForTimeout(140)
  const rect=await page.locator(activeCaption).boundingBox()
  assert.ok(rect.y>=540,JSON.stringify(rect))
  await untouched(activeCaption)
  await scroll(activeCaption)
  await started(activeCaption,'lift')
  await scroll('.cph-copy h1')
  await started('.cph-copy h1','lift')
  await page.goto(base+'/projects/autoagents/')
  await page.click('.brief-details>summary')
  const summary=page.locator('details.step summary').first()
  await summary.click()
  // The expanding disclosure can move the browser's scroll anchor until its height settles.
  await summary.evaluate(el=>Promise.all(el.parentElement.getAnimations().map(anim=>anim.finished)))
  await scroll('details.step p',180)
  await started('details.step p','lift')
  await summary.click()
  await page.waitForFunction(()=>!document.querySelector('details.step').open)
  await scroll('details.step summary',450)
  await summary.click()
  await page.waitForTimeout(500)
  assert.equal(await page.evaluate(()=>starts.filter(e=>e.target===document.querySelector('details.step p')).length),1)

  await page.goto(base+'/components/examples/flight.html#work')
  await page.waitForFunction(()=>scrollY>0)
  await untouched('.identity h1')
  await started('header img','kiln-write')
  await page.emulateMedia({media:'print'})
  assert.equal(await page.locator('.identity h1').evaluate(el=>getComputedStyle(el).opacity),'1')
  await page.emulateMedia({media:'screen'})
  await scroll('.identity h1')
  await started('.identity h1','appear')
  await page.goto(base+'/blog/')
  await started('.mast h1','lift')
  await started('#logo img','kiln-write')
  const blankFrames=await page.evaluate(async()=>{
    const entries=[...document.querySelectorAll('.posts .entry')]
    let blanks=0
    for(const speed of [26,80,100])for(let i=0;i<80;i++){
      scrollBy({top:speed,behavior:'instant'})
      await new Promise(requestAnimationFrame)
      if(i<30)continue
      if(!entries.some(el=>{
        const rect=el.getBoundingClientRect()
        return rect.bottom>0&&rect.top<innerHeight&&Number(getComputedStyle(el).opacity)>.3
      }))blanks++
    }
    return blanks
  })
  assert.equal(blankFrames,0,'Archive went blank during a sustained scroll')
  const last='.posts .entry:last-child'
  await untouched(last)
  assert.ok(await page.locator(last).evaluate(el=>Number(getComputedStyle(el).opacity)>.6))
  await scroll(last)
  await started(last,'appear')
  const search=page.locator('.filters [name=q]')
  await search.fill('no-such-article-12345')
  await page.waitForTimeout(100)
  await search.fill('')
  await page.waitForTimeout(250)
  assert.ok((await page.locator(last).boundingBox()).y>540)
  assert.equal(await page.evaluate(selector=>starts.filter(e=>e.target===document.querySelector(selector)).length,last),1)

  await page.route('**/previews/outcall.webp',async route=>{
    await new Promise(resolve=>setTimeout(resolve,1800))
    await route.continue()
  },{times:1})
  await page.goto(base+'/#work',{waitUntil:'domcontentloaded'})
  await scroll('.preview-window')
  await page.waitForTimeout(300)
  await untouched('[data-project=outcall] .preview-window')
  await started('.preview-window','screen-rise')
  assert.ok(await page.locator('.preview-window img').first().evaluate(img=>img.complete&&img.naturalWidth>0))

  await page.route('**/studio.svg',async route=>{
    await new Promise(resolve=>setTimeout(resolve,1400))
    await route.continue()
  })
  await page.setViewportSize({width:1366,height:900})
  await page.goto(base+'/?theme=light',{waitUntil:'domcontentloaded'})
  await page.waitForTimeout(300)
  await untouched('.scene img')
  await started('.scene img','ink-in')
  assert.ok(await page.locator('.scene img').evaluate(img=>img.complete&&img.naturalWidth>0))
  await page.setViewportSize({width:390,height:540})
  await page.goto(base+'/#contact',{waitUntil:'domcontentloaded'})
  await started('#contact .social a','lift')
  await started('#logo img','kiln-write')
  await untouched('.intro h1,.preview-copy,.profile h3')
  await page.locator('.folio').evaluate(el=>scrollBy({top:el.getBoundingClientRect().bottom-150,behavior:'instant'}))
  await page.waitForTimeout(140)
  assert.equal(await page.locator('.floret').evaluate(el=>el.getAnimations().length),0)
  await scroll('.folio',30)
  await page.waitForFunction(()=>document.querySelector('.floret').getAnimations().length>0)
  await page.emulateMedia({reducedMotion:'reduce'})
  await scroll('#about')
  await page.waitForTimeout(220)
  await untouched('.profile h3')
  assert.equal(await page.locator('.profile h3').evaluate(el=>getComputedStyle(el).opacity),'1')
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForTimeout(200)
  await untouched('.profile h3')
  await scroll('.preview-copy')
  await started('.preview-copy','lift')
  await page.addInitScript(()=>{delete window.IntersectionObserver})
  await page.goto(base+'/')
  assert.equal(await page.locator('.coast.entered').count(),0)
  assert.deepEqual(errors,[])
  const fallback=await browser.newPage({javaScriptEnabled:false})
  await fallback.goto(base+'/')
  assert.ok(await fallback.isVisible('.profile .external'))
  assert.ok(await fallback.isVisible('#contact .social a:first-child'))
  console.log('Viewport entrances, child timing, one-shot playback, deep links, archive, flight and motion preferences passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
