const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser){
  const page=await browser.newPage({viewport:{width:1280,height:800}})
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.addInitScript(()=>{
    window.effects=[]
    addEventListener('pagereveal',()=>{window.effects=[]})
    addEventListener('animationstart',event=>{
      if(!event.pseudoElement.startsWith('::view-transition-'))return
      const name=event.animationName
      const animation=document.getAnimations().find(a=>a.animationName===name&&a.effect.pseudoElement===event.pseudoElement)
      const offsets=[0,0]
      if(name==='page-in'||name==='page-out'){
        for(const frame of animation.effect.getKeyframes()){
          if(frame.computedOffset===0||frame.computedOffset===1){
            offsets[frame.computedOffset]=frame.transform&&frame.transform!=='none'
              ?Math.sign(new DOMMatrix(frame.transform).m42):0
          }
        }
        if(animation.effect.getTiming().direction==='reverse')offsets.reverse()
      }
      const {delay,duration}=animation?.effect.getTiming()||{}
      window.effects.push({name,pseudo:event.pseudoElement,offsets,delay,duration})
    })
  })

  async function check(direction=1){
    // A cached page can deliver both animationstart events in the same frame.
    await page.waitForFunction(()=>window.effects.filter(({name})=>name.startsWith('page-')).length>=2,null,{timeout:5000})
    const frames=await page.evaluate(()=>window.effects.filter(({name})=>name.startsWith('page-')))
    assert.equal(frames.length,2)
    const arrival=frames.find(frame=>frame.name==='page-in')
    const exit=frames.find(frame=>frame.name==='page-out')
    assert.equal(arrival.pseudo,'::view-transition-new(root)')
    assert.equal(exit.pseudo,'::view-transition-old(root)')
    assert.deepEqual(arrival.offsets,[direction,0])
    assert.deepEqual(exit.offsets,[0,-direction])
    assert.equal(exit.delay,0)
    assert.ok(arrival.delay>=100,'Give the outgoing page a visible head start')
    assert.ok(arrival.delay<exit.duration,'Overlap the fades to avoid a blank frame')
    const end=arrival.delay+arrival.duration
    assert.ok(exit.duration<end && end<=500)
    await page.waitForFunction(()=>!document.documentElement.matches(':active-view-transition'))
  }
  await page.goto(base+'/projects/?q=airport')
  assert.deepEqual(await page.evaluate(()=>window.effects),[])
  await page.locator('.entry[href*="copenhagen-airport"]').first().click()
  await check()
  await page.goBack()
  await check(-1)
  assert.equal(await page.inputValue('input[type=search]'),'airport')
  await page.goForward()
  await check()

  await page.evaluate(()=>{window.effects=[]})
  await page.click('header .theme')
  await page.waitForFunction(()=>window.effects.some(({name})=>name==='open-sky'))
  await page.waitForFunction(()=>!document.documentElement.matches(':active-view-transition'))
  assert.equal(await page.locator('html.changing-theme').count(),0)
  await page.click('.cph-actions a[href="#screens"]')
  assert.equal(new URL(page.url()).hash,'#screens')
  assert.deepEqual(await page.evaluate(()=>window.effects.map(({name})=>name).filter(name=>name.startsWith('page-'))),[])

  await page.setViewportSize({width:390,height:844})
  await page.goto(base+'/?edit=1&theme=dark')
  await page.selectOption('#pages','/resume/')
  await page.waitForURL('**/resume/**')
  await check()
  await page.selectOption('#pages','/blog/')
  await page.waitForURL('**/blog/**')
  await check()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.selectOption('#pages','/projects/')
  await page.waitForURL('**/projects/**')
  await page.waitForTimeout(520)
  assert.deepEqual(await page.evaluate(()=>window.effects),[])
  assert.deepEqual(errors,[])
  console.log('Page transitions, history direction, archive filters, theme, anchors, mobile mixer and reduced motion passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
