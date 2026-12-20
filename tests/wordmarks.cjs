const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
async function check(browser){
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(process.argv[2]?30000:7500)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>{
    localStorage.setItem('mt27.logo.w','b')
    localStorage.setItem('mt27.mix.17b','fegaddadbaaafaae')
  })
  const brand=page.locator('#logo img')
  for(const hash of ['#top','#logo','#main','#intro','#contact']){
    await page.goto(base+'/?edit=1'+hash)
    assert.equal(await page.getAttribute('#top','data-layout'),'b')
    assert.equal(await brand.getAttribute('src'),'/logos/w.webp')
    assert.equal(await page.getAttribute('#apps','data-layout'),'f')
    assert.deepEqual(await page.locator('#sections option').allTextContents(),['13F · App screens'])
    assert.equal(await page.locator('#jump-section').innerText(),'13F · App screens ↗')
    await page.keyboard.press('Escape')
    await page.keyboard.press('Enter')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'jump-section')
    await page.keyboard.press('Enter')
    assert.ok(await page.locator('#apps').evaluate(el=>Math.abs(el.getBoundingClientRect().top)<80))
  }
  await page.setViewportSize({width:568,height:320})
  await page.locator('#copy').focus()
  assert.ok(await page.locator('#mixer').evaluate(el=>el.scrollTop>0))
  await page.keyboard.press('Escape')
  await page.keyboard.press('Enter')
  assert.ok(await page.locator('#jump-section').evaluate(el=>{
    const button=el.getBoundingClientRect()
    const mixer=el.closest('#mixer').getBoundingClientRect()
    return document.activeElement===el && button.top>=mixer.top && button.bottom<=mixer.bottom
  }))
  await page.setViewportSize({width:1280,height:820})
  // Old shared previews stay viewable without reopening the header or logo controls.
  for(const key of [...'abcdefghijklmnopqrstuvwxyz','aa','ab','ac','ad','ae']){
    await page.goto(base+'/?edit=1&logo='+key+'#logo')
    await brand.evaluate(el=>el.decode())
    assert.equal(await brand.getAttribute('src'),key==='k'?'/mark.svg':'/logos/'+key+'.webp')
    assert.equal(await page.locator('#logo-types,#sections option[value=Logo],#sections option[value=Header]').count(),0)
  }
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.ok(picks.includes('18AE · Logo — Tide'))
  await page.goto(picks.split('\n').at(-1))
  assert.equal(await brand.getAttribute('src'),'/logos/ae.webp')
  await page.selectOption('#pages','/projects/copenhagen-airport/')
  await page.waitForSelector('html.ready .cph-reader')
  assert.equal(new URL(await page.getAttribute('#logo','href'),base).searchParams.get('logo'),'ae')
  await page.click('#reset')
  assert.equal(await brand.getAttribute('src'),'/logos/w.webp')
  assert.equal(await page.inputValue('#sections'),'Product film')
  await page.goto(base+'/?edit=1&logo=af#logo')
  assert.equal(await brand.getAttribute('src'),'/logos/w.webp')

  for(const header of 'abcde'){
    await page.goto(base+'/?edit=1&mix=fegaddaaaaaaaaa'+header+'&logo=m&theme='+(header==='b'||header==='e'?'dark':'light')+'#logo')
    assert.equal(await page.getAttribute('header','data-layout'),header)
    const portraitAndDesktop=[320,375,390,460,711,768,880,951,1024,1440].map(width=>[width,820])
    for(const [width,height] of [...portraitAndDesktop,[568,320],[480,350]]){
      await page.setViewportSize({width,height})
      const fits=await page.evaluate(()=>{
        const rect=selector=>document.querySelector(selector).getBoundingClientRect()
        const img=rect('#logo img')
        const tools=rect('.tools')
        const nav=rect('header nav')
        const mixer=rect('#mixer')
        const choices=document.querySelector('.choices')
        return document.documentElement.scrollWidth<=innerWidth &&
          choices.scrollWidth<=choices.clientWidth+1 &&
          !rect('#logo span').width && img.width>135 && img.height>0 &&
          img.right<=tools.left && (img.bottom<=nav.top+.5||img.right<=nav.left+.5) &&
          (img.bottom<=mixer.top||img.right<=mixer.left) && tools.right<=innerWidth
      })
      assert.ok(fits,'Wordmark layout at '+width+'px on header '+header)
    }
    const url=new URL(page.url())
    url.searchParams.set('logo','ad')
    await page.goto(url.href)
    await brand.evaluate(el=>el.decode())
    for(const [width,height] of [[320,680],[390,844],[568,320],[768,980],[1440,900]]){
      await page.setViewportSize({width,height})
      assert.ok(await page.evaluate(()=>{
        const img=document.querySelector('#logo img').getBoundingClientRect()
        const tools=document.querySelector('.tools').getBoundingClientRect()
        const mixer=document.querySelector('#mixer')
        return img.width>0&&img.height>0&&img.right<=tools.left&&
          mixer.scrollWidth<=mixer.clientWidth+1&&document.documentElement.scrollWidth<=innerWidth
      }),'New symbols on header '+header+' at '+width+'px')
    }
  }
  assert.deepEqual(errors,[])
  console.log('Final header and logo, open choices, shared legacy previews and responsive headers passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await check(browser)}finally{await browser.close()}
})
