const checks=[
  ['Build','Can I reproduce the change?','I start with the source package for the target release. I adapt the fix and record the changes in a public build recipe.'],
  ['Compare','What changed between builds?','I compare the original package with the patched build. If the original gives inconclusive results, I hold the release.'],
  ['Test','Can dependent software still use it?','I check that the update installs and test the software that depends on the package.'],
  ['Approve','How does the update reach users?','After testing and approval, I publish the package through a signed APT repository. Teams can use their regular update tools.']
]
export const demos={
  gates:`<section class="gp-demo" id="gates"><h2>Before I publish a patch</h2>
    ${checks.map(([name,question,answer],i)=>`<details ${i===0?'open':''}>
      <summary><span>0${i+1} / ${name}</span>${question}</summary><p>${answer}</p>
    </details>`).join('')}
    <a href="https://getpatched.dev/method">Read the release method ↗</a></section>`,
  terminal:`<section class="gp-demo" id="terminal">
    <div><h2><span aria-hidden="true">&gt;_</span> Updating with APT</h2>
    <p>Once the signed repository is configured, teams can update a package with the tools they already use.</p>
      <button type="button" hidden><span aria-hidden="true">↻</span> Replay</button>
    </div>
    <div class="gp-console">
      <div>Simulated session</div>
      <code><span>$ sudo apt update</span><span>Reading package lists… Done</span><span>$ sudo apt install --only-upgrade libxml2</span><span>Unpacking libxml2…</span><span>Setting up libxml2…</span><span>✓ Package updated</span></code>
    </div></section>`
}
