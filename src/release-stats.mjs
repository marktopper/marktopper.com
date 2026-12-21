export const feed='https://getpatched.dev/api/public-releases'

export function summarize({releases},checkedAt=new Date().toISOString()){
  if(!Array.isArray(releases)||!releases.length)throw Error('Missing public releases')
  const sources=new Set(),fixes=new Set(),counts=new Map()
  for(const {distribution,releaseVersion,source,cves} of releases){
    if(!['Ubuntu','Debian'].includes(distribution)||!/^\d+(\.\d+)*$/.test(releaseVersion)||
      typeof source!=='string'||!source.trim()||!Array.isArray(cves)||
      !cves.every(id=>typeof id==='string'&&id.trim()))throw Error('Invalid public release')
    const name=distribution+' '+releaseVersion
    counts.set(name,(counts.get(name)||0)+1)
    sources.add(source)
    for(const id of cves)fixes.add(id.trim().toUpperCase())
  }
  const versions=[...counts].sort(([a,x],[b,y])=>y-x||a.localeCompare(b))
  return {checkedAt,total:releases.length,packages:sources.size,fixes:fixes.size,versions}
}
