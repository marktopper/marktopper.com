const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=base+'/components/examples/airport-role.html'
async function verify(browser){
  const page=await browser.newPage({viewport:{width:1280,height:840},reducedMotion:'reduce'})
  const errors=[]
  page.setDefaultTimeout(12000)
  page.on('pageerror',err=>errors.push(err.message))
  await page.addInitScript(()=>{
    localStorage.setItem('mt27.cphbg','16')
    localStorage.setItem('mt27.case','faeba')
  })
  await page.goto(base+'/projects/copenhagen-airport/?edit=1&case=aaeba&cphbg=04#role')
  assert.equal(await page.getAttribute('#role','data-layout'),'d')
  assert.equal(await page.getAttribute('#systems','data-layout'),'a')
  assert.equal(await page.getAttribute('#role','data-cph-bg'),'08')
  assert.equal(await page.locator('#airport-bg').count(),0)
  await page.locator('#role img').evaluate(img=>img.decode())
  for(const [width,height] of [[320,568],[375,812],[430,932],[568,320],[768,1024],[820,1180],
    [932,430],[1024,768],[1100,888],[1206,800],[1280,720],[1440,900],[1920,1080],[2560,1440],[3840,2160]]){
    await page.setViewportSize({width,height})
    assert.ok(await page.locator('#role').evaluate(role=>{
      const rect=el=>el.getBoundingClientRect()
      const box=rect(role),art=rect(role.querySelector('img'))
      const labels=[...role.querySelectorAll('.case-badges span')].map(rect)
      const text=rect(role.querySelector('div'))
      return labels.length===4 && labels.every((r,i)=>r.left>=box.left && r.right<=box.right &&
        r.bottom<=box.bottom && labels.slice(i+1).every(b=>b.left>=r.right||b.top>=r.bottom)) &&
        (art.width>box.width*.95 ? text.bottom<=art.top+1 && labels.every(r=>r.top>=art.bottom-1)
          : [text,...labels].every(r=>r.right<art.left+art.width*.2))
    }),width+'x'+height+' CPH phone clearance')
  }
  await page.setViewportSize({width:1280,height:840})
  await page.goto(url+'?edit=1&case=daeba&cphbg=00#role')
  const select=page.getByLabel('Background',{exact:true})
  const image=page.locator('#role img')
  const next=page.getByRole('button',{name:'Next background'})
  const prev=page.getByRole('button',{name:'Previous background'})
  const check=async id=>{
    assert.equal(await select.inputValue(),id)
    assert.equal(await page.getAttribute('#role','data-cph-bg'),id)
    assert.equal(await image.getAttribute('src'),id==='00'?'/panoramas/copenhagen-airport.webp':'/showcase/cph/backgrounds/'+id+'.webp')
    await image.evaluate(img=>img.decode())
  }
  assert.equal(await select.locator('option').count(),21)
  await check('00')
  await prev.press('Enter')
  await check('20')
  await next.click()
  await check('00')
  for(let i=1;i<=20;i++){
    const id=String(i).padStart(2,'0')
    await next.click()
    await check(id)
    assert.equal(new URL(page.url()).searchParams.get('cphbg'),id)
    assert.equal(await page.getAttribute('#role','data-layout'),'d')
  }
  await select.selectOption('09')
  for(const [index,layout] of [...'abcdef'].entries()){
    await page.locator('.choices button').nth(index).click()
    await check('09')
    assert.equal(await page.getAttribute('#role','data-layout'),layout)
  }
  await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await page.click('#picks')
  const picks=await page.inputValue('#link')
  assert.match(picks,/P03 BG09 · Engineering background — Split-flap/)
  const link=picks.split('\n').at(-1)
  await page.goto(url+'?edit=1#role')
  await check('08')
  await page.goto(base+'/components/examples/airport-role.html?cphbg=12')
  assert.equal(await image.getAttribute('src'),'/showcase/cph/backgrounds/12.webp')
  assert.equal(await page.evaluate(()=>localStorage.getItem('mt27.cphbg')),'16')
  await page.evaluate(()=>localStorage.clear())
  await page.goto(link)
  await check('09')
  assert.equal(await page.getAttribute('#role','data-layout'),'f')
  await page.click('#reset')
  await check('08')
  await page.goto(url+'?edit=1&cphbg=21#role')
  await check('08')
  const phone=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true,colorScheme:'dark'})
  phone.on('pageerror',err=>errors.push(err.message))
  await phone.goto(url+'?edit=1&cphbg=01#role')
  await phone.getByRole('button',{name:'Next background'}).tap()
  await phone.waitForSelector('#role[data-cph-bg="02"]')
  await phone.locator('#role img').evaluate(img=>img.decode())
  assert.equal(await phone.getAttribute('html','data-theme'),'dark')
  for(const [width,height] of [[320,568],[390,844],[568,320],[768,1024],[1440,900]]){
    await phone.setViewportSize({width,height})
    await phone.goto(url+'?edit=1&cphbg=09&theme=dark&case=daeba#role')
    await phone.waitForSelector('.case-badges span.in-view')
    assert.ok(await phone.evaluate(()=>{
      const picker=document.querySelector('.background-picker')
      const mixer=document.querySelector('#mixer')
      return picker.scrollWidth<=picker.clientWidth+1&&mixer.scrollWidth<=mixer.clientWidth+1&&
        picker.getBoundingClientRect().bottom<=mixer.getBoundingClientRect().bottom+1
    }),width+'px background picker')
  }
  await phone.emulateMedia({reducedMotion:'reduce'})
  for(const [width,height] of [[320,568],[375,667],[568,320]]){
    await phone.setViewportSize({width,height})
    await phone.goto(url+'?edit=1&case=aaaba&cphbg=04#role')
    await phone.locator('.choices button').nth(2).tap()
    await phone.getByRole('button',{name:'Next background'}).tap()
    await phone.locator('#role img').evaluate(img=>img.decode())
    assert.ok(await phone.evaluate(()=>{
      const image=document.querySelector('#role img').getBoundingClientRect()
      const room=document.querySelector('#mixer').getBoundingClientRect().top
      return image.top>=0&&Math.min(image.bottom,room)-image.top>=Math.min(image.height,room-24)-1
    }),width+'px 12C artwork visible')
  }
  assert.deepEqual(errors,[])
  console.log('BG00–20, 12A–F, keyboard, touch, saved picks, sharing, reset and standalone preview passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
