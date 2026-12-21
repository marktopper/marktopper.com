import {feed,summarize} from '../src/release-stats.mjs'

export default async function handler(req,res){
  try{
    const response=await fetch(feed,{signal:AbortSignal.timeout(6000)})
    if(!response.ok)throw Error('Release feed unavailable')
    const stats=summarize(await response.json())
    res.setHeader('Cache-Control','public, max-age=60, s-maxage=900, stale-while-revalidate=3600')
    res.status(200).json(stats)
  }catch{
    res.status(503).json({error:'Release statistics unavailable'})
  }
}
