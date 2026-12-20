const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'

const gallery=base+'/components/examples/clearance.html'

// Inspect the actual CSS transitions at a fixed point, independent of frame rate.
async function checkOrbit(page){
  const fan=page.locator('.app-fan')
  // Let the first image loads and the viewport entrance finish before seeking.
  await page.waitForFunction(()=>[...document.querySelectorAll('.app-fan .device')].every(d=>
    d.querySelector('img').naturalWidth && !d.matches('.before-entry,.entry-wait') &&
    !d.getAnimations().some(a=>a.transitionProperty)))
  for(const direction of [1,-1]){
    const samples=await fan.evaluate((fan,direction)=>{
      const visible=()=>[...fan.querySelectorAll('.device:not([inert])')]
      const read=device=>{
        const style=getComputedStyle(device)
        return {opacity:Number(style.opacity),x:parseFloat(style.left),y:parseFloat(style.top)}
      }
      const before=visible()
      const start=new Map([...fan.children].map(d=>[d,read(d)]))
      document.querySelector('.app-controls [data-step="'+direction+'"]').click()
      const after=visible()
      const edges=[before.find(d=>!after.includes(d)),after.find(d=>!before.includes(d))]
      const animations=fan.getAnimations({subtree:true}).filter(a=>a.transitionProperty)
      for(const a of animations)a.currentTime=a.effect.getTiming().duration*.3
      const during=edges.map(read)
      for(const a of animations)a.finish()
      return edges.map((d,i)=>[start.get(d),during[i],read(d)])
    },direction)
    for(const [index,[from,mid,to]] of samples.entries()){
      assert.equal(from.opacity,1-index)
      assert.equal(to.opacity,index)
      for(const key of ['opacity','x','y']){
        assert.ok((mid[key]-from[key])*(to[key]-mid[key])>0,
          `Edge ${index} must ease through ${key} in direction ${direction}`)
      }
    }
  }
}

async function verify(browser){
  const page=await browser.newPage({viewport:{width:1440,height:910}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.goto(gallery+'#apps')
  await page.waitForSelector('.app-stage.running')
  assert.equal(await page.isVisible('.launch'),false)
  assert.equal(await page.isVisible('#mixer'),false)
  const leading=page.locator('.device[data-slot="1"]')
  const field=page.locator('.orbit-sky')
  const motion=()=>field.evaluate(el=>el.getAnimations({subtree:true}).map(a=>a.playState))
  assert.equal(await page.isVisible('.app-cards'),false)
  assert.equal(await field.getAttribute('data-mode'),'1')
  assert.ok((await motion()).includes('running'))
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForSelector('.app-stage.running',{state:'detached'})
  assert.deepEqual(await motion(),[])
  assert.ok(await field.evaluate(el=>{
    const box=el.getBoundingClientRect()
    return [...el.children].some(child=>{
      const y=child.getBoundingClientRect().top
      return y>box.top&&y<box.top+box.height/2
    })
  }))
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.waitForSelector('.app-stage.running')
  assert.ok((await motion()).includes('running'))
  const first=await leading.getAttribute('data-shot')
  await page.waitForFunction(old=>document.querySelector('.device[data-slot="1"]').dataset.shot!==old,first)
  await page.click('.app-pause')
  assert.equal(await page.locator('.app-globe').evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
  assert.deepEqual([...new Set(await motion())],['paused'])
  await page.waitForTimeout(1000)
  await checkOrbit(page)
  const shot=Number(await leading.getAttribute('data-shot'))
  await leading.click({position:{x:80,y:65}})
  const caption=page.locator('.app-view figure:visible small')
  assert.equal(await caption.textContent(),String(shot+1).padStart(2,'0')+' / 15')
  await page.keyboard.press('Escape')
  assert.ok(await leading.evaluate(el=>document.activeElement===el))
  await page.click('.app-pause')
  await page.locator('#work').evaluate(el=>el.scrollIntoView({behavior:'instant'}))
  await page.waitForSelector('.app-stage.running',{state:'detached'})
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.goto(gallery+'?edit=1&mix=heaaaedddade#apps')
  assert.equal(await page.locator('#sections').inputValue(),'App screens')
  assert.equal(await page.locator('#work').getAttribute('data-layout'),'g')
  assert.equal(await page.locator('#apps').getAttribute('data-layout'),'a')
  assert.equal(await page.isVisible('.app-pause'),false)
  assert.equal(await page.locator('.app-globe').evaluate(el=>getComputedStyle(el).animationName),'none')
  const effects=page.locator('.orbit-effects button')
  assert.equal(await effects.count(),5)
  for(const key of '12345'){
    const button=effects.nth(Number(key)-1)
    await button.press('Enter')
    assert.equal(await button.getAttribute('aria-pressed'),'true')
    assert.equal(new URL(page.url()).searchParams.get('fall'),key)
    assert.equal(await field.getAttribute('data-mode'),key)
    assert.equal(await page.isVisible('.app-cards'),false)
    assert.equal(await field.locator('svg').count()>0,key==='3')
    assert.deepEqual(await motion(),[])
  }
  await page.reload()
  assert.equal(await field.getAttribute('data-mode'),'5')
  const next=page.locator('.app-controls [data-step="1"]')
  const previous=page.locator('.app-controls [data-step="-1"]')
  const visibleShots=()=>page.locator('.device:not([inert])').evaluateAll(nodes=>nodes.map(el=>Number(el.dataset.shot)))
  const sequence=[11,12,0,8,13,5,4,14,9]
  const slugs=['outcall','autoagents','autoskills']
  assert.equal(await page.textContent('.browse-apps'),'Browse 15 screens')
  for(const direction of [1,-1]){
    for(let i=0;i<sequence.length;i++){
      const offset=(sequence.length+i*direction)%sequence.length
      assert.deepEqual(await visibleShots(),sequence.concat(sequence).slice(offset,offset+4))
      const index=sequence[(offset+1)%sequence.length]
      if(index>=12){
        await leading.click()
        const slide=page.locator('.app-view .desktop-image:visible')
        assert.equal(await slide.locator('img').getAttribute('src'),'/previews/'+slugs[index-12]+'.webp')
        assert.match(await slide.locator('a').first().getAttribute('href'),new RegExp('/projects/'+slugs[index-12]+'/'))
        assert.equal(await caption.textContent(),(index+1)+' / 15')
        await page.keyboard.press('Escape')
        assert.ok(await leading.evaluate(el=>document.activeElement===el))
      }
      await (direction===1?next:previous).click()
    }
  }
  await next.click()
  // The leftmost desktop disappears on a phone-only layout. Next must still advance a phone.
  await page.locator('.choices button').nth(1).click()
  assert.equal(await field.isVisible(),false)
  assert.equal(await effects.first().isVisible(),false)
  assert.deepEqual(await visibleShots(),[0,8,5,4])
  await next.click()
  assert.deepEqual(await visibleShots(),[8,5,4,9])
  await previous.click()
  await page.locator('.choices button').first().click()
  await next.click()
  for(let i=0;i<4;i++){
    await page.keyboard.press('Tab')
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.slot),String(i))
  }
  for(let i=2;i>=0;i--){
    await page.keyboard.press('Shift+Tab')
    assert.equal(await page.evaluate(()=>document.activeElement.dataset.slot),String(i))
  }
  await page.locator('.choices button').nth(3).click()
  assert.equal(new URL(page.url()).searchParams.get('mix'),'fegadddddaaadaab')
  await page.click('.browse-apps')
  for(let n=1;n<=12;n++){
    const current=page.locator('.app-view figure:visible')
    assert.equal(await caption.textContent(),String(n).padStart(2,'0')+' / 12')
    await current.locator('img').evaluate(img=>img.decode())
    assert.match(await current.locator('a').first().getAttribute('href'),/mix=fegadddddaaadaab/)
    await page.keyboard.press('ArrowRight')
  }
  assert.equal(await caption.textContent(),'01 / 12')
  await page.keyboard.press('ArrowLeft')
  assert.equal(await caption.textContent(),'12 / 12')
  await page.keyboard.press('Escape')
  assert.ok(await page.isVisible('#mixer'))
  assert.ok(await page.locator('.browse-apps').evaluate(el=>document.activeElement===el))
  const phone=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:390,height:844},colorScheme:'dark'})
  phone.on('pageerror',e=>errors.push(e.message))
  await phone.goto(gallery+'#apps')
  await phone.tap('.app-pause')
  await checkOrbit(phone)
  const controls=phone.locator('.app-controls [data-step="1"]')
  const firstDevice=phone.locator('.device[data-shot="11"]')
  for(let i=0;i<3;i++)await controls.tap()
  await phone.waitForSelector('.device[data-shot="8"][data-slot="0"]')
  assert.equal(await firstDevice.evaluate(el=>getComputedStyle(el).opacity),'0')
  await phone.tap('.browse-apps')
  await phone.waitForSelector('dialog[open]')
  await phone.waitForTimeout(500)
  const cdp=await phone.context().newCDPSession(phone)
  const box=await phone.locator('.app-image:visible').boundingBox()
  for(let i=0;i<=6;i++){
    await cdp.send('Input.dispatchTouchEvent',{
      type:i===0?'touchStart':i===6?'touchEnd':'touchMove',
      touchPoints:i===6?[]:[{x:box.x+box.width*.72-i*32,y:box.y+box.height*.52}]
    })
  }
  await phone.waitForFunction(()=>document.querySelector('figure:not([hidden]) small').textContent==='02 / 15')
  await phone.tap('.app-close')
  await phone.emulateMedia({reducedMotion:'reduce'})
  await phone.goto(gallery+'?edit=1#apps')
  assert.equal(await phone.locator('.choices button:visible').count(),8)
  await phone.tap('.orbit-effects button:nth-child(3)')
  assert.equal(await phone.getAttribute('.orbit-sky','data-mode'),'3')
  await phone.tap('#reset')
  assert.equal(await phone.getAttribute('.orbit-sky','data-mode'),'1')
  for(const width of [320,390,540,768,980,1440]){
    await phone.setViewportSize({width,height:900})
    for(const choice of await phone.locator('.choices button:visible').all()){
      await choice.click()
      if(await phone.isVisible('.computer')){
        await phone.locator('.computer').evaluate(el=>el.click())
        await phone.waitForSelector('figure.desktop-image:visible')
        assert.match(await phone.locator('figure:visible small').textContent(),/ \/ 15$/)
        await phone.keyboard.press('Escape')
      }
      const valid=await phone.evaluate(()=>{
        const frame=document.querySelector('.app-stage').getBoundingClientRect()
        const controls=document.querySelector('.app-controls').getBoundingClientRect()
        const phones=[...document.querySelectorAll('.device:not([inert])')]
        return document.documentElement.scrollWidth<=innerWidth&&controls.left>=frame.left&&controls.right<=frame.right&&
          phones.length===(document.querySelector('.computer').hidden?4:2)&&phones.every(el=>{
            const b=el.getBoundingClientRect()
            const x=b.left+b.width*.5
            const y=b.top+b.height*.22
            return el.contains(document.elementFromPoint(x,y))
          })
      })
      assert.ok(valid,width+'px '+await choice.textContent())
    }
  }
  for(const [width,height] of [[812,375],[844,390],[667,320],[390,844]]){
    await phone.setViewportSize({width,height})
    await phone.goto(gallery+'#apps')
    await phone.tap('.browse-apps')
    for(let i=0;i<15;i++){
      const clear=await phone.evaluate(()=>{
        const buttons=[...document.querySelectorAll('.app-view button')].map(el=>el.getBoundingClientRect())
        return [...document.querySelectorAll('.app-view figure:not([hidden]) a')].every(el=>{
          const r=el.getBoundingClientRect()
          return buttons.every(b=>b.right<=r.left||b.left>=r.right||b.bottom<=r.top||b.top>=r.bottom)
        })
      })
      assert.ok(clear,'Unobstructed links '+width+'px slide '+(i+1))
      await phone.tap('.app-nav [data-step="1"]')
    }
    await phone.tap('.app-close')
  }
  await page.setViewportSize({width:568,height:320})
  await page.goto(gallery+'#apps')
  await page.click('.browse-apps')
  await page.keyboard.press('Tab')
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  assert.ok(await page.evaluate(()=>{
    const link=document.activeElement,box=link.getBoundingClientRect()
    const frame=document.querySelector('dialog').getBoundingClientRect()
    return link.target==='_blank'&&box.top>=frame.top&&box.bottom<=frame.bottom
  }),'Original image link stays in view after advancing')
  const staticPage=await browser.newPage({javaScriptEnabled:false})
  await staticPage.goto(gallery+'#apps')
  assert.equal(await staticPage.locator('.app-fallback a:visible').count(),7)
  assert.deepEqual(errors,[])
  console.log('App screenshots, carousel, viewer, touch swipe, keyboard, reduced motion and responsive layouts passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
