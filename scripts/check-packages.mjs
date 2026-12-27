import {readFileSync} from 'node:fs'
const catalog=JSON.parse(readFileSync(new URL('../content/packages.json',import.meta.url)))
const names=type=>catalog[type].flatMap(group=>group.entries.map(([name])=>name))
const php=names('composer'),js=names('javascript')
for(const group of [php,js])if(new Set(group).size!==group.length)throw Error('Duplicate package')
console.error(php.length,'Packagist +',js.length,'npm =',php.length+js.length,'listed')
const downloads={}
for(const name of php){
  const res=await fetch('https://packagist.org/packages/'+name+'.json',{signal:AbortSignal.timeout(20000)})
  if(!res.ok)throw Error(name+' HTTP '+res.status)
  const pkg=(await res.json()).package
  const n=pkg.downloads.total
  if(pkg.name!==name||!Number.isSafeInteger(n)||n<0)throw Error(name+' invalid package data')
  downloads[name]=n
}
const total=Object.values(downloads).reduce((a,b)=>a+b,0)
console.log(JSON.stringify({checked:new Date().toISOString(),downloads,total},null,2))
const prior=JSON.parse(readFileSync(new URL('../content/packagist-2026-12-27.json',import.meta.url)))
const step=500000
const next=(Math.floor(prior.total/step)+1)*step
const decreased=php.filter(name=>downloads[name]<prior.downloads[name])
if(decreased.length)console.error('Decreased counters:',decreased.join(', '))
const changed=Object.keys(prior.downloads).length!==php.length||php.some(name=>!(name in prior.downloads))
console.error('Lifetime Packagist downloads:',total)
console.error(changed||decreased.length?'Package selection or counts changed. Reconcile before comparing.':
  total>=next?'Review a new milestone at '+Math.floor(total/step)*step:'Next milestone: '+next)
