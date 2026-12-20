// Run against npm run preview, or pass a Vercel origin.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:320,height:640},isMobile:true,hasTouch:true,colorScheme:'dark',reducedMotion:'reduce'})
  page.setDefaultTimeout(12000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  const fits=async selector=>{
    const problems=await page.locator(selector).evaluateAll(els=>els.filter(el=>{
      const r=el.getBoundingClientRect()
      return r.width&&(r.width<43.9||r.height<43.9||r.left<0||r.right>innerWidth||(el.id!=='logo'&&el.scrollWidth>el.clientWidth+1))
    }).map(el=>[el.id||el.textContent,el.offsetWidth,el.offsetHeight,el.scrollWidth]))
    assert.deepEqual(problems,[])
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth))
  }
  await page.goto(base+'/')
  const contact=page.getByRole('link',{name:'Get in touch',exact:true})
  const beam=contact.locator('.border-beam')
  assert.equal(await contact.getAttribute('href'),'mailto:mark@diderichsen.com')
  assert.equal(await beam.getAttribute('aria-hidden'),'true')
  assert.ok(await beam.isVisible())
  assert.equal(await beam.locator('i').first().evaluate(el=>getComputedStyle(el).animationName),'none')
  for(const width of [320,375,430,620,710,711,844,932]){
    await page.setViewportSize({width,height:width>710?390:730})
    await fits('header a,header button')
    assert.ok(await page.locator('header nav').evaluate(nav=>{
      const rect=nav.getBoundingClientRect()
      const links=[...nav.children].map(el=>el.getBoundingClientRect())
      return links.length===3&&links[0].left-rect.left<=4&&rect.right-links[2].right<=4&&
        links.slice(1).every((link,i)=>Math.abs(link.left-links[i].right)<1&&
          [link.top+5,link.bottom-5].every(y=>[-5,5].every(dx=>
            document.elementFromPoint(link.left+dx,y)?.closest('a')===nav.children[i+Number(dx>0)]
          )))
    }),'No dead space between mobile links at '+width)
  }
  await page.setViewportSize({width:375,height:720})
  for(const [label,path] of [['Work','/projects/'],['Experience','/resume/'],['Writing','/blog/']]){
    await page.goto(base+'/')
    await page.getByRole('navigation',{name:'Main'}).getByRole('link',{name:label}).tap()
    await page.waitForURL(u=>u.pathname===path&&!u.hash)
    assert.equal(await page.textContent('header nav a[aria-current="page"]'),label)
    await fits('header a,header button')
  }
  await page.goto(base+'/projects/copenhagen-airport/')
  assert.equal(await page.textContent('header nav a[aria-current]'),'Work')
  await page.tap('header nav a[href^="/resume/"]')
  await page.waitForSelector('header nav a[aria-current="page"]')
  assert.equal(new URL(page.url()).pathname,'/resume/')

  const ready=code=>page.waitForFunction(code=>document.querySelector('iframe')?.dataset.ready===code,code)
  await page.goto(base+'/components/#P03-13B')
  await ready('P03 13B')
  for(const [width,height] of [[320,568],[390,844],[568,320],[568,160],[844,390]]){
    await page.setViewportSize({width,height})
    await fits('header a,#browse,#theme,.toolbar :is(a,button)')
    await page.tap('#browse')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'dismiss')
    await fits('#dismiss,#group,#search,nav a')
    assert.ok(await page.locator('nav a[aria-current]').evaluate(el=>{
      const rect=el.getBoundingClientRect()
      return rect.top>=el.closest('nav').getBoundingClientRect().top-1&&rect.bottom<=innerHeight+1
    }),'Current style should be in view at '+width)
    await page.tap('#dismiss')
    assert.equal(await page.evaluate(()=>document.activeElement.id),'browse')
  }
  await page.tap('#browse')
  await page.fill('#search','17B')
  for(const [width,height] of [[320,200],[375,215],[568,160]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(()=>document.querySelector('#picker').clientHeight===innerHeight)
    assert.ok(await page.locator('a[href="#17B"]').evaluate(el=>{
      const rect=el.getBoundingClientRect()
      return rect.top>=el.closest('nav').getBoundingClientRect().top&&rect.bottom<=innerHeight
    }),'First search result fits above keyboard at '+width)
  }
  await page.fill('#search','')
  await page.tap('#dismiss')
  for(const code of ['P03 13B','17B','M09']){
    await page.setViewportSize({width:375,height:720})
    await page.goto(base+'/components/#'+code.replace(' ','-'))
    await ready(code)
    await page.tap('#browse')
    for(const height of [390,160,390]){
      await page.setViewportSize({width:844,height})
      await page.waitForFunction(()=>{
        const row=document.querySelector('nav a[aria-current]').getBoundingClientRect()
        const nav=document.querySelector('nav').getBoundingClientRect()
        return document.querySelector('#picker').clientHeight===innerHeight&&row.top>=nav.top&&row.bottom<=nav.bottom
      })
    }
    await page.mouse.move(200,225)
    await page.mouse.wheel(0,-await page.locator('nav').evaluate(nav=>nav.scrollHeight))
    await page.waitForFunction(()=>document.querySelector('nav').scrollTop===0)
    await page.setViewportSize({width:375,height:720})
    await page.waitForFunction(()=>document.querySelector('#picker').clientHeight===innerHeight)
    assert.equal(await page.locator('nav').evaluate(el=>el.scrollTop),0)
    await page.tap('#dismiss')
  }

  await page.evaluate(()=>scrollTo(0,200))
  const scroll=await page.evaluate(()=>scrollY)
  assert.ok(scroll>0)
  const button=await page.locator('#browse').boundingBox()
  const tapSticky=()=>page.touchscreen.tap(button.x+button.width/2,button.y+button.height/2)
  await tapSticky()
  await page.tap('#dismiss')
  assert.equal(await page.evaluate(()=>scrollY),scroll)
  await tapSticky()
  await page.waitForSelector('#picker[open]')
  assert.equal(await page.evaluate(()=>scrollY),scroll)
  await page.fill('#search','no-such-style')
  assert.ok(await page.isVisible('#empty'))
  await page.fill('#search','17B')
  await page.tap('a[href="#17B"]')
  await ready('17B')
  assert.equal(await page.textContent('#selection'),'17B')
  assert.equal(await page.evaluate(()=>scrollY),0)
  assert.ok(await page.evaluate(()=>document.activeElement===document.querySelector('main h2')))
  await page.focus('#browse')
  await page.keyboard.press('Enter')
  assert.equal(await page.evaluate(()=>document.activeElement.id),'search')
  await page.fill('#search','')
  await page.keyboard.press('Escape')
  await page.waitForSelector('#picker',{state:'hidden'})
  assert.equal(await page.getAttribute('#browse','aria-expanded'),'false')
  await page.emulateMedia({reducedMotion:'no-preference',colorScheme:'light'})
  await page.tap('#browse')
  await page.fill('#search','P03 13B')
  await page.setViewportSize({width:1024,height:768})
  await page.waitForSelector('#picker',{state:'hidden'})
  await page.press('#search','Enter')
  await ready('P03 13B')
  await page.focus('#search')
  await page.setViewportSize({width:390,height:844})
  await page.waitForFunction(()=>document.activeElement.id==='browse')
  await page.tap('#browse')
  assert.equal(await page.inputValue('#search'),'P03 13B')
  await page.fill('#search','')
  await page.tap('#dismiss')
  await page.setViewportSize({width:1024,height:768})
  await page.waitForFunction(()=>{
    const row=document.querySelector('nav a[aria-current]').getBoundingClientRect()
    return document.activeElement.id==='search'&&row.top>=document.querySelector('nav').getBoundingClientRect().top&&row.bottom<=innerHeight
  })
  assert.deepEqual(errors,[])
  console.log('Mobile header, archive links, touch targets, library picker, keyboard and rotation passed')
}
;(async()=>{
  const browser=await chromium.launch({channel:'chrome'})
  try{await verify(browser)}finally{await browser.close()}
})().catch(err=>{console.error(err);process.exitCode=1})
