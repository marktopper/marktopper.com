import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {cpSync,mkdirSync,mkdtempSync,readdirSync,readFileSync,rmSync,symlinkSync,writeFileSync} from 'node:fs'
import {join,resolve} from 'node:path'
import {tmpdir} from 'node:os'

test('removing public placements leaves every library example unchanged',t=>{
  // Rebuild in a disposable tree. No portfolio files, dependencies or media are modified.
  const cwd=mkdtempSync(join(tmpdir(),'portfolio-examples-'))
  t.after(()=>rmSync(cwd,{recursive:true,force:true}))
  cpSync('src',join(cwd,'src'),{recursive:true})
  cpSync('build.mjs',join(cwd,'build.mjs'))
  for(const dir of ['node_modules','content'])symlinkSync(resolve(dir),join(cwd,dir),'dir')
  mkdirSync(join(cwd,'public'))
  // Simulate an incremental build with the retired pages still on disk.
  mkdirSync(join(cwd,'dist/components/examples'),{recursive:true})
  writeFileSync(join(cwd,'dist/components/examples/airport-board.html'),'retired')
  mkdirSync(join(cwd,'dist/ride'),{recursive:true})
  writeFileSync(join(cwd,'dist/ride/index.html'),'retired')
  mkdirSync(join(cwd,'dist/hero-test'),{recursive:true})
  mkdirSync(join(cwd,'dist/flight'),{recursive:true})
  writeFileSync(join(cwd,'dist/flight/index.html'),'retired')
  writeFileSync(join(cwd,'src/placements.mjs'),`
    export const homeSections=['about']
    export const isClassicArchive=()=>false
    export const caseSections=['hero','screens-c','details']
    export const projectOverrides={fuzetea:['details']}
    export const omittedProjectBlocks={'copenhagen-airport':['example'],fuzetea:['video'],meal4u:['example']}
  `)
  const missing=join(cwd,'src/not-found.mjs')
  writeFileSync(missing,readFileSync(missing,'utf8').replace("render('E',false)","render('D',false)"))
  const archive=join(cwd,'src/archive.mjs')
  const original=readFileSync(archive,'utf8')
  writeFileSync(archive,original.replace('projectDirectory(sorted)',"filters(false)+cards(sorted,'projects')"))
  execFileSync(process.execPath,['build.mjs'],{cwd})
  const read=path=>readFileSync(join(cwd,'dist',path),'utf8')
  assert.doesNotMatch(read('projects/index.html'),/data-project-list/)
  assert.doesNotMatch(read('blog/index.html'),/data-classic/)
  assert.doesNotMatch(read('resume/eupry/index.html'),/data-classic/)
  assert.match(read('components/examples/archive-projects.html'),/data-project-list/)
  assert.match(read('components/examples/archive-project-directory.html'),/class="project-directory"/)
  const home=read('index.html')
  const airport=read('projects/copenhagen-airport/index.html')
  assert.ok(!readdirSync(join(cwd,'dist')).includes('flight'))
  assert.ok(!readdirSync(join(cwd,'dist')).includes('ride'))
  assert.match(home,/id="about"/)
  assert.ok(!readdirSync(join(cwd,'dist')).includes('hero-test'))
  assert.doesNotMatch(home,/id="(?:intro|apps|experience|journey|type|source)"/)
  assert.match(read('resume/eupry/index.html'),/class="back" href="\/resume\/"/)
  assert.match(read('components/examples/home-experience.html'),/href="\/components\/examples\/role-eupry.html"/)
  assert.match(airport,/id="screens-c"/)
  assert.match(airport,/src="\/showcase\/cph\/2\.webp"/)
  assert.doesNotMatch(airport,/id="(?:screens-b|role|systems|reading-e)"/)
  assert.doesNotMatch(read('projects/laravel-voyager/index.html'),/id="screens-b"/)
  assert.match(read('components/examples/case-laravel-voyager.html'),/id="screens-b"/)
  for(const stop of ['airport','food','grocery']){
    assert.ok(read('components/examples/flight.html').includes('id="'+stop+'"'))
  }

  const campaign=read('projects/fuzetea/index.html')
  assert.match(campaign,/class="gallery"/)
  assert.doesNotMatch(campaign,/<video/)
  assert.doesNotMatch(read('projects/meal4u/index.html'),/class="gallery"/)
  assert.match(read('components/examples/archive-video.html'),/<video/)
  assert.match(read('components/examples/archive-gallery.html'),/class="gallery"/)
  assert.match(read('404.html').split('<template')[0],/<main id="missing" class="D">/)
  const examples='components/examples'
  const files=readdirSync('dist/'+examples).sort()
  assert.deepEqual(readdirSync(join(cwd,'dist',examples)).sort(),files)
  for(const name of files){
    const path=join(examples,name)
    assert.ok(read(path)===readFileSync(join('dist',path),'utf8'),name+' depends on public placements')
  }
  assert.doesNotMatch(airport,/class="reel-hero"/)
  assert.match(read(examples+'/case-laravel-voyager.html'),/class="cph-reel"/)
  assert.match(read(examples+'/case-hackeros.html'),/data-hackeros-film/)
  assert.match(read(examples+'/case-hackeros-play.html'),/hackeros-original\.mp4/)
  assert.match(read(examples+'/case-shipper.html'),/shipper-original\.mp4/)
  for(const slug of ['hackeros','shipper','eupry-compliance-platform','hack-it']){
    const sample=read(examples+'/case-'+slug+'-current.html')
    assert.ok(sample.includes('/films/'+slug.split('-compliance')[0]+'.mp4'))
    if(slug==='shipper')assert.match(sample,/id="providers"/)
  }
  const film=read(examples+'/airport-film.html')
  assert.match(film,/class="reel-hero"/)
  for(const key of 'bcdefghijk')assert.ok(film.includes('<template data-cut="'+key+'">'))
  assert.match(read(examples+'/home-apps.html'),/id="apps"/)
  const tour=read(examples+'/airport-screens-b.html')
  assert.match(tour,/id="screens-b"/)
  assert.doesNotMatch(tour,/id="(?:screens|screens-c|systems)"/)
  assert.match(read(examples+'/flight-food.html'),/id="food"/)
})
