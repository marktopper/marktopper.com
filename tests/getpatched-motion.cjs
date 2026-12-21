const assert=require('node:assert/strict')
const {chromium}=require('playwright')
const base=process.argv[2]||'http://127.0.0.1:4173'
async function check(browser,width){
  const page=await browser.newPage({viewport:{width,height:820}})
  page.setDefaultTimeout(5000)
  const errors=[]
  page.on('pageerror',error=>errors.push(error.message))
  await page.goto(base+'/projects/getpatched/')
  const center=selector=>page.locator(selector).first().evaluate(el=>el.scrollIntoView({block:'center',behavior:'instant'}))
  await center('#releases dd')
  await page.waitForSelector('#releases dd [aria-hidden]')
  await page.waitForSelector('#releases dd [aria-hidden]',{state:'detached'})
  assert.ok(await page.locator('#releases dd').first().innerText())
  await page.goto(base+'/projects/getpatched/?motion=feed#feed',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.querySelector('#feed li').getAnimations().length)
  await page.waitForFunction(()=>document.querySelectorAll('#feed li')[1].getAnimations()[0]?.startTime!=null)
  const starts=await page.locator('#feed li').evaluateAll(rows=>rows.slice(0,2).map(row=>row.getAnimations()[0]?.startTime))
  assert.ok(starts[1]>starts[0],JSON.stringify(starts))
  await page.goto(base+'/projects/getpatched/?motion=bars#distribution',{waitUntil:'domcontentloaded'})
  await page.waitForFunction(()=>document.querySelector('#distribution meter').getAnimations().length)
  await page.emulateMedia({reducedMotion:'reduce'})
  await page.waitForFunction(()=>!document.querySelector('#distribution meter').getAnimations().length)
  assert.equal(await page.locator('#distribution b [aria-hidden]').count(),0)
  assert.deepEqual(errors,[])
  await page.close()
}
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{await Promise.all([390,1280].map(width=>check(browser,width)))}finally{await browser.close()}
})
