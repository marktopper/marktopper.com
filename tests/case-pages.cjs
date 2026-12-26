const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const projects=require('../content/projects.json')
const codes=require('../content/page-codes.json')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser,width,colorScheme,reducedMotion){
  const mobile=width<600
  const page=await browser.newPage({viewport:{width,height:844},hasTouch:mobile,colorScheme,reducedMotion})
  page.setDefaultTimeout(20000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  page.on('response',r=>{if(r.status()>=400)errors.push([r.status(),r.url()])})
  const libraryCases=['laravel-voyager','eupry-compliance-platform','applicator-dev','getpatched','hackeros']
  const samples=[...libraryCases,'avatar-dots-to','sir','shipper','hackertxt','hack-it','outcall','puzzible','rema-1000-med-vigo-online-shop','letterstack-app']
  const all=!process.argv[2]&&[320,1280].includes(width)
  let count=0
  for(const {slug} of projects){
    if(!all&&!samples.includes(slug))continue
    count++
    const path='/projects/'+slug+'/'
    await page.goto(base+path,{waitUntil:'domcontentloaded'})
    const patched=slug==='getpatched'
    const tours=patched||['shipper','outcall'].includes(slug)?0:['copenhagen-airport','puzzible'].includes(slug)?1:3
    await page.waitForSelector(tours?'html.ready .cph-tour.enhanced':'html.ready #systems',{state:'attached'})
    assert.equal(await page.getAttribute('.cph-reader','data-project-sections'),codes[path])
    assert.equal(await page.locator('.enhanced.cph-tour').count(),tours)
    const result=await page.evaluate(()=>{
      const broken=[...document.querySelectorAll('img')].filter(el=>el.complete&&!el.naturalWidth)
      const over=[...document.querySelectorAll('.case-stages strong,.case-badges span,.case-tiles button,h1,.cph-deck h3,.file-note,.tour-controls')].filter(el=>el.clientWidth&&el.scrollWidth>el.clientWidth+3)
      return [document.documentElement.scrollWidth-innerWidth,broken.map(img=>img.src),over.map(el=>el.textContent.slice(0,40))]
    })
    if(result[0]||result[1].length||result[2].length)errors.push([slug,result])
    if(slug==='shipper'){
      const logos=page.locator('#providers ul:first-child img:visible')
      assert.equal(await logos.count(),7)
      assert.equal(await logos.evaluateAll(images=>images.filter(i=>i.dataset.logo===document.documentElement.dataset.theme).length),3)
      assert.equal(await page.locator('#providers>div').evaluate(el=>getComputedStyle(el).backgroundColor),'rgba(0, 0, 0, 0)')
      const pause=page.locator('#providers button')
      assert.equal(await pause.isVisible(),reducedMotion!=='reduce')
      if(reducedMotion!=='reduce'){
        await pause.click()
        assert.equal(await page.locator('#providers ul').first().evaluate(el=>getComputedStyle(el).animationPlayState),'paused')
        await pause.click()
      }
    }
    assert.equal(await page.locator('.story-review a').count(),({'copenhagen-airport':6,getpatched:10,shipper:7,puzzible:6,outcall:6})[slug]||9)
    if(!samples.includes(slug))continue
    assert.equal(await page.locator('.hero-product').evaluate(el=>getComputedStyle(el).overflow),'visible')
    assert.ok(await page.isHidden('.launch'))
    await page.goto(base+path+'?edit=1',{waitUntil:'domcontentloaded'})
    assert.ok(await page.isVisible('.story-review'))
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    const centered=()=>page.evaluate(()=>{
      const center=selector=>{
        const box=document.querySelector(selector).getBoundingClientRect()
        return box.left+box.width/2
      }
      return ['.case-tiles','.case-caption'].every(selector=>Math.abs(center(selector)-center('.cph-reader'))<1)
    })
    assert.ok(await centered(),slug+' orbit center with mixer open')
    const target=patched?'#distribution':tours===1?'#screens':tours?'#screens-b':'#systems'
    await page.locator(`.story-review a[href="${target}"]`).click()
    for(const action of ['#picks','#copy']){
      await page.click(action)
      assert.equal(new URL((await page.inputValue('#link')).split('\n').at(-1)).hash,target)
    }
    await page.evaluate(()=>location.hash='directory')
    await page.click('#copy')
    assert.equal(new URL(await page.inputValue('#link')).hash,'#directory')
    await page.keyboard.press('Escape')
    const hasPlayer=!['laravel-voyager','puzzible'].includes(slug)
    assert.equal(await page.locator('button.watch').count(),Number(hasPlayer),slug)
    if(hasPlayer){
      await page.click('.watch')
      await page.waitForSelector('.cph-reel[open]')
      if(await page.locator('.recording video').count()){
        await page.waitForFunction(()=>document.querySelector('.recording video').currentTime>0)
        const video=page.locator('.recording video')
        await video.evaluate(el=>el.pause())
        const chapter=page.locator('[data-seek]').last()
        await chapter.click()
        const target=Number(await chapter.getAttribute('data-seek'))
        await page.waitForFunction(t=>{
          const el=document.querySelector('.recording video')
          return !el.seeking&&Math.abs(el.currentTime-t)<.1
        },target,{timeout:3500})
      }else{
        await page.locator('.reel-controls input').evaluate(el=>{
          el.value='8'
          el.dispatchEvent(new Event('input'))
        })
        if(patched||await page.locator('[data-story-film]').count()){
          const film=page.locator(patched?'[data-patch-film]':'[data-story-film]')
          assert.ok(await film.isVisible())
          const snapshot=()=>film.evaluate(canvas=>{
            const layers=[...canvas.parentElement.querySelectorAll('canvas')]
            return layers.map(layer=>layer.style.cssText+layer.toDataURL()).join('|')
          })
          const build=await snapshot()
          await page.locator('.reel-controls input').evaluate(el=>{
            el.value='18'
            el.dispatchEvent(new Event('input'))
          })
          assert.notEqual(await snapshot(),build,'Closing frame should differ from the middle shot')
          assert.equal(await page.locator('.reel-play').getAttribute('aria-label'),'Replay film')
        }else assert.equal(await page.locator('.film-fleet>*').count(),5)
        if(!patched&&!await page.locator('[data-story-film]').count()&&reducedMotion==='reduce'){
          assert.ok(await page.locator('.film-fleet>*').evaluateAll(nodes=>nodes.every(el=>{
            const box=el.getBoundingClientRect()
            return box.width>0&&box.left>=0&&box.right<=innerWidth&&box.top>=0&&box.bottom<=innerHeight
          })),slug+' reduced-motion film')
        }
      }
      await page.locator('.cph-reel').evaluate(dialog=>{
        dialog.addEventListener('close',()=>dialog.dataset.closed='yes',{once:true})
      })
      await page.keyboard.press('Escape')
      await page.waitForSelector('.cph-reel[data-closed=yes]',{state:'attached'})
      await page.waitForSelector('.watch:focus')
    }
    for(const id of ['#screens','#screens-b','#screens-c'].slice(0,tours)){
      const loc=page.locator(id)
      const selected=()=>loc.locator('.tour-dots button[aria-current=true]').getAttribute('aria-label')
      const first=await selected()
      const next=loc.locator('.tour-controls>button').last()
      if(mobile)await next.tap()
      else await next.press('Enter')
      assert.notEqual(await selected(),first)
      await next.press('ArrowLeft')
      assert.equal(await selected(),first)
    }
    assert.ok(await centered(),slug+' orbit center')
    await page.locator('.case-tiles button').nth(3).press('Enter')
    assert.ok(await centered(),slug+' selected caption center')
    assert.equal(await page.locator('.case-caption strong').innerText(),'Project')
    await page.locator('.file-nav button').last().click()
    assert.equal(await page.locator('.file-nav span').textContent(),'02 / 04')
    assert.equal(await page.locator('.brief-details').count(),0)
    assert.equal(await page.locator('#articles a').count(),patched||slug==='puzzible'?0:slug==='applicator-dev'?1:3)
    if(patched){
      const choice=page.locator('#coverage select')
      await choice.selectOption({index:1})
      assert.equal(await page.locator('#coverage thead th:visible').count(),2)
      assert.ok(await page.locator('#coverage tbody tr:visible').count()>0)
      await choice.selectOption({index:0})
      assert.ok(await page.locator('#coverage thead th:visible').count()>2)
      const replay=page.locator('#terminal button')
      assert.equal(await replay.isHidden(),reducedMotion==='reduce')
      if(reducedMotion!=='reduce'){
        await replay.press('Enter')
        await page.waitForFunction(()=>document.querySelector('.gp-console').getAnimations({subtree:true}).length>0)
      }
      assert.equal(await page.locator('#role,#gates').count(),0)
      continue
    }
    await page.emulateMedia({media:'print'})
    assert.ok(await page.locator('#screens .capture').evaluateAll(nodes=>nodes.every(el=>{
      const box=el.getBoundingClientRect(),gallery=el.closest('.cph-deck').getBoundingClientRect()
      return box.left>=gallery.left-1&&box.right<=gallery.right+1
    })),slug+' print gallery')
    await page.emulateMedia({media:'screen'})
  }
  for(const [index,slug] of libraryCases.entries()){
    const key='CS0'+(index+1)
    await page.goto(base+'/components/#'+key,{waitUntil:'domcontentloaded'})
    const ready=()=>page.waitForFunction(k=>document.querySelector('iframe')?.dataset.ready===k,key)
    await ready()
    await page.click('#replay')
    await ready()
    const frame=page.frameLocator('iframe')
    assert.equal(await frame.locator('[data-story]').getAttribute('data-story'),slug)
    assert.equal(await frame.locator('.cph-tour').count(),3)
    if(slug==='getpatched'){
      assert.equal(await frame.locator('#role').count(),1)
      await frame.locator('#gates summary').nth(1).press('Enter')
      assert.ok(await frame.locator('#gates details:nth-of-type(2) p').isVisible())
    }
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log(count,'projects checked at',width,colorScheme,reducedMotion)
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{
    await Promise.all([verify(browser,320,'dark','reduce'),verify(browser,1280,'light','reduce')])
    await verify(browser,390,'light','no-preference')
    await verify(browser,1100,'dark','no-preference')
  }finally{await browser.close()}
})
