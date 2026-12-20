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
      window.effects.push([name,event.pseudoElement,...offsets])
    })
  })

  async function check(direction=1){
    // A cached page can deliver both animationstart events in the same frame.
    await page.waitForFunction(()=>effects.filter(([name])=>name.startsWith('page-')).length>=2,null,{timeout:5000})
    const frames=await page.evaluate(()=>effects.filter(([name])=>name.startsWith('page-')))
    assert.deepEqual(frames.sort(),[
      ['page-in','::view-transition-new(root)',direction,0],
      ['page-out','::view-transition-old(root)',0,-direction]
    ])
    await page.waitForFunction(()=>!document.documentElement.matches(':active-view-transition'))
  }
  await page.goto(base+'/projects/?q=airport')
  assert.deepEqual(await page.evaluate(()=>effects),[])
  await page.locator('.entry[href*="copenhagen-airport"]').first().click()
  await check()
  await page.goBack()
  await check(-1)
  assert.equal(await page.inputValue('input[type=search]'),'airport')
  await page.goForward()
  await check()

  await page.evaluate(()=>{window.effects=[]})
  await page.click('header .theme')
  await page.waitForFunction(()=>effects.some(([name])=>name==='open-sky'))
  await page.waitForFunction(()=>!document.documentElement.matches(':active-view-transition'))
  assert.equal(await page.locator('html.changing-theme').count(),0)
  await page.click('a[href="#screens"]')
  assert.equal(new URL(page.url()).hash,'#screens')
  assert.deepEqual(await page.evaluate(()=>effects.map(([name])=>name).filter(name=>name.startsWith('page-'))),[])

  await page.setViewportSize({width:390,height:844})
  await page.goto(base+'/?edit=1&theme=dark')
  await page.selectOption('#pages','/flight/')
  await page.waitForURL('**/flight/**')
  await check()
  await page.selectOption('#pages','/blog/')
  await page.waitForURL('**/blog/**')
  await check()
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.selectOption('#pages','/projects/')
  await page.waitForURL('**/projects/**')
  await page.waitForTimeout(420)
  assert.deepEqual(await page.evaluate(()=>effects),[])
  assert.deepEqual(errors,[])
  console.log('Page transitions, history direction, archive filters, theme, anchors, mobile mixer and reduced motion passed')
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await verify(browser)}finally{await browser.close()}
})
