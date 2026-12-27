import {highlightBlocks} from './highlight.mjs'
import rejectedIcons from '../content/rejected-icons.json' with {type:'json'}
import rejectedFilms from '../content/rejected-films.json' with {type:'json'}
import artwork from '../content/artwork-sources.json' with {type:'json'}
import approvedMedia from '../content/approved-media.json' with {type:'json'}
import {missingPage} from './not-found.mjs'
import {parse,parseFragment,serializeOuter} from 'parse5'
import {createHash} from 'node:crypto'
import {readdirSync,readFileSync,writeFileSync,existsSync,cpSync} from 'node:fs'
import {entries} from './project-icons.mjs'
import {previewFrame} from './previews.mjs'
import {previewSection} from './project-review.mjs'
import {homeSections} from './placements.mjs'
import MarkdownIt from 'markdown-it'

const approvedSections={
  P04:['07A','08F','35A'],
  P12:['07A','22A','24A','26A','15A','23A','25A','09E','29A-reopened','09N'],
  P22:['09N'],
  P34:['15A'],
  P06:['07A','08A','35A'],
  P07:['prose-8d66af0636b0-1','35A','07A','prose-38fd9cfeac41-1','prose-5a617bee7ba0-1'],
  P09:['07A','08B','08C','35A'],
  P298:['07A','prose-f1e344b2400c-1','35A','prose-4f8fbecb270f-1','prose-90caaaa57108-1'],
  P307:['07A','prose-7beded852cf5-1','prose-05c56a1fa6f2-1','prose-2529b225f709-1','35A'],
  P01:['01F','02E','12A','04A','05D','06D'],
  P16:['07A','37A'],
  P05:['08F'],
  P282:['07A','prose-ac1414ffcfd0-1','prose-b732129f4bab-1','35A'],
  P283:['07A','prose-3d40c14207a3-1','prose-24b1482e7996-1','35A'],
  P284:['07A','prose-3fdbc87eeef2-1','prose-ee5be28a96e5-1','35A'],
  P285:['07A','prose-0d0c6410eab5-1','prose-2bb7ae67b798-1','35A'],
  P286:['07A','prose-781458cf1689-1','prose-9fa603328039-1','35A'],
  P287:['07A','prose-ec8d47e28c49-1','prose-7c5d8f3c55ac-1','35A'],
  P288:['07A','prose-de192455ebae-1','prose-7725a44a923a-1','35A'],
  P289:['07A','prose-01eb926ea92a-1','prose-6bebc67f6714-1','35A'],
  P290:['07A','prose-72cc14ca4785-1','prose-56c55c5914e4-1','35A'],
  P291:['07A','prose-522bb32de9e9-1','prose-2492ad4d82fc-1','35A'],
  P292:['07A','prose-14f79c8ea09b-1','prose-b036af3207ce-1','35A'],
  P293:['07A','prose-01efe9f89549-1','prose-c2a069b11dda-1','35A'],
  P294:['07A','prose-d41f5bb06856-1','prose-7725a44a923a-1','35A'],
  P295:['07A','prose-6277e4a8399d-1','prose-a0b8c4838c14-1','35A'],
  P296:['07A','prose-148cf63b9a56-1','prose-66fffbab4532-1','35A'],
  P60:['07A','prose-232b8486d16b-1','prose-1465a25cc98a-1','prose-3b80ae5c4936-1','prose-d45753996948-1','33A','34A'],
  P11:['07A','prose-77cc1accc97e-1','35A'],
  P183:['07A'],
  P279:['07A','prose-93fd0dc5508d-1','prose-241f071799c0-1','prose-97f4c751fd44-1','35A'],
  P281:['07A','prose-5fedef9661ea-1','prose-5b3ee9795a13-1','prose-aa0d78cdb4bc-1','35A'],
  P08:['07A','prose-6804fce8152a-1','prose-e92f2c882e64-1','prose-ab2d8b81965a-1','prose-d3217d1ed738-1','prose-83e832796084-1','35A'],
  P10:['07A','08A','35A'],
  P297:['07A','prose-7acc7b95f6e8-1','prose-0dc6b24197de-1','prose-eb1626bdf833-1','35A'],
  P299:['07A','prose-4bf55d35cfe3-1','prose-3f621201df1e-1','prose-22e648befa34-1','35A'],
  P300:['07A','prose-0eb0c3c1f55c-1','prose-568fc800afe0-1','prose-d776dc71603e-1','prose-4373931d6884-1','35A'],
  P301:['07A','prose-291129b132f9-1','prose-d35336723af5-1','prose-d5c0ed4af0ae-1','prose-dbcbefe73bed-1','35A'],
  P302:['07A','prose-f427881f5be3-1','prose-f96ea5abf1df-1','prose-c513067e7133-1','35A'],
  P303:['07A','prose-240246c82ba8-1','prose-b8583fb86a86-1','prose-6eae84ae71d3-1','35A'],
  P304:['07A','prose-56f8ef535f56-1','prose-66520c56da9a-1','prose-c6edc123c9bf-1','35A'],
  P305:['07A','prose-9de24e3be756-1','prose-5a47007e9828-1','prose-1f28840cac74-1','prose-8d080127cf77-1','35A'],
  P306:['07A','prose-224f5c5e06d6-1','prose-1b29920e3cba-1','prose-bcf501b60ee0-1','35A'],
  P308:['07A','prose-acb3b167c01e-1','prose-73340b258958-1','prose-2541097c6e8b-1','35A']
}

// Compose accepted article links after identifying the original prose groups.
function publishArticleLinks(main,list,additions){
  const reader=children(main).find(n=>has(n,'reader'))
  const prose=children(reader||main).find(n=>has(n,'prose'))||main
  const blocks=children(prose)
  const next=list.find(item=>item.identity==='prose-a66d8719e16c-1')
  if(next){
    prose.childNodes.splice(prose.childNodes.indexOf(blocks[next.start]),next.count)
    list.splice(list.indexOf(next),1)
  }
  for(const item of list.filter(i=>i.added&&i.approved)){
    const index=additions.findIndex(html=>html.includes('id="'+item.id+'"'))
    if(index<0)throw Error('Missing approved section '+item.id)
    const [html]=additions.splice(index,1)
    const section=parseFragment(html.replaceAll('data-destination=', 'href=')).childNodes[0]
    section.parentNode=prose
    if(item.top){
      for(const group of list.filter(i=>i.parent?.endsWith('.prose'))){
        const node=blocks[group.start]
        if(node.tagName==='h2')node.attrs.push({name:'id',value:'part-'+group.key})
        group.start++
      }
      prose.childNodes.unshift(section)
    }else prose.childNodes.push(section)
    delete item.added
    delete item.reason
  }
}

const esc=new MarkdownIt().utils.escapeHtml
const children=n=>n.childNodes.filter(c=>c.tagName)
const attr=(n,k)=>n.attrs?.find(a=>a.name===k)?.value
const has=(n,k)=>attr(n,'class')?.split(' ').includes(k)
const text=n=>n.value??n.childNodes.map(text).join('')
const hash=s=>createHash('sha256').update(s).digest('hex').slice(0,12)
const homeKeys={intro:'01F',about:'02E',source:'12A',work:'03G',explore:'15A',experience:'04A',type:'14A',writing:'05D',contact:'06D'}
const homeNames={intro:'Introduction',source:'Open source',work:'Selected work',explore:'All projects',type:'Writing introduction'}
const sectionNames={vending:'Vending machine',providers:'Supported providers',companion:'Related project',stack:'Project stack',heading:'Introduction',role:'Overview',screens:'Fan','screens-b':'Stage','screens-c':'Strip',systems:'Breakdown',journey:'At a glance','reading-e':'Project notes',articles:'Related articles',terminal:'APT terminal',feed:'Recent releases',releases:'Release overview',distribution:'Distribution',coverage:'Coverage'}
const labels={companion:'Related project',sequence:'Three steps','night-shift':'Night Shift',still:'Image study'}
const cross={
  '/projects/':['/open-source/','Explore individual packages alongside the larger projects.'],
  '/blog/':['/projects/','See the projects behind the writing.'],
  '/career/':['/resume/','Compare the chapters with the employment timeline.'],
  '/resume/':['/career/','Read the stories behind the roles.'],
  '/security-work/':['/open-source/','Explore the wider open source collection.'],
  '/achievements/':['/career/','Place these milestones on the career timeline.'],
  '/open-source/':['/projects/laravel-voyager/','See the admin panel that inspired the extension system.']
}
const words=title=>new Set(title.toLowerCase().match(/[a-z][a-z0-9+#.]+/g)?.filter(w=>w.length>2&&!/^(developer|news|the|with|for|and|from|into|how|what|that|using|new|your|its|why|this|are|has|adds|fixes|updates|you|can|without|when|was|more)$/.test(w))||[])
function relatedPosts(pages){
  const posts=pages.filter(([path])=>/^\/blog\/.+\/$/.test(path)).map(([path,title])=>({path,title,tokens:words(title)}))
  const weights=new Map()
  for(const {tokens} of posts)for(const token of tokens)weights.set(token,(weights.get(token)||0)+1)
  return new Map(posts.map(({path,tokens})=>[path,posts.filter(p=>p.path!==path).map(p=>({
    ...p,score:[...p.tokens].reduce((total,w)=>total+(tokens.has(w)?Math.log(posts.length/weights.get(w)):0),0)
  })).filter(p=>p.score>1.6).sort((a,b)=>b.score-a.score).slice(0,2)]))
}

export function suggestion(id,heading,links){
  return previewSection({id,body:`<h2>${esc(heading)}</h2><ul>${links.map(([href,title])=>`<li><a href="${esc(href)}">${esc(title)} →</a></li>`).join('')}</ul>`})
}

// Groups refer to sibling ranges, so reviewing an article never rewrites its Markdown.
export function sections(main,path,posts,pages){
  const list=[],additions=[]
  function group(key,name,parent,start,count=1,reason=''){
    list.push({key,name,parent,start,count,reason})
  }
  function propose(key,id,name,links,reason,top=false){
    list.push({key,name,id,added:true,reason,top})
    additions.push(suggestion(id,name,links).replaceAll('href="#part-','data-destination="#part-'))
  }
  const nodes=children(main)
  const reader=has(nodes[0],'reader')
  const container=reader?nodes[0]:main
  const body=children(container)
  const prose=body.find(n=>has(n,'prose'))
  const article=posts.has(path)
  if(path==='/'){
    for(const id of homeSections)list.push({key:homeKeys[id],id,name:homeNames[id]||id})
  }else if(reader){
    group('07A','Title and byline','main > .reader',body.findIndex(n=>has(n,'mono')),2)
  }else{
    group('07A','Heading','main',0)
    if(!prose){
      let i=1
      if(has(body[i],'filters'))group('08F','Search and filters','main',i++)
      if(has(body[i],'line'))group('08A','Career chapters','main',i,body.length-i)
      else for(;i<body.length;i++){
        const n=body[i]
        if(n.tagName==='h2'){group('08B',text(n),'main',i++,2);continue}
        group(has(n,'legacy')?'08L':has(n,'more')?'08C':has(n,'project-directory')?'08J':'08A',
          has(n,'legacy')?'Archive':has(n,'more')?'Writing link':'Collection','main',i)
      }
    }
  }
  if(prose){
    const els=children(prose)
    const parent=reader?'main > .reader > .prose':'main > .prose'
    const anchors=[]
    const occurrences=new Map()
    let index=0
    for(let i=0;i<els.length;){
      const n=els[i]
      const next=has(n,'next')
      let end=i+1
      while(end<els.length&&els[end].tagName!=='h2'&&!has(els[end],'next'))end++
      const name=next?'Next post':n.tagName==='h2'?text(n).trim():article?'Opening':'Introduction'
      const key=next?'09N':(reader?'09A':'08A')+'-'+String(++index).padStart(2,'0')
      group(key,next&&!article?'Next chapter':name,parent,i,end-i,next&&posts.get(path)?.length?'The topic links below are more closely related than the next post by date.':'')
      // Display numbers may move. Bind decisions to the content, including links.
      const digest=hash(els.slice(i,end).map(el=>serializeOuter(el)).join(''))
      const occurrence=(occurrences.get(digest)||0)+1
      occurrences.set(digest,occurrence)
      list.at(-1).identity='prose-'+digest+'-'+occurrence
      if(n.tagName==='h2')anchors.push(['#part-'+key,name])
      i=end
    }
    if(article&&anchors.length>=3)propose('33A','outline','On this page',anchors,'Jump straight to a section of this article.',true)
  }
  if(path==='/')return {list,additions} // 35A declined on the homepage.
  if(posts.get(path)?.length)propose('34A','more-reading','Related reading',posts.get(path).map(p=>[p.path,p.title]),'Continue with posts on overlapping topics.')
  else{
    const fallback=article?'/blog/':path.startsWith('/career/')?'/resume/':path.startsWith('/achievements/')?'/career/':'/projects/'
    const [href,reason]=cross[path]||[fallback,article?'Browse other posts in the writing archive.':'Continue exploring related work.']
    propose('35A','continue-reading','Explore further',[[href,pages.find(([url])=>url===href)[1]]],reason)
  }
  return {list,additions}
}

// Resolve the same section roots as project-review.js, including proposed blocks.
function attachMedia(page,main,filmFiles){
  const ids=new Map()
  function visit(node){
    if(attr(node,'id'))ids.set(attr(node,'id'),node)
    for(const child of children(node.content||node))visit(child)
  }
  visit(main)
  const reader=children(main).find(n=>has(n,'reader'))
  const prose=children(reader||main).find(n=>has(n,'prose'))
  for(const item of page.list){
    let nodes
    if(item.parent){
      const parent=item.parent.endsWith('.prose')?prose:item.parent==='main'?main:reader
      nodes=children(parent).slice(item.start,item.start+item.count)
    }else if(item.selector){
      const cls=item.selector.split('.').pop()
      nodes=item.selector==='.project-extras'?children(ids.get('reading')).filter(n=>has(n,cls)):children(prose).filter(n=>has(n,cls))
    }else nodes=[ids.get(item.id)].filter(Boolean)
    const markup=nodes.map(serializeOuter).join('')
    const playsFilm=markup.includes('class="watch"')
    const related=page.assets.filter(asset=>{
      if(asset.kind==='film')return playsFilm
      if(playsFilm&&filmFiles.has(asset.url))return true
      if(item.id==='explore'&&asset.kind==='icon'&&entries.some(e=>e.included&&e.path===asset.url))return true
      return markup.includes(asset.url)
    })
    if(related.length)item.media=related.map(a=>a.url)
  }
}

export function buildApprovals(){
  const pages=JSON.parse(readFileSync('dist/pages.json'))
  const posts=relatedPosts(pages)
  const index=[],assets=new Map()
  const icons=new Set(entries.map(e=>e.path))
  const iconSources=new Map(entries.map(e=>[e.path,e]))
  const playerHash=hash(['cph.js','cph.css','film.css'].map(name=>readFileSync('src/'+name,'utf8')).join('\n'))
  for(const [path,title,code] of pages){
    const file='dist'+path+'index.html'
    let html=readFileSync(file,'utf8')
    const body=children(children(parse(html)).find(n=>n.tagName==='html')).find(n=>n.tagName==='body')
    const main=children(body).find(n=>n.tagName==='main')
    const plan=children(children(main)[0]).find(n=>attr(n,'id')==='project-plan')
    const list=[]
    if(plan){
      for(const [id,key,reason] of JSON.parse(attr(plan,'data-plan'))) {
        const item={id,key,reason,name:sectionNames[id]||id}
        list.push(item)
      }
      for(const option of children(plan.content).filter(n=>n.tagName==='template')){
        const id=attr(children(option.content)[0],'id')
        const item={id,key:attr(option,'data-number'),added:true,reason:attr(option,'data-reason'),name:labels[id]}
        // Reopened proposals must ignore decisions saved before their removal.
        if(item.key==='29A'&&code==='P03')item.identity='29A-reopened'
        list.push(item)
      }
      if(html.includes('class="prose project-extras"'))list.push({key:'09R',name:'Resources',selector:'.project-extras'})
      list.push({key:'09N',name:'Next project',selector:'.prose > .next'})
      for(const item of list){
        if(code==='P12'&&item.key==='29A')item.identity='29A-reopened'
        if(approvedSections[code]?.includes(item.identity||item.key))item.approved=true
      }
      html=html.replace('<script defer src="/project-review.js"></script>','')
    }else{
      const data=sections(main,path,posts,pages)
      list.push(...data.list)
      for(const item of list)if(approvedSections[code]?.includes(item.identity||item.key))item.approved=true
      if(code==='P60'||list.some(item=>item.added&&item.approved)){
        publishArticleLinks(main,list,data.additions)
        html=html.replace(/<main\b[^>]*>[\s\S]*?<\/main>/,()=>serializeOuter(main))
      }
      html=html.replace('</main>',()=>'</main><template id="page-options">'+data.additions.join('')+'</template>')
    }
    if(new Set(list.map(x=>x.key)).size!==list.length)throw Error('Duplicate section '+path)
    const slug=path.split('/')[2]
    const refs=new Set()
    function add(url){
      if(url.startsWith('/film-stills/')||!existsSync('dist'+url))return
      if(!assets.has(url))assets.set(url,{url,kind:icons.has(url)?'icon':'image',hash:hash(readFileSync('dist'+url))})
      if(approvedMedia[url]===assets.get(url).hash)assets.get(url).approved=true
      if(rejectedIcons[url]===assets.get(url).hash)assets.get(url).defaultChoice='replace'
      if(artwork[url])assets.get(url).artwork=artwork[url]
      const entry=iconSources.get(url)
      if(entry)Object.assign(assets.get(url),{origin:entry.kind,verified:!!entry.verified})
      refs.add(url)
    }
    let source=html.split('<main')[1].split('</main>')[0]
    if(plan){
      for(const entry of entries.filter(e=>e.slug===slug))add(entry.path)
      add('/panoramas/'+slug+'.webp')
      const backgrounds='dist/showcase/cph/backgrounds'
      if(slug==='copenhagen-airport'&&existsSync(backgrounds)){
        for(const file of readdirSync(backgrounds).filter(name=>/^\d{2}\.webp$/.test(name)))add('/showcase/cph/backgrounds/'+file)
      }
      source+=previewFrame(slug,title,'','<span></span>')+previewFrame(slug,title,'')
    }
    for(const [,url] of source.matchAll(/(\/(?:panoramas|previews|showcase|project-icons|work|studio|certificates)\/[\w./-]+\.(?:webp|svg|jpg|png))/g))add(url)
    for(const [,value] of source.matchAll(/<(?:img|source)\b[^>]*?\ssrc(?:set)?="([^"]+)"/g)){
      for(const candidate of value.split(',')){
        const url=candidate.trim().split(/\s+/)[0]
        if(/^\/[\w./-]+\.(?:webp|svg|jpe?g|avif|png|gif)$/i.test(url))add(url)
      }
    }
    if(path==='/')for(const entry of entries.filter(e=>e.included))add(entry.path)
    const page={path,title,code,list,assets:[...refs].map(url=>assets.get(url))}
    const review=plan&&children(children(main)[0]).find(n=>has(n,'story-review'))
    if(review){
      page.checks=[]
      if(html.includes('data-stack="unconfirmed"'))page.checks.push({key:'stack-details',name:'Confirm the technology stack for this project',check:true})
      if(attr(review,'data-screens')==='0')page.checks.push({key:'screenshots',name:'Use illustrations without screenshots?',check:true})
      if(attr(review,'data-pending')==='true'){
        page.checks.push({key:'details',name:'Publish with the current project details?',check:true},
          {key:'writing',name:'Publish without related articles?',check:true})
      }
    }
    const film=html.match(/<dialog class="cph-reel"[\s\S]*?<\/dialog>/)?.[0]
    const original=html.match(/data-original-film href="([^"]+)"/)?.[1]
    if(original)page.assets.unshift({kind:'film',url:original,poster:page.assets.find(a=>a.kind==='icon')?.url,hash:hash(original),approved:approvedMedia[original]===hash(original)})
    const filmFiles=new Set()
    if(film){
      const script=html.match(/src="(\/[\w-]+-film\.js)"/)?.[1]
      const files=new Set([...film.matchAll(/(?:src|data-art)="(\/[^"]+)"/g)].map(m=>m[1]))
      if(script)files.add(script)
      if(script==='/hackeros-film.js'){
        for(const file of ['/previews/hackeros.webp','/showcase/hackeros/canal.webp','/showcase/hackeros/lift.webp'])files.add(file)
      }
      for(const file of files)filmFiles.add(file)
      // Preserve existing film decisions across the store link typography change.
      const fingerprint=film.replace(/(<a class="cph-store"[^>]*>[^<]*) →<\/a>/g,'$1 \u2197</a>')
      const version=hash(fingerprint+playerHash+[...files].filter(file=>existsSync('dist'+file)).map(file=>hash(readFileSync('dist'+file))).join(''))
      const poster=page.assets.find(a=>a.url==='/previews/'+slug+'.webp')||page.assets.find(a=>a.kind==='icon')||page.assets[0]
      page.assets.unshift({kind:'film',url:path+'?film=play',poster:film.match(/src="(\/films\/[\w-]+)\.mp4"/)?.[1]?.concat('.jpg')||poster?.url,hash:version,
        defaultChoice:rejectedFilms[path+'?film=play']===version?'replace':'',
        approved:approvedMedia[path+'?film=play']===version})
    }
    attachMedia(page,main,filmFiles)
    index.push(page)
    const data=JSON.stringify(page).replaceAll('<','\\u003c')
    const scripts=`<script type="application/json" id="approval-data">${data}</script><script defer src="/approval-state.js"></script><script defer src="/project-review.js"></script>`
    html=html.replace('</body>',()=>scripts+'</body>')
    if(path==='/')html=html.replace('</head>','<link rel="stylesheet" href="/approval.css"></head>')
    writeFileSync(file,highlightBlocks(html))
  }
  index.unshift(missingPage)
  cpSync('src/todo','dist/todo',{recursive:true})
  writeFileSync('dist/todo/index.json',JSON.stringify(index))
}
