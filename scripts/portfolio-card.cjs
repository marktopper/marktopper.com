// Optional: regenerate the social card with the same Chrome setup as the browser tests.
const {chromium}=require('playwright')
const {readFileSync}=require('node:fs')
const intro=readFileSync('dist/studio-still.svg','utf8')
const logo=readFileSync('public/logos/w.webp').toString('base64')
chromium.launch({channel:'chrome'}).then(async browser=>{
  try{
    const page=await browser.newPage({viewport:{width:1200,height:630}})
    await page.setContent(`<!doctype html><meta charset="utf-8">
      <style>
        body{margin:0;background:#faf9f4;color:#111e35;font-family:"Helvetica Neue",Arial,sans-serif}
        main{position:absolute;inset:0;padding:62px 68px;overflow:hidden}
        img{display:block;width:79px}
        h1{font-size:88px;line-height:1;font-weight:600;letter-spacing:-.057em;margin:94px 0 34px -5px}
        span{color:#1c45b1}
        p{font-size:34px;letter-spacing:-.035em;margin:0}
        svg{position:absolute;width:658px;top:111px;right:26px;z-index:-1}
      </style>
      <main>
        <img src="data:image/webp;base64,${logo}" alt="">
        <h1>Mark Topper<br>Diderichsen<span>.</span></h1>
        <p>Software engineer in Denmark</p>
        ${intro}
      </main>`)
    await page.locator('img').evaluate(img=>img.decode())
    await page.screenshot({path:'public/portfolio.png'})
  }finally{await browser.close()}
})
