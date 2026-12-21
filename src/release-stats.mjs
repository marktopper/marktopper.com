export const feed='https://getpatched.dev/api/public-releases'

export function summarize({releases},checkedAt=new Date().toISOString()){
  if(!Array.isArray(releases)||!releases.length)throw Error('Missing public releases')
  const sources=new Set(),fixes=new Set(),counts=new Map()
  const latest=[],coverage=new Map()
  for(const {distribution,releaseVersion,source,cves,version,publishedAt} of releases){
    if(!['Ubuntu','Debian'].includes(distribution)||!/^\d+(\.\d+)*$/.test(releaseVersion)||
      typeof source!=='string'||!/^[a-z0-9][a-z0-9+.\-]*$/i.test(source)||
      typeof version!=='string'||!version.trim()||!Number.isFinite(Date.parse(publishedAt))||!Array.isArray(cves)||
      !cves.every(id=>typeof id==='string'&&id.trim()))throw Error('Invalid public release')
    const name=distribution+' '+releaseVersion
    counts.set(name,(counts.get(name)||0)+1)
    latest.push({source,version,name,date:new Date(publishedAt).toISOString()})
    if(!coverage.has(source))coverage.set(source,new Map())
    const row=coverage.get(source)
    row.set(name,(row.get(name)||0)+1)
    sources.add(source)
    for(const id of cves)fixes.add(id.trim().toUpperCase())
  }
  const versions=[...counts].sort(([a,x],[b,y])=>y-x||a.localeCompare(b))
  const matrix=[...coverage].sort(([a],[b])=>a.localeCompare(b)).map(([source,row])=>
    [source,versions.map(([name])=>row.get(name)||0)])
  const recent=latest.sort((a,b)=>b.date.localeCompare(a.date)).slice(0,5)
  return {matrix,recent,checkedAt,total:releases.length,packages:sources.size,fixes:fixes.size,versions}
}
