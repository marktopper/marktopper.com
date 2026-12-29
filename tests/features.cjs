const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'
async function verify(browser){
  const errors=[]
  const page=await browser.newPage({viewport:{width:1440,height:940}})
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base+'/components/project-icons.html')
  const blank=await page.evaluate(async()=>{
    const ctx=document.createElement('canvas').getContext('2d')
    const missing=[]
    for(const image of document.images){
      await image.decode()
      ctx.clearRect(0,0,128,128)
      ctx.drawImage(image,0,0,128,128)
      const pixels=new Uint32Array(ctx.getImageData(0,0,128,128).data.buffer)
      if(!pixels.some(n=>n!==pixels[0]))missing.push(image.src)
    }
    return missing
  })
  assert.deepEqual(blank,[])
  const verification=page.getByLabel('Verification')
  const cph=page.locator('li').filter({hasText:'Copenhagen Airport'})
  await verification.selectOption('true')
  assert.ok(await cph.isVisible())
  assert.equal(await page.locator('li[data-verified=false]:visible').count(),0)
  await page.getByLabel('Placement').selectOption('field')
  assert.ok(await cph.isHidden())
  await page.getByLabel('Placement').selectOption('')
  await verification.selectOption('false')
  assert.ok(await cph.isHidden())
  assert.ok(await page.locator('li:visible').count()>0)
  await page.addInitScript(()=>{
    const draw=CanvasRenderingContext2D.prototype.drawImage
    window.larapackCells=new Set()
    CanvasRenderingContext2D.prototype.drawImage=function(image,x,y,...rest){
      if(this.canvas.dataset.icons && image.src.endsWith('/larapack.webp')){
        window.larapackCells.add(x+','+y)
        requestAnimationFrame(()=>window.larapackCells.clear())
        window.maxLarapack=Math.max(window.maxLarapack||0,window.larapackCells.size)
      }
      return draw.call(this,image,x,y,...rest)
    }
  })
  await page.goto(base+'/')
  const blueprint=page.locator('.blueprint-screen')
  await blueprint.evaluate(el=>scrollBy({top:el.getBoundingClientRect().top-innerHeight+el.clientHeight*.28,behavior:'instant'}))
  await page.waitForTimeout(150)
  assert.equal(await blueprint.getAttribute('data-playback'),'ready')
  assert.ok(await blueprint.locator('[data-motion]').evaluateAll(nodes=>nodes.length>0&&nodes.every(el=>el.style.opacity==='0')))
  await blueprint.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForFunction(()=>Number(document.querySelector('.blueprint-screen [data-motion]').style.opacity)>0)
  for(const id of ['type','explore']){
    const section=page.locator('#'+id)
    const stage=section.locator('[data-playback]')
    if(id!=='type')await page.goto(base+'/#'+id)
    await section.locator('[data-playback=playing]').waitFor()
    await page.waitForTimeout(720)
    await section.locator('.film-toggle').click()
    assert.equal(await stage.getAttribute('data-playback'),'paused')
    const state=()=>section.evaluate(el=>[...el.querySelectorAll('[style]')].map(e=>e.style.cssText))
    const snapshot=await state()
    await page.waitForTimeout(280)
    assert.deepEqual(await state(),snapshot)
    await section.locator('.film-toggle').click()
    if(id==='type'){
      await page.waitForFunction(()=>{
        const last=document.querySelector('.blueprint-screen [data-motion^="drop 1.85"]')
        return Number(last.style.opacity)>0&&Number(last.style.opacity)<1
      })
    }else await page.waitForFunction(selector=>{
      const c=document.querySelector(selector+' canvas')
      return c.getContext('2d').getImageData(0,0,c.width,c.height).data.some(v=>v>0)
    },'#'+id,{polling:250,timeout:14000})
    await section.locator('[data-playback=finished]').waitFor({timeout:11000})
    if(id==='explore'){
      assert.equal(await page.evaluate(()=>window.maxLarapack),1)
      const tile=section.locator('.project-tiles a').first()
      const x=async()=>(await tile.boundingBox()).x
      const start=await x()
      await page.waitForTimeout(500)
      assert.ok(Math.abs((await x())-start)>5)
      await section.locator('.film-toggle').click()
      await page.waitForTimeout(100)
      const stop=await x()
      await page.waitForTimeout(300)
      assert.ok(Math.abs((await x())-stop)<1)
      await section.locator('.film-toggle').click()
      await section.locator('.project-tiles').evaluate(el=>{
        el.getAnimations().find(a=>a.animationName==='project-orbit').currentTime=9500
      })
    }
    await section.locator('.film-replay').click()
    await section.locator('[data-playback=playing]').waitFor()
    if(id==='explore'){
      await page.waitForFunction(()=>document.querySelector('.project-tiles a').style.opacity==='1')
      const row=await section.locator('.project-tiles a').evaluateAll(nodes=>nodes.map(el=>el.getBoundingClientRect().y))
      assert.ok(Math.max(...row)-Math.min(...row)<2,'Replay starts with a level row of tiles')
    }
    await section.locator('.film-skip').click()
    assert.equal(await stage.getAttribute('data-playback'),'finished')
    await section.locator('.film-replay').click()
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Shift+Tab')
    await page.keyboard.press('Shift+Tab')
    assert.ok(await section.locator('a:focus').count())
    assert.equal(await stage.getAttribute('data-playback'),'finished')
  }
  await page.goto(base+'/?edit=1&mix=heaaaedddaded#explore')
  assert.ok(await page.isHidden('#header-position'))
  assert.equal(await page.locator('#apps').count(),0)
  await page.emulateMedia({reducedMotion:'reduce'})
  assert.equal(await page.locator('.choices button:visible').count(),0)
  assert.equal(await page.locator('#sections option[value=Lettering]').count(),0)
  const phone=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},colorScheme:'dark'})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.goto(base+'/#explore')
  await phone.tap('#explore .film-skip')
  // Tap the moving tile directly. Locator.tap waits for stationary elements.
  const tile=await phone.locator('.project-tiles a:first-child').boundingBox()
  await phone.touchscreen.tap(tile.x+tile.width/2,tile.y+tile.height/2)
  await phone.waitForURL('**/projects/copenhagen-airport/')
  await phone.emulateMedia({reducedMotion:'reduce'})
  for(const id of ['type','explore']){
    await phone.goto(base+'/?edit=1#'+id)
    assert.equal(await phone.locator('#'+id+' .film-tools:visible').count(),0)
    assert.ok(await phone.isHidden('#header-position'))
    await phone.click('#close')
    for(const width of [320,390,540,768,1024,1440]){
      await phone.setViewportSize({width,height:960})
      {
        await phone.locator('#'+id).evaluate(el=>el.scrollIntoView())
        const bad=await phone.locator('#'+id).evaluate(el=>{
          const frame=el.querySelector('[data-playback]').getBoundingClientRect()
          const fail=[]
          for(const label of el.querySelectorAll('#blueprint-title .mono')){
            const r=label.getBoundingClientRect()
            if(r.left<frame.left+frame.width/2||r.right>frame.right||r.top<frame.top||r.bottom>frame.bottom)fail.push('misplaced layer '+label.textContent)
          }
          if(document.documentElement.scrollWidth>innerWidth)fail.push('overflow')
          for(const node of el.querySelectorAll('a,.type-line')){
            const r=node.getBoundingClientRect()
            if(r.left<frame.left||r.right>frame.right||r.top<frame.top||r.bottom>frame.bottom)fail.push('bounds '+node.outerHTML.slice(0,60))
            if(node.tagName==='A'&&!node.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))fail.push(node.href)
          }
          const labels=[...el.querySelectorAll('small')].map(node=>node.getBoundingClientRect())
          for(const [i,r] of labels.entries()){
            if(!r.width||r.left<frame.left||r.right>frame.right||r.bottom>frame.bottom)fail.push('label '+i)
            for(const b of [...labels.slice(i+1),...[...el.querySelectorAll('a')].map(a=>a.getBoundingClientRect())]){
              if(r.left<b.right&&r.right>b.left&&r.top<b.bottom&&r.bottom>b.top)fail.push('label overlap '+i)
            }
          }
          return fail
        })
        assert.deepEqual(bad,[],id+' '+width+' '+await phone.inputValue('#sections')+' '+bad.join())
      }
    }
  }
  assert.deepEqual(errors,[])
  console.log('Lettering, Explorer, pause, replay, keyboard, touch, shared layouts and reduced motion passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
