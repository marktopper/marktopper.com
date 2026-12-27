import test from 'node:test'
import assert from 'node:assert/strict'
import {parseFragment} from 'parse5'
import {runInNewContext} from 'node:vm'
import {readFileSync} from 'node:fs'
import {sections} from '../src/approvals.mjs'

test('article decisions follow moved content without transferring to a replacement',()=>{
  const values=new Map()
  const state=runInNewContext(readFileSync('public/approval-state.js','utf8')+';approvalState',{
    location:{hostname:'localhost'},localStorage:{getItem:key=>values.get(key),setItem:(k,v)=>values.set(k,v)}
  })
  const page={path:'/blog/sample/',code:'P999'}
  function groups(names){
    const body=names.map(name=>'<h2>'+name+'</h2><p>Body</p>').join('')
    const main=parseFragment('<main><article class="reader"><div class="mono">Date</div><h1>Article</h1><div class="prose">'+body+'</div></article></main>').childNodes[0]
    return sections(main,page.path,new Map([[page.path,[]]]),[['/blog/','Blog']]).list.filter(s=>s.identity)
  }
  const [a,b]=groups(['First','Second'])
  assert.ok(state.save(page,a,'remove'))
  assert.ok(state.save(page,b,'keep'))
  const reordered=groups(['New','Second','First'])
  assert.deepEqual(reordered.map(item=>state.read(page,item)),['','keep','remove'])
})

test('all local content images and picture sources have approval records',()=>{
  const pages=JSON.parse(readFileSync('dist/pages.json','utf8'))
  for(const [path] of pages){
    const html=readFileSync('dist'+path+'index.html','utf8')
    const page=JSON.parse(html.split('id="approval-data">')[1].split('</script>')[0])
    const main=html.split('<main')[1].split('</main>')[0]
    for(const [,source] of main.matchAll(/<(?:img|source) [^>]*?src(?:set)?="(\/[^"]+)"/g)){
      for(const file of source.split(',')){
        const url=file.trim().split(/\s/)[0]
        if(url.startsWith('/film-stills/')){
          assert.ok(page.assets.some(a=>a.kind==='film'))
          assert.ok(JSON.parse(readFileSync('content/film-stills.json')).includes(path.split('/')[2]))
          continue
        }
        assert.ok(page.assets.some(asset=>asset.url===url),path+' '+url)
      }
    }
  }
})

test('content gaps block completion until explicitly approved and reopen independently',()=>{
  const values=new Map()
  const state=runInNewContext(readFileSync('public/approval-state.js','utf8')+';approvalState',{
    location:{hostname:'localhost'},localStorage:{getItem:key=>values.get(key),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
  })
  const html=readFileSync('dist/projects/applicator-dev/index.html','utf8')
  const page=JSON.parse(html.split('id="approval-data">')[1].split('</script>')[0])
  assert.deepEqual(page.checks.map(item=>item.key),['stack-details','screenshots','details','writing'])
  for(const item of page.checks){
    assert.ok(state.save(page,item,'revise'))
    assert.ok(state.pending(page).includes(item))
    assert.ok(state.save(page,item,'approve'))
    assert.ok(!state.pending(page).includes(item))
    assert.ok(state.save(page,item,''))
    assert.ok(state.pending(page).includes(item))
  }
})

test('review queue is enabled on localhost and Vercel, blocked on both portfolio domains',()=>{
  const {routes}=JSON.parse(readFileSync('vercel.json','utf8'))
  for(const hostname of ['localhost','127.0.0.1','[::1]','marktopper-com-2027.vercel.app','marktopper.com','www.marktopper.com','marktopper.com.','unrelated.example']){
    const state=runInNewContext(readFileSync('public/approval-state.js','utf8')+';approvalState',{location:{hostname}})
    const production=['marktopper.com','www.marktopper.com'].includes(hostname.replace(/\.$/,''))
    assert.equal(state.queueEnabled,!production&&hostname!=='unrelated.example',hostname)
    for(const path of ['/todo','/todo/','/todo/index.json','/todo/queue.js']){
      const blocked=routes.some(rule=>rule.status===404&&new RegExp('^'+rule.src).test(path)&&
        (!rule.has||rule.has.some(h=>h.type==='host'&&h.value.eq===hostname.replace(/\.$/,''))))
      assert.equal(blocked,production,path+' on '+hostname)
    }
  }
})

test('film decisions and shared media gate only the sections using them',()=>{
  const values=new Map()
  const state=runInNewContext(readFileSync('public/approval-state.js','utf8')+';approvalState',{
    location:{hostname:'localhost'},localStorage:{getItem:key=>values.get(key),setItem:(k,v)=>values.set(k,v),removeItem:k=>values.delete(k)}
  })
  const pages=JSON.parse(readFileSync('dist/todo/index.json'))
  for(const page of pages){
    const film=page.assets.find(a=>a.kind==='film')
    if(!film)continue
    const hero=page.list.find(i=>i.id==='heading')
    assert.ok(hero.media.includes(film.url),page.code)
    if(page.code==='P03'){
      assert.ok(hero.media.includes('/project-icons/copenhagen-airport.webp'))
      for(let i=0;i<5;i++)assert.ok(hero.media.includes('/showcase/cph/'+i+'.webp'))
    }
    const newCut=['shipper','sir','hackeros','puzzible','avatar-dots-to','getpatched','hack-it','eupry-compliance-platform','hackertxt','autoagents','autoskills','brawl-dots-to','rema-1000-med-vigo-online-shop','capture-it'].includes(page.path.split('/')[2])
    assert.equal(state.read(page,film),film.approved?'approve':newCut?'':'replace')
    assert.ok(state.save(page,film,'none'))
    assert.ok(state.done(page,film))
    assert.ok(!state.save(page,hero,'keep'))
    assert.ok(state.save(page,hero,'remove'))
    for(const a of state.blocked(page,hero))assert.ok(state.save(page,a,'approve'))
    assert.ok(state.save(page,hero,'keep'))
    state.save(page,film,'replace')
    assert.equal(state.read(page,hero),'')
    state.save(page,film,'')
    assert.equal(state.read(page,film),'')
  }
})

test('the approved article has working navigation without review scripts',()=>{
  const pages=JSON.parse(readFileSync('dist/todo/index.json'))
  const article=pages.find(p=>p.code==='P60')
  assert.equal(article.path,'/blog/codex-vaultwarden-local-credential-approvals/')
  assert.deepEqual(article.list.map(i=>i.key),['07A','09A-01','09A-02','09A-03','09A-04','33A','34A'])
  assert.ok(article.list.every(i=>i.approved&&!i.added))
  const main=readFileSync('dist'+article.path+'index.html','utf8').split('</main>')[0]
  assert.doesNotMatch(main,/class="next"/)
  assert.match(main,/id="outline"/)
  assert.match(main,/id="more-reading"/)
  for(const key of ['09A-02','09A-03','09A-04']){
    assert.ok(main.includes('href="#part-'+key+'"'))
    assert.ok(main.includes('id="part-'+key+'"'))
  }
  assert.deepEqual(pages.find(p=>p.code==='P01').list.filter(i=>i.approved).map(i=>i.key),
    ['01F','02E','12A','04A','05D','06D'])
})
