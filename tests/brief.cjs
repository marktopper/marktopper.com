const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=base+'/projects/copenhagen-airport/'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:1280,height:840},reducedMotion:'reduce',hasTouch:true})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  page.setDefaultTimeout(process.argv[2]?30000:7500)
  const root=page.locator('#reading')
  const board=root.locator('.brief-board')
  const files=root.locator('.brief-files')
  const visible=root.locator('.brief-scene:visible')
  await page.goto(url+'?case=abcab&brief=c&edit=1&mix=fegaddaaeaaaaaaa#reading')
  assert.equal(await page.locator('#sections option[value=Reading]').count(),0)
  assert.equal(await visible.count(),2)
  for(const scene of [board,files]){
    for(const width of [320,375,540,768,920,1440]){
      await page.setViewportSize({width,height:840})
      const fits=await scene.evaluate(panel=>{
        const box=panel.getBoundingClientRect()
        return document.documentElement.scrollWidth<=innerWidth &&
          [...panel.querySelectorAll('button,h2,p,strong')].every(el=>{
            const r=el.getBoundingClientRect()
            return !r.width||
              (r.right<=box.right+1&&r.left>=box.left-1&&r.top>=box.top-1&&r.bottom<=box.bottom+1)
          })
      })
      assert.ok(fits,'Section 09'+await scene.getAttribute('data-scene')+' at '+width)
    }
  }
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.ok(picks.includes('P03 09A + P03 09E · Project story — Board, Files'))
  assert.ok(picks.includes('09E · Reading — Large'))
  await page.emulateMedia({media:'print'})
  assert.equal(await visible.count(),0)
  assert.ok(await root.locator('.prose p').first().isVisible())
  await page.emulateMedia({media:'screen'})
  await page.goto(url)
  assert.equal(await visible.count(),2)
  await page.evaluate(()=>localStorage.clear())
  await page.goto(picks.split('\n').at(-1))
  assert.equal(await visible.count(),2)
  await page.selectOption('#pages','/projects/autoagents/')
  await page.waitForSelector('html.ready .reader:not(.cph-reader)')
  assert.equal(await page.locator('#reading.cph-brief').count(),0)
  assert.equal(await page.getAttribute('main','data-layout'),'e')
  await page.selectOption('#sections','Reading')
  assert.equal(await page.getAttribute('.choices','aria-label'),'Reading layout')
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const archivePicks=await page.inputValue('#link')
  assert.ok(archivePicks.includes('P03 09A + P03 09E · Project story — Board, Files'))
  assert.ok(archivePicks.includes('09E · Reading — Large'))
  await page.selectOption('#pages','/projects/copenhagen-airport/')
  await page.waitForSelector('html.ready #reading.cph-brief')
  assert.equal(await visible.count(),2)
  await page.click('#reset')
  assert.equal(await visible.count(),2)
  await page.setViewportSize({width:375,height:812})
  await page.goto(url+'?theme=dark#reading')
  for(const [i,value] of ['15:25','14:42','14:43'].entries()){
    await board.locator('button').nth(i).tap()
    assert.equal(await board.locator('.split-digits').textContent(),value)
    assert.equal(await board.locator('.brief-panels p:visible').getAttribute('data-time'),value)
  }
  for(const i of [1,2,3,0]){
    await files.getByRole('button',{name:'Next note'}).tap()
    assert.ok(await files.locator('.file-note').nth(i).isVisible())
  }
  await files.getByRole('button',{name:'Previous note'}).press('Enter')
  assert.ok(await files.locator('.file-note').last().isVisible())
  assert.equal(await board.locator('.split-digits').textContent(),'14:43')
  assert.equal(await root.evaluate(el=>el.getAnimations({subtree:true}).length),0)
  await root.locator('summary').click()
  assert.equal(await root.locator('.related a:visible').count(),3)
  await page.emulateMedia({reducedMotion:'no-preference'})
  await page.goto(url+'?brief=a')
  const flipping=()=>page.locator('.split-digits').evaluate(el=>el.getAnimations({subtree:true}).length)
  assert.equal(await flipping(),0)
  await root.evaluate(el=>el.scrollIntoView({behavior:'instant'}))
  await page.waitForFunction(()=>document.querySelector('.split-digits').getAnimations({subtree:true}).length)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>!document.querySelector('.split-digits').getAnimations({subtree:true}).length)
  const fallback=await browser.newPage({javaScriptEnabled:false,viewport:{width:320,height:680}})
  await fallback.goto(url+'#reading')
  assert.ok(await fallback.isVisible('.brief-board'))
  assert.ok(!await fallback.isVisible('.brief-switch'))
  await fallback.click('.brief-details summary')
  assert.ok(await fallback.isVisible('.brief-details .original a'))
  assert.deepEqual(errors,[])
  console.log('Stacked CPH stories, mixer links, responsive controls, visible entry, reduced motion and static details passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
