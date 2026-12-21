const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=base+'/hero-test/'

async function verify(browser){
  const errors=[]
  for(const mobile of [false,true]){
    const page=await browser.newPage({viewport:{width:mobile?390:1440,height:850},
      isMobile:mobile,hasTouch:mobile,colorScheme:mobile?'dark':'light',reducedMotion:'no-preference'})
    page.setDefaultTimeout(15000)
    page.on('pageerror',error=>errors.push(error.message))
    const result=await page.goto(url)
    assert.equal(result.status(),200)
    await page.waitForSelector('.motion-hero .coast.entered .orbit-control')
    assert.equal(await page.locator('#intro .orbit svg').count(),12)
    assert.equal(await page.locator('#about,#journey,.scene,.portrait-hero').count(),0)
    assert.equal(await page.getByRole('heading',{level:1,name:'Mark Topper Diderichsen'}).count(),1)
    const photo=page.locator('#intro .orbit-photo img')
    await photo.evaluate(img=>img.decode())
    assert.equal(await page.locator('#intro .ride-actions a[href="/resume/"]').count(),1)
    const word=page.locator('.kinetic-word')
    const pause=page.locator('.orbit-control')
    const state=()=>page.locator('.orbit').evaluate(el=>getComputedStyle(el).animationPlayState)
    assert.equal(await state(),'running')
    if(mobile)await pause.tap()
    else await pause.press('Enter')
    assert.equal(await state(),'paused')
    assert.equal(await pause.getAttribute('aria-label'),'Resume shapes')
    await pause.press('Space')
    assert.equal(await state(),'running')
    if(mobile)await word.tap()
    else{
      await word.hover()
      await page.waitForSelector('.kinetic.is-live')
      await page.mouse.move(0,0)
      await word.press('Enter')
    }
    await page.waitForSelector('.kinetic-word.is-color')
    assert.ok(await word.evaluate(el=>el.getAnimations({subtree:true}).some(a=>a.id==='ink')))
    await page.emulateMedia({reducedMotion:'reduce'})
    await pause.waitFor({state:'hidden'})
    assert.equal(await page.locator('.orbit').evaluate(el=>el.getAnimations({subtree:true}).length),0)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await pause.waitFor()
    await page.locator('.ride-actions a[href="#work"]').click()
    await page.waitForSelector('.motion-hero .coast.still')
    assert.equal(await state(),'paused')
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
    await page.waitForSelector('.motion-hero .coast:not(.still)')
    await page.emulateMedia({reducedMotion:'reduce'})
    for(const width of mobile?[320,360,390,430,568]:[680,689,690,691,710,755,780,800,820,844,845,846,1024,1440,1920]){
      await page.setViewportSize({width,height:844})
      const fits=await page.evaluate(()=>{
        const bounds=selector=>document.querySelector(selector).getBoundingClientRect()
        const frame=bounds('#intro .kinetic'),arc=bounds('#intro .orbit')
        const photo=bounds('#intro .orbit-photo')
        const boxes=Array.from(document.querySelectorAll('#intro :is(h1,.ride-label,.orbit-bio,.ride-actions a)'),el=>el.getBoundingClientRect())
        const clear=['.coast','.kinetic'].every(selector=>{
          const style=getComputedStyle(document.querySelector('#intro '+selector))
          return style.backgroundImage==='none'&&style.backgroundColor==='rgba(0, 0, 0, 0)'&&style.boxShadow==='none'
        })
        return clear&&Math.abs(photo.left+photo.right-arc.left-arc.right)<2&&
          Math.abs(photo.top+photo.bottom-arc.top-arc.bottom)<2&&photo.width<arc.width*.75&&
          document.documentElement.scrollWidth<=innerWidth&&arc.right<=frame.right&&
          boxes.every(box=>box.left>=0&&box.right<=innerWidth&&box.top>=frame.top&&box.bottom<=frame.bottom&&
            (box.right<=arc.left||box.top>=arc.bottom))
      })
      assert.ok(fits,'hero at '+width)
    }
    await page.close()
  }
  if(!process.argv[2]){
    // Hold deferred scripts beyond the first-frame timeout. Already visible copy must stay visible.
    const slow=await browser.newPage({viewport:{width:1280,height:900},reducedMotion:'no-preference'})
    let release
    const gate=new Promise(resolve=>release=resolve)
    await slow.route('**/motion.js',async route=>{
      await gate
      await route.continue()
    })
    await slow.goto(url,{waitUntil:'commit'})
    const targets='.motion-hero :is(.ride-label,.orbit-bio,.ride-actions)'
    try{
      await slow.waitForSelector('html.preparing .motion-hero .ride-label',{state:'attached'})
      assert.deepEqual(await slow.locator(targets).evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).opacity)),['0','0','0'])
      await slow.waitForSelector('html:not(.preparing) .motion-hero .ride-label')
      assert.deepEqual(await slow.locator(targets).evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).opacity)),['1','1','1'])
    }finally{release()}
    await slow.waitForSelector('html.ready')
    await slow.waitForSelector('.motion-hero .coast.entered')
    assert.equal(await slow.locator('.kinetic-word span').count(),12)
    assert.ok(await slow.locator('.kinetic-word span').evaluateAll(letters=>letters.every(el=>
      getComputedStyle(el).opacity==='1'&&!el.getAnimations().some(a=>a.id==='ink'))))
    assert.ok(await slow.locator(targets).evaluateAll(nodes=>nodes.every(el=>!el.matches('.before-entry,.entry-wait,.revealed'))))
    await slow.close()
  }
  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:740}})
  await staticPage.goto(url)
  assert.ok(await staticPage.isVisible('#intro h1'))
  assert.equal(await staticPage.locator('#intro .orbit svg').count(),12)
  assert.ok(await staticPage.isHidden('.orbit-control'))
  await staticPage.close()
  const page=await browser.newPage({reducedMotion:'reduce'})
  await page.goto(url+'?edit=1')
  await page.waitForSelector('option:checked[value="/hero-test/"]',{state:'attached'})
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.match(picks,/P01 01K · Introduction/)
  assert.doesNotMatch(picks,/P01 01F|P01 01I|P01 02E|P01 11A/)
  await page.goto(base+'/components/#P01-01K')
  await page.waitForSelector('iframe[data-ready="P01 01K"]')
  await page.click('#replay')
  await page.waitForSelector('iframe[data-ready="P01 01K"]')
  assert.equal(await page.frameLocator('iframe').locator('.stack-hero .orbit svg').count(),12)
  await page.goto(base+'/components/#P01-01J')
  const profile=()=>page.waitForSelector('iframe[data-ready="P01 01J"]')
  await profile()
  await page.click('#replay')
  await profile()
  await page.frameLocator('iframe').locator('.orbit-photo img').evaluate(img=>img.decode())
  await page.goto(base+'/components/#P01-01I')
  const openOrbit=()=>page.waitForSelector('iframe[data-ready="P01 01I"]')
  await openOrbit()
  await page.click('#replay')
  await openOrbit()
  assert.equal(await page.frameLocator('iframe').locator('.open-hero .kinetic-word').textContent(),'Diderichsen.')
  await page.goto(base+'/components/#P01-01H')
  const nameCard=()=>page.waitForSelector('iframe[data-ready="P01 01H"]')
  await nameCard()
  await page.click('#replay')
  await nameCard()
  assert.equal(await page.frameLocator('iframe').locator('#intro .kinetic-word').textContent(),'Diderichsen.')
  await page.goto(base+'/components/#P01-01G')
  const ready=()=>page.waitForSelector('iframe[data-ready="P01 01G"]')
  await ready()
  await page.click('#replay')
  await ready()
  await page.frameLocator('iframe').locator('.constellation img').evaluate(el=>el.decode())
  await page.goto(base+'/')
  assert.equal(await page.locator('#intro[data-layout=f],#journey[data-layout=a]').count(),2)
  assert.deepEqual(errors,[])
  console.log('Profile in motion, previous examples, lettering, touch, keyboard, fallbacks, responsive layouts, review links and original homepage passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
