// Pass a deployment origin for a short smoke test. The complete sweep runs locally.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
async function check(browser){
  const context=await browser.newContext({viewport:{width:1366,height:900},colorScheme:'light',reducedMotion:'no-preference'})
  const page=await context.newPage()
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.setDefaultTimeout(15000)
  const ready=code=>page.waitForFunction(code=>document.querySelector('iframe')?.dataset.ready===code,code)
  if(!process.argv[2]){
    // A cold library script must not leave the incoming view transition with a hidden body.
    await page.route('**/components/library.js',async route=>{
      await new Promise(resolve=>setTimeout(resolve,200))
      await route.continue()
    },{times:1})
  }
  await page.goto(base+'/components/')
  await ready('P01 01F')
  const studio=page.frameLocator('iframe')
  await studio.getByRole('button',{name:'Pause scene'}).press('Enter')
  await studio.locator('.scene img[src="/studio-still.svg"]').waitFor()
  assert.equal(await page.evaluate(()=>localStorage.getItem('mt27.pause')),null)
  await studio.getByRole('button',{name:'Play scene'}).click()
  await studio.locator('.scene img[src="/studio.svg"]').waitFor()
  await page.click('#replay')
  await ready('P01 01F')
  // Refuse all portfolio documents, including navigation inside the frame.
  // Shared CSS, JS, artwork and content files remain available.
  await page.context().route('**/*',route=>{
    const req=route.request()
    const {pathname}=new URL(req.url())
    if(req.resourceType()==='document'&&!pathname.startsWith('/components/')){
      errors.push('Preview used a public page: '+pathname)
      return route.abort()
    }
    return route.continue()
  })
  const entries=await page.evaluate(()=>componentCatalog(portfolioReview))
  assert.equal(await page.locator('nav a').count(),entries.length)
  assert.equal(new Set(entries.map(e=>e.code)).size,entries.length)
  for(const entry of entries){
    const {code,target,params}=entry
    if(process.argv[2]&&!code.startsWith('P01 13A')&&!['AR06','AR20','P01 13G','P03 07A','P03 13C','P03 15E','P03 20A','P03 20B','P03 20K','09D','P02 19B','18W','M02','M11'].includes(code))continue
    await page.locator('nav a[href="#'+code.replace(' ','-')+'"]').click()
    await ready(code)
    assert.equal(new URL(await page.getAttribute('#open','href')).pathname,'/components/examples/'+entry.example+'.html',code)
    if(code!=='M08')assert.equal(await page.frameLocator('iframe').locator('body>aside').isVisible(),false,code)
    if(code==='P39 13B'){
      const covers=studio.locator('#screens-b.enhanced .capture>img')
      const gaps=await covers.evaluateAll(async images=>{
        for(const img of images)img.loading='eager'
        await Promise.all(images.map(img=>img.decode()))
        return images.map(img=>Math.abs(img.parentElement.clientWidth-img.parentElement.clientHeight*img.naturalWidth/img.naturalHeight))
      })
      assert.equal(gaps.length,5)
      const tour=studio.locator('#screens-b')
      assert.equal(await tour.locator('.tour-dots button').count(),4)
      assert.equal(await tour.locator('.tour-repeat[aria-hidden=true]').count(),1)
      for(let i=0;i<4;i++){
        await tour.locator('.tour-dots button').nth(i).press('Enter')
        const slots=await covers.evaluateAll(images=>Object.fromEntries(images.map(img=>[img.parentElement.style.getPropertyValue('--slot'),img.src])))
        assert.equal(slots[-2],slots[2])
        assert.equal(new Set(Object.values(slots)).size,4)
        assert.equal(slots[0],await tour.locator('figure').nth(i).locator('img').evaluate(img=>img.src))
      }
      for(const key of ['ArrowRight','ArrowLeft']){
        await tour.locator('.tour-dots button[aria-current=true]').press(key)
        const edges=await tour.locator('.capture').evaluateAll(async frames=>{
          await new Promise(resolve=>setTimeout(resolve,190))
          const boxes=frames.map(el=>el.getBoundingClientRect()).sort((a,b)=>a.left-b.left)
          return boxes.slice(1).map((box,i)=>Math.min(box.left-boxes[i].left,box.right-boxes[i].right))
        })
        assert.ok(edges.every(width=>width>1),'Both sides should remain visible during navigation')
      }
      assert.ok(gaps.every(gap=>gap<=1), 'Each frame should fit its cover')
    }
    if(code==='AR20'){
      const covers=page.frameLocator('iframe').locator('.cover-collection img')
      const dimensions=await covers.evaluateAll(async images=>{
        for(const img of images)img.loading='eager'
        await Promise.all(images.map(img=>img.decode()))
        return images.map(img=>[img.naturalWidth,img.naturalHeight])
      })
      assert.ok(dimensions.length>=70&&dimensions.every(([w,h])=>w===1536&&h===564))
    }
    if(code==='P03 07A'||code==='M11'){
      const control=code==='M11'?'#top .pill':'.watch'
      const beam=page.frameLocator('iframe').locator(control+'.in-view .border-beam')
      await beam.waitFor()
      if(code==='M11'){
        const light=beam.locator('i').first()
        const distance=()=>light.evaluate(el=>getComputedStyle(el).offsetDistance)
        const start=await distance()
        await light.evaluate(el=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
        assert.notEqual(await distance(),start)
      }
      await page.click('#replay')
      await ready(code)
      await beam.waitFor()
    }
    if(entry.example==='airport-film'){
      const progressing=()=>page.waitForFunction(()=>Number(document.querySelector('iframe').contentDocument.querySelector('.reel-controls input')?.value)>0)
      await progressing()
      if(code==='P03 20B'){
        await page.click('#replay')
        await ready(code)
        await progressing()
      }
    }
    if(code==='AR06'){
      const panorama=page.frameLocator('iframe').locator('.reader .panorama.revealed')
      await panorama.waitFor()
      await page.click('#replay')
      await ready(code)
      await panorama.waitFor()
    }
    const result=await page.locator('iframe').evaluate((frame,target)=>{
      const doc=frame.contentDocument
      const el=doc.querySelector(target)
      const rect=el.getBoundingClientRect()
      const main=doc.querySelector('main')
      return {
        example:doc.documentElement.dataset.example,visible:rect.height>0&&rect.top<frame.clientHeight&&rect.bottom>0,
        top:rect.top,layout:el.dataset.layout,heading:main.dataset.heading,reading:main.dataset.layout,
        route:doc.documentElement.dataset.route,flyer:doc.querySelector('.plane')?.dataset.flyer,
        logo:doc.querySelector('#logo img')?.getAttribute('src')
      }
    },target)
    assert.equal(result.example,entry.example,code)
    if(!result.visible)errors.push(code+' target out of view at '+result.top)
    if(params.cphbg){
      const image=page.frameLocator('iframe').locator('#role img')
      const path=params.cphbg==='00'?'/panoramas/copenhagen-airport.webp':'/showcase/cph/backgrounds/'+params.cphbg+'.webp'
      assert.equal(await image.getAttribute('src'),path,code)
      await image.evaluate(el=>el.decode())
    }
    if(params.fall){
      const orbit=page.frameLocator('iframe').locator('#apps')
      assert.equal(await orbit.getAttribute('data-layout'),'a',code)
      assert.equal(await orbit.getAttribute('data-fall'),params.fall,code)
      assert.equal(await orbit.locator('.app-cards').isVisible(),params.fall==='0',code)
      assert.equal(await orbit.locator('.orbit-sky').isVisible(),params.fall!=='0',code)
    }
    if(params.logo)assert.equal(result.logo,params.logo==='k'?'/mark.svg':'/logos/'+params.logo+'.webp',code)
    if(params.flyer)assert.equal(result.flyer,params.flyer,code)
    if(params.route)assert.equal(result.route,params.route,code)
    if(params.mix||params.case){
      const actual=target==='#heading'?result.heading:
        ['#reading','#catalog'].includes(target)||code.startsWith('AR')?result.reading:result.layout
      assert.equal(actual,code.at(-1).toLowerCase(),code)
    }
  }
  assert.deepEqual(errors,[])
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async text=>{window.copied=text}}}))
  await page.locator('nav a[href="#W01"]').click()
  await ready('W01')
  await studio.locator('#next').click()
  await ready('W02')
  await page.click('#link')
  assert.equal(await page.evaluate(()=>window.copied),base+'/components/#W02')
  assert.equal(new URL(await page.getAttribute('#open','href')).searchParams.get('study'),'02')
  await page.click('#replay')
  await ready('W02')
  assert.match(await studio.locator('h2').innerText(),/Proof marks/)
  for(const [query,code] of [['P3 13B','P03 13B'],['09A','09A'],['P03 13B · App tour — Stage','P03 13B']]){
    await page.fill('#search',query)
    await page.press('#search','Enter')
    await ready(code)
  }
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(()=>document.activeElement.id),'copy')
  await page.click('#copy')
  assert.equal(await page.evaluate(()=>window.copied),'P03 13B · App tour — Stage')
  await page.click('#link')
  assert.equal(await page.evaluate(()=>window.copied),base+'/components/#P03-13B')
  await page.focus('#open')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  assert.ok(await page.locator('iframe').evaluate(frame=>{
    const active=frame.contentDocument.activeElement
    const box=active.getBoundingClientRect()
    return active.id==='screens-b'&&box.bottom>0&&box.top<frame.clientHeight
  }))
  await page.click('#theme')
  await ready('P03 13B')
  assert.equal(await page.frameLocator('iframe').locator('html').getAttribute('data-theme'),'dark')
  await page.click('#phone')
  await ready('P03 13B')
  assert.ok(await page.locator('iframe').evaluate(el=>el.clientWidth<=390))
  await page.fill('#search','')
  await page.click('#next')
  await ready('P03 13C')
  await page.goBack()
  await ready('P03 13B')
  await page.locator('nav a[href="#AR02"]').click()
  await ready('AR02')
  await page.click('#next')
  await ready('AR03')
  await page.fill('#search','M08')
  await page.press('#search','Enter')
  await ready('M08')
  await page.keyboard.press('Tab')
  assert.equal(await page.evaluate(()=>document.activeElement.id),'copy')
  const mixer=page.frameLocator('iframe')
  await mixer.locator('#close').click()
  await page.locator('iframe').evaluate(frame=>frame.scrollIntoView({block:'end',behavior:'instant'}))
  await mixer.locator('.launch').click()
  assert.equal(await mixer.locator('#pages').isVisible(),false)
  assert.equal(await mixer.locator('#flight-page').count(),0)
  await mixer.locator('.orbit-effects button').nth(3).click()
  assert.equal(await mixer.locator('.orbit-sky').getAttribute('data-mode'),'4')
  assert.equal(await page.evaluate(()=>localStorage.getItem('mt27.fall')),null)
  await mixer.locator('.choices button').nth(3).click()
  assert.equal(await mixer.locator('#apps').getAttribute('data-layout'),'d')
  assert.equal(await mixer.locator('#fly,#flyers,#paper-plane').count(),0)
  await mixer.locator('#header-position').selectOption('fixed')
  assert.equal(await mixer.locator('html').getAttribute('data-header'),'fixed')
  await page.fill('#search','')
  await page.locator('nav a[href="#P01-04A"]').click()
  await ready('P01 04A')
  for(const [i,slug] of ['eupry','scayle','novasa'].entries()){
    const row=mixer.locator('.job-link').nth(i)
    await row.press('Enter')
    await mixer.locator('html[data-example="role-'+slug+'"] .reader').waitFor()
    assert.equal(await mixer.locator('.role-project').count(),slug==='novasa'?2:1)
    await mixer.locator('.back').click()
    await row.waitFor()
  }
  await page.locator('nav a[href="#17B"]').click()
  await ready('17B')
  for(const [label,sample] of [['Work','projects'],['Experience','employment'],['Writing','posts']]){
    await mixer.getByRole('link',{name:label,exact:true}).click()
    await mixer.locator('html[data-example="archive-'+sample+'"]').waitFor()
    await page.click('#replay')
    await ready('17B')
  }
  await page.locator('nav a[href="#M03"]').click()
  await ready('M03')
  const preview=page.frameLocator('iframe')
  await preview.locator('.cards .entry').first().click()
  await preview.locator('article.reader').waitFor()
  assert.equal(await preview.locator('html').getAttribute('data-theme'),'dark')
  await page.evaluate(()=>history.back())
  await preview.locator('.cards').waitFor()
  await page.focus('#enter')
  await page.keyboard.press('Enter')
  assert.ok(await preview.locator('.cards').evaluate(el=>el===el.ownerDocument.activeElement))
  await page.locator('nav a[href="#P02-16B"]').click()
  await ready('P02 16B')
  const [flight]=await Promise.all([page.waitForEvent('popup'),page.click('#open')])
  await flight.waitForLoadState()
  assert.equal(await flight.getAttribute('#theme','aria-pressed'),'true')
  await flight.click('#theme')
  assert.equal(new URL(flight.url()).searchParams.get('theme'),'light')
  await flight.close()
  const strip=await context.newPage()
  await strip.goto(base+'/components/examples/airport-screens-c.html?edit=1')
  await strip.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await strip.click('#picks')
  const picks=await strip.inputValue('#link')
  assert.match(picks,/P03 13C · App tour — Strip/)
  assert.doesNotMatch(picks,/P03 (13A|13B|09A|09E|07A)/)
  await strip.close()
  await page.emulateMedia({reducedMotion:'reduce'})
  for(const entry of entries.filter(e=>e.params.flyer)){
    await page.locator('nav a[href="#'+entry.code.replace(' ','-')+'"]').click()
    await ready(entry.code)
    const visible=await page.locator('iframe').evaluate(frame=>{
      const rect=frame.contentDocument.querySelector('.plane').getBoundingClientRect()
      return rect.width>0&&rect.top>=0&&rect.bottom<=frame.clientHeight&&rect.left>=0&&rect.right<=frame.clientWidth
    })
    assert.ok(visible,entry.code+' visible with reduced motion')
  }
  // A fragment change alone would retain the desktop document's zoom and scroll.
  await page.goto('about:blank')
  await page.setViewportSize({width:320,height:680})
  await page.goto(base+'/components/#AR12')
  await ready('AR12')
  const heights=await preview.locator('.prose .related a').evaluateAll(links=>links.map(a=>a.getBoundingClientRect().height))
  assert.ok(heights.length>0&&heights.every(height=>height>=44))
  await page.goto('about:blank')
  await page.goto(base+'/components/#10B')
  await ready('10B')
  await preview.locator('#directory a[href="#"]').click()
  await page.waitForFunction(()=>document.querySelector('iframe').contentWindow.scrollY===0)
  await page.goto('about:blank')
  await page.goto(base+'/components/#P03-09E')
  await ready('P03 09E')
  assert.ok(await page.evaluate(()=>scrollY===0&&document.documentElement.scrollWidth===320))
  await page.click('#browse')
  await page.selectOption('#group','Home')
  await page.click('nav a[href="#P01-13H"]')
  await ready('P01 13H')
  assert.equal(await page.locator('#browse').getAttribute('aria-expanded'),'false')
  assert.deepEqual(errors,[])
  await context.close()
  console.log('Component previews, search, history, mobile and theme passed')
}

async function hosts(browser){
  const page=await browser.newPage()
  // Serve local files under test hostnames. No traffic goes to the existing site.
  await page.route('**/*',route=>{
    const url=new URL(route.request().url())
    return route.fulfill({path:'dist'+url.pathname+(url.pathname.endsWith('/')?'index.html':'')})
  })
  for(const host of ['marktopper.com','www.marktopper.com','preview.test']){
    const blocked=host==='marktopper.com'
    await page.goto('https://'+host+'/components/')
    if(blocked)await page.waitForURL('https://marktopper.com/')
    else{
      await page.waitForSelector('iframe[data-ready]')
      await page.goto('https://'+host+'/')
    }
    assert.equal(await page.locator('.pagebar a[data-component-library]').count(),blocked?0:1)
    assert.equal(await page.isVisible('.launch'),false)
    if(await page.locator('#contact').count()){
      const link=page.locator('#directory a[data-component-library]')
      assert.equal(await link.count(),blocked?0:1)
      if(!blocked){
        await link.click()
        await page.waitForSelector('iframe[data-ready]')
      }
    }
    await page.goto('https://'+host+'/components/examples/airport-screens-b.html')
    if(blocked)await page.waitForURL('https://marktopper.com/')
    else await page.locator('#screens-b.enhanced').waitFor()
  }
  await page.close()
  console.log('Hostname fallback and link visibility passed')
}

;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    await check(browser)
    if(!process.argv[2])await hosts(browser)
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
