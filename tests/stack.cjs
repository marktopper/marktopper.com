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
  await page.waitForSelector('#stack.arrive')
  assert.equal(await page.inputValue('#review-36A select'),'')
  assert.equal(await board.locator('.stack-peel:visible').count(),5)
  if(hasTouch)await first.tap()
  else await first.press('Enter')
  assert.equal(await first.getAttribute('aria-expanded'),'true')
  await note.waitFor({state:'visible'})
  if(reducedMotion==='reduce'){
    const face=await first.locator('.stack-face').boundingBox()
    const area=await first.boundingBox()
    assert.ok(face.width>area.width*.5&&face.width<area.width*.7)
    assert.ok(face.y>=(await board.boundingBox()).y)
    assert.ok(face.y+face.height<=area.y+area.height*.51)
  }
  await first.press('Escape')
  await note.waitFor({state:'hidden'})
  if(!hasTouch){
    const box=await first.boundingBox()
    await page.mouse.move(box.x+box.width/2,box.y+box.height/2)
    await page.mouse.down()
    await page.mouse.move(box.x+box.width*.85,box.y+box.height/3,{steps:8})
    assert.equal(await board.locator('.dragging').count(),1)
    await page.mouse.up()
    assert.equal(await first.getAttribute('aria-expanded'),'true')
    assert.equal(await board.locator('.dragging').count(),0)
  }
  if(hasTouch)await board.locator('.stack-more').tap()
  else{
    await board.locator('.stack-peel').nth(4).press('Tab')
    assert.ok(await board.locator('.stack-more').evaluate(el=>el===document.activeElement))
    await page.keyboard.press('Enter')
    assert.ok(await board.locator('.stack-peel').nth(5).evaluate(el=>el===document.activeElement))
  }
  assert.equal(await board.locator('.stack-peel:visible').count(),9)
  await board.locator('.stack-reset').click()
  assert.equal(await board.locator('.stack-peel[aria-expanded=true]').count(),0)
  assert.equal(await board.locator('.stack-peel:visible').count(),5)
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
