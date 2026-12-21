import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
const html=readFileSync('dist/index.html','utf8')
test('internal links and static assets resolve',()=>{
  const ids=[...html.matchAll(/ id="([^"]+)"/g)].map(m=>m[1])
  assert.equal(new Set(ids).size,ids.length)
  for(const [,url] of html.matchAll(/(?:href|src)="([^"]+)"/g)){
    if(url.startsWith('#')) assert.ok(ids.includes(url.slice(1)),url)
    else if(url.startsWith('/'))assert.ok(statSync('dist'+url).size>0)
    else assert.match(url,/^(https:\/\/|mailto:)/)
  }
})
test('content and projects work without script rendering',()=>{
  for(const term of ['Mark Topper Diderichsen','Senior Software Developer','Outcall','SCAYLE','Novasa','mailto:'])assert.ok(html.includes(term),term)
  const about=html.split('<section id="about"')[1].split('</section>')[0]
  assert.match(about,/These days I work across stacks/)
  assert.doesNotMatch(html,/id="approach"|>Engineering note</i)
  assert.doesNotMatch(html,/@(roles|arrow|projects)|10x engineer|placeholder/i)
})
test('the alternate heroes remain independent library examples',()=>{
  const read=file=>readFileSync('dist/'+file,'utf8')
  const sample=read('components/examples/home-portrait-hero.html')
  const intro=page=>page.split('<div id="intro"')[1].split('</main>')[0].split('<section id="about"')[0]
  const card=read('components/examples/home-motion-hero.html')
  const open=read('components/examples/home-open-hero.html')
  assert.match(card,/id="intro" data-layout="h" class="motion-hero"/)
  assert.match(card,/class="shore"/)
  assert.match(open,/id="intro" data-layout="i" class="motion-hero open-hero"/)
  assert.match(open,/Software engineer <span>\/ Denmark<\/span>/)
  const merged=read('components/examples/home-profile-hero.html')
  assert.match(merged,/id="intro" data-layout="j" class="motion-hero open-hero profile-hero"/)
  const stack=read('components/examples/home-stack-hero.html')
  for(const page of [stack]){
    assert.match(page,/id="intro" data-layout="k" class="motion-hero open-hero profile-hero stack-hero"/)
    for(const tech of ['PHP','Laravel','MySQL','Redis','TypeScript','React','Docker','Vite','AWS','Stripe','Nginx','Composer'])assert.ok(page.includes('<title>'+tech+'</title>'))
  }
  for(const page of [stack,merged]){
    assert.doesNotMatch(page,/class="shore"|id="about"|>About me</)
    assert.equal(page.match(/Senior Software Developer at Eupry · Denmark/g)?.length,1)
    assert.equal(page.match(/These days I work across stacks/g)?.length,1)
    assert.match(page,/class="orbit-photo"><img src="\/work\/mark-topper-avatar.jpg"/)
    assert.match(page,/>View résumé /)
    assert.match(page,/aria-label="Mark Topper Diderichsen">Mark Topper/)
    assert.equal(page.match(/<svg viewBox="0 0 100 100" style="left:/g)?.length,12)
    assert.doesNotMatch(page,/portrait-hero|mark-at-work|Copenhagen by bike|Take the ride/)
  }
  for(const page of [card,open])assert.doesNotMatch(page,/id="about"|id="journey"/)
  assert.doesNotMatch(html,/id="journey"|journey\.(css|js)/)
  assert.doesNotMatch(html,/motion-hero|portrait-hero|mark-at-work/)
  assert.match(intro(sample),/mark-at-work.webp/)
  assert.doesNotMatch(sample,/id="about"|id="journey"/)
})

test('the Explorer and icon review share one catalog',()=>{
  const icons=JSON.parse(readFileSync('content/project-icons.json'))
  const projects=JSON.parse(readFileSync('content/projects.json'))
  const review=readFileSync('dist/components/project-icons.html','utf8')
  assert.match(review,/portfolioReview.showLibrary/)
  assert.match(review,/name="robots" content="noindex"/)
  assert.deepEqual([...new Set(Object.entries(icons).map(([id,item])=>item.project??id))].sort(),projects.map(p=>p.slug).sort())
  const field=html.split('data-icons="')[1].split('"')[0].split(' ')
  assert.equal(new Set(field).size,field.length)
  assert.equal(field.filter(path=>path.includes('larapack')).length,1)
  for(const [slug,item] of Object.entries(icons)){
    const path='/project-icons/'+(item.icon??slug)+'.'+(item.format??'webp')
    assert.ok(statSync('dist'+path).size>0)
    assert.equal(field.includes(path),item.included)
    assert.equal(html.split('<section id="explore"')[1].split('</section>')[0].includes('src="'+path+'"'),!!item.highlight)
    assert.ok(review.includes('src="'+path+'"'))
  }
  assert.throws(()=>statSync('dist/hero-test'),{code:'ENOENT'})
  for(const file of ['sitemap.xml','pages.json','feed.xml'])assert.doesNotMatch(readFileSync('dist/'+file,'utf8'),/hero-test|project-icons.html/)
})

test('motion respects visitor preferences',()=>{
  for(const file of ['style.css','studio.svg'])assert.match(readFileSync('dist/'+file,'utf8'),/prefers-reduced-motion:no-preference/)
})
test('the mixer and both Studio palettes are in the build',()=>{
  assert.match(html,/id="mixer"/)
  for(const id of ['intro','about','work','experience','writing','contact']){
    assert.ok(html.includes('id="'+id+'"'))
  }
  for(const name of ['studio','studio-night']){
    assert.doesNotMatch(readFileSync('dist/'+name+'-still.svg','utf8'),/animation|keyframes/)
  }
  assert.match(html,/<h1>Mark Topper <br>Diderichsen/)
  assert.match(html,/id="intro" data-layout="f"/)
  assert.doesNotMatch(html,/@(moon|controls|portrait|sliders)/)
})

test('page codes stay unique across menu groups and project additions',()=>{
  const directory=JSON.parse(readFileSync('dist/pages.json','utf8'))
  const codes=new Map(directory.map(([path,,code])=>[path,code]))
  assert.equal(new Set(['P02',...codes.values()]).size,codes.size+1)
  for(const code of codes.values())assert.match(code,/^P[0-9]{2,}$/)
  assert.ok(!codes.has('/blog/interactive-bicycle-ride/'))
  assert.ok(![...codes.values()].includes('P59'))
  assert.equal(codes.get('/blog/codex-vaultwarden-local-credential-approvals/'),'P60')
  assert.equal(codes.get('/resume/novasa/'),'P308')
  assert.equal(codes.get('/projects/brawl-dots-to/'),'P309')
  assert.equal(codes.get('/projects/checklist-dots-to/'),'P315')
  assert.equal(codes.get('/projects/letterstack-app/'),'P316')
})

test('every page is selectable and has one shared mixer',()=>{
  const directory=JSON.parse(readFileSync('dist/pages.json','utf8'))
  assert.ok(directory.length>=304)
  assert.equal(new Set(directory.map(([path])=>path)).size,directory.length)
  for(const [path,title,code] of directory){
    const page=readFileSync('dist'+path+'index.html','utf8')
    assert.ok(title)
    assert.equal(page.match(/<footer\b/g)?.length,1,path)
    assert.ok(page.includes('<footer id="directory" data-layout="f">'),path)
    assert.equal(page.match(/Back to top ↑/g)?.length,1,path)
    assert.ok(page.includes('href="/footer.css"'),path)
    if(/^P(0[5-9]|1[01])$/.test(code)||['blog','achievements','career','resume'].includes(path.split('/')[1])){
      assert.ok(page.includes(`data-classic="${code}" data-heading="a" data-layout="a"`),path)
    }else assert.doesNotMatch(page,/data-classic=/,path)
    for(const id of ['mixer','sections','pages']){
      assert.equal(page.split('id="'+id+'"').length,2,path+' '+id)
    }
    assert.ok(page.includes('src="/motion.js"'))
  }
})

test('About defaults to the local profile and contact lists all original profiles',()=>{
  assert.match(html,/<section id="about" data-layout="e">/)
  assert.match(html,/<div class="profile"><span class="portrait"><img src="\/work\/mark-topper-avatar.jpg"/)
  const contact=html.split('<section id="contact"')[1].split('</section>')[0]
  for(const path of ['github.com/marktopper','dk.linkedin.com/in/mark-topper-diderichsen-00754070','www.toptal.com/developers/resume/mark-topper-diderichsen','x.com/marktopper']){
    assert.ok(contact.includes('href="https://'+path+'"'),path)
  }
})

test('the standalone Journey library example offers both the animated journey and text chapters without scripts',()=>{
  const journey=readFileSync('dist/components/examples/home-journey.html','utf8').split('<section id="journey"')[1].split('</section>')[0]
  assert.doesNotMatch(readFileSync('dist/career/index.html','utf8'),/journey\.(css|js)/)
  assert.match(journey,/aria-label="Code in motion\."/)
  assert.match(journey,/href="https:\/\/journey-marktopper-com\.vercel\.app\/"/)
  assert.match(journey,/href="\/career\/"/)
  assert.equal((journey.match(/class="kinetic-word"/g)||[]).length,1)
})

test('the project explorer follows Selected Work and the writing intro precedes Writing',()=>{
  const ids=[...html.matchAll(/<section id="([^"]+)"/g)].map(m=>m[1])
  assert.deepEqual(ids,['about','source','work','explore','experience','type','writing','contact'])
  assert.doesNotMatch(html,/id="apps"|src="\/apps\.js"/)
  assert.doesNotMatch(html,/paper-plane|fly\.js|flyers\.css|id="fly(ers)?"/)
})

test('Open source is readable without scripts and all badges point to the public projects',()=>{
  const section=html.split('<section id="source"')[1].split('</section>')[0]
  assert.ok(html.indexOf('id="source"')<html.indexOf('id="work"'))
  assert.match(section,/open source/)
  assert.match(section,/2012/)
  const slugs=['laravel-voyager','larapack-hooks','mathphp','letterstack-app','getpatched','outcall','sir','testparity']
  assert.deepEqual([...section.matchAll(/href="([^"]+)"/g)].map(m=>m[1]),slugs.map(slug=>'/projects/'+slug+'/'))
  for(const slug of slugs)assert.ok(statSync('dist/projects/'+slug+'/index.html').size>0)
  assert.equal(section.match(/<img src="\/project-icons\//g).length,8)
  assert.doesNotMatch(readFileSync('dist/projects/index.html','utf8'),/\/(source\.(css|js)|valley.svg)/)
  assert.match(readFileSync('dist/source.css','utf8'),/prefers-reduced-motion:no-preference/)
})

test('the app gallery keeps original images, captions and project links together',()=>{
  const gallery=readFileSync('dist/components/examples/home-apps.html','utf8')
  const section=gallery.split('<section id="apps"')[1].split('</section>')[0]
  for(const name of ['AutoAgents','AutoSkills'])assert.ok(section.includes(name))
  const examples=JSON.parse(readFileSync('content/examples.json','utf8'))
  const images=new Set()
  for(const [,view] of section.matchAll(/<figure hidden>(.*?)<\/figure>/gs)){
    const [,slug]=view.match(/href="\/projects\/([^/]+)\//)
    const [,src,alt]=view.match(/src="([^"]+)" alt="([^"]+)"/)
    assert.ok(examples[slug].images.some(([file,caption])=>file===src&&alt===caption))
    assert.ok(view.includes('href="'+src+'"'))
    assert.ok(statSync('dist/projects/'+slug+'/index.html').size>0)
    images.add(src)
  }
  assert.equal(images.size,12)
  assert.equal((section.match(/class="desktop-image"/g)||[]).length,3)
  assert.equal((section.match(/data-shot="/g)||[]).length,9)
  for(const [i,slug] of ['outcall','autoagents','autoskills'].entries()){
    const desktop=section.split('class="device desktop"')[i+1].split('</button>')[0]
    assert.ok(desktop.includes('data-shot="'+(images.size+i)+'"'))
    assert.ok(desktop.includes('src="/previews/'+slug+'.webp"'))
  }
  assert.doesNotMatch(readFileSync('dist/projects/index.html','utf8'),/\/apps\.(css|js)/)
})

test('Lettering and Explorer provide real links before scripts run',()=>{
  const section=id=>html.split('<section id="'+id+'"')[1].split('</section>')[0]
  assert.match(section('type'),/href="\/blog\/">Read all 222 posts/)
  assert.match(section('type'),/aria-label="I write about software, from PHP to AI\."/)
  const projects=JSON.parse(readFileSync('content/projects.json','utf8'))
  const targets=[...section('explore').matchAll(/href="\/projects\/([^/]+)\/" aria-label="([^"]+)"/g)]
  assert.deepEqual(targets.map(m=>m[2]),['Copenhagen Airport','REMA 1000 with Vigo','ABOUT YOU','Laravel Voyager','Eupry','Meal4U','SCAYLE'])
  for(const [,slug,title] of targets)assert.ok(projects.find(p=>p.slug===slug).title.includes(title))
  assert.ok(section('explore').includes(`href="/projects/" class="explore-all">All ${projects.length} projects`))
  assert.doesNotMatch(readFileSync('dist/blog/index.html','utf8'),/\/features\.(css|js)/)
})

test('selected work cards use local media and link to project pages',()=>{
  const gallery=html.split('<div class="work-previews">')[1].split('</div>')[0]
  const slugs=[...gallery.matchAll(/href="\/projects\/([^/]+)\/"/g)].map(m=>m[1])
  const expected=[
    'outcall','copenhagen-airport','rema-1000-med-vigo-online-shop',
    'shipper','sir','getpatched'
  ]
  assert.deepEqual([...gallery.matchAll(/data-project="([^"]+)"/g)].map(m=>m[1]),expected)
  assert.deepEqual(slugs,expected)
  assert.ok(readFileSync('dist/projects/brawl-dots-to/index.html','utf8').includes('href="https://github.com/marktopper/brawl.dots.to"'))
  assert.ok(readFileSync('dist/components/examples/home-work.html','utf8').includes(gallery))
  for(const slug of slugs)assert.ok(statSync('dist/projects/'+slug+'/index.html').size>0)
  const screenshots=[...gallery.matchAll(/src="([^"]+)"/g)]
  assert.equal(screenshots.length,11)
  for(const [,path] of screenshots)assert.ok(statSync('dist'+path).size>0)
  const directory=readFileSync('dist/projects/index.html','utf8')
  assert.match(directory,/data-project-list/)
  for(const slug of ['laravel-voyager','brawl-dots-to','mathphp','dots-to','hackeros','vulns-cc','testparity']){
    assert.ok(directory.includes('href="/projects/'+slug+'/"'),slug)
  }
  const icons=JSON.parse(readFileSync('content/project-icons.json'))
  for(const source of [gallery,directory]){
    const cards=source.split('data-project="').slice(1)
    assert.equal(cards.length,source===gallery?expected.length:JSON.parse(readFileSync('content/projects.json')).length)
    for(const card of cards){
      const slug=card.split('"')[0]
      const item=icons[slug]
      const file=(item.icon??slug)+'.'+(item.format??'webp')
      assert.ok(card.split('</a>')[0].includes('url(/project-icons/'+file+')'),slug)
    }
  }
  const samples=readFileSync('dist/components/examples/archive-projects.html','utf8')
  for(const slug of ['autoagents','autoskills']){
    assert.ok(directory.includes('href="/projects/'+slug+'/"'))
    assert.ok(directory.includes('src="/previews/'+slug+'.webp"'))
    assert.ok(samples.includes('src="/previews/'+slug+'.webp"'))
  }
  assert.match(directory,/src="\/previews.js"/)
  assert.doesNotMatch(readFileSync('dist/blog/index.html','utf8'),/\/previews\.(css|js)/)
})

test('Sir presents AgenticOS and identifies the proposed interface',()=>{
  const page=readFileSync('dist/projects/sir/index.html','utf8')
  assert.match(page,/<h1>Sir AgenticOS<\/h1>/)
  assert.match(page,/018-agentic-operating-system/)
  assert.match(page,/The AgenticOS dashboard is a concept/)
  assert.doesNotMatch(page,/sir-sh\/cli|command-line runner|local workflows/i)
  assert.match(html,/Sir AgenticOS/)
})
