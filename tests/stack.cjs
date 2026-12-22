const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'

async function verify(browser,width,colorScheme,reducedMotion){
  const hasTouch=width<600
  const page=await browser.newPage({viewport:{width,height:850},colorScheme,reducedMotion,hasTouch})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.goto(base+'/projects/scayle-commerce-engine/?review=review#review-36A')
  const board=page.locator('#stack')
  const first=board.getByRole('button',{name:'React',exact:true})
  const note=board.locator('#stack-note-0')
  await board.evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await page.waitForSelector('#stack.arrive')
  assert.equal(await page.inputValue('#review-36A select'),'')
  assert.equal(await board.locator('.stack-peel:visible').count(),9)
  assert.ok((await board.boundingBox()).height<(hasTouch?800:650))
  const logos=board.locator('.stack-front .stack-ink.lockup img:visible')
  assert.equal(await logos.count(),7)
  await logos.evaluateAll(images=>Promise.all(images.map(image=>image.decode())))
  assert.equal(await first.locator('svg.stack-back').isVisible(),reducedMotion!=='reduce')
  if(hasTouch)await first.tap()
  else await first.press('Enter')
  assert.equal(await first.getAttribute('aria-expanded'),'true')
  await note.waitFor({state:'visible'})
  const face=first.locator('.stack-face')
  if(reducedMotion!=='reduce'){
    await face.evaluate(el=>{
      const fall=el.getAnimations().find(a=>a.animationName==='detach')
      fall.pause()
      fall.currentTime=760
    })
    assert.ok((await face.boundingBox()).y>(await first.boundingBox()).y+50)
    await face.evaluate(el=>el.getAnimations().find(a=>a.animationName==='detach').finish())
  }
  await face.waitFor({state:'hidden'})
  await first.press('Escape')
  await note.waitFor({state:'hidden'})
  if(!hasTouch){
    const fold=()=>first.locator('svg.stack-back').evaluate(el=>{
      const style=getComputedStyle(el)
      return {clip:style.clipPath,offset:new DOMMatrix(style.transform).m41}
    })
    await first.evaluate(el=>Promise.all(el.getAnimations({subtree:true}).map(a=>a.finished)))
    const resting=await fold()
    const box=await first.boundingBox()
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
    await page.mouse.down()
    await page.mouse.move(box.x+box.width*.85,box.y+box.height/3,{steps:8})
    assert.equal(await board.locator('.dragging').count(),1)
    assert.ok(await first.evaluate(el=>parseFloat(getComputedStyle(el).getPropertyValue('--pull'))>32))
    const settle=()=>first.locator('svg.stack-back').evaluate(el=>Promise.all(el.getAnimations().map(a=>a.finished)))
    await settle()
    const dragged=await fold()
    assert.notEqual(dragged.clip,resting.clip)
    assert.ok(dragged.offset<resting.offset)
    await page.mouse.up()
    await settle()
    const released=await fold()
    assert.notEqual(released.clip,dragged.clip)
    assert.ok(released.offset>dragged.offset)
    assert.equal(await first.getAttribute('aria-expanded'),'false')
    assert.ok((await first.boundingBox()).x>box.x+20)
    assert.equal(await board.locator('.dragging').count(),0)
  }
  await board.locator('[data-choice="01"]').click()
  assert.equal(await board.getAttribute('data-style'),'01')
  assert.equal(new URL(page.url()).searchParams.get('stack'),'01')
  if(hasTouch){
    const touch=await page.context().newCDPSession(page)
    const area=await first.boundingBox()
    const point={x:area.x+area.width/2,y:area.y+area.height/2}
    const send=(type,touchPoints)=>touch.send('Input.dispatchTouchEvent',{type,touchPoints})
    await send('touchStart',[point])
    for(let i=1;i<=5;i++)await send('touchMove',[{...point,y:point.y+area.height*i/5}])
    await send('touchEnd',[])
    assert.ok((await first.boundingBox()).y>area.y+area.height*.8)
  }else{
    assert.ok(await first.locator('.vinyl-liner').isVisible())
    assert.ok(await first.locator('svg.stack-back').isHidden())
  }
  await first.press('Enter')
  assert.equal(await first.getAttribute('aria-expanded'),'true')
  await board.locator('.stack-reset').click()
  assert.equal(await board.locator('.stack-peel[aria-expanded=true]').count(),0)
  assert.equal(await board.locator('.stack-peel:visible').count(),9)
  if(!hasTouch){
    const upper=board.getByRole('button',{name:'Laravel',exact:true})
    const lower=board.getByRole('button',{name:'MySQL',exact:true})
    for(const style of ['01','02']){
      await board.locator('[data-choice="'+style+'"]').click()
      await board.locator('.stack-reset').click()
      await page.waitForTimeout(950)
      const top=await upper.boundingBox(),bottom=await lower.boundingBox()
      const x=bottom.x+bottom.width*.5
      await page.mouse.move(top.x+top.width/2,top.y+top.height/2)
      await page.mouse.down()
      await page.mouse.move(x,bottom.y+bottom.height*.08,{steps:10})
      await page.mouse.up()
      await page.mouse.move(0,0)
      await page.waitForTimeout(450)
      await page.mouse.click(x,bottom.y+bottom.height*.56)
      assert.equal(await lower.getAttribute('aria-expanded'),'true',style+' exposed')
      assert.equal(await upper.getAttribute('aria-expanded'),'false')
      await page.mouse.click(x,bottom.y+bottom.height*.08)
      assert.equal(await upper.getAttribute('aria-expanded'),'true',style+' covered')
      await board.locator('.stack-reset').click()
      await page.waitForTimeout(950)
      await page.mouse.move(top.x+top.width/2,top.y+top.height/2)
      await page.mouse.down()
      await page.mouse.move(x,bottom.y+bottom.height/2,{steps:10})
      await page.mouse.up()
      await page.mouse.click(x,bottom.y+bottom.height/2)
      assert.equal(await upper.getAttribute('aria-expanded'),'true')
      const z=button=>button.evaluate(el=>Number(getComputedStyle(el.parentElement).zIndex))
      assert.ok(await z(upper)>await z(lower),style+' falls above the pile')
      await upper.locator('.stack-face').waitFor({state:'hidden'})
      assert.ok(await z(upper)<await z(lower))
    }
  }
  assert.equal(await page.inputValue('#review-36A select'),'')
  assert.deepEqual(errors,[])
  await page.close()
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{
    await verify(browser,390,'light','reduce')
    await verify(browser,1280,'dark','no-preference')
    console.log('Sticker board touch, keyboard, drag, reset and pending review passed')
  }finally{await browser.close()}
})
