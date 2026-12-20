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
    await page.waitForSelector('.portrait-hero.entered .orbit-control')
    await page.locator('.constellation img').evaluate(img=>img.decode())
    assert.equal(await page.locator('#journey,.scene').count(),0)
    assert.equal(await page.getByRole('heading',{level:1,name:'Mark Topper Diderichsen'}).count(),1)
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
    assert.equal(await page.locator('.constellation').evaluate(el=>el.getAnimations({subtree:true}).length),0)
    await page.emulateMedia({reducedMotion:'no-preference'})
    await pause.waitFor()
    await page.locator('.identity-copy a[href="#work"]').click()
    await page.waitForSelector('.portrait-hero.still')
    assert.equal(await state(),'paused')
    await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
    await page.waitForSelector('.portrait-hero:not(.still)')
    await page.emulateMedia({reducedMotion:'reduce'})
    for(const width of mobile?[320,360,390,430,568]:[710,755,780,800,820,1024,1440,1920]){
      await page.setViewportSize({width,height:844})
      const fits=await page.evaluate(()=>{
        const bounds=selector=>document.querySelector(selector).getBoundingClientRect()
        const frame=bounds('#intro'),text=bounds('#intro h1'),art=bounds('.constellation img')
        return document.documentElement.scrollWidth<=innerWidth&&
          [text,art,bounds('.identity-copy .actions')].every(box=>box.left>=frame.left&&box.right<=frame.right)&&
          (text.right<=art.left||art.bottom<=text.top)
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
    const targets='.portrait-hero :is(#bio,.actions,.constellation)'
    try{
      await slow.waitForSelector('html.preparing #bio',{state:'attached'})
      assert.deepEqual(await slow.locator(targets).evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).opacity)),['0','0','0'])
      await slow.waitForSelector('html:not(.preparing) #bio')
      assert.deepEqual(await slow.locator(targets).evaluateAll(nodes=>nodes.map(el=>getComputedStyle(el).opacity)),['1','1','1'])
    }finally{release()}
    await slow.waitForSelector('html.ready')
    await slow.waitForSelector('.portrait-hero.entered')
    assert.equal(await slow.locator('.kinetic-word span').count(),12)
    assert.ok(await slow.locator('.kinetic-word span').evaluateAll(letters=>letters.every(el=>
      getComputedStyle(el).opacity==='1'&&!el.getAnimations().some(a=>a.id==='ink'))))
    assert.ok(await slow.locator(targets).evaluateAll(nodes=>nodes.every(el=>!el.matches('.before-entry,.entry-wait,.revealed'))))
    await slow.close()
  }
  const staticPage=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:740}})
  await staticPage.goto(url)
  assert.ok(await staticPage.isVisible('#intro h1'))
  assert.ok(await staticPage.locator('.constellation img').evaluate(el=>el.naturalWidth>0))
  assert.ok(await staticPage.isHidden('.orbit-control'))
  await staticPage.close()
  const page=await browser.newPage({reducedMotion:'reduce'})
  await page.goto(url+'?edit=1')
  await page.waitForSelector('option:checked[value="/hero-test/"]',{state:'attached'})
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.match(picks,/P01 01G · Introduction/)
  assert.doesNotMatch(picks,/P01 01F|P01 11A/)
  await page.goto(base+'/components/#P01-01G')
  const ready=()=>page.waitForSelector('iframe[data-ready="P01 01G"]')
  await ready()
  await page.click('#replay')
  await ready()
  await page.frameLocator('iframe').locator('.constellation img').evaluate(el=>el.decode())
  await page.goto(base+'/')
  assert.equal(await page.locator('#intro[data-layout=f],#journey[data-layout=a]').count(),2)
  assert.deepEqual(errors,[])
  console.log('Portrait orbit, lettering, touch, keyboard, fallbacks, responsive layouts, review links and original homepage passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
