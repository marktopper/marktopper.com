const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=key=>base+'/?mix=ae'+key+'aaaaaaaaaaaa#work'

async function verify(browser){
  const errors=[]
  const page=await browser.newPage({viewport:{width:1440,height:940}})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/?edit=1#work')
  assert.equal(await page.inputValue('#sections'),'App screens')
  assert.equal(await page.locator('.choices button:visible').count(),8)
  const frame=page.locator('.preview-frame').first()
  const card=page.locator('.work-preview').first()
  assert.equal(await page.locator('.work-previews img[src]').count(),16)
  assert.equal(await page.locator('.work-preview:visible').count(),13)
  assert.equal(await page.getAttribute('#work','data-layout'),'g')
  await page.click('#close')
  await page.mouse.move(5,5)
  await page.waitForTimeout(1250)
  await frame.locator('img').evaluate(img=>img.decode())
  const box=await frame.boundingBox()
  const windowBox=()=>page.locator('.preview-window').first().boundingBox()
  assert.ok((await windowBox()).y>box.y+.26*box.height)
  await page.mouse.move(box.x+box.width*.3,box.y+box.height*.4)
  await page.waitForSelector('.work-preview.inspecting')
  await page.waitForTimeout(850)
  assert.ok(Math.abs((await windowBox()).y-box.y)<2)
  const steer=y=>page.mouse.move(box.x+box.width*.5,box.y+box.height*y)
  const offset=()=>frame.evaluate(el=>el.getBoundingClientRect().top-el.querySelector('.preview-scroll').getBoundingClientRect().top)
  const progress=()=>card.evaluate(el=>Number(el.style.getPropertyValue('--page')))
  const start=Date.now()
  await steer(.96)
  await page.waitForTimeout(550)
  const moved=await offset()
  assert.ok(moved>30&&moved<=(Date.now()-start)*.31,'Edge scrolling must stay under 300px/s with rounding tolerance')
  await steer(.5)
  await page.waitForTimeout(500)
  const held=await offset()
  await page.waitForTimeout(250)
  assert.ok(Math.abs(await offset()-held)<1,'Center holds the current position')
  await steer(.04)
  await page.waitForTimeout(340)
  assert.ok(await offset()<held-10,'The top edge reverses direction')
  await steer(.96)
  await page.waitForFunction(()=>Number(document.querySelector('.work-preview').style.getPropertyValue('--page'))===1)
  await page.waitForTimeout(500)
  const shot=await frame.locator('img').boundingBox()
  assert.ok(Math.abs(shot.y+shot.height-box.y-box.height)<2)
  await page.mouse.move(5,5)
  await page.waitForTimeout(720)
  assert.ok((await windowBox()).y>box.y+.26*box.height)
  assert.ok(await progress()>.5,'Leaving must not rewind the entire image at once')
  // Let the card reset, then enter directly at the edge without a second mousemove.
  await page.waitForFunction(()=>Number(document.querySelector('.work-preview').style.getPropertyValue('--page'))===0)
  await steer(.96)
  await page.waitForSelector('.work-preview.inspecting')
  await page.waitForTimeout(900)
  assert.ok(await progress()>.05,'Stationary edge entry starts scrolling')
  await page.mouse.wheel(0,-Math.round(box.height*.46))
  await page.waitForFunction(top=>Math.abs(document.querySelector('.preview-frame').getBoundingClientRect().top-top)<2,box.y+box.height*.46)
  await page.waitForTimeout(150)
  const centered=await progress()
  await page.waitForTimeout(320)
  assert.equal(await progress(),centered,'Wheel scrolling can center the pointer without a mousemove')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>!document.querySelector('.work-preview').classList.contains('inspecting')&&
    Number(document.querySelector('.work-preview').style.getPropertyValue('--page'))===0)
  for(const item of await page.locator('.work-preview').all()){
    await item.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
    await item.focus()
    // The full grid extends well past the browser's lazy loading threshold.
    await item.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(img=>img.decode())))
    const moves=await item.locator('.preview-track').count()>0
    const slug=await item.getAttribute('data-project')
    if(['sir','hackeros','testparity','vulns-cc','mathphp','laravel-voyager'].includes(slug)){
      const file=slug==='laravel-voyager'?'voyager':slug
      assert.equal(moves,false,slug)
      assert.equal(await item.locator('img').getAttribute('src'),'/previews/'+file+'.webp')
      assert.ok(await item.locator('img').evaluate(img=>
        img.naturalWidth===Number(img.getAttribute('width'))&&img.naturalHeight===Number(img.getAttribute('height'))&&
        Math.abs(img.naturalHeight/img.naturalWidth-.65)<.02
      ),slug)
    }
    const consumed=await item.evaluate(el=>!el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',cancelable:true})))
    assert.equal(consumed,moves,await item.getAttribute('data-project'))
    if(moves)await item.press('ArrowUp')
    assert.ok(await item.evaluate(el=>{
      const frame=el.querySelector('.preview-frame').getBoundingClientRect()
      const media=el.querySelector('.preview-scroll').getBoundingClientRect()
      return media.height>=frame.height-1&&Math.abs(media.width-frame.width)<1
    }),await item.getAttribute('data-project'))
  }

  const airport=page.locator('.work-preview[data-project="copenhagen-airport"]')
  await airport.scrollIntoViewIfNeeded()
  await airport.focus()
  const takesKey=key=>airport.evaluate((el,key)=>!el.dispatchEvent(new KeyboardEvent('keydown',{key,cancelable:true,bubbles:true})),key)
  assert.equal(await takesKey('ArrowUp'),false)
  await page.keyboard.press('ArrowDown')
  assert.equal(await airport.evaluate(el=>Number(el.style.getPropertyValue('--page'))),.25)
  for(let n=0;n<3;n++)assert.equal(await takesKey('ArrowDown'),true)
  assert.equal(await takesKey('ArrowDown'),false)
  await page.evaluate(()=>scrollTo({top:0,behavior:'instant'}))
  assert.equal(await takesKey('ArrowUp'),false)
  await page.keyboard.press('Enter')
  await page.waitForSelector('.cph-reader')
  assert.equal(new URL(page.url()).searchParams.get('mix')[2],'g')
  await page.click('.back')
  assert.equal(new URL(page.url()).searchParams.get('mix')[2],'g')
  await page.goto(base+'/#work')
  assert.equal(await page.locator('#work').getAttribute('data-layout'),'g')
  for(const key of 'fgh'){
    await page.goto(url(key))
    for(const width of [320,375,700,701,768,901,1024,1440]){
      await page.setViewportSize({width,height:820})
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),key+' '+width)
      assert.ok(await page.locator('.preview-copy').evaluateAll(nodes=>nodes.every(el=>el.scrollWidth<=el.clientWidth+1)),key+' title '+width)
      assert.ok(await page.locator('.preview-window').evaluateAll(elements=>elements.every(el=>{
        const win=el.getBoundingClientRect(),frame=el.parentElement.getBoundingClientRect()
        return ['x','y','width','height'].every(key=>Math.abs(win[key]-frame[key])<1)
      })),key+' reduced motion '+width)
      assert.equal(await card.evaluate(el=>el.getAnimations({subtree:true}).filter(a=>a.animationName).length),0)
    }
  }
  const phone=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true,colorScheme:'dark'})
  phone.on('pageerror',e=>errors.push(e.message))
  for(const key of 'fgh'){
    await phone.goto(url(key))
    await phone.waitForSelector('.work-preview.in-view')
    assert.equal(await phone.locator('html').getAttribute('data-theme'),'dark')
    assert.equal(await phone.isVisible('.work-index'),false)
    const second=phone.locator('.work-preview').nth(1)
    await second.evaluate(el=>el.scrollIntoView({behavior:'instant',block:'center'}))
    await phone.waitForSelector('.work-preview:nth-child(2).in-view')
    await phone.emulateMedia({reducedMotion:'reduce'})
    await phone.waitForSelector('.work-preview.in-view',{state:'detached'})
    await phone.emulateMedia({reducedMotion:'no-preference'})
    await second.tap()
    await phone.waitForURL(u=>u.pathname==='/projects/copenhagen-airport/'&&u.searchParams.get('mix')?.[2]===key)
  }
  await phone.goto(base+'/#work')
  const last=phone.locator('[data-project="laravel-voyager"].work-preview')
  await last.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await phone.waitForSelector('[data-project="laravel-voyager"].in-view')
  await last.tap()
  await phone.waitForURL(u=>u.pathname==='/projects/laravel-voyager/')
  assert.deepEqual(errors,[])
  console.log('Grid, expansion, edge scrolling, keyboard, touch, theme, reduced motion and saved project links passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
