// Run against the local preview or pass a Vercel origin.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const errors=[]
  const request=await browser.newContext()
  const directory=await (await request.request.get(base+'/pages.json')).json()
  const count=directory.length
  for(const path of ['/flight','/flight/','/flight/index.html']){
    assert.equal((await request.request.get(base+path)).status(),404,path)
  }
  await request.close()
  const fresh=await browser.newPage({viewport:{width:375,height:720},hasTouch:true,reducedMotion:'reduce'})
  fresh.on('pageerror',error=>errors.push(error.message))
  for(const path of ['/','/projects/copenhagen-airport/','/projects/','/blog/smartcrop/']){
    await fresh.goto(base+path)
    assert.ok(await fresh.isHidden('aside'),path)
    await fresh.goto(base+path+'?edit=1')
    assert.ok(await fresh.isVisible('#mixer'))
    await fresh.keyboard.press('Escape')
    await fresh.tap('.launch')
    await fresh.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await fresh.inputValue('#pages'),path)
    assert.equal(await fresh.locator('#flight-page,option[value="/flight/"]').count(),0)
    assert.deepEqual(await fresh.locator('#pages option').evaluateAll(options=>options.slice(0,2).map(o=>o.textContent)),
      ['P01 · Home','P03 · Copenhagen Airport'])
    assert.equal(new URL(fresh.url()).searchParams.get('edit'),'1')
    assert.ok(await fresh.isHidden('#header-position'))
    assert.ok(await fresh.isHidden('.choices'))
    assert.equal(await fresh.locator('#sections option').count(),0)
    await fresh.keyboard.press('Escape')
    assert.ok(await fresh.isVisible('.launch'))
    assert.ok(await fresh.evaluate(()=>document.activeElement.matches('.launch')))
  }
  await fresh.close()
  for(const width of [1280,390,320]){
    const page=await browser.newPage({viewport:{width,height:width===320?640:844},hasTouch:width<600})
    page.setDefaultTimeout(10000)
    page.on('pageerror',error=>errors.push(error.message))
    const mix='aefaaaaaaaaaaaa'
    await page.goto(base+'/?edit=1&fly=glide&flyer=bird&mix='+mix+'&theme=dark#work')
    await page.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await page.locator('#apps').count(),0)
    assert.equal(await page.locator('#pages option:checked').innerText(),'P01 · Home')
    assert.ok(await page.locator('#mixer').evaluate(el=>el.scrollWidth<=el.clientWidth))
    assert.equal(await page.locator('#paper-plane,#fly,#flyers,[data-fly]').count(),0)
    assert.equal(await page.locator('script[src="/fly.js"],link[href="/flyers.css"]').count(),0)
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await page.click('#picks')
    const list=await page.locator('#link').inputValue()
    for(const entry of ['P01 · Home','02E · About','03G · Projects'])assert.ok(list.includes(entry),entry)
    assert.doesNotMatch(list,/App screens|Paper flight|Flying object/)
    const shared=new URL(list.split('\n').at(-1))
    assert.equal(shared.searchParams.get('edit'),'1')
    assert.equal(shared.hash,'#work')
    assert.equal(shared.searchParams.has('fly'),false)
    assert.equal(shared.searchParams.has('flyer'),false)
    await page.selectOption('#pages','/projects/copenhagen-airport/')
    await page.waitForSelector('#screens')
    await page.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.match(await page.locator('#pages option:checked').innerText(),/^P03/)
    await page.selectOption('#pages','/')
    await page.waitForSelector('#mixer')
    assert.equal(await page.locator('#fly,#flyers').count(),0)
    await page.click('#reset')
    await page.emulateMedia({reducedMotion:'no-preference'})
    assert.equal(await page.isVisible('#paper-plane'),false)
    await page.close()
  }
  for(const [width,height] of [[568,320],[320,568]]){
    const small=await browser.newPage({viewport:{width,height}})
    await small.goto(base+'/?edit=1&fly=glide#work')
    await small.waitForSelector('#mixer')
    assert.equal(await small.locator('#paper-plane').count(),0)
    assert.ok(await small.isHidden('#header-position'))
    await small.close()
  }
  const review=await browser.newPage({reducedMotion:'reduce'})
  review.setDefaultTimeout(12000)
  review.on('pageerror',error=>errors.push(error.message))
  for(const path of ['/achievements/','/projects/copenhagen-airport/']){
    await review.goto(base+path+'?edit=1')
    await review.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await review.evaluate(()=>location.hash='directory')
    await review.click('#picks')
    const copied=(await review.inputValue('#link')).split('\n').at(-1)
    assert.ok(new URL(copied).hash)
    await review.goto(base+'/')
    await review.goto(copied)
    assert.equal(await review.locator('#sections option').count(),0)
    await review.waitForFunction(()=>document.querySelector(location.hash).getBoundingClientRect().top<innerHeight)
  }
  for(const [path,canonical] of [['/index.html','/'],['/projects/index.html','/projects/']]){
    await review.goto(base+path+'?edit=1')
    await review.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await review.inputValue('#pages'),canonical)
    await review.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await review.click('#picks')
    assert.match(await review.inputValue('#link'),/^P[0-9]+ · /)
  }
  for(const width of [568,640]){
    const landscape=await browser.newPage({viewport:{width,height:320},hasTouch:true,isMobile:true,reducedMotion:'reduce'})
    await landscape.goto(base+'/projects/copenhagen-airport/?edit=1')
    const links=landscape.locator('.story-review a')
    assert.equal(await links.count(),10)
    await links.first().evaluate(el=>el.parentElement.scrollIntoView({block:'center'}))
    await links.first().focus()
    for(const [index,link] of (await links.all()).entries()){
      if(index)await landscape.keyboard.press('Tab')
      assert.ok(await link.evaluate(el=>{
        const r=el.getBoundingClientRect()
        return document.activeElement===el&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }),width+'px review link '+index)
    }
    for(const link of await links.all()){
      await link.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
      const hash=await link.getAttribute('href')
      const box=await link.boundingBox()
      await landscape.touchscreen.tap(box.x+box.width/2,box.y+box.height/2)
      await landscape.waitForURL(url=>url.hash===hash,{timeout:2000})
      const top=(await landscape.locator(hash).first().boundingBox()).y
      assert.ok(top>=0&&top<(await landscape.locator('#mixer').boundingBox()).y,hash)
    }
    await landscape.close()
  }
  const classic=directory.filter(([,,code])=>/^P(0[5-9]|1[01])$/.test(code))
  assert.equal(classic.length,7)
  const details=['/blog/codex-vaultwarden-local-credential-approvals/','/achievements/cybersecurity/','/career/eupry-office/','/resume/eupry/']
  const samples=directory.filter(([path])=>details.includes(path))
  assert.equal(samples.length,details.length)
  const legacy='fegaddedcbaaaaab'
  await review.evaluate(value=>localStorage.setItem('mt27.mix.17b',value),legacy)
  for(const width of [390,1280]){
    await review.setViewportSize({width,height:844})
    await review.emulateMedia({colorScheme:width===390?'dark':'light',reducedMotion:width===390?'reduce':'no-preference'})
    for(const [path,,code] of [...classic,...samples]){
      const detail=code==='P11'||details.includes(path)
      const anchor=detail?'reading':'catalog'
      const params=width===390?'':'&mix='+legacy
      await review.goto(base+path+'?edit=1&header=fixed'+params+'#'+anchor)
      await review.waitForSelector('html.ready #main[data-heading=a][data-layout=a]')
      assert.equal(await review.getAttribute('#main','data-classic'),code)
      assert.ok(await review.isVisible('#heading')&&await review.isVisible('#'+anchor),code)
      assert.ok(await review.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),code)
      assert.deepEqual(await review.locator('#sections option').allTextContents(),[])
      assert.equal(await review.inputValue('#header-position'),'floating')
      await review.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
      await review.click('#picks')
      const picks=await review.inputValue('#link')
      assert.ok(picks.includes(code+' 07A · Heading — Classic'),code)
      assert.ok(picks.includes(code+(detail?' 09A · Reading':' 08A · Collection')+' — Classic'),code)
      assert.doesNotMatch(picks,/^(07E|08D|09C) · /m)
      const shared=new URL(picks.split('\n').at(-1))
      assert.equal(shared.searchParams.get('mix'),legacy.slice(0,9)+'f'+legacy.slice(10))
      assert.match(picks,/10F · Footer — Harbour/)
      assert.match(picks,/HP4 · Header position — Floating/)
      assert.equal(shared.hash,'#'+anchor)
      await review.click('#copy')
      assert.equal(new URL(await review.inputValue('#link')).hash,'#'+anchor)
      await review.evaluate(()=>location.hash='directory')
      await review.click('#copy')
      assert.equal(new URL(await review.inputValue('#link')).hash,'#directory')
    }
  }
  await review.goto(base+'/components/examples/archive-reading.html?edit=1&mix='+legacy)
  await review.waitForSelector('html.ready #main[data-heading=e][data-layout=c]')
  assert.deepEqual(await review.locator('#sections option').allTextContents(),['07E · Heading','09C · Reading'])
  await review.close()
  assert.deepEqual(errors,[])
  console.log('Page codes, pick export, retired flight controls, reduced motion and return navigation passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
