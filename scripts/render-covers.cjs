// Run from the repository root with the same Playwright setup as portfolio-card.cjs.
const {chromium}=require('playwright')
const {writeFileSync}=require('node:fs')
const assert=require('node:assert/strict')
const records=[...require('../content/projects.json'),...require('../content/achievements.json')]
async function render(){
  const {covers}=await import('./cover-art.mjs')
  assert.deepEqual(Object.keys(covers).sort(),records.map(r=>r.slug).sort())
  const browser=await chromium.launch({channel:'chrome'})
  try{
    const page=await browser.newPage()
    for(const [slug,svg] of Object.entries(covers)){
      if(require('../content/artwork-sources.json')['/panoramas/'+slug+'.webp'])continue
      const data=await page.evaluate(async svg=>{
        const image=new Image()
        image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
        await image.decode()
        const canvas=document.createElement('canvas')
        canvas.width=image.naturalWidth
        canvas.height=image.naturalHeight
        canvas.getContext('2d').drawImage(image,0,0)
        return canvas.toDataURL('image/webp',.94)
      },svg)
      assert.match(data,/^data:image\/webp;base64,/,slug)
      writeFileSync('public/panoramas/'+slug+'.webp',Buffer.from(data.split(',')[1],'base64'))
    }
  }finally{await browser.close()}
}
render().catch(error=>{console.error(error);process.exitCode=1})
