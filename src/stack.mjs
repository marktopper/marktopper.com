// SVG paths from Simple Icons 16.41.0 (CC0). See README for attribution.
import marks from './stack-marks.json' with {type:'json'}
import symbols from './stack-symbols.json' with {type:'json'}
import stories from '../content/project-stories.json' with {type:'json'}

// Named in the project narratives, outside the structured tech lists.
const supplemental={
  shipper:['YAML','CLI'],
  designdrop:['Laravel Spark','Laravel Nova'],
  uptimemonitor:['Vue','Laravel'],
  getpatched:['Ubuntu','Debian','APT'],
  trackerlie:['PostgreSQL','REST APIs','MCP']
}
// These projects document the work but don't name the underlying tools.
// Keep their stack confirmation in /todo until a tech list is supplied.
const areas={
  'dots-to':['Subdomains','Email Requests'],
  virket:['Frontend','Commerce UX'],
  pricehunter:['Product Search','Price Comparison','Shipping Costs'],
  takfordinindsats:['Frontend Design','Conversion UX'],
  eventcloud:['Marketplace UX','Booking Flow','Payments'],
  essencius:['Website Design','Service Navigation'],
  corescue:['Website','SEO'],
  hospitalsklovne:['Campaign Website','Content Design'],
  fuzetea:['Web Application','Vending Machine Activation'],
  solarpolaris:['Website Design','Conversion UX'],
  bravefilemanager:['Cloud Storage','File Management','UI Prototyping'],
  musicbingo:['Web Application','Game Logic','Admin Tools'],
  lick:['Live Chat','Discussion Forum'],
  sorgen:['Responsive Web Design','Single-page Website'],
  meal4u:['Mobile','Web','Restaurant Ordering'],
  'sms-frl':['Bulk SMS','Message Queue','Dashboard Prototype'],
  pixit:['Image Uploads','Photo Sharing','Privacy Controls'],
  hackeros:['Browser Game','Interactive Storytelling'],
  'ulties-com':['Studio Website','Project Portfolio'],
  'ui-dots-to':['UI Components','Motion Design','Interactive Previews'],
  'checklist-dots-to':['Release Checklists','Website Scans','Manual Testing']
}
export function stackText(p,esc){
  const tech=p.tech?.length?p.tech:supplemental[p.slug]
  const text=(tech||areas[p.slug])?.join(' · ')||'Stack details coming soon.'
  return `<section id="stack" class="project-stack" data-stack="${tech?'tools':'unconfirmed'}" aria-label="${tech?'Technology stack':'Project scope'}"><p>${esc(text)}</p></section>`
}

const notes={
  Mobile:'Connects the app to its backend.', 'Image Processing':'Turns a photo into puzzle pieces.',
  'Load Balancing':'Shares traffic across servers.',Failover:'Keeps a backup ready if a server fails.',
  'File Storage':'Stores uploaded photos.', 'Accounting Integrations':'Connects to accounting software.',
  'Workflow Automation':'Runs repeated steps automatically.', 'Data Synchronization':'Keeps records in sync.',
  Reporting:'Summarizes activity for the team.', 'Plugin Architecture':'Lets developers add extensions.',
  Localization:'Adapts the interface for different languages.', 'Automated Testing':'Checks changes before release.',
  'Package Design':'Organizes code for reuse.', 'Database Schema':'Defines tables and column types.',
  DevOps:'Connects development and operations.',Deployment:'Publishes changes to a server.',
  Infrastructure:'Runs the application in production.',Troubleshooting:'Finds the cause of deployment issues.',
  SaaS:'Delivers software as a hosted service.', 'Multi-tenant':'Supports multiple customers in one system.',
  API:'Connects clients to the game.', 'Real-time':'Updates players as the game changes.',
  Database:'Persists game data.', SPA:'Updates views without a full reload.',
  Authentication:'Verifies who is signing in.', 'Payment Gateway':'Routes payments to a processor.',
  Customization:'Adapts the game for each customer.',
  React:'Builds the interactive interface.',TypeScript:'Checks types before the app runs.',Vite:'Builds the frontend assets.',
  Laravel:'The PHP framework behind the app.',PHP:'Runs the server-side code.',MySQL:'Stores data in relational tables.',
  Linux:'The operating system on the server.',Composer:'Manages PHP packages and versions.',
  'Laravel 4':'The framework this package extends.', 'Mobile Detect':'Identifies phones and tablets.',
  'Symfony VarDumper':'Inspects values while debugging.',Voyager:'Adds an admin panel to Laravel.',
  'Doctrine DBAL':'Connects PHP to the database.',Docker:'Packages services in containers.',
  Nginx:'Handles incoming web requests.',Redis:'Keeps data in memory for fast access.',
  'WebGL 2':'Draws the game in the browser.',SVG:'Keeps the artwork sharp at any size.',
  PostgreSQL:'Stores application data in tables.',Mailgun:'Delivers outgoing email.',
  'Laravel Spark':'Handles sign-in and user accounts.', 'Laravel Nova':'Provides the admin interface.',
  Vue:'Renders the monitoring dashboard.',YAML:'Describes the deployment in one file.',
  CLI:'Validates the file and previews changes.',Ubuntu:'One target for package backports.',
  Debian:'A distribution receiving package fixes.',APT:'Delivers updates from a signed repository.',
  MCP:'Lets agents work with issues.',Subdomains:'Short addresses under dots.to.',Email:'How people request a new address.',
  'CI/CD':'Automates checks and deployments.',AWS:'Cloud infrastructure for the platform.',
  GitHub:'Hosts code and contributions.',WebSocket:'Keeps a live connection with the game.',
  Stripe:'Processes online payments.',PayPal:'An alternative way to pay.',OAuth:'Delegates access between services.',
  'REST APIs':'Connect clients to server resources.',APIs:'Exchange data between applications.',
  'Mobile APIs':'Serve data to the mobile app.',Automation:'Runs repeated tasks without manual steps.',
  Monitoring:'Tracks how services are running.',Caching:'Reuses results for faster responses.',
  Payments:'Processes the customer’s order.',Observability:'Helps explain production behavior.',
  'Backend Architecture':'Organizes services and their responsibilities.',
  'Application Security':'Protects application logic and data.', 'Infrastructure Security':'Protects the systems running the app.',
  'Test Coverage':'Shows which lines a test exercises.', 'Test Tooling':'Compares a file with its own tests.',
  'AI Agent Tooling':'Tools for working with coding agents.',Containers:'Separate the agent’s environment.',
  'AI Developer Tooling':'Tools for AI-assisted development.', 'Open Source':'The source is available to inspect.',
  'Local scheduling':'Plans work on your computer.', 'Agent coordination':'Organizes work across agents.',
  'Access controls':'Limits what each agent can do.', 'Security Documentation':'Explains the rules for testing.',
  'Web Development':'Builds the browser experience.', 'Security Education':'Teaches through hands-on exercises.',
  'Vulnerability Data':'Collects published security records.',Search:'Finds the relevant records.',
  'Expression Evaluation':'Calculates a result from a formula.', 'E-commerce':'Supports online purchases.',
  'Microservices':'Splits work across smaller services.', 'API Development':'Connects the interface to backend services.'
}
// Full lockups already contain their label. Keep the name for assistive technology.
const lockups={
  PHP:'php',React:'react',MySQL:'mysql',TypeScript:'typescript',Vite:'vite',Docker:'docker',
  'Mobile Detect':'/stack-logos/mobile-detect.png',Mailgun:'mailgun',PayPal:'paypal',PostgreSQL:'postgresql',Stripe:'stripe',
  AWS:'aws',Debian:'debian-wordmark',Ubuntu:'ubuntu-wordmark',Redis:'redis-wordmark',
  Vue:'vuejs-wordmark',Nginx:'nginx-wordmark',YAML:'yaml'
}
const icons={
  'Laravel 4':'laravel','Laravel Spark':'spark','Symfony VarDumper':'symfony','Doctrine DBAL':'doctrine',
  'WebGL 2':'webgl',MCP:'model-context-protocol-icon',OAuth:'oauth',WebSocket:'websocket',
  SVG:'svg',Composer:'composer',Linux:'linux',Voyager:'/project-icons/laravel-voyager.webp'
}
function imprint(name){
  const image=file=>`<img alt="" draggable="false" loading="lazy" src="${file.startsWith('/')?file:'/stack-logos/'+file+'.svg'}">`
  if(name==='GitHub')return image('github-icon')+image('github')
  if(name==='Laravel')return image('laravel')+image('laravel-type')
  if(lockups[name]||icons[name])return image(lockups[name]||icons[name])
  if(name==='Laravel Nova')return `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="${marks.laravelnova}"/></svg>`
  return `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${symbols[name]||symbols.Engineering}</svg>`
}
const shapes={
  cloud:'M45 145C-5 149 -5 83 28 75C19 40 56 19 83 34C99 0 157 0 171 36C210 23 244 57 225 90C253 125 206 155 175 139C153 160 110 155 99 144Q65 163 45 145Z',
  ticket:'M20 20H220Q220 35 235 35V61C215 61 215 99 235 99V125Q220 125 220 140H20Q20 125 5 125V99C25 99 25 61 5 61V35Q20 35 20 20Z',
  square:'M47 6H193Q213 6 213 26V134Q213 154 193 154H47Q27 154 27 134V26Q27 6 47 6Z',
  burst:'M120 4L139 23L174 6L177 30L220 26L208 54L235 65L213 86L232 111L195 115L193 145L152 134L132 156L105 138L68 154L65 130L23 134L33 109L5 97L26 75L6 50L46 46L50 15L88 29Z',
  oval:'M6 80A114 74 0 1 0 234 80A114 74 0 1 0 6 80Z',
  tag:'M6 80L55 15H217Q234 15 234 32V128Q234 145 217 145H55Z'
}
const styles=[
  ['cloud','#8bdbff','#0079aa',-10],['ticket','#ff917e','#b92426',9],
  ['square','#83b2ff','#084ab6',-9],['burst','#e0b2ff','#6719bc',5],
  ['oval','#ffe267','#006d91',10],['tag','#80efbe','#085b4b',-5]
]
const signature={React:0,Laravel:1,TypeScript:2,Vite:3,MySQL:4}
function sticker([name,description],i,esc){
  const [cut,color,ink,angle]=name==='TypeScript'?styles[2]:styles[i%styles.length]
  const full=lockups[name]||name==='Laravel'||name==='GitHub'
  return `<div class="stack-slot" style="--tilt:${angle}deg;--paper:${color};--print:${ink};--delay:${(i%6)*65}ms">
    <span class="stack-note" id="stack-note-${i}">
      <svg viewBox="0 0 240 160" aria-hidden="true"><path d="${shapes[cut]}" fill="none" stroke="currentColor" stroke-width="1.5"/></svg>
      <b>${esc(name)}</b> ${esc(description)}
    </span>
    <button type="button" class="stack-peel" aria-label="${esc(name)}" aria-expanded="false" aria-controls="stack-note-${i}">
      <span class="stack-face" data-cut="${cut}">
        <span class="stack-front">
          <svg class="stack-paper" viewBox="0 0 240 160" aria-hidden="true">
            <path d="${shapes[cut]}" stroke="#fff8e9" stroke-linejoin="round" stroke-width="8" fill="var(--paper)"/>
            ${cut==='ticket'?`<path d="${shapes[cut]}" transform="translate(12 8) scale(.9)" fill="none" stroke="#632d25" stroke-width="1.5"/>`:''}
            <path d="${shapes[cut]}" fill="url(#stack-grain)"/>
          </svg>
          <span class="stack-ink${full?' lockup':''}${(cut==='cloud'||cut==='ticket')&&name.length<=7?' side':''}${name.length>13?' compact':''}">${imprint(name)}<strong style="--letters:${Math.max(...name.split(' ').map(s=>s.length))}">${esc(name)}</strong></span>
        </span>
        <svg class="stack-back" viewBox="0 0 240 160" aria-hidden="true">
          <path d="${shapes[cut]}" stroke="#fff8e9" stroke-linejoin="round" stroke-width="8" fill="url(#stack-liner)"/>
        </svg>
      </span>
    </button>
  </div>`
}
export function stackBoard(p,esc){
  const tech=p.tech?.length?p.tech:supplemental[p.slug]
  const cards=tech?tech.map(name=>[name,notes[name]||p.title]):stories[p.slug].stages
  if(p.slug==='scayle-commerce-engine')cards.sort(([a],[b])=>(signature[a]??5)-(signature[b]??5))
  return `<section id="stack" class="stack-board" data-style="02" aria-labelledby="stack-title" data-stack="${tech?'tools':'notes'}">
    <svg class="stack-defs" width="0" height="0" aria-hidden="true"><defs>
      <filter id="stack-outline" x="-35%" y="-55%" width="170%" height="210%">
        <feMorphology in="SourceAlpha" operator="dilate" radius="10"/>
        <feGaussianBlur stdDeviation="3"/>
        <feComponentTransfer result="cut"><feFuncA type="linear" slope="12" intercept="-3"/></feComponentTransfer>
        <feFlood flood-color="#fffcf6"/>
        <feComposite in2="cut" operator="in"/>
        <feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge>
      </filter>
      <linearGradient id="stack-liner" x2="1" y2="1">
        <stop stop-color="#b69d81"/><stop offset=".72" stop-color="#fffdf3"/><stop offset="1" stop-color="#dfceb3"/>
      </linearGradient>
      <filter id="stack-noise"><feTurbulence type="fractalNoise" baseFrequency=".67" numOctaves="3" stitchTiles="stitch"/></filter>
      <pattern id="stack-grain" width="96" height="96" patternUnits="userSpaceOnUse">
        <rect width="96" height="96" filter="url(#stack-noise)" opacity=".29"/>
        <path d="M0 75L65 0M0 82L69 0" stroke="white" opacity=".24" stroke-width=".8"/>
      </pattern>
    </defs></svg>
    <svg class="stack-texture" aria-hidden="true"><rect width="100%" height="100%" fill="url(#stack-grain)"/></svg>
    <div class="stack-heading"><small>${esc(p.title)}</small><h2 id="stack-title">${tech?'The stack':'Project notes'}</h2>
      <span>Tap to peel. Drag to stack.</span>
      <div class="stack-options" hidden role="group" aria-label="Sticker style">
        <button type="button" data-choice="01" aria-pressed="false">01 Vinyl</button>
        <button type="button" data-choice="02" aria-pressed="true">02 Paper</button>
      </div>
      <button type="button" class="stack-reset" aria-label="Reset stickers">↺ Reset</button>
    </div>
    <div class="stack-sheet" style="--columns:${cards.length<=3?cards.length:cards.length>9?4:3}">
      ${cards.map((entry,i)=>sticker(entry,i,esc)).join('')}
    </div>
  </section>`
}
