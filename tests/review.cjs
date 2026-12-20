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
  for(const [path,variants] of [
    ['/',[]],
    ['/projects/copenhagen-airport/',['Engineering','Systems','Footer']],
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
    assert.equal(await fresh.locator('#flight-page,option[value="/flight/"]').count(),0)
    assert.deepEqual(await fresh.locator('#pages option').evaluateAll(options=>options.slice(0,2).map(o=>o.textContent)),
      ['P01 · Home','P03 · Copenhagen Airport'])
    assert.equal(new URL(fresh.url()).searchParams.get('edit'),'1')
    if(variants.length){
      assert.deepEqual(await fresh.locator('#sections option').evaluateAll(options=>options.map(o=>o.value)),variants)
      await fresh.tap('.choices button:nth-child(2)')
      assert.equal(await fresh.getAttribute('.choices button:nth-child(2)','aria-pressed'),'true')
    }else{
      assert.ok(await fresh.isVisible('#header-position'))
      assert.ok(await fresh.isHidden('.choices'))
    }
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
    await page.goto(base+'/components/examples/clearance.html?edit=1&fly=glide#apps')
    const waitForPassage=()=>page.waitForFunction(()=>{
      const plane=document.querySelector('#paper-plane .plane').getBoundingClientRect()
      const fan=document.querySelector('.app-fan')
      const row=fan.getBoundingClientRect()
      return !fan.getAnimations().length && Math.abs(plane.left+plane.width/2-row.left-row.width/2)<row.width*.09 &&
        plane.top+plane.height/2>row.top && Number(fan.style.getPropertyValue('--clearance'))>.65
    })
    await waitForPassage()
    await page.selectOption('#fly','weave')
    await page.click('.choices button:nth-child(5)')
    await waitForPassage()
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForSelector('#paper-plane[hidden]',{state:'attached'})
    assert.equal(await page.locator('.app-fan').evaluate(el=>el.style.getPropertyValue('--clearance')),'')
    await page.emulateMedia({reducedMotion:'no-preference'})
    await page.goto(base+'/?edit=1&fly=glide&mix='+mix+'&theme=dark#work')
    await page.waitForFunction(n=>document.querySelector('#pages').length===n,count)
    assert.equal(await page.locator('#apps').count(),0)
    assert.equal(await page.locator('#pages option:checked').innerText(),'P01 · Home')
    assert.ok(await page.locator('#mixer').evaluate(el=>el.scrollWidth<=el.clientWidth))
    await page.locator('.preview-frame').first().evaluate(frame=>{
      const r=frame.getBoundingClientRect()
      scrollBy({top:r.top+r.height/2-innerHeight*.32,behavior:'instant'})
    })
    await page.waitForSelector('.work-preview.flyover')
    await page.selectOption('#fly','weave')
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await page.click('#picks')
    const list=await page.locator('#link').inputValue()
    for(const entry of ['P01 · Home','02E · About','03G · Projects','16B · Paper flight'])assert.ok(list.includes(entry),entry)
    assert.doesNotMatch(list,/App screens/)
    const shared=new URL(list.split('\n').at(-1))
    assert.equal(shared.searchParams.get('edit'),'1')
    assert.equal(shared.hash,'#work')
    assert.equal(shared.searchParams.get('fly'),'weave')
    await page.selectOption('#fly','loop')
    assert.equal(await page.inputValue('#fly'),'loop')
    await page.emulateMedia({reducedMotion:'reduce'})
    await page.waitForSelector('#paper-plane[hidden]',{state:'attached'})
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
    await small.goto(base+'/?edit=1&fly=glide#work')
    await small.waitForSelector('.launch')
    await small.waitForFunction(()=>{
      const plane=document.querySelector('#paper-plane .plane').getBoundingClientRect()
      const button=document.querySelector('.launch').getBoundingClientRect()
      return plane.top>0&&plane.bottom<innerHeight&&
        (plane.bottom<button.top||plane.right<button.left)
    },null,{timeout:6000})
    await small.click('.launch')
    assert.ok(await small.isVisible('#header-position'))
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
  await review.close()
  assert.deepEqual(errors,[])
  console.log('Page codes, pick export, flight controls, phone clearance, reduced motion and return navigation passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
