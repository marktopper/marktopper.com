const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=base+'/components/examples/flight.html'
async function verify(browser){
  const errors=[]
  async function check(width,height){
    const mobile=width<=900
    const page=await browser.newPage({viewport:{width,height},isMobile:mobile,hasTouch:mobile})
    page.on('pageerror',e=>errors.push(e.message))
    await page.goto(url+'?route=loop')
    await page.waitForSelector('.flying')
    assert.equal(await page.locator('[aria-pressed=true][data-choice]').getAttribute('data-choice'),'loop')
    assert.equal(await page.locator('.copy a').count(),3)
    await page.locator('img').evaluateAll(imgs=>Promise.all(imgs.map(el=>el.decode())))
    const act=sel=>mobile?page.tap(sel):page.click(sel)
    await act('#theme')
    assert.ok(await page.locator('html[data-night]').count())
    assert.equal(await page.evaluate(()=>localStorage.length),0)
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
    const gap=stage=>stage.evaluate(el=>{
      const [a,b]=Array.from(el.children,c=>c.getBoundingClientRect())
      const plane=document.querySelector('.plane').getBoundingClientRect()
      const cx=plane.x+plane.width/2
      return {distance:(b.x+b.width/2)-(a.x+a.width/2),x:cx,
        inside:cx>a.right&&cx<b.left,angle:el.firstElementChild.style.transform}
    })
    const stage=page.locator('.stage').first()
    const resting=await gap(stage)
    const center=el=>el.evaluate(n=>{
      const box=n.getBoundingClientRect()
      scrollBy({top:box.y+box.height/2-innerHeight*.44,behavior:'instant'})
    })
    await center(stage)
    await page.waitForTimeout(650)
    const angles=[]
    for(const choice of ['glide','weave','loop']){
      await act('[data-choice="'+choice+'"]')
      await page.waitForTimeout(200)
      assert.equal(new URL(page.url()).searchParams.get('route'),choice)
      const active=await gap(stage)
      assert.ok(active.distance>resting.distance*1.35,choice+' separates phones at '+width)
      assert.ok(active.inside,choice+' plane between phones at '+width)
      angles.push(active.angle)
    }
    assert.equal(new Set(angles).size,3)
    for(const i of [1,2,0]){
      const next=page.locator('.stage').nth(i)
      await center(next)
      await page.waitForTimeout(580)
      assert.ok((await gap(next)).inside,'plane between screens at station '+i+' width '+width)
      if(i)assert.ok(Math.abs((await gap(stage)).distance-resting.distance)<2)
    }
    if(width===390){
      for(let i=0;i<12;i++){
        await page.evaluate(()=>scrollBy({top:-1,behavior:'instant'}))
        await page.waitForTimeout(56)
      }
      await page.waitForTimeout(400)
      assert.ok(await page.locator('.plane').evaluate(el=>new DOMMatrix(getComputedStyle(el).transform).m12<0),
        'plane turns upward even on slow scrolling')
    }
    if(width===320&&height===568){
      await act('[data-choice="weave"]')
      for(const text of await page.locator('.copy p').all()){
        await center(text)
        await page.waitForTimeout(600)
        const right=(await text.boundingBox()).x+(await text.boundingBox()).width
        assert.ok((await page.locator('.plane').boundingBox()).x>right,'plane clear of mobile description')
      }
    }
    await act('#play')
    const start=await page.evaluate(()=>scrollY)
    await page.waitForFunction(y=>scrollY>y+20,start)
    if(mobile)await page.tap('#play')
    else await page.keyboard.press('Escape')
    await page.waitForTimeout(100)
    const paused=await page.evaluate(()=>scrollY)
    await page.waitForTimeout(180)
    assert.equal(await page.evaluate(()=>scrollY),paused)
    await act('#play')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForSelector('html:not(.flying)')
    assert.equal(await page.isVisible('#play'),false)
    assert.ok(await page.evaluate(()=>[...document.querySelectorAll('.device,.plane')].every(el=>!el.style.transform)))
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.waitForSelector('html.flying')
    await page.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}))
    await page.waitForTimeout(520)
    const bounds=await page.evaluate(()=>{
      const box=sel=>document.querySelector(sel).getBoundingClientRect()
      const heading=box('.arrival h2'),plane=box('.plane'),nav=box('nav')
      return {heading:heading.top,toolbar:Math.max(box('.tools').bottom,nav.top<innerHeight/2?nav.bottom:0),
        contact:box('.email').bottom,planeTop:plane.top,planeBottom:plane.bottom,links:box('.links').top}
    })
    assert.ok(bounds.heading>bounds.toolbar&&bounds.planeTop>bounds.contact&&bounds.planeBottom<bounds.links,
      width+' landing overlap '+JSON.stringify(bounds))
    assert.ok(await page.locator('.email,.links a').evaluateAll(nodes=>nodes.every(el=>{
      const box=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
    })),width+' landing controls reachable')
    await act('#play')
    await page.waitForFunction(()=>scrollY<innerHeight)
    await act('#play')
    await page.close()
  }
  // Each check changes the OS motion preference mid-flight. Keep that tab in
  // the foreground so Chrome dispatches the media change before the next step.
  for(const [w,h] of [[568,320],[320,320],[1440,900],[390,844],[844,390],[320,568]]){
    await check(w,h)
  }
  const keys=await browser.newPage({viewport:{width:390,height:368}})
  await keys.goto(url)
  await keys.waitForSelector('html.flying')
  for(const [width,height] of [[390,368],[375,320]]){
    await keys.setViewportSize({width,height})
    await keys.waitForTimeout(1200)
    assert.ok(await keys.evaluate(()=>{
      const box=sel=>document.querySelector(sel).getBoundingClientRect()
      return box('.identity').bottom<box('.go').top&&box('.go').bottom<box('nav').top
    }),'short viewport introduction '+width)
  }
  for(let i=0;i<15;i++){
    await keys.keyboard.press('Tab')
    await keys.waitForFunction(()=>{
      const el=document.activeElement,box=el.getBoundingClientRect()
      return el.matches('a,button')&&el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
    },null,{timeout:2400})
    // Recheck at rest so a link passing behind the selector cannot pass the test.
    await keys.evaluate(()=>new Promise(resolve=>{
      let previous=scrollY,frames=0
      function settled(){
        frames=previous===scrollY?frames+1:0
        previous=scrollY
        if(frames>=5)resolve()
        else requestAnimationFrame(settled)
      }
      requestAnimationFrame(settled)
    }))
    assert.ok(await keys.evaluate(()=>{
      const el=document.activeElement,box=el.getBoundingClientRect()
      return el.contains(document.elementFromPoint(box.x+box.width/2,box.y+box.height/2))
    }),'Focus target '+i+' visible after scroll')
  }
  await keys.close()
  const fallback=await browser.newPage({javaScriptEnabled:false})
  await fallback.goto(url)
  assert.equal(await fallback.locator('.copy a:visible').count(),3)
  assert.equal(await fallback.isVisible('nav'),false)
  assert.deepEqual(errors,[])
  console.log('Flight paths, phone clearance, touch and keyboard controls, motion preferences, landing and static links passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
