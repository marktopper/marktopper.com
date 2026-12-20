const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
const url=base+'/projects/copenhagen-airport/'
async function verify(browser){
  const errors=[]
  for(const [width,height] of [[1280,860],[390,844],[320,568],[667,375],[480,350],[540,360]]){
    const touch=width<800
    const page=await browser.newPage({viewport:{width,height},hasTouch:touch,colorScheme:touch?'dark':'light',reducedMotion:'reduce'})
    page.on('pageerror',err=>errors.push(err.message))
    const play=page.locator('.reel-play')
    const range=page.locator('.reel-controls input')
    const buttons=page.locator('.choices button:visible')
    await page.goto(url+'?edit=1&case=daeba#film')
    assert.equal(await page.inputValue('#sections'),'Product film')
    assert.equal(await buttons.count(),11)
    assert.equal(await page.getAttribute('#film','data-layout'),'a')
    const poses=new Set()
    for(const [index,key] of [...'bcdefghijk'].entries()){
      const button=buttons.nth(index+1)
      if(touch)await button.tap()
      else await button.click()
      assert.equal(await button.getAttribute('aria-pressed'),'true')
      assert.equal(await page.getAttribute('.reel-player','data-cut'),key)
      assert.equal(new URL(page.url()).searchParams.get('case'),'daeba'+key)
      assert.equal(await play.getAttribute('aria-label'),'Play film')
      assert.equal(await range.inputValue(),'0')
      const scene=await page.evaluate(()=>{
        const rect=s=>document.querySelector(s).getBoundingClientRect()
        const frame=rect('.film-set'),title=rect('.film-word')
        const controls=['.reel-play','.reel-controls input'].every(s=>{
          const el=document.querySelector(s),r=rect(s)
          return r.width>=44&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })
        const clip=title.left<frame.left-1||title.right>frame.right+1||title.height>frame.height
        return {controls,clip,overflow:document.documentElement.scrollWidth>innerWidth}
      })
      assert.deepEqual(scene,{controls:true,clip:false,overflow:false},width+' '+key+' '+JSON.stringify(scene))
      if(key==='d')await page.waitForFunction(()=>getComputedStyle(document.querySelector('.film-word')).backgroundColor==='rgb(255, 248, 223)')
      if(key==='k')assert.ok((await page.locator('.film-word i').boundingBox()).height>40)
      await range.evaluate(el=>{el.value=8;el.dispatchEvent(new Event('input'))})
      if(key==='h')assert.ok(await page.locator('.film-fleet').evaluate(fleet=>{
        const area=fleet.getBoundingClientRect()
        return [...fleet.children].every(img=>{
          const rect=img.getBoundingClientRect()
          return rect.left>=area.left&&rect.right<=area.right
        })
      }),width+' visible strip')
      poses.add(await page.locator('.film-fleet img').evaluateAll(imgs=>imgs.map(img=>img.style.cssText).join()))
      await range.press('End')
      assert.equal(await play.getAttribute('aria-label'),'Replay film')
      assert.ok(await page.locator('.film-outro a').evaluate(el=>{
        const r=el.getBoundingClientRect()
        return !el.parentElement.inert&&el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
      }),width+' '+key+' store')
    }
    assert.equal(poses.size,10)
    if(width===1280){
      await page.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
      await page.click('#picks')
      const text=await page.inputValue('#link')
      assert.match(text,/P03 20K · Product film — Studio/)
      const link=text.split('\n').at(-1)
      await page.goto(url)
      assert.equal(await page.getAttribute('#film','data-layout'),'k')
      await page.goto(link)
      assert.equal(await page.inputValue('#sections'),'Product film')
      assert.equal(await page.getAttribute('.reel-player','data-cut'),'k')
      await page.click('#close')
      await page.click('.watch')
      assert.equal(await page.getAttribute('dialog .reel-player','data-cut'),'k')
      await page.keyboard.press('Escape')
      await page.waitForSelector('#film .reel-player')
    }
    await page.close()
  }
  const moving=await browser.newPage({reducedMotion:'no-preference'})
  moving.on('pageerror',err=>errors.push(err.message))
  await moving.goto(url+'?edit=1&case=aaabab#film')
  for(const key of 'bcdefghijk'){
    await moving.locator('.choices button').nth(key.charCodeAt(0)-97).click()
    await moving.waitForFunction(()=>Number(document.querySelector('.reel-controls input').value)>.1)
    await moving.click('.reel-play')
    assert.equal(await moving.getAttribute('.reel-play','aria-label'),'Play film')
    const values=await moving.evaluate(()=>{
      const range=document.querySelector('.reel-controls input')
      return [1,2,7,9].map(t=>{
        range.value=t
        range.dispatchEvent(new Event('input'))
        if(t<3)return document.querySelector('.film-camera').style.cssText+document.querySelector('.film-camera .shell').style.cssText
        return document.querySelector('.film-fleet img').style.cssText
      })
    })
    assert.notEqual(values[0],values[1],key+' camera')
    assert.notEqual(values[2],values[3],key+' screens')
  }
  await moving.close()
  assert.deepEqual(errors,[])
  console.log('P03 20A–K player, visible controls, motion, reduced motion, links and fullscreen passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
