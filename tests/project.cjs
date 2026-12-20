const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'
const project=base+'/projects/copenhagen-airport/'
const example=id=>base+'/components/examples/airport-'+id+'.html'
const ids=['role','systems']

async function run(browser){
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(process.argv[2]?30000:12000)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/?edit=1&logo=b#logo')
  assert.ok(await page.isHidden('#header-position'))
  const buttons=page.locator('.choices button:visible')
  await page.selectOption('#pages','/projects/copenhagen-airport/')
  await page.waitForSelector('.cph-tour.enhanced')
  assert.equal(await page.getAttribute('#logo img','src'),'/logos/b.webp')
  assert.deepEqual(await page.locator('#sections option').evaluateAll(opts=>opts.map(o=>o.value)),[])
  assert.equal(await page.locator('#sections option').count(),0)
  assert.equal(await page.locator('#airport-bg').count(),0)
  const tours=page.locator('.cph-tour')
  assert.deepEqual(await tours.evaluateAll(els=>els.map(el=>el.dataset.layout)),['a','b','c'])
  const selected=()=>page.locator('.capture[aria-current=true]').evaluateAll(els=>els.map(el=>el.closest('figure').dataset.step))
  assert.deepEqual(await selected(),['0','2','4'])
  for(const tour of await tours.all()){
    await tour.locator('.tour-controls>button:last-child').press('Enter')
  }
  assert.deepEqual(await selected(),['1','3','0'])
  assert.equal(await buttons.count(),0)
  assert.equal(await page.getAttribute('#directory','data-layout'),'f')
  assert.deepEqual(await selected(),['1','3','0'])
  assert.equal(await page.locator('#articles a').count(),3)
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const list=await page.inputValue('#link')
  for(const code of ['18B','P01 05D','P03 07A','P03 12D','P03 13A','P03 13B','P03 13C','P03 15A','P03 BG08','P03 11B','P03 05A','P03 09E'])assert.ok(list.includes(code),code)
  const link=list.split('\n').at(-1)
  assert.equal(new URL(link).searchParams.get('case'),'daaba')
  await page.evaluate(()=>localStorage.clear())
  await page.goto(base+'/')
  await page.goto(link)
  assert.equal(await page.locator('#sections option').count(),0)
  assert.equal(await page.getAttribute('#logo img','src'),'/logos/b.webp')
  for(const [i,id] of ids.entries())assert.equal(await page.getAttribute('#'+id,'data-layout'),'da'[i])
  await page.click('#reset')
  assert.equal(await page.getAttribute('#logo img','src'),'/logos/w.webp')

  for(const key of 'abcdef'){
    await page.goto(project+'?theme='+(key==='b'?'dark':'light')+'&case='+key+'c'+key+'cc&mix=fegaddeaeaaaaaab')
    assert.equal(await page.getAttribute('main','data-heading'),'a')
    assert.equal(await page.getAttribute('#journey','data-layout'),'b')
    assert.equal(await page.getAttribute('#articles','data-layout'),'a')
    assert.equal(await page.getAttribute('#role','data-layout'),'d')
    assert.equal(await page.getAttribute('#systems','data-layout'),'a')
    await page.locator('.case-tiles button').last().press('Enter')
    assert.equal(await page.textContent('.case-caption strong'),'Releases')
    assert.equal(await page.isVisible('.spin-toggle'),false)
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:820})
      const fit=await tours.evaluateAll(tours=>tours.every(tour=>{
        const rect=selector=>tour.querySelector(selector).getBoundingClientRect()
        const caption=rect('figure:has([aria-current=true]) figcaption')
        const controls=rect('.tour-controls')
        return document.documentElement.scrollWidth<=innerWidth &&
          (caption.bottom<=controls.top+.5||caption.top>=controls.bottom-.5) &&
          rect('.capture[aria-current=true]').right<=innerWidth &&
          rect('.capture[aria-current=true]').left>=0
      }))
      assert.ok(fit,key+' '+width+'px')
    }
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  // Hover should ease the whole frame in both directions, without a second tilt on the image.
  await page.goto(project)
  for(const tour of await tours.all()){
    const shot=tour.locator('.capture[aria-current=true]')
    await shot.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
    for(const enter of [true,false]){
      if(enter)await shot.hover()
      else await page.mouse.move(1,1)
      const eased=await shot.evaluate(el=>{
        const motion=el.getAnimations().find(a=>a.transitionProperty==='transform')
        if(!motion||getComputedStyle(el.querySelector('img')).transform!=='none')return false
        motion.currentTime=motion.effect.getTiming().duration/2
        const scale=new DOMMatrix(getComputedStyle(el).transform).a
        motion.finish()
        return scale>1&&scale<1.06
      })
      assert.ok(eased,'Screenshot should ease '+(enter?'in':'out'))
    }
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  const selectedShot=tours.first().locator('.capture[aria-current=true]')
  await selectedShot.hover()
  assert.equal(await selectedShot.evaluate(el=>getComputedStyle(el).transform),'none')
  await page.mouse.move(1,1)
  await page.emulateMedia({reducedMotion:'no-preference'})
  const imagePath='**/showcase/cph/backgrounds/08.webp'
  let releaseImage
  const gate=new Promise(resolve=>releaseImage=resolve)
  await page.route(imagePath,async route=>{await gate;await route.continue()})
  await page.goto(project+'?case=faaba#role',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('.case-badges span.in-view')
  assert.equal(await page.locator('#role img.in-view').count(),0)
  releaseImage()
  await page.waitForSelector('#role img.in-view')
  await page.unroute(imagePath)
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('#role .in-view',{state:'detached'})
  await page.emulateMedia({reducedMotion:'no-preference'})
  assert.equal(await page.locator('#role .in-view').count(),0)
  for(const [i,k] of [...'def'].entries()){
    await page.goto(example('role')+'?case='+k+'aaba#role')
    await page.waitForSelector('.case-badges span.in-view')
    assert.equal(await page.locator('.case-badges span').first().evaluate(el=>getComputedStyle(el).animationName),
      ['taxi-in','land-badge','flip-badge'][i])
  }
  for(const [width,height] of [[320,568],[390,844],[568,320],[844,390],[820,900],[1024,768],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.goto(example('role')+'?edit=1&case=daeba#role')
    await page.waitForSelector('.case-badges span.in-view')
    assert.ok(await page.evaluate(()=>document.querySelector('.case-badges').getBoundingClientRect().bottom
      <=document.querySelector('#mixer').getBoundingClientRect().top+1),'Badge row covered at '+width)
    await page.goto(example('systems')+'?edit=1&case=daeba#systems')
    await page.waitForSelector('#systems.orbit-visible')
    // A same-document change from #role can still be scrolling on first intersection.
    await page.waitForFunction(()=>{
      const box=selector=>document.querySelector(selector).getBoundingClientRect()
      const mixer=box('#mixer'),caption=box('.case-caption p')
      const clear=[...document.querySelectorAll('.case-tiles button')].every(button=>{
        const r=button.getBoundingClientRect()
        return button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })
      return clear&&box('.case-track').top>=0&&(caption.bottom<=mixer.top||caption.right<=mixer.left)
        &&box('.choices').bottom<=mixer.bottom+1
    })
  }
  await page.setViewportSize({width:320,height:680})
  await page.goto(example('systems')+'?edit=1&case=aaaba#systems')
  for(const index of [5,4,3,2,1])await page.locator('.case-tiles button').nth(index).press('Enter')
  await buttons.nth(3).click()
  assert.equal(await page.textContent('.case-caption strong'),'Schedules')
  assert.equal(await page.locator('.case-tiles').evaluate(el=>el.getAnimations({subtree:true})
    .some(a=>a.transitionProperty==='rotate'&&a.playState==='running')),false)
  for(const width of [320,390,768,1100,1440]){
    await page.setViewportSize({width,height:900})
    await page.goto('about:blank')
    await page.goto(project+'?edit=0#systems')
    await page.waitForSelector('#systems.orbit-visible')
    await page.click('.spin-toggle')
    const result=await page.locator('#systems').evaluate(panel=>{
      const buttons=[...panel.querySelectorAll('.case-tiles button')]
      const rect=s=>panel.querySelector(s).getBoundingClientRect()
      const track=rect('.case-track')
      const centers=[]
      for(const i of [1,3,2,4,0,5]){
        buttons[i].click()
        const note=rect('.case-caption')
        centers.push(Math.abs(track.x+track.width/2-note.x-note.width/2))
        if(track.width>410)centers.push(Math.abs(track.y+track.height/2-note.y-note.height/2))
      }
      return Math.max(...centers)
    })
    assert.ok(result<1,'centered topic at '+width)
    await page.waitForTimeout(600)
    assert.equal(await page.locator('.case-note:visible').count(),1)
    await page.locator('.case-tiles button').nth(2).click()
    assert.ok(await page.locator('.case-notes').evaluate(el=>el.getAnimations({subtree:true})
      .filter(animation=>animation.transitionProperty==='opacity').length===2),'incoming and outgoing fades')
    await page.emulateMedia({reducedMotion:'reduce'})
    assert.equal(await page.locator('.case-notes').evaluate(el=>el.getAnimations({subtree:true}).length),0)
    await page.emulateMedia({reducedMotion:'no-preference'})
  }
  await page.setViewportSize({width:320,height:680})
  await page.clock.install()
  for(const key of 'adef'){
    await page.goto(example('systems')+'?theme=dark&case=aa'+key+'ba#systems')
    await page.waitForSelector('#systems.orbit-visible')
    const tile=page.locator('.case-tiles button[aria-pressed=true]')
    assert.equal(await tile.textContent(),'APIs')
    await page.clock.fastForward(10_000)
    assert.equal(await page.textContent('.case-caption strong'),'Schedules')
    assert.equal(await tile.textContent(),'Schedules')
    if(key==='d'){
      assert.ok(await tile.evaluate(el=>getComputedStyle(el).transitionProperty.includes('rotate')&&getComputedStyle(el).backgroundImage==='none'))
      assert.ok(await page.locator('.case-tiles').evaluate(el=>getComputedStyle(el).transitionProperty.includes('rotate')))
    }
    await page.focus('.spin-toggle')
    await page.keyboard.press('Tab')
    assert.ok(await page.locator('.case-tiles button').first().evaluate(el=>document.activeElement===el))
    assert.equal(await page.textContent('.spin-toggle'),'Resume orbit')
    if(key==='f')assert.equal(await page.locator('.case-tiles').evaluate(el=>getComputedStyle(el).animationDirection),'reverse')
    await page.locator('.case-tiles button').last().press('Enter')
    assert.equal(await page.textContent('.case-caption strong'),'Releases')
    assert.equal(await page.textContent('.spin-toggle'),'Resume orbit')
    await page.click('.spin-toggle')
    await page.waitForSelector('#systems.orbit-visible')
    // The isolated example ends after the orbit. Give it room to scroll out.
    await page.evaluate(()=>document.body.style.paddingBottom='100vh')
    await page.locator('.case-track').evaluate(el=>scrollBy({top:el.getBoundingClientRect().bottom+8,behavior:'instant'}))
    await page.waitForSelector('#systems.orbit-visible',{state:'detached'})
    assert.equal(await page.locator('.case-tiles').evaluate(el=>el.getAnimations({subtree:true})
      .some(a=>a.transitionProperty==='rotate'&&a.playState==='running')),false)
  }
  await page.goto(project+'?case=aaaaa#systems')
  await page.waitForSelector('#systems.orbit-visible')
  const orbit=page.locator('.case-tiles')
  assert.equal(await orbit.evaluate(el=>getComputedStyle(el).animationName),'case-spin')
  // Click the moving target directly, without waiting for it to stand still.
  const selectTopic=async index=>{
    const button=orbit.locator('button').nth(index)
    const box=await button.boundingBox()
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
    assert.equal(await button.getAttribute('aria-pressed'),'true')
  }
  await selectTopic(5)
  assert.equal(await orbit.evaluate(el=>getComputedStyle(el).animationPlayState),'running')
  await page.keyboard.press('Enter')
  assert.equal(await page.textContent('.spin-toggle'),'Resume orbit')
  assert.equal(await page.getAttribute('.case-notes','aria-live'),'polite')
  await selectTopic(5)
  assert.equal(await page.textContent('.spin-toggle'),'Pause orbit')
  await page.clock.fastForward(6000)
  assert.equal(await page.textContent('.case-caption strong'),'Releases')
  await selectTopic(5)
  await page.clock.fastForward(6000)
  assert.equal(await page.textContent('.case-caption strong'),'Releases')
  await page.clock.fastForward(4000)
  assert.equal(await page.textContent('.case-caption strong'),'APIs')
  await page.click('.spin-toggle')
  await selectTopic(2)
  await page.clock.fastForward(11_000)
  assert.equal(await page.textContent('.case-caption strong'),'Servers')
  assert.equal(await orbit.evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
  for(const width of [320,390,568,768]){
    await page.setViewportSize({width,height:820})
    const fits=await orbit.evaluate(el=>{
      for(const animation of el.getAnimations({subtree:true})){
        if(animation.animationName==='case-spin')animation.currentTime=8125
      }
      return document.documentElement.scrollWidth<=innerWidth
    })
    assert.ok(fits,'45-degree orbit at '+width)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await orbit.evaluate(el=>getComputedStyle(el).animationName),'none')
  await page.emulateMedia({forcedColors:'active'})
  assert.equal(await page.locator('.case-tiles button[aria-pressed=true]').evaluate(el=>getComputedStyle(el).borderStyle),'double')
  await page.emulateMedia({forcedColors:'none'})
  await page.goto(project+'?case=bbbbb&theme=dark')
  await page.emulateMedia({media:'print'})
  for(const id of ['.hero-product','.tour-controls','.cph-actions'])assert.equal(await page.isVisible(id),false)
  for(const id of ['.case-badges span','#journey strong']){
    assert.equal(await page.locator(id).first().evaluate(el=>getComputedStyle(el).color),'rgb(0, 0, 0)')
  }
  await page.emulateMedia({media:'screen'})
  // Simulate a project with an optional block omitted at build time.
  await page.route(project+'?edit=1',async route=>{
    const response=await route.fetch()
    const html=await response.text()
    await route.fulfill({response,body:html.replace(/<section id="journey"[\s\S]*?<\/section>/,'')})
  })
  await page.goto(project+'?edit=1')
  assert.equal(await page.locator('#journey').count(),0)
  assert.equal(await page.locator('#sections option[value=Journey]').count(),0)
  assert.equal(await buttons.count(),0)
  assert.equal(await page.getAttribute('#directory','data-layout'),'f')
  assert.equal(await page.getAttribute('#systems','data-layout'),'a')
  assert.deepEqual(errors,[])
  const fallback=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:680}})
  await fallback.goto(project)
  assert.equal(await fallback.getAttribute('#role','data-layout'),'d')
  assert.equal(await fallback.getAttribute('#role img','src'),'/showcase/cph/backgrounds/08.webp')
  assert.equal(await fallback.locator('.case-tiles p:visible').count(),6)
  assert.equal(await fallback.locator('#articles a:visible').count(),3)
  assert.ok(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('Legacy logo links, project codes, shared state, layouts, orbit controls and static content passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await run(browser)}finally{await browser.close()}
})
