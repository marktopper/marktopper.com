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
    <a href="https://getpatched.dev/method">Read the release method →</a></section>`,
  terminal:`<section class="gp-demo" id="terminal">
    <div><h2><span aria-hidden="true">&gt;_</span> Updating with APT</h2>
      <p>On Ubuntu 22.04 (Jammy, amd64), add the signed GetPatched repository once. APT can then select its packages during normal upgrades.</p>
      <p>Compare the primary fingerprint with a trusted copy of the <a href="https://github.com/getpatched/platform/blob/main/site/keys/getpatched-archive-key-fingerprint.txt">published fingerprint</a>. Stop if it differs or if APT proposes removals or downgrades.</p>
      <button type="button" hidden><span aria-hidden="true">↻</span> Replay</button>
      <a href="https://github.com/getpatched/platform/blob/main/docs/public-apt.md#configure-the-signed-archive">Full setup instructions →</a>
    </div>
    <div class="gp-console">
      <div>Simulated session · Ubuntu 22.04</div>
      <code><span class="gp-step">01 / Verify the archive key</span><span class="gp-command">$ curl -fsSLo archive.asc https://getpatched.dev/keys/getpatched-archive-key.asc</span><span class="gp-command">$ gpg --show-keys --fingerprint archive.asc</span><span>Manual check · One primary key, fingerprint matches</span><span class="gp-command">$ gpg --dearmor -o archive.gpg archive.asc</span><span class="gp-command">$ sudo install -Dm644 archive.gpg /etc/apt/keyrings/getpatched.gpg</span></code>
      <code><span class="gp-step">02 / Add the signed source</span><span class="gp-command">$ sudoedit /etc/apt/sources.list.d/getpatched.sources</span><span>Types: deb deb-src</span><span>URIs: https://repo.getpatched.dev</span><span>Suites: jammy</span><span>Components: main</span><span>Architectures: amd64</span><span>Signed-By: /etc/apt/keyrings/getpatched.gpg</span></code>
      <code><span class="gp-step">03 / Review the update</span><span class="gp-command">$ sudo apt-get update</span><span class="gp-command">$ apt-cache policy libgit2-1.1</span><span>Manual check · Candidate and repository match the release</span><span class="gp-command">$ apt-get --simulate install --no-remove --only-upgrade libgit2-1.1</span><span>Review · No removals or downgrades</span><span class="gp-command">$ sudo apt-get install --no-remove --only-upgrade libgit2-1.1</span><span>✓ Package updated</span></code>
    </div></section>`
}
