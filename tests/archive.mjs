import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync,existsSync} from 'node:fs'
import {origin} from '../src/seo.mjs'
import {covers} from '../scripts/cover-art.mjs'
import MarkdownIt from 'markdown-it'
const md=new MarkdownIt({html:false})
const read=path=>readFileSync(path,'utf8')
const json=name=>JSON.parse(read('content/'+name+'.json'))
const pages=readdirSync('dist',{recursive:true}).filter(s=>s.endsWith('index.html')&&s!=='todo/index.html')

test('Static portfolio pages use Capsule with the Kiln logo and tab icon',()=>{
  for(const path of pages){
    const html=read('dist/'+path)
    assert.match(html,/<header id="top" data-layout="b">/,path)
    assert.match(html,/<header[^>]*>\s*<a[^>]*><img[^>]*src="\/logos\/w\.webp"/,path)
    if(path!=='components/index.html')assert.match(html,/<a href="mailto:mark@diderichsen\.com"[^>]*aria-label="Get in touch"><span class="border-beam" aria-hidden="true">/,path)
    assert.match(html,/<link rel="icon"[^>]*href="\/kiln\.png"/,path)
  }
})

test('the main menu links directly to the same three pages across the portfolio',()=>{
  for(const path of pages){
    if(path.startsWith('components/'))continue
    const nav=read('dist/'+path).match(/<header[^>]*>[\s\S]*?<nav[^>]*>(.*?)<\/nav>/)?.[1]
    assert.ok(nav,path)
    const links=[...nav.matchAll(/<a href="([^"]+)">([^<]+)<\/a>/g)].map(([,href,label])=>[label,href])
    assert.deepEqual(links,[['Work','/projects/'],['Experience','/resume/'],['Writing','/blog/']],path)
  }
})

test('all pages opt into the shared navigation styles',()=>{
  for(const path of pages){
    assert.equal(read('dist/'+path).split('href="/transitions.css"').length,2,path)
  }
  assert.match(read('dist/transitions.css'),/prefers-reduced-motion:no-preference/)
})

test('source collections each have an index and unique local detail pages',()=>{
  for(const [section,file,count] of [['projects','projects',56],['blog','articles',222],['achievements','achievements',15],['career','chapters',9]]){
    const records=json(file)
    const index=read('dist/'+section+'/index.html')
    assert.ok(records.length>=count)
    assert.equal(new Set(records.map(r=>r.slug)).size,records.length)
    for(const entry of records){
      const path='/'+section+'/'+entry.slug+'/'
      assert.ok(index.includes('href="'+path+'"'),path)
      const html=read('dist'+path+'index.html')
      assert.ok(html.includes('<h1>'+md.utils.escapeHtml(entry.title)+'</h1>'),path)
      if(section==='blog'){
        const original=md.render(entry.content.replace(/^# [^\n]+\n+/,''))
        const plain=html.replace(/<pre>[\s\S]*?<\/pre>/g,block=>block
          .replace(/<span class="[^"]+">|<\/span>/g,'').replaceAll('&#x27;',"'"))
        assert.ok(plain.replace(/<h2 id="part-09A-\d+">/g,'<h2>').replaceAll('href="https://marktopper.com/','href="/').includes(original),path)
      }
      if(section==='projects'){
        const practice=entry.slug==='copenhagen-airport'?[]:entry.details
        for(const text of [...practice,...(entry.studio?.details||[]),...(entry.sections||[]).flatMap(s=>s.paragraphs)]){
          const expected=md.renderInline(text.replace('For the checkout example above','For a checkout issue'))
          const plain=s=>s.replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim()
          assert.ok(html.includes(expected)||plain(html).includes(plain(expected)),path+' '+text)
        }
      }
    }
  }
  assert.ok(read('dist/projects/index.html').includes(json('archive').slug))
  assert.doesNotMatch(read('dist/open-source/index.html'),/fistlab|fist\//i)
  for(const group of Object.values(json('packages')).flat()){
    for(const [pkg] of group.entries)assert.ok(read('dist/open-source/index.html').includes(pkg))
  }
})

test('new project domains appear once each and only link to available destinations',()=>{
  const directory=read('dist/projects/index.html')
  for(const domain of ['brawl.dots.to','avatar.dots.to','icons.dots.to','applicator.dev','ulties.com','ui.dots.to','checklist.dots.to','letterstack.app']){
    const slug=domain.replaceAll('.','-')
    assert.equal(directory.split('data-project="'+slug+'"').length,2,domain)
    const page=read('dist/projects/'+slug+'/index.html')
    assert.ok(page.includes('<h1>'+domain+'</h1>'))
    assert.ok(!page.includes('View the original project page'))
    if(domain==='applicator.dev'||domain==='letterstack.app')assert.ok(page.includes('In development'))
    const live=!['applicator.dev','brawl.dots.to'].includes(domain)
    assert.equal(page.includes('href="https://'+domain+'/'),live,domain)
  }
})

test('links, page anchors, assets and sitemap resolve throughout the build',()=>{
  const sitemap=read('dist/sitemap.xml')
  const problems=[]
  for(const filename of pages){
    const html=read('dist/'+filename)
    const listed=sitemap.includes('/'+filename.replace('index.html','')+'</loc>')
    if(filename==='components/index.html'||filename==='components/project-icons.html'){
      assert.equal(listed,false)
      assert.ok(html.includes('<meta name="robots" content="noindex">'))
    }else assert.ok(listed,filename)
    for(const [,value] of html.matchAll(/ (?:href|src|srcset)="([^"]+)"/g)){
      const u=new URL(value,'https://example.org/'+filename)
      if(u.origin!=='https://example.org')continue
      const target='dist'+u.pathname+(u.pathname.endsWith('/')?'index.html':'')
      if(!existsSync(target)||u.hash&&!read(target).includes('id="'+u.hash.slice(1)+'"'))problems.push([filename,value])
    }
  }
  assert.deepEqual(problems,[])
})

test('project galleries, samples and credits are present on their project pages',()=>{
  const examples=json('examples')
  assert.ok(Object.keys(examples).length>=27)
  for(const [slug,example] of Object.entries(examples)){
    const html=read('dist/projects/'+slug+'/index.html')
    if(slug==='getpatched')assert.doesNotMatch(html,/16 December 2026 snapshot/)
    else assert.ok(html.includes(md.utils.escapeHtml(example.heading)),slug)
    for(const [url] of [...example.images,...example.links]){
      assert.ok(html.includes('href="'+md.utils.escapeHtml(url)+'"'),slug+' '+url)
    }
  }
})

test('the flight time narrative is library-only while CPH keeps its technical details and milestones',()=>{
  const project=json('projects').find(p=>p.slug==='copenhagen-airport')
  const page=read('dist/projects/copenhagen-airport/index.html')
  const sample=read('dist/components/examples/airport-details.html')
  for(const text of [project.detailsHeading,project.context,...project.details]){
    const content=md.renderInline(text)
    assert.ok(!page.includes(content),text)
    assert.ok(sample.includes(content),text)
  }
  assert.match(sample,/class="brief-details"/)
  const disclosure=page.split('class="prose project-extras"')[1]
  assert.ok(!disclosure.includes(project.tech.join(' · ')))
  assert.match(disclosure,/<h2>Milestones<\/h2>/)
  assert.doesNotMatch(disclosure,/View the original project page/)
})

test('every project uses the complete case study, with airport-specific footage only on P03',()=>{
  const airport='projects/copenhagen-airport/index.html'
  assert.ok(pages.includes(airport))
  for(const path of pages){
    const html=read('dist/'+path)
    const withoutPlayer=/^projects\/(laravel-voyager|voyager-hooks|larapack-hooks|larapack-dd|larapack-mobiledetect|puzzible)\//.test(path)
    for(const token of ['href="/cph.css"','src="/cph.js"','class="cph-reel"']){
      assert.equal(html.includes(token),!(withoutPlayer&&token.includes('cph-reel'))&&/^projects\/[^/]+\/index\.html$/.test(path),path+' '+token)
    }
  }
  const disclosures={puzzible:'Illustrated screens',
    'letterstack-app':'sample data',eventcloud:'AI-generated profile photos',corescue:'AI-generated mockup',
    'sms-frl':'sample data',uptimemonitor:'sample data','laravel-voyager':'Voyager 1.8 documentation',
    'vulns-cc':'sample data',mathphp:'sample data',testparity:'sample data'
  }
  const codes=json('page-codes')
  for(const p of json('projects')){
    const path='/projects/'+p.slug+'/'
    const body=read('dist'+path+'index.html')
    assert.ok(body.includes('data-project-sections="'+codes[path]+'"'),path)
    const patched=p.slug==='getpatched'
    if(patched){
      assert.doesNotMatch(body,/id="(?:screens|screens-b|screens-c|journey|role|gates|articles)"|class="cph-tour"/)
      const data=JSON.parse(body.split('id="approval-data">')[1].split('</script>')[0])
      assert.deepEqual(data.list.filter(i=>i.id&&!i.added).map(i=>i.key),['07A','22A','24A','26A','15A','23A','25A','09E','36C','29A'])
      assert.deepEqual(data.list.filter(i=>!i.id||i.added).map(i=>i.key),['09R','09N'])
      assert.match(body,/href="#releases"/)
      const example=read('dist/components/examples/case-getpatched.html')
      for(const id of ['screens','screens-b','screens-c','journey','role','gates'])assert.ok(example.includes('id="'+id+'"'))
    }
    let last=-1
    const order=patched?['heading','releases','feed','terminal','systems','distribution','coverage','reading','reading-e']:
      p.slug==='copenhagen-airport'?['heading','role','screens','systems','reading','reading-e']:
      ['heading','role','screens','screens-b','screens-c','systems','reading','reading-e','articles']
    if(p.slug!=='copenhagen-airport')assert.doesNotMatch(body,/id="journey"|href="#journey"|review-11B/,path)
    const removed={
      shipper:['screens','screens-b','screens-c'],
      outcall:['screens','screens-b','screens-c'],
      puzzible:['screens-b','screens-c','articles']
    }[p.slug]||[]
    for(const id of removed)assert.ok(!body.includes('id="'+id+'"'),path+id)
    for(const id of order.filter(id=>!removed.includes(id))){
      const token='id="'+id+'"'
      assert.equal(body.split(token).length,2,path+id)
      assert.ok(body.indexOf(token)>last,path+id)
      last=body.indexOf(token)
    }
    assert.match(body,/class="story-review"/,path)
    const captures=(body.match(/class="capture"/g)||[]).length
    const gallerySizes={'laravel-voyager':4,'ai-mastery':4,sorgen:3,meal4u:3,'sms-frl':3,uptimemonitor:4,hackeros:3}
    assert.equal(captures,patched||removed.includes('screens')?0:['copenhagen-airport','puzzible'].includes(p.slug)?5:10+(gallerySizes[p.slug]||5),path)
    assert.equal(body.match(/class="file-note"/g)?.length,4,path)
    assert.doesNotMatch(body,/class="brief-details"|Technical details &amp; milestones|href="#technical"/,path)
    assert.ok(body.includes(md.utils.escapeHtml(p.role)),path)
    if(disclosures[p.slug]){
      const credits=[...body.matchAll(/class="(?:story|film)-credit">([^<]+)/g)]
      assert.equal(credits.length,p.slug==='puzzible'?2:body.includes('class="film-credit"')?5:4,path)
      assert.ok(credits.every(match=>match[1].includes(disclosures[p.slug])),path)
    }
    if(['hackeros','shipper','sir','avatar-dots-to','eupry-compliance-platform','hackertxt','hack-it'].includes(p.slug)){
      assert.match(body,/<video src="\/films\/.+?\.mp4" preload="none"/)
      assert.match(body,/src="\/recording-film.js"/)
    }
    if(p.slug==='puzzible')assert.ok(body.includes('data-original-film href="'+p.video.url+'"'))
    if(['laravel-voyager','voyager-hooks','larapack-hooks','larapack-dd','larapack-mobiledetect'].includes(p.slug))assert.doesNotMatch(body,/class="watch"/)
    assert.equal(body.includes('data-patch-film'),p.slug==='getpatched')
    assert.equal(body.includes('src="/getpatched-film.js"'),p.slug==='getpatched')
    if(p.slug==='copenhagen-airport')continue
    if(p.tech?.length){
      const line='<p class="meta">'+md.utils.escapeHtml(p.tech.join(' · '))+'</p>'
      assert.ok(!body.includes(line),path)
    }
    assert.doesNotMatch(body,/\/showcase\/cph\/|SK1585|CPH Airport product film|Behind the departures board|Example flight from the app|data-cph-bg=/,path)
    if(!patched)assert.ok(body.includes('src="/panoramas/'+p.slug+'.webp"'),path)
    assert.ok(!body.includes('undefined'),path)
  }
  const html=read('dist/'+airport)
  assert.doesNotMatch(html,/class="reel-hero"|id="film"/)
  assert.match(html,/<dialog class="cph-reel"[^>]*>[\s\S]*class="reel-player"/)
  assert.equal(html.match(/class="capture"/g)?.length,5)
  assert.doesNotMatch(html,/id="(?:screens-b|screens-c|journey|articles)"/)
  const data=JSON.parse(html.split('id="approval-data">')[1].split('</script>')[0])
  assert.deepEqual(data.list.filter(i=>i.id&&!i.added).map(i=>i.key),['07A','12D','13A','15A','09E','36C'])
  for(const id of ['screens','reading','reading-e']){
    assert.equal(html.split('id="'+id+'"').length,2,id)
  }
  assert.ok(html.includes('Backend &amp; Infrastructure Engineer · Novasa Interactive'))
})

test('Experience and résumé link to role pages with the correct projects and return paths',()=>{
  const home=read('dist/index.html').split('<section id="experience"')[1].split('</section>')[0]
  const resume=read('dist/resume/index.html')
  const jobs=json('employment')
  const expected={
    eupry:['eupry-compliance-platform'],
    scayle:['scayle-commerce-engine'],
    novasa:['copenhagen-airport','rema-1000-med-vigo-online-shop']
  }
  assert.equal(home.match(/class="job-link"/g).length,jobs.length)
  for(const job of jobs){
    const path='/resume/'+job.slug+'/'
    const href='href="'+path+'"'
    const role=read('dist'+path+'index.html')
    const row=home.split(href)[1].split('</a>')[0]
    assert.ok(row.includes('<h3>'+md.utils.escapeHtml(job.title)+'</h3>'))
    assert.ok(resume.includes(href)&&resume.includes('id="'+job.slug+'"'))
    assert.ok(role.includes('<h1>'+md.utils.escapeHtml(job.title)+'</h1>'))
    assert.ok(role.includes(job.position+' · '+job.start+' – '+job.end))
    assert.ok(role.includes('href="/#experience"'))
    assert.ok(role.includes('href="/career/'+job.chapter+'/"'))
    assert.ok(role.includes('href="/resume/#'+job.slug+'"'))
    assert.deepEqual([...role.matchAll(/class="entry role-project" href="\/projects\/([^/]+)\/"/g)].map(m=>m[1]),expected[job.slug])
  }
})

test('every project and achievement has distinct cover art in the archive, library and share card',()=>{
  const gallery=read('dist/components/examples/archive-covers.html')
  const sources=new Set(),images=new Set()
  const codes=json('cover-codes')
  assert.equal(new Set(Object.values(codes)).size,Object.keys(codes).length)
  for(const [section,file] of [['projects','projects'],['achievements','achievements']]){
    const index=read('dist/'+section+'/index.html')
    for(const {slug} of json(file)){
      const url='/panoramas/'+slug+'.webp'
      assert.match(codes[slug],section==='projects'?/^PR\d{2,}$/:/^AC\d{2,}$/)
      const sample=gallery.split('href="'+url+'"')[1].split('</a>')[0]
      assert.ok(sample.includes('>'+codes[slug]+'</span>'),slug)
      const detail=read('dist/'+section+'/'+slug+'/index.html')
      assert.ok(covers[slug]&&!sources.has(covers[slug]),slug)
      sources.add(covers[slug])
      const data=readFileSync('dist'+url).toString('base64')
      assert.ok(!images.has(data),slug)
      images.add(data)
      for(const doc of [index,gallery])assert.ok(doc.includes('src="'+url+'"'),slug)
      const artwork=slug==='copenhagen-airport'?'/showcase/cph/backgrounds/08.webp':url
      if(slug!=='getpatched')assert.ok(detail.includes('src="'+artwork+'"'),slug)
      assert.ok(detail.includes('property="og:image" content="'+origin+url+'"'),slug)
    }
  }
})

test('each project has a numbered review and a distinct related project',()=>{
  const plans=json('project-review')
  const projects=json('projects')
  assert.equal(Object.keys(plans).length,projects.length)
  for(const {slug} of projects){
    const [,title,other,why]=plans[slug]
    assert.ok(title&&why&&other!==slug&&plans[other],slug)
    const page=read('dist/projects/'+slug+'/index.html')
    const template=page.split('<template id="project-plan"')[1].split('</main>')[0]
    if(slug==='copenhagen-airport'){
      assert.ok(template.includes('data-after="reading" data-number="29A"'))
    }
    assert.ok(template.includes('href="/projects/'+other+'/"'),slug)
    if(slug==='getpatched'){
      assert.ok(template.includes('id="companion"'))
      assert.ok(!template.includes('data-number="29A"'))
    }else assert.ok(template.includes('data-number="29A"'),slug)
    assert.doesNotMatch(template,/undefined|<div class="still-grid"><\/div>/)
    for(const [,after] of template.matchAll(/data-after="([^"]+)"/g))assert.ok(page.includes('id="'+after+'"'),slug)
  }
})

test('AI Mastery links all four ebook covers and requires their review in Resources',()=>{
  const html=read('dist/projects/ai-mastery/index.html')
  const shelf=html.split('class="prose project-extras"')[1].split('<h2>Pick a field guide</h2>')[1].split('</div>')[0]
  const guides=json('examples')['ai-mastery']
  const page=JSON.parse(html.split('id="approval-data">')[1].split('</script>')[0])
  const media=page.list.find(item=>item.key==='09R').media
  assert.equal(shelf.match(/<img /g).length,4)
  for(const [file,title] of guides.images){
    const [url]=guides.links.find(([,label])=>label.startsWith(title+' · '))
    const card=shelf.split('<a href="'+url+'">')[1].split('</a>')[0]
    assert.ok(card.includes('src="'+file+'"')&&card.includes(title),title)
    assert.ok(media.includes(file),file)
  }
})

test('each project has a single plain stack section and no sticker assets',()=>{
  const queue=JSON.parse(read('dist/todo/index.json'))
  for(const p of json('projects')){
    const page=queue.find(row=>row.path==='/projects/'+p.slug+'/')
    assert.deepEqual(page.list.filter(item=>item.id==='stack').map(item=>item.key),['36C'])
    const html=read('dist'+page.path+'index.html')
    assert.doesNotMatch(html,/stack-board|stack-peel|stack-logos|\/stack\.(css|js)/)
    const rendered=html.replace(/<template\b[\s\S]*?<\/template>/g,'')
    const stackAt=rendered.indexOf('id="stack"')
    assert.ok(rendered.indexOf('id="reading-e"')>=0&&rendered.indexOf('id="reading-e"')<stackAt,p.slug)
    for(const ref of ['class="prose project-extras"','id="articles"','id="companion"']){
      if(rendered.includes(ref))assert.ok(rendered.indexOf(ref)>stackAt,p.slug)
    }
    const sections=[...html.matchAll(/<section id="stack"[^>]*><p>([^<]+)<\/p><\/section>/g)]
    assert.equal(sections.length,1,p.slug)
    if(p.tech?.length)assert.equal(sections[0][1],md.utils.escapeHtml(p.tech.join(' · ')),p.slug)
    if(p.slug==='dots-to')assert.match(sections[0][0],/data-stack="unconfirmed"/)
    assert.equal(page.checks.some(c=>c.key==='stack-details'),sections[0][0].includes('data-stack="unconfirmed"'))
  }
})

test('package counts, download snapshot and local article archive stay consistent',()=>{
  const packages=json('packages')
  const count=Object.values(packages).flatMap(groups=>groups.flatMap(g=>g.entries)).length
  assert.ok(read('dist/open-source/index.html').includes(count+' PHP and JavaScript packages'))
  const snapshot=json('packagist-2026-12-27')
  assert.equal(Object.keys(snapshot.downloads).length,26)
  assert.equal(Object.values(snapshot.downloads).reduce((a,b)=>a+b,0),snapshot.total)
  assert.ok(read('dist/achievements/packagist-9-5-million/index.html').includes(snapshot.total.toLocaleString('en-US')))
  for(const post of json('articles'))assert.doesNotMatch(post.content,/Original Webman article|Editor’s note\. This retrospective edition/)
  assert.match(read('dist/blog/gta-5-secrets/index.html'),/src="\/showcase\/gta-5-secrets.png"/)
})

test('all published and library code blocks include static syntax highlighting',()=>{
  let count=0
  for(const file of readdirSync('dist',{recursive:true}).filter(name=>name.endsWith('.html'))){
    const html=read('dist/'+file)
    for(const [block] of html.matchAll(/<pre\b[^>]*>[\s\S]*?<\/pre>/g)){
      assert.match(block,/class="hljs-/,file)
      count++
    }
  }
  assert.ok(count>0)
  const article=read('dist/blog/make-custom-404-page-in-geekshop/index.html')
  assert.match(article,/<span class="hljs-title class_">Route<\/span>::/)
})
