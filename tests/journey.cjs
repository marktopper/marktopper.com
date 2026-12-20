// Run with the preview server and Playwright as documented in the README.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:1440,height:950}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(base+'/',{waitUntil:'domcontentloaded'})
  const word=page.locator('.kinetic-word')
  await page.locator('.kinetic').evaluate(card=>{
    const rect=card.getBoundingClientRect()
    scrollBy({top:rect.top-innerHeight+rect.height*.22,behavior:'instant'})
  })
  await page.waitForSelector('.coast.running')
  await page.waitForTimeout(1700)
  assert.equal(await page.locator('.coast.entered').count(),0)
  await word.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForSelector('.coast.entered .kinetic-word.is-color')
  await page.waitForSelector('.kinetic-word:not(.is-color)')
  assert.equal(await page.isVisible('aside'),false)
  await word.hover()
  await page.waitForSelector('.kinetic.is-live')
  await page.waitForTimeout(720)
  assert.equal(await word.locator('span').evaluateAll(nodes=>new Set(nodes.map(n=>getComputedStyle(n).color)).size),6)
  assert.notEqual(await page.locator('.kinetic').evaluate(el=>getComputedStyle(el).transform),'none')
  await page.mouse.move(1,1)
  await page.waitForSelector('.kinetic-word:not(.is-color)')
  await word.focus()
  await page.keyboard.press('Enter')
  await page.waitForSelector('.kinetic-word.is-color')
  await page.click('.orbit-control')
  assert.equal(await page.locator('.orbit').evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
  await page.click('.orbit-control')
  assert.equal(await page.locator('.orbit').evaluate(el=>getComputedStyle(el).animationPlayState),'running')
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('.orbit-control',{state:'hidden'})
  await word.click()
  assert.equal(await page.locator('.kinetic').evaluate(el=>getComputedStyle(el).transform),'none')
  assert.equal(await page.locator('.orbit').evaluate(el=>getComputedStyle(el).animationName),'none')

  // Ten-letter links published before this section still resolve to their original choices.
  await page.goto(base+'/?edit=1&mix=heaaaeddda#journey',{waitUntil:'domcontentloaded'})
  await page.waitForSelector('#intro[data-layout=h]')
  assert.equal(await page.locator('#sections').inputValue(),'Journey')
  assert.equal(await page.locator('#journey').getAttribute('data-layout'),'a')
  await page.locator('#next').click()
  assert.equal(await page.locator('#sections').inputValue(),'Writing')
  await page.locator('#prev').click()
  await page.locator('.choices button').nth(3).click()
  assert.equal(new URL(page.url()).searchParams.get('mix'),'heaaaedddadaaaa')
  assert.ok((await page.locator('.ride-actions a').last().getAttribute('href')).includes('mix=heaaaedddadaaaa'))
  assert.equal(await page.locator('.ride-actions a').first().getAttribute('href'),'https://journey-marktopper-com.vercel.app/')

  const phone=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},colorScheme:'dark'})
  phone.on('pageerror',error=>errors.push(error.message))
  await phone.goto(base+'/#journey',{waitUntil:'domcontentloaded'})
  await phone.waitForSelector('.coast.entered')
  await phone.waitForSelector('.kinetic-word:not(.is-color)')
  await phone.tap('.kinetic-word')
  await phone.waitForSelector('.kinetic.is-live')
  await phone.waitForSelector('.kinetic-word:not(.is-color)')
  await phone.tap('.orbit-control')
  await phone.waitForSelector('.coast.still')
  await phone.emulateMedia({reducedMotion:'reduce'})
  await phone.goto(base+'/?edit=1#journey',{waitUntil:'domcontentloaded'})
  await phone.waitForSelector('#mixer')
  for(const width of [320,390,540,768,1024,1440]){
    await phone.setViewportSize({width,height:844})
    for(const choice of await phone.locator('.choices button:visible').all()){
      await choice.click()
      const valid=await phone.evaluate(()=>{
        const card=document.querySelector('.kinetic').getBoundingClientRect()
        return document.documentElement.scrollWidth<=innerWidth &&
          [...document.querySelectorAll('.ride-actions a,.kinetic-word,.ride-label')].every(el=>{
            const r=el.getBoundingClientRect()
            return r.width>0&&r.left>=card.left&&r.right<=card.right&&r.bottom<=card.bottom
          })
      })
      assert.ok(valid,width+'px '+await choice.textContent())
    }
  }
  assert.deepEqual(errors,[])
  console.log('Journey entry, pointer, keyboard, touch, motion preferences and five layouts passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
