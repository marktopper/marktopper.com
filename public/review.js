// The same page numbers and route names appear in both review panels.
const portfolioReview=(()=>{
  const pinned=['/','/flight/','/projects/copenhagen-airport/']
  const currentPath=location.pathname.replace(/\/index\.html$/,'/').replace(/\/?$/,'/')
  const routes=['glide','weave','loop']
  const number=i=>String(i+1).padStart(2,'0')
  async function populate(select){
    const entries=await (await fetch('/pages.json')).json()
    const names=new Map(entries)
    names.set('/flight/','Paper Flight')
    const groups=new Map([['Portfolio',new Set(pinned)]])
    for(const [path] of entries){
      const parts=path.split('/').filter(Boolean)
      const group=parts.length<2||pinned.includes(path)?'Portfolio':parts[0]
      if(!groups.has(group))groups.set(group,new Set())
      groups.get(group).add(path)
    }
    const lists=[]
    let index=0
    for(const [group,paths] of groups){
      const list=document.createElement('optgroup')
      list.label=group[0].toUpperCase()+group.slice(1)
      for(const path of paths){
        list.append(new Option('P'+number(index++)+' · '+names.get(path),path))
      }
      lists.push(list)
    }
    select.replaceChildren(...lists)
    select.value=currentPath
  }
  return {populate,routes,number,currentPath}
})()
