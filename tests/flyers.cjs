const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const objects=['plane','rocket','bird','star','koi','cursor']
async function verify(browser){
  const page=await browser.newPage({viewport:{width:1280,height:840}})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(9000)
  page.setDefaultNavigationTimeout(45000)
  const param=key=>new URL(page.url()).searchParams.get(key)
  const button=key=>page.locator('#flyers button[data-flyer="'+key+'"]')
  const check=async key=>{
    assert.equal(await page.getAttribute('.plane','data-flyer'),key)
    assert.equal(await page.getAttribute('#flyers [aria-pressed=true]','data-flyer'),key)
    assert.equal(param('flyer'),key==='plane'?null:key)
    await page.waitForFunction(()=>{
      const svg=document.querySelector('.plane svg:not([style*="display: none"])')
      return svg&&svg.getBBox().width>75&&svg.getBBox().height>35
    })
    assert.equal(await page.locator('.plane svg:visible').count(),1)
  }

  await page.goto(base+'/flight/?edit=1')
  const toggle=page.locator('#flyer-toggle')
  const pick=async key=>{
    await toggle.click()
    await button(key).click()
    await check(key)
  }
  for(const route of ['glide','weave','loop']){
    await page.click('[data-choice="'+route+'"]')
    for(const key of objects){
      await pick(key)
      assert.equal(param('route'),route)
      const home=new URL(await page.getAttribute('#apply','href'))
      assert.equal(home.searchParams.get('flyer'),param('flyer'))
      assert.equal(home.searchParams.get('fly'),route)
    }
  }
  await toggle.press('Enter')
  await page.keyboard.press('Escape')
  assert.equal(await page.isVisible('#flyers'),false)
  await page.click('#play')
  await pick('bird')
  assert.equal(await page.innerText('#play span'),'Pause flight')
  await page.waitForSelector('.plane[data-moving] .part-wing',{state:'attached'})
  await page.keyboard.press('Escape')
  assert.equal(await page.innerText('#play span'),'Play flight')
  assert.equal(await page.getAttribute('#collapse','aria-expanded'),'true')
  await page.click('#apply')
  await page.waitForSelector('#mixer')
  assert.equal(await page.inputValue('#fly'),'loop')
  await check('bird')
  await button('koi').click()
  await check('koi')
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.match(picks,/16C · Paper flight/)
  assert.match(picks,/19E · Koi/)
  await page.goto(picks.split('\n').at(-1))
  await check('koi')
  await page.click('#reset')
  assert.equal(param('flyer'),null)
  assert.equal(await page.inputValue('#fly'),'')
  assert.equal(await page.isVisible('#paper-plane'),false)
  await button('star').press('Enter')
  await check('star')
  assert.equal(await page.inputValue('#fly'),'glide')
  await page.selectOption('#pages','/projects/copenhagen-airport/')
  await page.waitForSelector('.cph-reader')
  assert.equal(await page.getAttribute('#flyers [aria-pressed=true]','data-flyer'),'star')
  await page.click('#flight-page')
  await page.waitForSelector('#flyer-toggle')
  await check('star')
  await page.emulateMedia({reducedMotion:'reduce'})
  await pick('rocket')
  assert.equal(await page.isVisible('#play'),false)
  assert.equal(await page.locator('.plane').evaluate(el=>el.getAnimations({subtree:true}).length),0)

  const touch=await browser.newPage({isMobile:true,hasTouch:true,viewport:{width:320,height:640}})
  touch.on('pageerror',e=>errors.push(e.message))
  for(const [width,height,query] of [[320,640,'&fly=glide&flyer=koi'],[320,601,''],[375,667,''],[640,640,'&fly=glide&flyer=bird'],[600,640,'']]){
    await touch.setViewportSize({width,height})
    await touch.goto(base+'/?edit=1'+query+'#apps')
    if(!query)await touch.tap('#flyers button[data-flyer="koi"]')
    await touch.waitForFunction(()=>{
      const plane=document.querySelector('.plane').getBoundingClientRect()
      return !document.querySelector('.plane').hasAttribute('data-moving')&&
        !document.querySelector('.app-fan').getAnimations().length&&
        plane.top>0&&plane.bottom<document.querySelector('#mixer').getBoundingClientRect().top
    },null,{timeout:5000})
  }
  await touch.tap('#flight-page')
  await touch.waitForSelector('#flyer-toggle')
  for(const edit of ['0','1']){
    await touch.goto(base+'/flight/?edit='+edit)
    for(const width of [541,568,640,660,661,760,761]){
      await touch.setViewportSize({width,height:320})
      await touch.waitForFunction(()=>!location.search.includes('edit=1')||document.querySelector('aside').classList.contains('collapsed'))
      const visible=await touch.locator('#flyer-toggle').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return [r.left+2,r.right-2].every(x=>el.contains(document.elementFromPoint(x,r.top+r.height/2)))
      })
      assert.ok(visible,'Unobstructed flight picker at '+width+'px, edit='+edit)
    }
  }
  for(const [width,height] of [[320,320],[320,568],[390,844],[568,320],[768,1024],[1024,768]]){
    await touch.setViewportSize({width,height})
    await touch.tap('#flyer-toggle')
    assert.ok(await touch.locator('#flyers button').evaluateAll(nodes=>nodes.length===6&&nodes.every(el=>{
      const r=el.getBoundingClientRect()
      return r.left>=0&&r.right<=innerWidth&&r.bottom<=innerHeight&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
    })),width+'×'+height+' picker')
    await touch.tap('#flyers button[data-flyer="cursor"]')
    assert.equal(await touch.getAttribute('.plane','data-flyer'),'cursor')
  }
  assert.deepEqual(errors,[])
  console.log('Six flyers × three paths, playback, links, reset, keyboard, touch and reduced motion passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
