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
        assert.ok(page.assets.some(asset=>asset.url===url),path+' '+url)
      }
    }
  }
})
