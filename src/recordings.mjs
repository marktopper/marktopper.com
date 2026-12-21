const clips={
  hackeros:['hackeros','0:12','#6ed5ff','HackerOS · First shift','Laura welcomes a new freelancer to Relay. The player asks about the last hire and chooses a skill level.',[[0,'Meet Laura'],[2.4,'Another freelancer?'],[6.8,'First assignment']]],
  'avatar-dots-to':['avatar','0:16','#bda2ff','Avatar · Studio','Compare curls, a bob and a quiff. Swap the hoodie for a sweatshirt and add a blue backdrop.',[[0,'Hair'],[6,'Outfit'],[12,'Backdrop']]],
  sir:['sir','0:16','#72baff','Sir · Guided tour with sample data','Sir checks the permissions of a release workflow, delegates commit collection and presents draft release notes.',[[0,'Request'],[3,'Workflow'],[6.5,'Delegate'],[11.5,'Result']]],
  shipper:['shipper','0:19','#aad6ff','Shipper CLI · Simulated deploy','Validate the configuration, inspect the plan and confirm a simulated deployment. Follow the database, branch and domain from shipper.yml to the terminal.',[[0,'Validate'],[1.5,'Plan'],[4,'Apply'],[11.7,'Trace YAML']]]
}
const packages=new Set(['laravel-voyager','larapack-hooks','larapack-dd','larapack-mobiledetect','voyager-hooks'])
export function filmMode(slug){
  if(packages.has(slug))return {none:true}
  if(slug==='puzzible')return {external:true}
  if(!clips[slug])return {}
  const [file,duration,accent,title,summary,chapters]=clips[slug]
  return {duration,markup:`<div class="recording" style="--clip-accent:${accent}">
    <strong>${title}</strong>
    <video src="/films/${file}.mp4" preload="none" muted playsinline controls aria-describedby="film-description"></video>
    <div role="group" aria-label="Film chapters">${chapters.map(([at,label])=>`<button type="button" data-seek="${at}">${label}</button>`).join('')}</div>
    <p id="film-description" class="sr">Silent recording. ${summary}</p>
  </div>`}
}
