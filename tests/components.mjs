import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,existsSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const read=file=>readFileSync(file,'utf8')
const review=read('dist/review.js')+'\n'+read('dist/components/flight/picker.js')
const registry=read('dist/components/catalog.js')
function library(hostname){
  return runInNewContext(review+'\n'+registry+'\n({entries:componentCatalog(portfolioReview),...portfolioReview})',{
    location:{hostname,pathname:'/components/'},window:{},document:{querySelectorAll:()=>[]}
  })
}

test('library visibility is gated only on the portfolio hostname',()=>{
  const {routes}=JSON.parse(read('vercel.json'))
  const route=routes.find(rule=>rule.src.startsWith('/components'))
  assert.deepEqual(route.has,[{type:'host',value:{eq:'marktopper.com'}}])
  assert.equal(route.status,404)
  const pattern=new RegExp('^'+route.src)
  for(const path of ['/components','/components/','/components/index.html','/components/library.js'])assert.match(path,pattern)
  for(const path of ['/','/components-other','/projects/'])assert.doesNotMatch(path,pattern)
  for(const host of ['marktopper.com','MARKTOPPER.COM.','localhost','www.marktopper.com','portfolio.vercel.app']){
    assert.equal(library(host).showLibrary,!['marktopper.com','MARKTOPPER.COM.'].includes(host))
  }
  assert.match(read('dist/components/index.html'),/<meta name="robots" content="noindex">/)
  for(const file of ['sitemap.xml','pages.json','feed.xml'])assert.doesNotMatch(read('dist/'+file),/\/components\//)
})

test('library references are unique and have independent noindex examples',()=>{
  const {entries,sections,flyers,routes}=library('localhost')
  const codes=new Set(entries.map(e=>e.code))
  assert.equal(codes.size,entries.length)
  assert.ok(!codes.has('P03 09A'))
  assert.ok(!existsSync('dist/components/examples/airport-board.html'))
  assert.doesNotMatch(read('dist/projects/copenhagen-airport/index.html'),/Three times\.|brief-board|split-digits/)
  for(const {example,code,target,hint,style,params} of entries){
    assert.match(example,/^[a-z0-9-]+$/,code)
    const html=read('dist/components/examples/'+example+'.html')
    assert.ok(html.includes('data-example="'+example+'"'),code)
    assert.match(html,/<meta name="robots" content="noindex">/,code)
    assert.doesNotMatch(html,/@(metadata|roles|arrow|projectCount|articleCount|sections|scripts)\b|rel="canonical"/,code)
    assert.ok(target&&hint&&style,code)
    if(params.logo&&params.logo!=='k')assert.ok(existsSync('dist/logos/'+params.logo+'.webp'),code)
  }
  for(const [i,[id,name,...styles]] of sections.entries()){
    if(i===20||i===21)continue // Only Pass and Sketch are mounted on the airport page.
    for(const style of styles){
      assert.ok(entries.some(e=>e.name===name&&e.style===style&&
        (i>=17)===e.example.startsWith('airport-')),id+' '+style)
    }
  }
  // Cover the optional media and interaction blocks in the archive example renderer.
  for(const selector of ['.gallery','.gallery a:only-child','.prose video','.prose table','.step','.related','.prose pre']){
    assert.ok(entries.some(e=>e.target===selector),selector)
  }
  for(const prefix of ['AR02 08','AR03 08','AR04 08','AR05 08','AR09 07']){
    for(const letter of 'ABCDE')assert.ok(codes.has(prefix+letter),prefix+letter)
  }
  for(const fall of '012345'){
    const entry=entries.find(e=>e.code==='P01 13A'+fall)
    assert.equal(entry?.example,'home-apps')
    assert.equal(entry.params.fall,fall)
  }
  for(let i=0;i<=20;i++){
    const id=String(i).padStart(2,'0')
    const entry=entries.find(e=>e.code==='P03 BG'+id)
    assert.equal(entry?.example,'airport-role')
    assert.equal(entry.params.cphbg,id)
    if(i)assert.ok(existsSync('dist/showcase/cph/backgrounds/'+id+'.webp'))
  }
  for(const letter of 'ABCDEFGHIJK'){
    const entry=entries.find(e=>e.code==='P03 20'+letter)
    assert.equal(entry?.example,'airport-film')
    assert.equal(entry.params.case[5],letter.toLowerCase())
  }
  for(const letter of 'ABCDEFGHIJ'){
    const entry=entries.find(e=>e.code==='10'+letter)
    assert.equal(entry?.example,'archive-directory')
    assert.equal(entry.params.mix[9],letter.toLowerCase())
  }
  for(const file of ['harbour.webp','post.svg','star.svg','orbit.svg'])assert.ok(existsSync('dist/footer/'+file))
  for(const letter of 'FGHIJKLMNO'){
    const entry=entries.find(e=>e.code==='P04 08'+letter)
    assert.equal(entry?.example,'archive-projects')
    assert.equal(entry.params.mix[7],letter.toLowerCase())
  }
  for(const [flyer] of flyers)assert.ok(entries.some(e=>e.params.flyer===flyer),flyer)
  for(const route of routes)assert.ok(entries.some(e=>e.params.route===route),route)
  for(const [path,prefix] of [['/','P01'],['/projects/copenhagen-airport/','P03']]){
    const html=read('dist'+path+'index.html')
    for(const [,id] of html.matchAll(/<section\b[^>]*\bid="([^"]+)"/g)){
      assert.ok(entries.some(e=>(e.code.startsWith(prefix+' ')||e.example.startsWith('proposal-'))&&e.target==='#'+id),prefix+' '+id)
    }
  }
  for(const code of ['P01 01F','P01 13H','P03 13C','P03 09E','P03 11B','P03 05A','17B','18W','M03'])assert.ok(codes.has(code),code)
})

test('404 fallback works without scripts and all five designs stay out of public navigation',()=>{
  const html=read('dist/404.html')
  assert.match(html,/<meta name="robots" content="noindex">/)
  assert.match(html.split('<template')[0],/<main id="missing" class="E">[\s\S]*href="\/"/)
  const designs=library('localhost').entries.filter(e=>e.group==='Error pages')
  assert.deepEqual(Array.from(designs,e=>e.code),['404A','404B','404C','404D','404E'])
  for(const entry of designs){
    const sample=read('dist/components/examples/'+entry.example+'.html')
    assert.match(sample,/<main id="missing"/)
    assert.match(sample,/href="\/"/)
    assert.match(sample,/href="\/missing.css"/)
  }
  for(const file of ['sitemap.xml','pages.json','feed.xml'])assert.doesNotMatch(read('dist/'+file),/\/404\.html/)
})

test('only the original lettering preview enables the gradient mosaic',()=>{
  const {entries}=library('localhost')
  const previews=entries.filter(entry=>entry.example==='home-type')
  assert.deepEqual(Array.from(previews,entry=>entry.params.writingMosaic),[undefined,'1'])
})

test('ten temporary Writing concepts share one unlisted player and distinct links',()=>{
  const {entries}=library('localhost')
  const studies=entries.filter(entry=>entry.example==='writing-studies')
  const html=read('dist/components/examples/writing-studies.html')
  assert.equal(studies.length,10)
  assert.equal(html.match(/<button><svg/g).length,studies.length)
  studies.forEach(({code,params},i)=>{
    assert.equal(params.study,String(i+1).padStart(2,'0'))
    assert.equal(code,'W'+params.study)
  })
  assert.doesNotMatch(read('dist/sitemap.xml')+read('dist/index.html'),/writing-studies/)
})

test('the homepage uses Blueprint and the library preserves both lettering styles',()=>{
  const {entries}=library('localhost')
  const home=read('dist/index.html')
  assert.match(home,/class="blueprint-screen"/)
  assert.match(home,/src="\/blueprint.js"/)
  assert.doesNotMatch(home,/class="tumbling/)
  assert.match(read('dist/components/examples/home-type.html'),/class="tumbling/)
  assert.equal(entries.find(e=>e.code==='P01 14C').example,'home-blueprint')
  const art=home.match(/id="blueprint-title"[^>]*>\s*<svg[^>]*>(.*?)<\/svg>/s)[1]
  assert.ok(read('dist/components/examples/writing-studies.html').includes(art))
})
