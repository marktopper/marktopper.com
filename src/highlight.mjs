import hljs from 'highlight.js'
import {parseFragment} from 'parse5'

// The archive also contains file trees, command transcripts and natural-language prompts.
hljs.registerLanguage('transcript',()=>({contains:[
  {scope:'meta',match:/^\$ /},
  {scope:'keyword',match:/\b(?:curl|gpg|sudo|sudoedit|install|apt-get|apt-cache|validate|plan|apply|Review|Handle|Build)\b/},
  {scope:'attribute',match:/^[\w-]+(?=:)/},
  {scope:'literal',match:/--?[\w-]+/},
  {scope:'string',match:/https?:\/\/\S+|\/[\w./-]+/},
  {scope:'title',match:/[\w.-]+\//},
  {scope:'addition',match:/^\+ .*/},
  {scope:'comment',match:/^= .*/}
]}))
hljs.registerLanguage('blade',()=>({
  subLanguage:'xml',contains:[{scope:'keyword',match:/@\w+/},{begin:/\{\{/,end:/\}\}/,subLanguage:'php'}]
}))

function infer(text){
  if(/^\s*@extends/.test(text))return 'blade'
  if(/^\s*</.test(text)&&!/^\s*<\?php/.test(text))return 'xml'
  if(/^\s*\.[\w-]+[,{]/.test(text))return 'css'
  if(/^\s*(?:<\?php|Route::|\$\w|public function|if \(\$)/.test(text))return 'php'
  if(/^(?:[\w.-]+\/|validate\b|plan |apply |Review |Handle |Build )/.test(text))return 'transcript'
}
function paint(source,lang){
  if(lang&&hljs.getLanguage(lang))return hljs.highlight(source,{language:lang,ignoreIllegals:true}).value
  return hljs.highlightAuto(source,['php','javascript','typescript','bash','yaml','json','xml','css','sql']).value
}
function highlight(escaped,language){
  const text=parseFragment(escaped).childNodes.map(node=>node.value).join('')
  if(!language&&text.startsWith('validate\nprojects:'))return paint('validate\n','transcript')+paint(text.slice(9),'yaml')
  return paint(text,language||infer(text))
}

// Apply presentation after review fingerprints are recorded so styling never resets approvals.
export function highlightBlocks(html){
  return html.replace(/(<pre><code(?: class="language-([^"]+)")?>)([^<]*)(<\/code><\/pre>)/g,
    (_,start,language,body,end)=>start+highlight(body,language)+end)
    .replace(/(<code><span class="gp-step">[\s\S]*?<\/code>)/g,block=>
      block.replace(/(<span(?: class="gp-command")?>)([^<]*)(<\/span>)/g,
        (_,start,body,end)=>start+highlight(body,'transcript')+end))
}
