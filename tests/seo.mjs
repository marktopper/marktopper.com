import test from 'node:test'
import assert from 'node:assert/strict'
import {existsSync,readFileSync} from 'node:fs'
import MarkdownIt from 'markdown-it'
import {metadata,origin} from '../src/seo.mjs'

const read=file=>readFileSync(file,'utf8')
const esc=new MarkdownIt().utils.escapeHtml
const pages=JSON.parse(read('dist/pages.json'))
const urls=new Set(pages.map(([path])=>origin+path))
const articles=JSON.parse(read('content/articles.json'))
const schema=html=>JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/)[1])
const load=path=>read('dist'+path+'index.html')

test('crawl instructions, RSS and sitemap agree on public routes',()=>{
  const sitemap=[...read('dist/sitemap.xml').matchAll(/<loc>(.*?)<\/loc>/g)].map(m=>m[1])
  assert.equal(sitemap.length,pages.length)
  assert.deepEqual(new Set(sitemap),urls)
  assert.match(read('dist/robots.txt'),/^User-agent: \*\nAllow: \//)
  assert.ok(read('dist/robots.txt').includes('Sitemap: '+origin+'/sitemap.xml'))
  assert.ok(!existsSync('dist/flight'))
  assert.ok(!urls.has(origin+'/flight/'))
  const links=[...read('dist/feed.xml').matchAll(/<link>(.*?)<\/link>/g)]
  assert.ok(links.length>1)
  for(const [,url] of links)assert.ok(urls.has(url),url)
})

test('old ride links redirect once to the career index and corresponding chapters',()=>{
  const {routes}=JSON.parse(read('vercel.json'))
  const redirect=path=>{
    const route=routes.find(rule=>new RegExp('^'+rule.src).test(path))
    if(!route)return
    assert.equal(route.status,308,path)
    return path.replace(new RegExp('^'+route.src),route.headers.Location)
  }
  assert.ok(!existsSync('dist/ride'))
  const codes=new Map(pages.map(([path,,code])=>[path,code]))
  assert.ok(!pages.some(([path])=>path.startsWith('/ride/')))
  for(const [i,slug] of ['','beginning','open-source','leading-teams','building-for-denmark',
    'international-commerce','cybersecurity','developer-tools','2027-workshop','eupry-office'].entries()){
    const suffix=slug?'/'+slug:''
    const path='/career'+suffix+'/'
    assert.equal(codes.get(path),i?'P'+(296+i):'P10')
    assert.ok(urls.has(origin+path))
    assert.ok(existsSync('dist'+path+'index.html'))
    assert.equal(redirect(path),undefined)
    for(const tail of ['','/','/index.html'])assert.equal(redirect('/ride'+suffix+tail),path)
  }
  assert.ok(!existsSync('dist/career/working-with-teams'))
  for(const root of ['career','ride'])for(const tail of ['','/','/index.html']){
    assert.equal(redirect('/'+root+'/working-with-teams'+tail),'/career/leading-teams/')
  }
  assert.equal(redirect('/ride/nested/chapter/'),'/career/nested/chapter/')
  for(const path of ['/rider/','/ride-along/','/blog/interactive-bicycle-ride/'])assert.equal(redirect(path),undefined)
})

test('all public pages ship distinct search snippets, canonical links and working preview assets',()=>{
  const titles=new Set(),descriptions=new Set()
  for(const [path,label] of pages){
    const html=load(path)
    const head=html.split('</head>')[0]
    const page=schema(head)
    const url=origin+path
    assert.doesNotMatch(head,/noindex|@metadata/i,path)
    assert.equal(html.match(/<h1\b/g)?.length,1,path)
    assert.equal(head.match(/rel="canonical"/g)?.length,1,path)
    assert.ok(head.includes(`<link rel="canonical" href="${url}">`),path)
    assert.equal(page.url,url)
    assert.equal(page.isPartOf.url,origin+'/')
    const title=head.match(/<title>(.+?)<\/title>/)?.[1]
    assert.ok(title&&!titles.has(title),path)
    titles.add(title)
    const {description}=page
    assert.ok(description.trim()&&description!==label&&!descriptions.has(description),path)
    descriptions.add(description)
    assert.ok(head.includes(`<meta name="description" content="${esc(description)}">`),path)
    for(const [key,value] of Object.entries({url,title:page.name,description})){
      assert.ok(head.includes(`<meta property="og:${key}" content="${esc(value)}">`),path)
    }
    const image=new URL(head.match(/property="og:image" content="([^"]+)"/)[1])
    assert.equal(image.origin,origin)
    assert.ok(existsSync('dist'+image.pathname),path)
    if(path==='/')continue
    const trail=page.breadcrumb.itemListElement
    assert.equal(trail.at(-1).item,url)
    for(const [i,crumb] of trail.entries()){
      assert.equal(crumb.position,i+1)
      assert.ok(urls.has(crumb.item),crumb.item)
    }
  }
})

test('article markup matches the public profile and visible publication details',()=>{
  const profile=schema(load('/'))
  const author=profile.mainEntity
  assert.equal(profile['@type'],'ProfilePage')
  assert.equal(author['@type'],'Person')
  assert.ok(existsSync('dist'+new URL(author.image).pathname))
  for(const article of articles){
    const html=load('/blog/'+article.slug+'/')
    const page=schema(html)
    const post=page.mainEntity
    assert.equal(post['@type'],'BlogPosting')
    assert.equal(post.headline,article.title)
    assert.equal(post.author['@id'],author['@id'])
    assert.equal(post.datePublished,article.date)
    assert.equal(post.mainEntityOfPage['@id'],page['@id'])
    assert.ok(html.includes(`<time datetime="${article.date}">`))
    assert.ok(html.includes('>'+author.name+'</a>'))
  }
})

test('titles and excerpts cannot break out of HTML attributes or JSON-LD',()=>{
  const title='A literal </script><b> & "quotes"'
  const head=metadata('/blog/example/',{title,record:{date:'2026-01-01',content:title}})
  assert.equal(head.match(/<\/script>/g).length,1)
  assert.equal(schema(head).mainEntity.headline,title)
  assert.ok(head.includes(`<meta name="description" content="${esc(title)}">`))
})
