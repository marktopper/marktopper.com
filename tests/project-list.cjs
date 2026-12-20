const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const projects=require('../content/projects.json')
const url=base+'/projects/?edit=1&mix=fegaddafaaaaaaab#catalog'

async function verify(browser){
  const errors=[]
  for(const [width,height,colorScheme,reducedMotion] of [
    [1366,920,'light','no-preference'],[1024,800,'dark','reduce'],[768,960,'light','reduce'],
    [390,844,'dark','no-preference'],[320,660,'light','reduce']
  ]){
    const page=await browser.newPage({viewport:{width,height},colorScheme,reducedMotion,hasTouch:width<600})
    page.setDefaultTimeout(15000)
    page.on('pageerror',err=>errors.push(err.message))
    await page.goto(url)
    await page.waitForSelector('.showcase')
    assert.equal(await page.inputValue('#sections'),'Collection')
    const choices=page.locator('.choices button:visible')
    assert.equal(await choices.count(),15)
    const paths=()=>page.locator('.cards a.entry').evaluateAll(rows=>rows.map(row=>row.pathname))
    const links=await paths()
    assert.deepEqual(links.slice().sort(),projects.map(p=>'/projects/'+p.slug+'/').sort())
    const choose=async letter=>{
      const button=choices.nth(letter.charCodeAt(0)-97)
      if(width<600)await button.tap()
      else await button.click()
      assert.equal(await button.getAttribute('aria-pressed'),'true')
      assert.equal(await page.getAttribute('#main','data-layout'),letter)
      assert.equal(new URL(page.url()).searchParams.get('mix')[7],letter)
    }
    const layouts=new Set()
    for(const letter of 'fghijklmno'){
      await choose(letter)
      assert.deepEqual(await paths(),links)
      assert.equal(await page.locator('.work-preview:visible .preview-frame:visible').count(),projects.length)
      const result=await page.evaluate(()=>{
        const rect=el=>[el.offsetLeft,el.offsetTop,el.offsetWidth,el.offsetHeight]
        const rows=[...document.querySelectorAll('.work-preview')]
        return {
          sizes:rows.slice(0,4).flatMap(row=>[rect(row),rect(row.querySelector('.preview-frame')),rect(row.querySelector('h2'))]),
          clipped:rows.filter(row=>row.scrollWidth>row.clientWidth+2||!row.querySelector('h2').offsetHeight).map(row=>row.dataset.project),
          overflow:document.documentElement.scrollWidth>innerWidth||document.querySelector('#mixer').scrollWidth>document.querySelector('#mixer').clientWidth
        }
      })
      assert.deepEqual(result.clipped,[],width+' '+letter+' '+result.clipped)
      assert.ok(!result.overflow,width+' '+letter)
      if(letter==='m'&&width>760){
        assert.ok(await page.locator('.project-copy .mono').evaluateAll(labels=>labels.every(label=>
          getComputedStyle(label).gridColumnEnd==='auto')))
      }
      if(reducedMotion==='reduce'){
        assert.ok(await page.locator('.preview-window').evaluateAll(windows=>windows.every(el=>{
          const frame=el.parentElement.getBoundingClientRect()
          const window=el.getBoundingClientRect()
          return Math.abs(frame.top-window.top)<1&&Math.abs(frame.width-window.width)<1
        })),width+' '+letter+' reduced motion')
      }
      layouts.add(JSON.stringify(result.sizes))
    }
    assert.equal(layouts.size,10,'distinct layouts at '+width)
    if(width===320){
      await choose('l')
      const cph=page.locator('[data-project=copenhagen-airport]')
      await cph.scrollIntoViewIfNeeded()
      await cph.focus()
      assert.equal(await cph.evaluate(el=>el.dispatchEvent(new KeyboardEvent('keydown',{key:'ArrowDown',cancelable:true}))),true)
      assert.ok(await cph.locator('.preview-track').isHidden())
    }
    await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
    await page.fill('input[name=q]','getpatched')
    assert.equal(await page.locator('.entry:visible').count(),1)
    await choose('j')
    assert.equal(await page.locator('.entry:visible').count(),1)
    await page.click('#picks')
    const text=await page.inputValue('#link')
    assert.match(text,/P04 08J · Collection — Mosaic/)
    const link=text.split('\n').at(-1)
    assert.equal(new URL(link).searchParams.get('q'),'getpatched')
    await page.goto(link)
    await page.waitForSelector('.showcase[data-style=j]')
    assert.equal(await page.locator('.entry:visible').count(),1)
    await page.click('button[type=reset]')
    await choose('a')
    assert.equal(await page.locator('.crop:visible').count(),projects.length)
    assert.equal(await page.locator('.preview-frame:visible').count(),0)
    await choose('o')
    await page.click('#close')
    if(width===1366){
      const card=page.locator('[data-project=hackeros]')
      await card.scrollIntoViewIfNeeded()
      await card.locator('.preview-frame').hover()
      await page.waitForSelector('.work-preview.inspecting')
      await card.focus()
      await card.press('ArrowDown')
      assert.ok(await card.evaluate(el=>Number(el.style.getPropertyValue('--page'))>0))
    }
    if(width===390)await page.waitForSelector('.work-preview.in-view')
    await page.goto(base+'/projects/')
    await page.waitForSelector('.showcase[data-style=o]')
    await page.goto(base+'/blog/?edit=1#catalog')
    assert.equal(await page.getAttribute('#main','data-layout'),'a')
    assert.equal(await choices.count(),5)
    await page.close()
  }
  assert.deepEqual(errors,[])
  console.log(`P04 08F–O, ${projects.length} project links, filters, keyboard, touch, saved picks and other archives passed`)
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
