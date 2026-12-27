import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {summarize} from '../src/release-stats.mjs'
import {statsMarkup} from '../src/getpatched-stats.mjs'

test('public releases count packages and CVEs once across distributions',()=>{
  const base={source:'example',version:'1.0',publishedAt:'2026-01-01T10:00:00Z',distribution:'Debian',releaseVersion:'12',cves:['CVE-1']}
  const stats=summarize({releases:[base,{...base,releaseVersion:'13',cves:['cve-1','CVE-2']}]})
  assert.deepEqual([stats.total,stats.packages,stats.fixes],[2,1,2])
  assert.deepEqual(stats.versions,[['Debian 12',1],['Debian 13',1]])
  assert.deepEqual(stats.matrix,[['example',[1,1]]])
  assert.match(statsMarkup(stats).feed,/example/)
  assert.throws(()=>summarize({releases:[]}))
  assert.throws(()=>summarize({releases:[{...base,cves:null}]}))
  assert.throws(()=>statsMarkup({...stats,versions:[['<img>',2]]}))
  assert.throws(()=>statsMarkup({...stats,total:3}))
})

test('GetPatched and its library preview include dated statistics without JavaScript',()=>{
  for(const path of ['projects/getpatched/index','components/examples/case-getpatched']){
    const html=readFileSync('dist/'+path+'.html','utf8')
    assert.match(html,/data-release-stats="releases".*Unique CVEs fixed.*data-release-stats="distribution".*<meter/s)
    assert.equal(html.match(/Checked .*? UTC ·/g).length,4)
  }
})

test('APT example scopes the verified archive key to the Jammy source before the update',()=>{
  for(const path of ['projects/getpatched/index','components/examples/case-getpatched']){
    const html=readFileSync('dist/'+path+'.html','utf8')
    const demo=html.split('id="terminal"')[1].split('</section>')[0]
    assert.match(demo,/public-apt.md#configure-the-signed-archive/)
    assert.match(demo,/class="hljs-keyword"/)
    assert.match(demo.replace(/<[^>]+>/g,''),/--fingerprint archive.asc.*--dearmor.*getpatched.sources.*repo.getpatched.dev.*Suites: jammy.*Architectures: amd64.*Signed-By: \/etc\/apt\/keyrings\/getpatched.gpg.*apt-get update.*apt-cache policy.*--simulate.*--only-upgrade libgit2-1.1/s)
  }
})
