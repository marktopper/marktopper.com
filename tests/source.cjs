// Run with the preview server and Playwright as documented in the README.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:1440,height:890}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/',{waitUntil:'domcontentloaded'})
  const year=page.locator('.year')
  const note=page.locator('#year-note')
  await page.locator('#source').evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForFunction(()=>document.querySelector('.anecdote p span').getAnimations().length>0)
  await page.waitForTimeout(1900)
  assert.equal(await page.isVisible('.launch'),false)
  assert.equal(await page.isVisible('#mixer'),false)
  await year.hover()
  await note.waitFor()
  await page.waitForTimeout(850)
  assert.equal(await year.getAttribute('aria-expanded'),'true')
  assert.match(await note.innerText(),/2012/)
  assert.notEqual(await page.locator('.folio').evaluate(el=>getComputedStyle(el).transform),'none')
  await note.hover()
  await page.waitForTimeout(300)
  assert.ok(await note.isVisible())
  await page.mouse.move(0,0)
  await note.waitFor({state:'hidden'})
  await year.focus()
  await page.keyboard.press('Enter')
  await note.waitFor()
  await page.keyboard.press('Escape')
  await note.waitFor({state:'hidden'})
  await page.keyboard.press('Space')
  await note.waitFor()
  await page.keyboard.press('Tab')
  await note.waitFor({state:'hidden'})
  assert.equal(await page.evaluate(()=>document.activeElement.textContent.trim()),'Voyager')
  assert.equal(await page.locator('#source .spark,#source .floret').count(),0)
  assert.equal(await page.locator('.repo-stars[aria-hidden=true] svg').count(),14)
  const position=()=>page.locator('.repo-stars').evaluate(el=>el.style.getPropertyValue('--drift'))
  const before=await position()
  await page.evaluate(()=>scrollBy({top:250,behavior:'instant'}))
  await page.waitForFunction(old=>document.querySelector('.repo-stars').style.getPropertyValue('--drift')!==old,before)
  await page.emulateMedia({reducedMotion:'reduce'})
  await year.click()
  await note.waitFor()
  assert.equal(await page.locator('.folio').evaluate(el=>getComputedStyle(el).transform),'none')
  assert.equal(await position(),'')
  await page.mouse.move(0,0)
  await page.keyboard.press('Escape')
  await page.emulateMedia({reducedMotion:'no-preference'})
  for(const [width,variant] of [[990,'b'],[1024,'a'],[1250,'a'],[1440,'a']]){
    await page.setViewportSize({width,height:890})
    await page.goto(base+'/?mix=aeaaaaaaaaa'+variant+'#source')
    await year.hover()
    await page.waitForTimeout(850)
    const separate=await page.evaluate(()=>{
      const r=document.querySelector('.anecdote').getBoundingClientRect()
      return document.querySelector('.folio').classList.contains('closeup') &&
        [...document.querySelectorAll('.rack a span')].every(el=>{
          const b=el.getBoundingClientRect()
          return b.right<r.left||b.left>r.right
        })
    })
    assert.ok(separate,'Badges clear the enlarged text at '+width+'px '+variant)
    await page.mouse.move(0,0)
  }
  for(const width of [990,1250,1440]){
    await page.setViewportSize({width,height:900})
    await page.goto(base+'/?mix=aeaaaaaaaaad#source')
    await page.waitForSelector('#source[data-layout=a]')
    await page.evaluate(()=>scrollBy({top:200,behavior:'instant'}))
    await page.waitForTimeout(1400)
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.rack')].every(rack=>{
      const boxes=[...rack.querySelectorAll('span')].map(el=>el.getBoundingClientRect())
      return boxes.slice(1).every((b,i)=>boxes[i].bottom<b.top)
    })),'Alpine badge spacing during scroll at '+width+'px')
  }
  async function checkTopEdge(context,touch){
    const button=context.locator('.year')
    await button.evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-15,behavior:'instant'}))
    if(touch)await button.tap()
    else{
      await button.focus()
      await context.keyboard.press('Enter')
    }
    await context.waitForSelector('#year-note')
    await context.waitForTimeout(830)
    const tip=await context.locator('#year-note').boundingBox()
    assert.ok(tip.y>=0&&tip.y+tip.height<=context.viewportSize().height)
    await context.keyboard.press('Escape')
  }
  await checkTopEdge(page,false)
  const phone=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},colorScheme:'dark'})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.goto(base+'/#source')
  await phone.tap('.year')
  await phone.waitForSelector('#year-note')
  await phone.tap('.year')
  await phone.waitForSelector('#year-note',{state:'hidden'})
  await checkTopEdge(phone,true)
  await phone.emulateMedia({reducedMotion:'reduce'})
  await phone.goto(base+'/?edit=1&mix=heaaaedddad#source')
  assert.ok(await phone.isHidden('#header-position'))
  assert.equal(await phone.locator('#journey').count(),0)
  assert.equal(await phone.locator('#source').getAttribute('data-layout'),'a')
  assert.equal(await phone.locator('.choices button:visible').count(),0)
  for(const width of [320,390,472,600,768,820,1024,1440]){
    await phone.setViewportSize({width,height:900})
    {
      await phone.locator('#source').evaluate(el=>el.scrollIntoView())
      await phone.locator('.year').evaluate(el=>el.click())
      const valid=await phone.evaluate(()=>{
        const frame=document.querySelector('.folio').getBoundingClientRect()
        const tooltip=document.querySelector('#year-note').getBoundingClientRect()
        const badges=[...document.querySelectorAll('.rack a span')].map(el=>el.getBoundingClientRect())
        const overlap=(a,b)=>a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top
        return document.documentElement.scrollWidth<=innerWidth && tooltip.width>0 &&
          [...badges,tooltip,document.querySelector('.anecdote').getBoundingClientRect()].every(r=>
            r.left>=frame.left&&r.right<=frame.right&&r.top>=frame.top&&r.bottom<=frame.bottom) &&
          badges.every((a,i)=>!overlap(a,tooltip)&&badges.slice(i+1).every(b=>!overlap(a,b)))
      })
      assert.ok(valid,width+'px '+await phone.inputValue('#sections'))
      await phone.locator('.year').evaluate(el=>el.click())
    }
  }
  assert.equal(new URL(phone.url()).searchParams.get('mix'),'heaaaedddad')
  assert.match(await phone.locator('.rack a').first().getAttribute('href'),/mix=heaaaedddad/)
  await phone.getByRole('link',{name:'Letterstack',exact:true}).first().tap()
  await phone.waitForURL(u=>u.pathname==='/projects/letterstack-app/')
  assert.ok(await phone.locator('a[href="https://letterstack.app/"]').count())
  assert.deepEqual(errors,[])
  console.log('Open source reveal, zoom, keyboard, touch, scroll, reduced motion and Alpine layout passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
