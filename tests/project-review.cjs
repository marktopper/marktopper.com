const selected=group=>group.evaluate(el=>el.querySelector('button[aria-pressed=true]')?.value||'')
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const projects=require('../content/projects.json')
const base=process.argv[2]||'http://127.0.0.1:4173'
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{
    const page=await browser.newPage({viewport:{width:360,height:800},reducedMotion:'reduce'})
    page.setDefaultTimeout(5000)
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.addInitScript(()=>{
      for(const code of ['P03','P12'])localStorage.setItem('project-feedback:'+code+':29A','remove')
    })
    for(const {slug} of projects){
      await page.goto(base+'/projects/'+slug+'/?review=review',{waitUntil:'domcontentloaded'})
      const view=page.locator('.plan-bar select')
      const settled=slug==='copenhagen-airport'||slug==='getpatched'
      assert.equal(await view.inputValue(),'review')
      assert.ok(await page.isVisible('#companion'),slug)
      if(settled){
        assert.equal(await selected(page.locator('#review-29A .review-actions')),slug==='getpatched'?'keep':'')
        assert.equal(await page.locator('#articles').count(),0)
        for(const width of [390,820,961,1100,1440]){
          await page.setViewportSize({width,height:860})
          await page.waitForSelector('#systems.is-orbit')
          for(const selector of ['#systems','.case-tiles','.case-caption']){
            const box=await page.locator(selector).boundingBox()
            assert.ok(Math.abs(box.x+box.width/2-width/2)<2,selector+' at '+width)
          }
        }
        await page.setViewportSize({width:360,height:800})
      }else if(!['puzzible','shipper','outcall'].includes(slug))assert.ok(await page.isVisible('.plan-tag[data-action=Remove]'),slug)
      if(slug==='hackeros'){
        assert.ok(await page.isVisible('#night-shift'))
        assert.ok(await page.isDisabled('#review-13A button[value=keep]'))
        await page.click('#review-13A .related-media')
        for(const button of await page.locator('.media-dialog button[value=approve]').all())await button.click()
        const firstGroup=page.locator('.media-dialog .review-actions').first()
        await firstGroup.getByRole('button',{name:'Reset'}).press('Enter')
        assert.ok(await firstGroup.evaluate(group=>group.contains(document.activeElement)))
        await firstGroup.locator('button[value=approve]').press('Enter')
        await page.click('.media-dialog>button')
        await page.click('[aria-label="Decision for P13 13A"] button[value="keep"]')
        await page.click('.plan-bar button')
        assert.match(await page.inputValue('.plan-bar textarea'),/P13 13A — keep/)
        assert.match(await page.inputValue('.plan-bar textarea'),/P13 07A — undecided/)
        await page.click('[aria-label="Decision for P13 07A"] button[value="remove"]')
        await page.reload()
        assert.equal(await selected(page.locator('[aria-label="Decision for P13 13A"]')),'keep')
        await view.selectOption('proposed')
        assert.ok(await page.isVisible('#screens'))
        assert.ok(await page.isHidden('#heading'))
        assert.ok(await page.isHidden('.cph-credit'))
        await view.selectOption('review')
        await page.click('[aria-label="Decision for P13 13A"] button[value=""]')
        await page.click('[aria-label="Decision for P13 07A"] button[value=""]')
      }
      const cuts=await page.locator('[data-plan-grid="Remove"]').evaluateAll(els=>els.map(el=>el.id))
      await view.selectOption('proposed')
      assert.equal(await page.locator('.plan-tag:visible').count(),0)
      if(slug==='applicator-dev')assert.ok(await page.isHidden('#reading-e'))
      for(const id of cuts)assert.ok(await page.isHidden('#'+id),slug+' '+id)
      assert.ok(await page.isVisible('#companion'),slug)
      const explore=page.locator('.cph-actions a[href^="#"]')
      if(await explore.isVisible())assert.ok(await page.isVisible(await explore.getAttribute('href')),slug)
      assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),slug)
      await view.selectOption('current')
      assert.equal(await page.locator('.project-option:visible').count(),slug==='getpatched'?1:0,slug)
    }
    assert.deepEqual(errors,[])
    console.log(projects.length,'project review modes passed')
  }finally{await browser.close()}
})
