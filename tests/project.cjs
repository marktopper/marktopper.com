const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'
const project=base+'/projects/copenhagen-airport/'
const sections=['Engineering','App tour','Systems','Journey','Related articles']
const ids=['role','screens','systems','journey','articles']

async function run(browser){
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(7500)
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/?edit=1&logo=b#logo')
  assert.equal(await page.inputValue('#sections'),'App screens')
  const buttons=page.locator('.choices button:visible')
  await page.selectOption('#pages','/projects/copenhagen-airport/')
  await page.waitForSelector('.cph-tour.enhanced')
  assert.equal(await page.getAttribute('#logo img','src'),'/logos/b.webp')
  const order=['Heading','Engineering','App tour','Systems','Journey','Reading','Related articles','Footer']
  assert.deepEqual(await page.locator('#sections option').evaluateAll(opts=>opts.map(o=>o.value)),order)
  await page.click('#prev')
  assert.equal(await page.inputValue('#sections'),'Footer')
  for(const name of order){
    await page.click('#next')
    assert.equal(await page.inputValue('#sections'),name)
  }
  await page.selectOption('#sections','App tour')
  await page.locator('.tour-dots button').nth(2).press('Enter')
  for(const [i,name] of sections.entries()){
    await page.selectOption('#sections',name)
    assert.equal(await buttons.count(),3)
    for(const [n,k] of [...'abc'].entries()){
      await buttons.nth(n).click()
      assert.equal(await page.getAttribute('#'+ids[i],'data-layout'),k)
    }
    await buttons.nth(i%3).click()
  }
  assert.equal(await page.getAttribute('.capture[aria-current=true]','href'),'/showcase/cph/2.webp')
  assert.equal(await page.locator('#articles a').count(),3)
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const list=await page.inputValue('#link')
  for(const code of ['18B','P01 05D','P03 12A','P03 13B','P03 15C','P03 11A','P03 05B'])assert.ok(list.includes(code),code)
  const link=list.split('\n').at(-1)
  assert.equal(new URL(link).searchParams.get('case'),'abcab')
  await page.evaluate(()=>localStorage.clear())
  await page.goto(base+'/')
  await page.goto(link)
  assert.equal(await page.inputValue('#sections'),'Related articles')
  assert.equal(await page.getAttribute('#logo img','src'),'/logos/b.webp')
  for(const [i,id] of ids.entries())assert.equal(await page.getAttribute('#'+id,'data-layout'),'abcab'[i])
  await page.click('#reset')
  assert.equal(await page.getAttribute('#logo img','src'),'/logos/w.webp')

  for(const key of ['a','b','c']){
    await page.goto(project+'?theme='+(key==='b'?'dark':'light')+'&case='+key.repeat(5))
    await page.locator('.case-tiles button').last().press('Enter')
    assert.equal(await page.textContent('.case-caption strong'),'Releases')
    assert.equal(await page.isVisible('.spin-toggle'),false)
    for(const width of [320,390,768,1024,1440]){
      await page.setViewportSize({width,height:820})
      const fit=await page.evaluate(()=>{
        const rect=selector=>document.querySelector(selector).getBoundingClientRect()
        const caption=rect('figure:has([aria-current=true]) figcaption')
        const controls=rect('.tour-controls')
        return document.documentElement.scrollWidth<=innerWidth &&
          (caption.bottom<=controls.top+.5||caption.top>=controls.bottom-.5) &&
          rect('.capture[aria-current=true]').right<=innerWidth &&
          rect('.capture[aria-current=true]').left>=0
      })
      assert.ok(fit,key+' '+width+'px')
    }
  }
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(project+'?case=aaaaa#systems')
  const orbit=page.locator('.case-tiles')
  assert.equal(await orbit.evaluate(el=>getComputedStyle(el).animationName),'case-spin')
  await page.click('.spin-toggle')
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
  await page.selectOption('#sections','Related articles')
  await buttons.nth(2).click()
  assert.equal(await page.getAttribute('#articles','data-layout'),'c')
  assert.deepEqual(errors,[])
  const fallback=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:680}})
  await fallback.goto(project)
  assert.equal(await fallback.locator('.case-tiles p:visible').count(),6)
  assert.equal(await fallback.locator('#articles a:visible').count(),3)
  assert.ok(await fallback.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  console.log('Legacy logo links, project codes, shared state, layouts, orbit controls and static content passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await run(browser)}finally{await browser.close()}
})
