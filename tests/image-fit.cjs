const {chromium}=require('playwright')
const assert=require('node:assert/strict')
const routes=require('../dist/pages.json').map(([path])=>path)
const base=process.argv[2]||'http://127.0.0.1:4173'
const widths=[320,390,540,768,1024,1440,1920]
const failures=[]
let total=0

async function sweep(browser){
  const page=await browser.newPage({reducedMotion:'reduce'})
  while(routes.length){
    const path=routes.shift()
    const response=await page.goto(base+path,{waitUntil:'domcontentloaded'})
    assert.ok(response.ok()||response.status()===404&&path==='/404/',path)
    await page.evaluate(async()=>{
      await Promise.all([...document.querySelectorAll('main img')].map(img=>{
        img.loading='eager'
        return img.decode().catch(()=>{})
      }))
    })
    for(const width of widths){
      await page.setViewportSize({width,height:900})
      const {count,bad}=await page.evaluate(()=>{
        const images=[...document.querySelectorAll('main img')].filter(i=>i.offsetWidth)
        const bad=[]
        for(const img of images){
          const style=getComputedStyle(img)
          if(!img.naturalWidth)bad.push(['missing',img.src])
          if(!img.matches('.companion-link img,.crop img,.role-art img,.still>img,.story-card img,.capture>img,.hero-product .display img,.gallery img'))continue
          if(style.objectFit!=='contain'&&Math.abs(img.offsetWidth-img.offsetHeight*img.naturalWidth/img.naturalHeight)>2)
            bad.push(['ratio',img.src])
          if(img.closest('.crop,.role-art')&&(img.offsetWidth>img.parentElement.clientWidth+1||img.offsetHeight>img.parentElement.clientHeight+1))
            bad.push(['overflow',img.src])
        }
        return {count:images.length,bad}
      })
      total+=count
      if(bad.length)failures.push({path,width,bad})
    }
  }
}
async function checkInteraction(browser){
  const page=await browser.newPage({reducedMotion:'no-preference'})
  await page.goto(base+'/security-work/?review=review')
  const card=page.locator('a.entry[href="/projects/capture-it/"]')
  await card.evaluate(el=>el.scrollIntoView({block:'center'}))
  for(const action of ['focus','hover']){
    if(action==='focus'){
      await page.keyboard.press('Tab')
      await card.focus()
    }else{
      await card.blur()
      await card.hover()
    }
    await card.evaluate(async el=>{
      for(const node of [el.querySelector('.crop'),el.querySelector('img')]){
        node.getBoundingClientRect()
        await Promise.allSettled(node.getAnimations().map(a=>a.finished))
      }
    })
    const box=await card.locator('.crop').boundingBox()
    const image=await card.locator('.crop img').boundingBox()
    for(const key of ['x','y','width','height'])assert.ok(Math.abs(box[key]-image[key])<1,action+' '+key)
  }
  await page.goto(base+'/projects/musicbingo/')
  await page.locator('.cph-hero .watch').click()
  const artwork=page.locator('dialog[open] .film-card img')
  assert.ok(await artwork.count()>0)
  assert.ok(await artwork.evaluateAll(images=>images.every(img=>getComputedStyle(img).objectFit==='contain')))
  await page.close()
}

chromium.launch({channel:'chrome'}).then(async browser=>{
  try{
    await checkInteraction(browser)
    console.log(routes.length,'pages',widths)
    await Promise.all(Array.from({length:5},()=>sweep(browser)))
    console.log(total,'visible image instances')
    assert.deepEqual(failures,[])
  }finally{await browser.close()}
})
