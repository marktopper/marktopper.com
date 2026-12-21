// Run against npm run preview or pass a Vercel deployment origin.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const chapters=require('../content/chapters.json')
const base=process.argv[2]||'http://127.0.0.1:4173'
const query='?edit=1&header=fixed&mix=fegaddaaaaaaaaab'

async function verify(browser){
  const context=await browser.newContext()
  for(const suffix of ['',...chapters.map(ch=>'/'+ch.slug)]){
    for(const tail of ['','/','/index.html']){
      const from=base+'/ride'+suffix+tail+query
      const response=await context.request.get(from,{maxRedirects:0})
      assert.equal(response.status(),308,from)
      const location=new URL(response.headers().location,base)
      assert.equal(location.origin+location.pathname,base+'/career'+suffix+'/',from)
      assert.deepEqual(Object.fromEntries(location.searchParams),Object.fromEntries(new URLSearchParams(query)),from)
    }
    const page=await context.request.get(base+'/career'+suffix+'/',{maxRedirects:0})
    assert.equal(page.status(),200)
  }
  await context.close()
  for(const [width,colorScheme,reducedMotion] of [[390,'dark','reduce'],[1280,'light','no-preference'],[320,'light','no-preference'],[1100,'dark','reduce']]){
    const page=await browser.newPage({viewport:{width,height:820},colorScheme,reducedMotion,hasTouch:width<600})
    const errors=[]
    page.on('pageerror',err=>errors.push(err.message))
    await page.goto(base+'/ride/'+query+'#catalog')
    await page.waitForSelector('html.ready main[data-classic=P10] #catalog')
    assert.equal(new URL(page.url()).hash,'#catalog')
    assert.equal(await page.inputValue('#pages'),'/career/')
    assert.equal(await page.inputValue('#header-position'),'floating')
    assert.equal(await page.locator('#main .line').count(),chapters.length)
    await page.keyboard.press('Escape')
    const start=page.locator('#main .line').first()
    if(width<600)await start.tap()
    else await start.press('Enter')
    await page.waitForURL('**/career/beginning/**')
    assert.equal(await page.locator('h1').innerText(),chapters[0].title)
    await page.locator('.next a').click()
    await page.waitForURL('**/career/open-source/**')
    await page.locator('.back').click()
    await page.waitForSelector('html.ready main[data-classic=P10]')
    await page.goto(base+'/career/working-with-teams/?review=review#reading')
    assert.equal(page.url(),base+'/career/leading-teams/?review=review#reading')
    assert.equal(await page.locator('h1').innerText(),'Leading teams')
    await page.goto(base+'/ride/eupry-office/'+query+'#reading')
    await page.waitForSelector('html.ready #reading')
    assert.equal(new URL(page.url()).hash,'#reading')
    assert.equal(await page.inputValue('#pages'),'/career/eupry-office/')
    await page.goto(base+'/components/#AR03')
    const ready=()=>page.waitForFunction(()=>document.querySelector('iframe')?.dataset.ready==='AR03')
    await ready()
    await page.click('#replay')
    await ready()
    const chapter=new URL(await page.frameLocator('iframe').locator('.line').first().getAttribute('href'),base)
    assert.equal(chapter.origin+chapter.pathname,base+'/career/beginning/')
    assert.deepEqual(errors,[])
    await page.close()
  }
  console.log('Career redirects, query strings, anchors, chapter navigation and library passed')
}

chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
