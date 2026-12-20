const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=base+'/projects/copenhagen-airport/'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:1440,height:910},hasTouch:true})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(url+'?q=airport&category=Platforms&filter=professional')
  const back=new URL(await page.locator('.back').getAttribute('href'),base)
  assert.equal(back.pathname,'/projects/')
  assert.equal(back.search,'?q=airport&category=Platforms&filter=professional')
  assert.equal(await page.isVisible('#mixer'),false)
  const watch=page.locator('.watch')
  const play=page.locator('.reel-play')
  const seek=page.locator('.reel-controls input')
  await watch.click()
  await page.waitForFunction(()=>Number(document.querySelector('.reel-controls input').value)>0)
  await play.click()
  const paused=await seek.inputValue()
  await page.waitForTimeout(140)
  assert.equal(await seek.inputValue(),paused)
  await seek.press('End')
  assert.equal(await play.getAttribute('aria-label'),'Replay film')
  assert.equal(await page.locator('.film-outro').evaluate(el=>el.inert),false)
  await page.locator('.film-outro a').focus()
  for(let i=0;i<4;i++)await page.keyboard.press('ArrowLeft')
  assert.ok(await seek.evaluate(el=>document.activeElement===el))
  assert.equal(await seek.inputValue(),'14')
  await seek.press('End')
  await seek.press('ArrowLeft')
  assert.equal(await seek.inputValue(),'17')
  await seek.press('ArrowRight')
  await play.click()
  await page.waitForFunction(()=>Number(document.querySelector('.reel-controls input').value)<2,null,{timeout:3000})
  await page.keyboard.press('Escape')
  await page.waitForSelector('.cph-reel',{state:'hidden'})
  assert.ok(await watch.evaluate(el=>document.activeElement===el))

  await page.click('a[href="#screens"]')
  const current=page.locator('.capture[aria-current=true]')
  const caption=page.locator('figcaption:visible .original-shot')
  await current.focus()
  for(const n of [0,4,2,3,1]){
    assert.equal(await current.getAttribute('href'),'/showcase/cph/'+n+'.webp')
    assert.equal(await caption.getAttribute('href'),await current.getAttribute('href'))
    await current.locator('img').evaluate(img=>img.decode())
    await page.keyboard.press('ArrowRight')
  }
  await page.click('[aria-label="Previous app screen"]')
  assert.equal(await current.getAttribute('href'),'/showcase/cph/1.webp')
  await page.click('[aria-label="Next app screen"]')
  assert.equal(await current.getAttribute('href'),'/showcase/cph/0.webp')
  const next=page.locator('[aria-label="Next app screen"]')
  await next.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  const box=await next.boundingBox()
  for(const n of [4,2,3,1,0]){
    await page.mouse.click(box.x+box.width/2,box.y+box.height/2)
    assert.equal(await current.getAttribute('href'),'/showcase/cph/'+n+'.webp')
    assert.equal((await next.boundingBox()).y,box.y)
  }
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.setViewportSize({width:390,height:844})
  await page.goto(url+'?theme=dark#screens')
  assert.equal(await page.locator('html').getAttribute('data-theme'),'dark')
  await current.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  const {x,y,width,height}=await current.boundingBox()
  const cdp=await page.context().newCDPSession(page)
  for(let i=0;i<=6;i++){
    await cdp.send('Input.dispatchTouchEvent',{
      type:i===0?'touchStart':i===6?'touchEnd':'touchMove',
      touchPoints:i===6?[]:[{x:x+width*.8-i*20,y:y+height/2}]
    })
  }
  await page.waitForSelector('figure[data-step="1"] [aria-current=true]')
  await page.click('.tour-dots button:nth-child(3)')
  assert.equal(await current.getAttribute('href'),'/showcase/cph/2.webp')
  await watch.click()
  await play.click()
  await seek.press('Home')
  const angle=()=>page.locator('.film-camera .shell').evaluate(el=>el.style.transform)
  const still=await angle()
  await seek.press('ArrowRight')
  assert.equal(await angle(),still)
  await page.click('.reel-close')
  await page.setViewportSize({width:320,height:568})
  await page.goto(url+'#screens')
  await caption.focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await caption.evaluate(el=>{
    const rect=el.getBoundingClientRect()
    return document.activeElement===el&&rect.top>=0&&rect.bottom<=innerHeight
  }))
  assert.equal(await caption.getAttribute('href'),'/showcase/cph/4.webp')
  await page.goto(url+'?edit=1')
  for(const [w,h] of [[320,568],[390,844],[768,1024],[1024,768],[1440,900],[568,320]]){
    await page.setViewportSize({width:w,height:h})
    const sizes={}
    for(const [i,key] of [...'abcde'].entries()){
      await page.locator('.choices button').nth(i).click()
      assert.equal(await page.locator('main').getAttribute('data-heading'),key)
      sizes[key]=await page.locator('h1').evaluate(el=>parseFloat(getComputedStyle(el).fontSize))
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),w+'px '+key)
    }
    assert.ok(sizes.e<sizes.a,w+'px compact heading')
  }
  const fallback=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:568}})
  await fallback.goto(url)
  assert.equal(await fallback.locator('figcaption:visible').count(),5)
  assert.equal(await fallback.isVisible('.watch'),false)
  assert.equal(await fallback.isVisible('.tour-controls'),false)
  assert.deepEqual(errors,[])
  console.log('CPH film, keyboard, touch, theme, reduced motion, archive filters, layout mixer and static gallery passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
