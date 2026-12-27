export const teaMachine=`<section id="vending" aria-labelledby="tea-heading">
  <link rel="stylesheet" href="/tea.css">
  <div class="tea-copy">
    <h2 id="tea-heading">Watch a clip.<br>Get an iced tea.</h2>
    <p>I made the campaign video play on a Fuze Tea vending machine. Press Play to try it here with a short replacement clip.</p>
    <output>Watch to the end to see the bottle drop.</output>
  </div>
  <div class="tea-machine">
    <img src="/showcase/cabinet.webp" width="627" height="1100" alt="Fuze Tea vending machine" loading="lazy">
    <video controls playsinline muted preload="none" src="/showcase/tea.mp4" aria-label="Sample clip of a woman drinking peach iced tea by the Copenhagen waterfront"></video>
    <button class="tea-screen" hidden type="button">Press to watch an ad for a free iced tea</button>
    <button class="tea-start" hidden type="button">Play</button>
    <div class="tea-slot" aria-hidden="true"><div class="tea-drink" style="background-image:url(/showcase/roll.webp)"></div></div>
  </div>
  <script type="module" src="/tea.js"></script>
</section>`
