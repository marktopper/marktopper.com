const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{
    await Promise.all([390,1200].map(async width=>{
      const mobile=width===390
      const page=await browser.newPage({viewport:{width,height:880},hasTouch:mobile,reducedMotion:mobile?'reduce':'no-preference'})
      page.setDefaultTimeout(12000)
      await page.goto(base+'/projects/fuzetea/#vending')
      const demo=page.locator('#vending')
      const play=demo.locator('.tea-start')
      await page.waitForSelector('#vending[data-state=ready]')
      assert.equal(await page.locator('video[src="/showcase/tea.mp4"]').count(),1)
      if(mobile)await demo.locator('.tea-screen').tap()
      else await play.press('Enter')
      await page.waitForFunction(()=>document.querySelector('#vending video').currentTime>0)
      await play.click()
      await page.waitForSelector('#vending[data-state=paused]')
      assert.equal(await demo.locator('.tea-screen').getAttribute('aria-label'),'Press to resume')
      await play.click()
      await page.waitForSelector('#vending[data-state=served]')
      assert.ok(await demo.locator('.tea-drink').isVisible())
      assert.equal(await demo.locator('.tea-drink').evaluate(el=>el.getAnimations().length>0),!mobile)
      assert.ok(await demo.evaluate(el=>el.scrollWidth<=el.clientWidth))
      await play.click()
      await page.waitForSelector('#vending[data-state=playing]')
      assert.ok(await demo.locator('.tea-drink').isHidden())
      await page.close()
      console.log(width,'play, pause, resume, dispense and replay passed')
    }))
  }finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
