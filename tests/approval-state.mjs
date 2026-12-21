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
  assert.deepEqual(page.checks.map(item=>item.key),['screenshots','details','writing'])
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
