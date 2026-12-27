const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const project=base+'/projects/copenhagen-airport/'
const names=['Harbour','Colophon','Postcard','Ledger','Orbit']

// Measure actual content and controls after the viewport and layout change.
async function checkLinks(footer,context){
  const issues=await footer.evaluate(el=>{
    const bounds=el.getBoundingClientRect()
    const links=[...el.querySelectorAll('a,.footer-art')].filter(a=>a.offsetWidth)
    const problems=[]
    for(const [i,link] of links.entries()){
      const a=link.getBoundingClientRect()
      if(a.left<bounds.left-1||a.right>bounds.right+1||a.top<bounds.top-1||a.bottom>bounds.bottom+1||
        link.scrollWidth>link.clientWidth+2)problems.push('overflow '+link.textContent)
      for(const other of links.slice(i+1)){
        const b=other.getBoundingClientRect()
        if(a.left<b.right-1&&b.left<a.right-1&&a.top<b.bottom-1&&b.top<a.bottom-1)
          problems.push(link.textContent+' overlaps '+other.textContent)
      }
    }
    const doc=el.ownerDocument
    if(doc.documentElement.scrollWidth>doc.defaultView.innerWidth)problems.push('page overflow')
    const mixer=doc.querySelector('#mixer')
    if(mixer.scrollWidth>mixer.clientWidth+1)problems.push('picker overflow')
    return problems
  })
  assert.deepEqual(issues,[],context)
}
async function verify(browser,width,colorScheme){
  const touch=width<600
  const page=await browser.newPage({viewport:{width,height:840},reducedMotion:'reduce',colorScheme,hasTouch:touch,isMobile:touch})
  const errors=[]
  page.setDefaultTimeout(15000)
  page.on('pageerror',e=>errors.push(e.message))
  await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.goto(base+'/')
  await page.evaluate(()=>localStorage.setItem('mt27.mix.17b','fegaddaaajaaaaab'))
  for(const path of ['/','/projects/','/resume/eupry/','/projects/copenhagen-airport/']){
    await page.goto(base+path+'?mix=fegaddaaaaaaaaab#directory')
    await page.waitForSelector('html.ready #directory[data-layout=f]')
    assert.equal(await page.locator('footer').count(),1)
    assert.ok(await page.isHidden('aside'))
    const art=await page.locator('.footer-art').evaluate(el=>getComputedStyle(el).backgroundImage)
    assert.match(art,/harbour.webp/)
    if(path==='/'){
      const lights=page.locator('#directory .harbour-lights')
      assert.ok(await lights.isHidden())
      await page.emulateMedia({reducedMotion:'no-preference'})
      await lights.waitFor({state:'visible'})
      const names=await lights.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.animationName))
      for(const effect of ['mast-pulse','quay-glint','harbour-star'])assert.ok(names.includes(effect))
      await page.emulateMedia({reducedMotion:'reduce'})
      await lights.waitFor({state:'hidden'})
    }
    await checkLinks(page.locator('#directory'),path+' '+width)
    await page.locator('.return-top').click()
    await page.waitForFunction(()=>scrollY===0)
  }
  await page.goto(base+'/components/examples/archive-directory.html?edit=1#directory')
  const footer=page.locator('#directory')
  const options=page.locator('.choices button:visible')
  assert.equal(await page.inputValue('#sections'),'Footer')
  assert.equal(await options.count(),10)
  assert.equal(await footer.getAttribute('data-layout'),'f')
  const paths=()=>footer.locator('.more a').evaluateAll(as=>as.map(a=>a.pathname))
  const original=await paths()
  for(const [i,key] of [...'fghij'].entries()){
    const code='10'+key.toUpperCase()
    const button=options.nth(i+5)
    assert.equal(await button.locator('span').textContent(),names[i])
    if(touch)await button.tap()
    else await button.press('Enter')
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert.equal(await footer.getAttribute('data-layout'),key)
    assert.equal(new URL(page.url()).hash,'#directory')
    assert.equal(new URL(page.url()).searchParams.get('mix')[9],key)
    assert.deepEqual(await paths(),original)
    assert.equal(await footer.locator('.post-contact').isVisible(),key==='h')
    await checkLinks(footer,code+' '+width)
    if(key==='g'||key==='h'){
      const from=footer.locator(key==='g'?'.return-top':'.post-contact')
      await from.focus()
      await page.keyboard.press('Tab')
      assert.equal(await footer.locator('.brand').evaluate(el=>el===document.activeElement),true,code+' tab order')
    }
    await page.click('#picks')
    const picks=await page.inputValue('#link')
    assert.ok(picks.includes(code+' · Footer — '+names[i]),code+' '+picks)
    const shared=picks.split('\n').at(-1)
    await page.goto('about:blank')
    await page.goto(shared)
    assert.equal(await footer.getAttribute('data-layout'),key)
  }
  await options.nth(5).click()
  await page.goto(project+'?edit=1')
  assert.equal(await footer.getAttribute('data-layout'),'f')
  assert.ok(await page.isHidden('.choices'))
  await page.click('#reset')
  assert.equal(await footer.getAttribute('data-layout'),'f')
  const saved=await page.evaluate(()=>localStorage.getItem('mt27.mix.17b'))
  assert.equal(saved[9],'f')
  for(const key of 'fghij'){
    const code='10'+key.toUpperCase()
    await page.goto(base+'/components/#'+code)
    const ready=()=>page.waitForFunction(code=>document.querySelector('iframe')?.dataset.ready===code,code)
    await ready()
    const preview=page.frameLocator('iframe').locator('#directory')
    assert.equal(await preview.getAttribute('data-layout'),key)
    await checkLinks(preview,code+' library '+width)
    await page.click('#replay')
    await ready()
    assert.equal(await preview.getAttribute('data-layout'),key)
  }
  assert.equal(await page.evaluate(()=>localStorage.getItem('mt27.mix.17b')),saved)
  assert.deepEqual(errors,[])
  await page.close()
  console.log('10F–J, picker, links, saved choices, reset and replay passed',width,colorScheme)
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    for(const width of [1280,320])for(const theme of ['light','dark'])await verify(browser,width,theme)
  }finally{await browser.close()}
})().catch(error=>{console.error(error);process.exitCode=1})
