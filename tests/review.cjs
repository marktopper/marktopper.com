// Run against the local preview or pass a Vercel origin.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const errors=[]
  const request=await browser.newContext()
  const directory=await (await request.request.get(base+'/pages.json')).json()
  const count=new Set([...directory.map(([path])=>path),'/flight/']).size
  await request.close()
  const fresh=await browser.newPage({viewport:{width:375,height:720},hasTouch:true,reducedMotion:'reduce'})
  fresh.on('pageerror',error=>errors.push(error.message))
  for(const [path,variants] of [
    ['/',['App screens']],
    ['/projects/copenhagen-airport/',['Product film','Engineering','Systems','Footer']],
    ['/projects/',['Heading','Collection','Footer']],
    ['/blog/smartcrop/',['Heading','Reading','Footer']]
  ]){
    await fresh.goto(base+path)
    assert.equal(await fresh.isVisible('.launch'),true,path)
    assert.equal(await fresh.isVisible('#mixer'),false)
    assert.equal(await fresh.locator('#pages option').count(),1)
    await fresh.tap('.launch')
    await fresh.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await fresh.inputValue('#pages'),path)
    assert.equal(new URL(fresh.url()).searchParams.get('edit'),'1')
    assert.deepEqual(await fresh.locator('#sections option').evaluateAll(options=>options.map(o=>o.value)),variants)
    await fresh.tap('.choices button:nth-child(2)')
    assert.equal(await fresh.getAttribute('.choices button:nth-child(2)','aria-pressed'),'true')
    await fresh.keyboard.press('Escape')
    assert.ok(await fresh.isVisible('.launch'))
    assert.ok(await fresh.evaluate(()=>document.activeElement.matches('.launch')))
  }
  await fresh.goto(base+'/flight/?theme=light')
  await fresh.click('.go')
  assert.equal(await fresh.getAttribute('#collapse','aria-expanded'),'false')
  assert.equal(await fresh.locator('#pages option').count(),1)
  await fresh.press('#collapse','Enter')
  assert.equal(await fresh.evaluate(()=>document.activeElement.id),'pages')
  await fresh.waitForFunction(n=>document.querySelector('#pages').length===n,count)
  assert.equal(await fresh.inputValue('#pages'),'/flight/')
  assert.equal(new URL(fresh.url()).searchParams.get('edit'),'1')
  for(const [action,open] of [['goBack',false],['goForward',true]]){
    await fresh[action]()
    assert.equal(await fresh.getAttribute('#collapse','aria-expanded'),String(open))
    assert.equal(new URL(await fresh.getAttribute('.brand','href'),base).searchParams.has('edit'),open)
  }
  await fresh.keyboard.press('Escape')
  assert.equal(await fresh.getAttribute('#collapse','aria-expanded'),'false')
  assert.equal(new URL(await fresh.getAttribute('.brand','href'),base).searchParams.has('edit'),false)
  await fresh.tap('#theme')
  assert.equal(new URL(await fresh.getAttribute('.brand','href'),base).searchParams.get('theme'),'dark')
  await fresh.tap('#collapse')
  await fresh.selectOption('#pages','/')
  await fresh.waitForSelector('#mixer:visible')
  assert.equal(await fresh.inputValue('#sections'),'App screens')
  const clean='edit=0&theme=dark&mix=fegaddaaaaaafaab'
  await fresh.goto(base+'/flight/?'+clean)
  assert.equal(await fresh.isVisible('aside'),false)
  await fresh.tap('.brand')
  await fresh.waitForURL(url=>url.pathname==='/')
  for(const [key,value] of new URLSearchParams(clean)){
    assert.equal(new URL(fresh.url()).searchParams.get(key),value)
  }
  assert.equal(await fresh.isVisible('.launch'),false)
  assert.equal(await fresh.getAttribute('html','data-theme'),'dark')
  await fresh.close()
  for(const width of [1280,390,320]){
    const page=await browser.newPage({viewport:{width,height:width===320?640:844},hasTouch:width<600})
    page.setDefaultTimeout(10000)
    page.on('pageerror',error=>errors.push(error.message))
    const mix='aefaaaaaaaaaaaa'
    await page.goto(base+'/?edit=1&fly=glide&mix='+mix+'&theme=dark#apps')
    await page.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await page.locator('#sections option:checked').innerText(),'13A · App screens')
    assert.equal(await page.locator('#pages option:checked').innerText(),'P01 · Home')
    assert.ok(await page.locator('#mixer').evaluate(el=>el.scrollWidth<=el.clientWidth))
    const waitForPassage=()=>page.waitForFunction(()=>{
      const plane=document.querySelector('#paper-plane .plane').getBoundingClientRect()
      const fan=document.querySelector('.app-fan')
      const row=fan.getBoundingClientRect()
      return !fan.getAnimations().length && Math.abs(plane.left+plane.width/2-row.left-row.width/2)<row.width*.09 &&
        plane.top+plane.height/2>row.top && Number(fan.style.getPropertyValue('--clearance'))>.65
    })
    await waitForPassage()
    await page.locator('.preview-frame').first().evaluate(frame=>{
      const r=frame.getBoundingClientRect()
      scrollBy({top:r.top+r.height/2-innerHeight*.32,behavior:'instant'})
    })
    await page.waitForSelector('.work-preview.flyover')
    await page.selectOption('#fly','weave')
    await page.click('.choices button:nth-child(5)')
    await waitForPassage()
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await page.click('#picks')
    const list=await page.locator('#link').inputValue()
    for(const entry of ['P01 · Home','02E · About','03G · Projects','13E · App screens','16B · Paper flight'])assert.ok(list.includes(entry),entry)
    const shared=new URL(list.split('\n').at(-1))
    assert.equal(shared.searchParams.get('edit'),'1')
    assert.equal(shared.hash,'#apps')
    await page.click('#flight-page')
    await page.waitForSelector('#apply')
    assert.equal(await page.locator('html').getAttribute('data-route'),'weave')
    assert.ok(await page.locator('html[data-night]').count())
    await page.click('#theme')
    assert.ok(await page.locator('.brand,.copy a,.links a:not([href^="#"])').evaluateAll(links=>
      links.every(link=>new URL(link.href).searchParams.get('theme')==='light')))
    await page.click('[data-choice=loop]')
    await page.selectOption('#stops','food')
    await page.waitForFunction(()=>document.querySelector('#food').getBoundingClientRect().top<innerHeight/2)
    await page.click('#apply')
    await page.waitForSelector('#mixer')
    assert.equal(await page.inputValue('#fly'),'loop')
    assert.equal(await page.getAttribute('#apps','data-layout'),'e')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForSelector('#paper-plane[hidden]',{state:'attached'})
    assert.equal(await page.locator('.app-fan').evaluate(el=>el.style.getPropertyValue('--clearance')),'')
    await page.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    await page.selectOption('#pages','/projects/copenhagen-airport/')
    await page.waitForSelector('#screens')
    await page.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.match(await page.locator('#pages option:checked').innerText(),/^P03/)
    await page.selectOption('#pages','/')
    await page.waitForSelector('#mixer')
    assert.equal(await page.inputValue('#fly'),'loop')
    await page.click('#reset')
    assert.equal(await page.inputValue('#fly'),'')
    await page.emulateMedia({reducedMotion:'no-preference'})
    assert.equal(await page.isVisible('#paper-plane'),false)
    await page.close()
  }
  for(const [width,height] of [[568,320],[320,568]]){
    const small=await browser.newPage({viewport:{width,height}})
    await small.goto(base+'/?edit=1&fly=glide#apps')
    await small.waitForSelector('.launch')
    await small.waitForFunction(()=>{
      const plane=document.querySelector('#paper-plane .plane').getBoundingClientRect()
      const phones=document.querySelector('.app-fan').getBoundingClientRect()
      const button=document.querySelector('.launch').getBoundingClientRect()
      return plane.top>0&&plane.bottom<innerHeight&&plane.bottom>phones.top&&
        (plane.bottom<button.top||plane.right<button.left)
    },null,{timeout:6000})
    await small.click('.launch')
    assert.equal(await small.inputValue('#sections'),'App screens')
    await small.close()
  }
  const review=await browser.newPage({reducedMotion:'reduce'})
  review.setDefaultTimeout(12000)
  review.on('pageerror',error=>errors.push(error.message))
  for(const [path,name] of [['/projects/','Collection'],['/projects/copenhagen-airport/','Systems']]){
    await review.goto(base+path+'?edit=1')
    await review.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await review.selectOption('#sections',name)
    await review.click('#picks')
    const copied=(await review.inputValue('#link')).split('\n').at(-1)
    assert.ok(new URL(copied).hash)
    await review.goto(base+'/')
    await review.goto(copied)
    assert.equal(await review.inputValue('#sections'),name)
    await review.waitForFunction(()=>Math.abs(document.querySelector(location.hash).getBoundingClientRect().top)<80)
  }
  for(const [path,canonical] of [['/index.html','/'],['/projects/index.html','/projects/']]){
    await review.goto(base+path+'?edit=1')
    await review.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await review.inputValue('#pages'),canonical)
    await review.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await review.click('#picks')
    assert.match(await review.inputValue('#link'),/^P[0-9]+ · /)
  }
  await review.goto(base+'/flight/?edit=1&route=weave&theme=light')
  await review.click('.go')
  await review.click('[data-choice=loop]')
  await review.click('#theme')
  for(const [action,path,night] of [['goBack','weave',false],['goForward','loop',true]]){
    await review[action]()
    assert.equal(await review.getAttribute('[data-choice][aria-pressed=true]','data-choice'),path)
    assert.equal(await review.getAttribute('#theme','aria-pressed'),String(night))
    const home=new URL(await review.getAttribute('#apply','href'))
    assert.equal(home.searchParams.get('fly'),path)
    assert.equal(home.searchParams.get('theme'),night?'dark':'light')
  }
  await review.emulateMedia({media:'print'})
  assert.equal(await review.isVisible('aside'),false)
  await review.emulateMedia({media:'screen'})
  for(const [width,height] of [[390,844],[568,320],[320,640],[844,390],[375,667],[375,560],[320,568],[320,460],[1280,800],[761,561],[480,320]]){
    await review.setViewportSize({width,height})
    await review.evaluate(()=>scrollTo(0,0))
    await review.waitForFunction(()=>matchMedia('(max-height:560px)').matches===document.querySelector('aside').classList.contains('collapsed'))
    const takeoffClear=()=>review.locator('.go').evaluate(link=>{
      const r=link.getBoundingClientRect()
      return link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))&&
        document.querySelector('.identity').getBoundingClientRect().bottom<r.top
    })
    assert.ok(await takeoffClear(), 'takeoff link at '+width+'×'+height)
    if(await review.getAttribute('#collapse','aria-expanded')==='false'){
      for(const selector of ['.brand','#flyer-toggle','nav button','#theme','#collapse']){
        assert.ok(await review.locator(selector).evaluateAll(els=>els.length&&els.every(el=>{
          const r=el.getBoundingClientRect()
          return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })),selector+' at '+width+'×'+height)
      }
      await review.click('#collapse')
    }
    assert.ok(await takeoffClear(), 'expanded takeoff link at '+width+'×'+height)
    for(const id of ['airport','food','grocery']){
      await review.selectOption('#stops',id)
      await review.waitForFunction(id=>{
        const link=document.querySelector('#'+id+' .copy a')
        const r=link.getBoundingClientRect()
        return link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      },id,{timeout:3500})
    }
    await review.evaluate(()=>scrollTo(0,document.documentElement.scrollHeight))
    for(let i=0;i<2;i++){
      assert.ok(await review.locator('.links a').evaluateAll(links=>links.every(link=>{
        const r=link.getBoundingClientRect()
        return link.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      })), 'landing links at '+width)
      await review.click('#collapse')
    }
  }
  await review.close()
  assert.deepEqual(errors,[])
  console.log('Page codes, pick export, flight controls, phone clearance, reduced motion and return navigation passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
