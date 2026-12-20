const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
async function check(browser){
  const page=await browser.newPage({reducedMotion:'reduce'})
  page.setDefaultTimeout(process.argv[2]?30000:7500)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(base+'/?edit=1#logo')
  const visible=page.locator('.choices button:visible')
  const brand=page.locator('#logo img')
  assert.equal(await visible.count(),11)
  const names=page.getByRole('button',{name:/Full name · L/})
  await names.press('Enter')
  assert.equal(await visible.count(),10)
  assert.equal(await brand.getAttribute('src'),'/mark.svg')
  for(const [index,key] of [...'lmnopqrstu'].entries()){
    const item=visible.nth(index)
    await item.click()
    await brand.evaluate(el=>el.decode())
    assert.equal(await brand.getAttribute('src'),'/logos/'+key+'.webp')
    assert.equal(await item.getAttribute('aria-pressed'),'true')
    assert.equal(new URL(page.url()).searchParams.get('logo'),key)
    assert.equal(await page.inputValue('#sections'),'Logo')
    assert.ok((await page.locator('#sections option:checked').innerText()).startsWith('18'+key.toUpperCase()))
    assert.equal(new URL(await page.getAttribute('header nav a','href'),base).hash,'#work')
  }
  await page.getByRole('button',{name:/Symbols · A/}).click()
  assert.equal(await visible.count(),11)
  assert.equal(await brand.getAttribute('src'),'/logos/u.webp')
  await names.click()
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.ok(picks.includes('18U · Logo'))
  const url=picks.split('\n').at(-1)
  await page.reload()
  assert.equal(await names.getAttribute('aria-pressed'),'true')
  await page.goto(base+'/')
  assert.equal(await brand.getAttribute('src'),'/logos/u.webp')
  await page.evaluate(()=>localStorage.clear())
  await page.goto(url)
  assert.equal(await visible.count(),10)
  assert.equal(await brand.getAttribute('src'),'/logos/u.webp')
  await page.selectOption('#pages','/projects/copenhagen-airport/')
  await page.waitForSelector('html.ready .cph-reader')
  assert.equal(await brand.getAttribute('src'),'/logos/u.webp')
  assert.equal(new URL(await page.getAttribute('#logo','href'),base).searchParams.get('logo'),'u')
  await page.selectOption('#sections','Logo')
  await page.click('#reset')
  assert.equal(await brand.getAttribute('src'),'/mark.svg')
  await page.goto(base+'/?edit=1&logo=v#logo')
  assert.equal(await brand.getAttribute('src'),'/mark.svg')

  for(const header of 'abcde'){
    await page.goto(base+'/?edit=1&mix=fegaddaaaaaaaaa'+header+'&logo=m&theme='+(header==='b'||header==='e'?'dark':'light')+'#logo')
    assert.equal(await page.getAttribute('header','data-layout'),header)
    const portraitAndDesktop=[320,375,390,460,711,768,880,951,1024,1440].map(width=>[width,820])
    for(const [width,height] of [...portraitAndDesktop,[568,320],[480,350]]){
      await page.setViewportSize({width,height})
      const fits=await page.evaluate(()=>{
        const rect=selector=>document.querySelector(selector).getBoundingClientRect()
        const img=rect('#logo img')
        const tools=rect('.tools')
        const nav=rect('header nav')
        const mixer=rect('#mixer')
        const choices=document.querySelector('.choices')
        return document.documentElement.scrollWidth<=innerWidth &&
          choices.scrollWidth<=choices.clientWidth+1 &&
          !rect('#logo span').width && img.width>135 && img.height>0 &&
          img.right<=tools.left && (img.bottom<=nav.top+.5||img.right<=nav.left+.5) &&
          (img.bottom<=mixer.top||img.right<=mixer.left) && tools.right<=innerWidth
      })
      assert.ok(fits,'Wordmark layout at '+width+'px on header '+header)
    }
  }
  assert.deepEqual(errors,[])
  console.log('Ten wordmarks, symbol switch, saved and shared picks, archive links and five responsive headers passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await check(browser)}finally{await browser.close()}
})
