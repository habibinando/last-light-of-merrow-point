/* ==========================================================================
   scenes.js — the four SVG scenes as template literals, injected into
   #sceneBox by injectScenes() before init() wires the hotspots.
   Inline SVG (not <img> or fetch) so every hotspot stays a real DOM node
   and the game opens from file:// with zero network loads.
   Ground Floor, Lamp Room and Shore use local photo backgrounds
   (assets/ground-bg.jpg, lamp-bg.jpg, shore-bg.jpg — Gemini art for
   Shore, Canva art for the others) with SVG hotspots + puzzle art
   overlaid; Study keeps its photo background. The Canva shore art is
   NOT used: it carries a stock watermark.
   ========================================================================== */
'use strict';

/* The lighthouse cat, drawn once here and placed in every scene — one
   small silhouette with amber eyes, so she reads as a character even
   at contact-sheet size. Her state is a class away: refreshCat() in
   puzzles.js raises her tail when the mirrors align and curls her
   asleep once the lamp is lit. pointer-events none, so the click
   always lands on her hotspot ring, not on the art. */
function catGroup(x, y){
  return '<g class="lighthouse-cat" transform="translate(' + x + ',' + y + ')" aria-hidden="true" pointer-events="none">' +
    '<path class="cat-tail" d="M-12 14 Q-24 8 -20 -6" fill="none" stroke="#d9b45b" stroke-width="3" stroke-linecap="round" style="transform-box:fill-box;transform-origin:85% 90%"/>' +
    '<ellipse cx="0" cy="8" rx="13" ry="11" fill="#141c2e" stroke="#d9b45b" stroke-width="1.5"/>' +
    '<circle cx="3" cy="-8" r="8.5" fill="#141c2e" stroke="#d9b45b" stroke-width="1.5"/>' +
    '<path d="M-3 -14 L-5 -22 L1 -16 Z" fill="#141c2e" stroke="#d9b45b" stroke-width="1.2"/>' +
    '<path d="M8 -15 L11 -23 L13 -15 Z" fill="#141c2e" stroke="#d9b45b" stroke-width="1.2"/>' +
    '<circle class="cat-eye cat-eye-open" cx="0" cy="-9" r="1.7" fill="#ffb347"/>' +
    '<circle class="cat-eye cat-eye-open" cx="6" cy="-9" r="1.7" fill="#ffb347"/>' +
    '<path class="cat-eye cat-eye-shut" d="M-2 -9 Q0 -7 2 -9 M4 -9 Q6 -7 8 -9" fill="none" stroke="#ffb347" stroke-width="1.4" stroke-linecap="round" style="display:none"/>' +
  '</g>';
}

var SCENE_SVGS = {
shore: `<svg id="scene-shore" class="scene-svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="group" aria-label="The rocky shore below the lighthouse">
  <image class="scene-photo" href="assets/shore-bg.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="none"/>
  <!-- Bronze plaque plate, set into the stone path BESIDE its hotspot
       ring (ring centre 430,452): the plate used to sit exactly on the
       ring and swallow it in amber. The ring now reads on the rock. -->
  <g>
    <rect x="478" y="448" width="88" height="52" rx="4" style="fill:var(--amber-deep)"/>
    <rect x="486" y="456" width="72" height="36" rx="2" fill="none" style="stroke:var(--amber-soft)" stroke-width="1.5"/>
    <text x="522" y="472" text-anchor="middle" style="fill:var(--bone);font-size:11px;font-family:var(--font-ui)">MERROW</text>
    <text x="522" y="485" text-anchor="middle" style="fill:var(--bone);font-size:11px;font-family:var(--font-ui)">POINT · 1897</text>
  </g>
  <g>
    <path d="M275 460 Q325 430 370 460 L355 482 L290 482 Z" style="fill:var(--panel-soft)"/>
    <path d="M320 430 L320 385 M320 385 L350 415 M320 385 L292 415" style="stroke:var(--bone-dim)" stroke-width="3" fill="none"/>
  </g>
  <g class="fog" aria-hidden="true">
    <ellipse cx="300" cy="330" rx="220" ry="26" style="fill:var(--teal-mist)" opacity=".12"/>
    <ellipse cx="700" cy="360" rx="260" ry="30" style="fill:var(--teal-mist)" opacity=".10"/>
    <ellipse cx="500" cy="300" rx="180" ry="20" style="fill:var(--bone)" opacity=".06"/>
  </g>
  <g class="rain" aria-hidden="true">
    <line x1="60" y1="40" x2="52" y2="64"/><line x1="150" y1="90" x2="142" y2="114"/><line x1="240" y1="30" x2="232" y2="54"/><line x1="330" y1="110" x2="322" y2="134"/><line x1="420" y1="50" x2="412" y2="74"/><line x1="510" y1="120" x2="502" y2="144"/><line x1="600" y1="40" x2="592" y2="64"/><line x1="690" y1="130" x2="682" y2="154"/><line x1="780" y1="60" x2="772" y2="84"/><line x1="870" y1="110" x2="862" y2="134"/><line x1="120" y1="200" x2="112" y2="224"/><line x1="300" y1="240" x2="292" y2="264"/><line x1="480" y1="210" x2="472" y2="234"/><line x1="660" y1="250" x2="652" y2="274"/><line x1="840" y1="210" x2="832" y2="234"/><line x1="920" y1="40" x2="912" y2="64"/>
  </g>
  <g class="rain rain2" aria-hidden="true">
    <line x1="90" y1="70" x2="84" y2="92"/><line x1="270" y1="150" x2="264" y2="172"/><line x1="450" y1="80" x2="444" y2="102"/><line x1="630" y1="170" x2="624" y2="192"/><line x1="810" y1="90" x2="804" y2="112"/><line x1="180" y1="260" x2="174" y2="282"/><line x1="540" y1="260" x2="534" y2="282"/><line x1="900" y1="180" x2="894" y2="202"/>
  </g>
  <!-- Third rain layer: only the storm's last minute calls it out.
       Hidden until #sceneBox carries .storm-peak (ui.js, updateTimer),
       so the shore visibly thickens as dawn closes in. -->
  <g class="rain rain3" aria-hidden="true">
    <line x1="30" y1="120" x2="24" y2="142"/><line x1="130" y1="30" x2="124" y2="52"/><line x1="210" y1="170" x2="204" y2="192"/><line x1="350" y1="60" x2="344" y2="82"/><line x1="470" y1="150" x2="464" y2="172"/><line x1="570" y1="20" x2="564" y2="42"/><line x1="660" y1="110" x2="654" y2="132"/><line x1="750" y1="190" x2="744" y2="212"/><line x1="830" y1="30" x2="824" y2="52"/><line x1="930" y1="140" x2="924" y2="162"/><line x1="60" y1="250" x2="54" y2="272"/><line x1="400" y1="260" x2="394" y2="282"/>
  </g>
  ${catGroup(90, 420)}
  <g class="hotspot" tabindex="0" role="button" data-hotspot="loose-rock" data-cursor="use" data-tip="Shift the Loose Rock" aria-label="Loose rock">
    <!-- NOTE: cy=440 (not 480): the VN card (#vnCard, screen y 638-708)
         covers viewBox y>=478 on the left, so a lower ring is unclickable. -->
    <circle class="ring" cx="200" cy="440" r="26"/>
    <circle class="hit" cx="200" cy="440" r="34"/>
    <text class="hot-label" x="200" y="396" text-anchor="middle">Loose rock</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="plaque" data-cursor="inspect" data-tip="Inspect the Bronze Plaque" aria-label="Bronze plaque">
    <circle class="ring" cx="430" cy="452" r="30"/>
    <circle class="hit" cx="430" cy="452" r="48"/>
    <text class="hot-label" x="430" y="400" text-anchor="middle">Bronze plaque</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="gate" data-cursor="use" data-tip="Unlock the Iron Gate" aria-label="Iron gate">
    <circle class="ring" cx="684" cy="354" r="30"/>
    <circle class="hit" cx="684" cy="354" r="52"/>
    <text class="hot-label" x="684" y="265" text-anchor="middle">Iron gate</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="boat" data-cursor="inspect" data-tip="Inspect the Beached Boat" aria-label="Beached boat">
    <circle class="ring" cx="322" cy="462" r="28"/>
    <circle class="hit" cx="322" cy="462" r="44"/>
    <text class="hot-label" x="322" y="368" text-anchor="middle">Beached boat</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="sea" data-cursor="inspect" data-tip="Watch the Storm Sea" aria-label="Storm sea">
    <circle class="ring" cx="158" cy="319" r="26"/>
    <circle class="hit" cx="158" cy="319" r="40"/>
    <text class="hot-label" x="158" y="268" text-anchor="middle">Storm sea</text>
  </g>
  <!-- Tide post: a wooden gauge nailed to the rocks, its waterline
       marks worn smooth by the sea. It tells which channel is open
       tonight — the third leg of the signal deduction. -->
  <g aria-hidden="true">
    <rect x="556" y="292" width="8" height="76" rx="3" style="fill:#5a4632" stroke="#2e2418" stroke-width="1.5"/>
    <path d="M556 312 L564 312 M556 330 L564 330 M556 348 L564 348" style="stroke:var(--bone)" stroke-width="2"/>
    <path d="M540 372 Q556 362 572 372 Q588 362 604 372" fill="none" style="stroke:var(--teal-mist)" stroke-width="2"/>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="tide" data-cursor="inspect" data-tip="Read the Tide Gauge" aria-label="Tide gauge">
    <circle class="ring" cx="560" cy="330" r="26"/>
    <circle class="hit" cx="560" cy="330" r="40"/>
    <text class="hot-label" x="560" y="286" text-anchor="middle">Tide gauge</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="shiplog" data-cursor="inspect" data-tip="Read the Waterlogged Logbook" aria-label="Waterlogged logbook">
    <circle class="ring" cx="880" cy="450" r="26"/>
    <circle class="hit" cx="880" cy="450" r="40"/>
    <text class="hot-label" x="880" y="406" text-anchor="middle">Waterlogged logbook</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="cat" data-cursor="use" data-tip="Pet the Lighthouse Cat" aria-label="Lighthouse cat">
    <circle class="ring" cx="90" cy="420" r="26"/>
    <circle class="hit" cx="90" cy="420" r="34"/>
    <text class="hot-label" x="90" y="376" text-anchor="middle">Lighthouse cat</text>
  </g>
</svg>`,
ground: `<svg id="scene-ground" class="scene-svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="group" aria-label="The lighthouse ground floor" hidden>
  <image class="scene-photo" href="assets/ground-bg.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="none"/>
  ${catGroup(560, 430)}
  <g class="hotspot" tabindex="0" role="button" data-hotspot="door" data-cursor="use" data-tip="Push the Heavy Door" aria-label="Heavy door">
    <circle class="ring" cx="147" cy="278" r="30"/>
    <circle class="hit" cx="147" cy="278" r="60"/>
    <text class="hot-label" x="147" y="195" text-anchor="middle">Heavy door</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="oil-can" data-cursor="use" data-tip="Take the Oil Can" aria-label="Oil can">
    <circle class="ring" cx="67" cy="456" r="26"/>
    <circle class="hit" cx="67" cy="456" r="44"/>
    <text class="hot-label" x="67" y="390" text-anchor="middle">Oil can</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="matches" data-cursor="use" data-tip="Take the Box of Matches" aria-label="Box of matches">
    <circle class="ring" cx="902" cy="462" r="26"/>
    <circle class="hit" cx="902" cy="462" r="42"/>
    <text class="hot-label" x="902" y="395" text-anchor="middle">Box of matches</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="journal" data-cursor="inspect" data-tip="Read Bram's Journal" aria-label="Keeper's journal">
    <circle class="ring" cx="439" cy="298" r="28"/>
    <circle class="hit" cx="439" cy="298" r="48"/>
    <text class="hot-label" x="439" y="225" text-anchor="middle">Keeper's journal</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="chart" data-cursor="inspect" data-tip="Inspect the Ship's Chart" aria-label="Ship's chart">
    <circle class="ring" cx="388" cy="190" r="26"/>
    <circle class="hit" cx="388" cy="190" r="40"/>
    <text class="hot-label" x="388" y="110" text-anchor="middle">Ship's chart</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="stairs" data-cursor="nav" data-tip="Climb to the Study" aria-label="Stairs to the study">
    <circle class="ring" cx="787" cy="243" r="30"/>
    <circle class="hit" cx="787" cy="243" r="60"/>
    <text class="hot-label" x="787" y="130" text-anchor="middle">Stairs to the study</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="wren-letter" data-cursor="inspect" data-tip="Open Wren's Satchel" aria-label="Wren's satchel">
    <circle class="ring" cx="240" cy="460" r="26"/>
    <circle class="hit" cx="240" cy="460" r="40"/>
    <text class="hot-label" x="240" y="416" text-anchor="middle">Wren's satchel</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="pipe" data-cursor="inspect" data-tip="Look at Bram's Pipe" aria-label="Bram's pipe">
    <circle class="ring" cx="600" cy="300" r="24"/>
    <circle class="hit" cx="600" cy="300" r="38"/>
    <text class="hot-label" x="600" y="256" text-anchor="middle">Bram's pipe</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="cat" data-cursor="use" data-tip="Pet the Lighthouse Cat" aria-label="Lighthouse cat">
    <circle class="ring" cx="560" cy="430" r="26"/>
    <circle class="hit" cx="560" cy="430" r="34"/>
    <text class="hot-label" x="560" y="386" text-anchor="middle">Lighthouse cat</text>
  </g>
</svg>`,
study: `<svg id="scene-study" class="scene-svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="group" aria-label="The keeper's study" hidden>
  <defs><radialGradient id="mglowGrad" cx="50%" cy="50%" r="50%"><stop offset="0%" style="stop-color:var(--amber)" stop-opacity=".85"/><stop offset="100%" style="stop-color:var(--amber)" stop-opacity="0"/></radialGradient><linearGradient id="goldFrame" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#6d4f16"/><stop offset="28%" stop-color="#d9b45b"/><stop offset="50%" stop-color="#f7dd9a"/><stop offset="72%" stop-color="#a87f2e"/><stop offset="100%" stop-color="#5e4413"/></linearGradient><linearGradient id="glassGrad" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f172a" stop-opacity=".82"/><stop offset="35%" stop-color="#27344d" stop-opacity=".6"/><stop offset="55%" stop-color="#ffbe64" stop-opacity=".22"/><stop offset="78%" stop-color="#1b2740" stop-opacity=".62"/><stop offset="100%" stop-color="#0d1322" stop-opacity=".85"/></linearGradient><linearGradient id="stoneGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#434a58"/><stop offset="55%" stop-color="#262b36"/><stop offset="100%" stop-color="#14171e"/></linearGradient><radialGradient id="doorGlow" cx="50%" cy="88%" r="75%"><stop offset="0%" stop-color="#ffd98a" stop-opacity=".95"/><stop offset="45%" stop-color="#c77f1f" stop-opacity=".65"/><stop offset="100%" stop-color="#1a1208" stop-opacity=".9"/></radialGradient></defs>
  <image class="scene-photo" href="assets/study-bg.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="none"/>
  <rect x="60" y="120" width="120" height="150" rx="6" style="fill:#1a1210" stroke="var(--amber-deep)" stroke-width="3"/>
  <rect x="70" y="130" width="100" height="130" rx="4" style="fill:#0d0a08" stroke="var(--amber-deep)" stroke-width="1.5"/>
  <circle cx="68" cy="128" r="2.5" style="fill:var(--amber-soft)" stroke="#7a4d12" stroke-width=".5"/>
  <circle cx="172" cy="128" r="2.5" style="fill:var(--amber-soft)" stroke="#7a4d12" stroke-width=".5"/>
  <circle cx="68" cy="262" r="2.5" style="fill:var(--amber-soft)" stroke="#7a4d12" stroke-width=".5"/>
  <circle cx="172" cy="262" r="2.5" style="fill:var(--amber-soft)" stroke="#7a4d12" stroke-width=".5"/>
  <circle cx="105" cy="165" r="14" style="fill:var(--panel)" stroke="var(--amber-deep)" stroke-width="3"/>
  <path d="M105 165 L105 153 M105 165 L115 165" style="stroke:var(--amber-soft)" stroke-width="2"/>
  <circle cx="152" cy="152" r="11" fill="none" style="stroke:var(--line)" stroke-width="2"/>
  <circle id="safeLockLight" cx="152" cy="152" r="7" style="fill:var(--danger)"/>
  <circle cx="84" cy="215" r="6" style="fill:var(--panel)" stroke="var(--amber-deep)" stroke-width="2"/>
  <circle cx="106" cy="215" r="6" style="fill:var(--panel)" stroke="var(--amber-deep)" stroke-width="2"/>
  <circle cx="128" cy="215" r="6" style="fill:var(--panel)" stroke="var(--amber-deep)" stroke-width="2"/>
  <circle cx="150" cy="215" r="6" style="fill:var(--panel)" stroke="var(--amber-deep)" stroke-width="2"/>
  <path d="M682 540 L682 362 Q735 306 788 362 L788 540 Z" fill="url(#stoneGrad)" stroke="#0d0f14" stroke-width="3"/>
  <path d="M726 326 L744 326 L740 348 L730 348 Z" fill="#2e3440" stroke="#0d0f14" stroke-width="1.5"/>
  <path d="M694 540 L694 370 Q735 324 776 370 L776 540 Z" fill="url(#doorGlow)"/>
  <path d="M682 420 L694 420 M776 420 L788 420 M682 478 L694 478 M776 478 L788 478" stroke="rgba(0,0,0,.45)" stroke-width="2" fill="none"/>
  <g id="doorReceiver" opacity="0">
    <circle cx="735" cy="400" r="10" fill="none" style="stroke:var(--amber)" stroke-width="2.5"/>
    <circle cx="735" cy="400" r="4" style="fill:var(--amber)"/>
  </g>
  <g aria-hidden="true">
    <line id="beamS0" class="beam dim" x1="240" y1="330" x2="368" y2="190"/>
    <line id="beamS1" class="beam" x1="368" y1="190" x2="530" y2="118"/>
    <line id="beamS2" class="beam" x1="530" y1="118" x2="630" y2="245"/>
    <line id="beamS3" class="beam" x1="630" y1="245" x2="735" y2="400"/>
    <path class="guide-mark" d="M304 260 L312 268 L304 276 L296 268 Z" style="fill:var(--amber)" opacity=".8"/>
    <path class="guide-mark" d="M449 154 L457 162 L449 170 L441 162 Z" style="fill:var(--amber)" opacity=".8"/>
    <path class="guide-mark" d="M580 181 L588 189 L580 197 L572 189 Z" style="fill:var(--amber)" opacity=".8"/>
  </g>
  <g class="dust" aria-hidden="true">
    <circle cx="250" cy="120" r="2" style="fill:var(--bone);animation-delay:-1s"/><circle cx="380" cy="90" r="1.6" style="fill:var(--bone);animation-delay:-3s"/><circle cx="470" cy="150" r="2.2" style="fill:var(--bone);animation-delay:-5s"/><circle cx="560" cy="100" r="1.5" style="fill:var(--bone);animation-delay:-2s"/><circle cx="640" cy="170" r="2" style="fill:var(--bone);animation-delay:-6s"/><circle cx="310" cy="200" r="1.6" style="fill:var(--bone);animation-delay:-4s"/><circle cx="720" cy="120" r="1.8" style="fill:var(--bone);animation-delay:-7s"/><circle cx="180" cy="240" r="2" style="fill:var(--bone);animation-delay:-2.5s"/><circle cx="520" cy="240" r="1.5" style="fill:var(--bone);animation-delay:-2.5s"/><circle cx="850" cy="300" r="2" style="fill:var(--bone);animation-delay:-4.5s"/>
  </g>
  <!-- Second dust layer: the study's air thickens with the storm's
       last minute, same rule as the third rain layer on the Shore. -->
  <g class="dust dust2" aria-hidden="true">
    <circle cx="220" cy="160" r="1.8" style="fill:var(--bone);animation-delay:-2s"/><circle cx="430" cy="110" r="2" style="fill:var(--bone);animation-delay:-6s"/><circle cx="590" cy="200" r="1.6" style="fill:var(--bone);animation-delay:-1s"/><circle cx="680" cy="220" r="2.1" style="fill:var(--bone);animation-delay:-4s"/><circle cx="780" cy="160" r="1.5" style="fill:var(--bone);animation-delay:-7s"/><circle cx="350" cy="260" r="1.9" style="fill:var(--bone);animation-delay:-3s"/>
  </g>
  <g class="mirror" id="mirror1" data-mirror="m1" data-angle="270">
    <circle class="mglow" cx="368" cy="190" r="70" style="fill:url(#mglowGrad)" opacity=".12"/>
    <ellipse cx="368" cy="190" rx="30" ry="62" fill="url(#glassGrad)"/>
    <ellipse cx="368" cy="190" rx="30" ry="62" fill="none" stroke="url(#goldFrame)" stroke-width="5"/>
    <ellipse cx="368" cy="190" rx="26" ry="58" fill="none" stroke="#241a06" stroke-width="1" opacity=".8"/>
    <g class="mirror-rotor">
      <line class="mirror-stripe" x1="368" y1="142" x2="368" y2="238"/>
      <circle class="mirror-dot" cx="368" cy="142" r="5"/>
      <circle class="mirror-pivot" cx="368" cy="190" r="3.5"/>
    </g>
  </g>
  <g class="mirror" id="mirror2" data-mirror="m2" data-angle="0">
    <circle class="mglow" cx="530" cy="118" r="70" style="fill:url(#mglowGrad)" opacity=".12"/>
    <ellipse cx="530" cy="118" rx="30" ry="62" fill="url(#glassGrad)"/>
    <ellipse cx="530" cy="118" rx="30" ry="62" fill="none" stroke="url(#goldFrame)" stroke-width="5"/>
    <ellipse cx="530" cy="118" rx="26" ry="58" fill="none" stroke="#241a06" stroke-width="1" opacity=".8"/>
    <g class="mirror-rotor">
      <line class="mirror-stripe" x1="530" y1="70" x2="530" y2="166"/>
      <circle class="mirror-dot" cx="530" cy="70" r="5"/>
      <circle class="mirror-pivot" cx="530" cy="118" r="3.5"/>
    </g>
  </g>
  <!-- The homecoming reflection (E-1): what the middle mirror shows
       once the lamp is lit and the Merryweather turns for home. A
       small ship, warm against the cold glass, sails in the mirror
       only — #scene-study.homecoming reveals it (lamp.js, showWinCard).
       It sits above the glass so it reads as a reflection, not a
       sticker on the wall. -->
  <g id="homeReflection" aria-hidden="true">
    <circle cx="530" cy="118" r="26" style="fill:var(--amber)" opacity=".18"/>
    <g class="home-ship">
      <path d="M510 132 L550 132 L544 142 L516 142 Z" style="fill:var(--ink-deep)"/>
      <path d="M530 132 L530 104" style="stroke:var(--ink-deep)" stroke-width="3"/>
      <path d="M533 106 L548 128 L533 128 Z" style="fill:var(--bone)" opacity=".95"/>
      <path d="M527 108 L516 128 L527 128 Z" style="fill:var(--amber-soft)" opacity=".9"/>
    </g>
  </g>
  <g class="mirror" id="mirror3" data-mirror="m3" data-angle="90">
    <circle class="mglow" cx="630" cy="245" r="70" style="fill:url(#mglowGrad)" opacity=".12"/>
    <ellipse cx="630" cy="245" rx="30" ry="62" fill="url(#glassGrad)"/>
    <ellipse cx="630" cy="245" rx="30" ry="62" fill="none" stroke="url(#goldFrame)" stroke-width="5"/>
    <ellipse cx="630" cy="245" rx="26" ry="58" fill="none" stroke="#241a06" stroke-width="1" opacity=".8"/>
    <g class="mirror-rotor">
      <line class="mirror-stripe" x1="630" y1="197" x2="630" y2="293"/>
      <circle class="mirror-dot" cx="630" cy="197" r="5"/>
      <circle class="mirror-pivot" cx="630" cy="245" r="3.5"/>
    </g>
  </g>
  ${catGroup(620, 430)}
  <g class="hotspot" tabindex="0" role="button" data-hotspot="safe" data-cursor="use" data-tip="Open the Wall Safe" aria-label="Wall safe">
    <circle class="ring" cx="120" cy="195" r="30"/>
    <circle class="hit" cx="120" cy="195" r="56"/>
    <text class="hot-label" x="120" y="90" text-anchor="middle">Wall safe</text>
  </g>
  <g class="hotspot mirror-hot" tabindex="0" role="button" data-hotspot="mirror1" data-cursor="use" data-tip="Turn the Mirror — Aim the Beam" aria-label="First mirror">
    <circle class="ring" cx="368" cy="190" r="30"/>
    <circle class="hit" cx="368" cy="190" r="52"/>
    <text class="hot-label" x="368" y="92" text-anchor="middle">Mirror one</text>
  </g>
  <g class="hotspot mirror-hot" tabindex="0" role="button" data-hotspot="mirror2" data-cursor="use" data-tip="Turn the Mirror — Aim the Beam" aria-label="Second mirror">
    <circle class="ring" cx="530" cy="118" r="30"/>
    <circle class="hit" cx="530" cy="118" r="52"/>
    <text class="hot-label" x="530" y="20" text-anchor="middle">Mirror two</text>
  </g>
  <g class="hotspot mirror-hot" tabindex="0" role="button" data-hotspot="mirror3" data-cursor="use" data-tip="Turn the Mirror — Aim the Beam" aria-label="Third mirror">
    <circle class="ring" cx="630" cy="245" r="30"/>
    <circle class="hit" cx="630" cy="245" r="52"/>
    <text class="hot-label" x="630" y="140" text-anchor="middle">Mirror three</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="desk" data-cursor="inspect" data-tip="Inspect Bram's Desk" aria-label="Keeper's desk">
    <circle class="ring" cx="321" cy="390" r="28"/>
    <circle class="hit" cx="321" cy="390" r="60"/>
    <text class="hot-label" x="321" y="310" text-anchor="middle">Keeper's desk</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="letter" data-cursor="inspect" data-tip="Read Bram's Letter" aria-label="Bram's letter">
    <circle class="ring" cx="380" cy="358" r="24"/>
    <circle class="hit" cx="380" cy="358" r="38"/>
    <text class="hot-label" x="380" y="300" text-anchor="middle">Bram's letter</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="lampdoor" data-cursor="nav" data-tip="Enter the Lamp Room" aria-label="Door to the lamp room">
    <circle class="ring" cx="735" cy="420" r="30"/>
    <circle class="hit" cx="735" cy="420" r="56"/>
    <text class="hot-label" x="735" y="280" text-anchor="middle">Lamp room door</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="photo" data-cursor="inspect" data-tip="Look at the Old Photograph" aria-label="Old photograph">
    <circle class="ring" cx="520" cy="430" r="24"/>
    <circle class="hit" cx="520" cy="430" r="38"/>
    <text class="hot-label" x="520" y="386" text-anchor="middle">Old photograph</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="cat" data-cursor="use" data-tip="Pet the Lighthouse Cat" aria-label="Lighthouse cat">
    <circle class="ring" cx="620" cy="430" r="26"/>
    <circle class="hit" cx="620" cy="430" r="34"/>
    <text class="hot-label" x="620" y="386" text-anchor="middle">Lighthouse cat</text>
  </g>
</svg>`,
lamp: `<svg id="scene-lamp" class="scene-svg" viewBox="0 0 960 540" preserveAspectRatio="xMidYMid slice" role="group" aria-label="The lamp room at the top of the lighthouse" hidden>
  <defs>
    <radialGradient id="lampGlow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" style="stop-color:var(--amber)"/>
      <stop offset="100%" style="stop-color:var(--amber)" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <image class="scene-photo" href="assets/lamp-bg.jpg" x="0" y="0" width="960" height="540" preserveAspectRatio="none"/>
  <!-- Dark shade over the photo's lamp: the Canva photo shows the lens
       already blazing gold, which lies about the puzzle state. The shade
       keeps the lamp dark until it is lit — lightLamp() fades it to 0
       and resetGame() restores it. The code-drawn fresnel rings and
       gears sit above the shade and stay visible. -->
  <ellipse id="lampShade" cx="480" cy="225" rx="170" ry="120" fill="#0a0f1c" opacity="0.88"/>
  <rect id="dawnSky" x="0" y="0" width="960" height="540" style="fill:var(--amber-deep)"/>
  <!-- Warm sea band: the second dawn stage (dawn-sea), the horizon
       catching fire under the sky before the ship sails in. -->
  <rect id="dawnSea" x="0" y="452" width="960" height="88" style="fill:var(--amber)"/>
  <g id="dawnShip" aria-hidden="true">
    <path d="M810 218 L886 218 L874 236 L822 236 Z" style="fill:var(--ink-deep)"/>
    <path d="M846 218 L846 182" style="stroke:var(--ink-deep)" stroke-width="4"/>
    <path d="M850 186 L876 214 L850 214 Z" style="fill:var(--bone)" opacity=".9"/>
  </g>
  <circle id="glowCircle" cx="480" cy="255" r="120" style="fill:url(#lampGlow)" opacity="0"/>
  <g id="fresnelRings" aria-hidden="true">
    <circle cx="480" cy="255" r="52" fill="none" style="stroke:var(--line)" stroke-width="2" opacity=".6"/>
    <circle cx="480" cy="255" r="62" fill="none" style="stroke:var(--line)" stroke-width="2" opacity=".45"/>
    <path d="M480 193 L480 201 M480 309 L480 317 M418 255 L426 255 M534 255 L542 255 M437 212 L443 218 M523 212 L517 218 M437 298 L443 292 M523 298 L517 292" style="stroke:var(--line)" stroke-width="2" opacity=".6"/>
  </g>
  <circle id="lampBulb" cx="497" cy="183" r="36" style="fill:url(#lampGlow)" opacity="0.08" stroke="var(--amber-soft)" stroke-width="2"/>
  <path id="beamLeft" d="M440 255 L60 190 L60 320 Z" style="fill:var(--amber)" opacity="0"/>
  <path id="beamRight" d="M520 255 L900 190 L900 320 Z" style="fill:var(--amber)" opacity="0"/>
  <g>
    <rect id="tankGauge" x="730" y="330" width="70" height="14" rx="7" style="fill:var(--ink)"/>
    <rect id="tankLevel" x="732" y="332" width="0" height="10" rx="5" style="fill:var(--amber)"/>
    <path d="M747 330 L747 344 M765 330 L765 344 M782 330 L782 344" style="stroke:var(--line)" stroke-width="1.5"/>
  </g>
  <g id="gearGroup" aria-hidden="true">
    <circle cx="575" cy="385" r="40" fill="none" stroke="var(--amber)" stroke-width="3" opacity=".85"/>
    <circle cx="575" cy="385" r="28" fill="none" stroke="var(--amber-soft)" stroke-width="2" opacity=".7"/>
    <rect x="570" y="337" width="10" height="12" rx="2" style="fill:var(--amber)" opacity=".9"/>
    <rect x="570" y="421" width="10" height="12" rx="2" style="fill:var(--amber)" opacity=".9"/>
    <rect x="527" y="380" width="12" height="10" rx="2" style="fill:var(--amber)" opacity=".9"/>
    <rect x="611" y="380" width="12" height="10" rx="2" style="fill:var(--amber)" opacity=".9"/>
    <g stroke="var(--amber)" stroke-width="4" stroke-linecap="round">
      <path d="M575 385 L575 353"/><path d="M575 385 L575 417"/>
      <path d="M575 385 L543 385"/><path d="M575 385 L607 385"/>
    </g>
    <circle cx="575" cy="385" r="8" style="fill:var(--amber-deep)"/>
  </g>
  <g aria-hidden="true" transform="rotate(-6 715 440)">
    <rect x="698" y="420" width="34" height="42" rx="2" style="fill:#e8dcc0" stroke="#8a7a5a" stroke-width="1.5"/>
    <path d="M706 428 L724 428 M706 436 L724 436 M706 444 L718 444" style="stroke:#6b5a3a" stroke-width="1.5"/>
    <path d="M698 420 L706 420 L698 428 Z" style="fill:#c9b98f"/>
  </g>
  ${catGroup(650, 450)}
  <g class="hotspot" tabindex="0" role="button" data-hotspot="lamp" data-cursor="use" data-tip="Light the Great Lamp" aria-label="The great lamp">
    <circle class="ring" cx="497" cy="190" r="34"/>
    <circle class="hit" cx="497" cy="190" r="70"/>
    <text class="hot-label" x="497" y="90" text-anchor="middle">The great lamp</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="tank" data-cursor="use" data-tip="Fill the Oil Tank" aria-label="Oil tank">
    <circle class="ring" cx="763" cy="400" r="28"/>
    <circle class="hit" cx="763" cy="400" r="52"/>
    <text class="hot-label" x="700" y="300" text-anchor="middle">Oil tank</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="lens" data-cursor="use" data-tip="Clean the Fresnel Lens" aria-label="Fresnel lens">
    <circle class="ring" cx="480" cy="330" r="26"/>
    <circle class="hit" cx="480" cy="330" r="40"/>
    <text class="hot-label" x="480" y="412" text-anchor="middle">Fresnel lens</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="notes" data-cursor="inspect" data-tip="Read the Mechanism Notes" aria-label="Mechanism notes">
    <circle class="ring" cx="715" cy="440" r="24"/>
    <circle class="hit" cx="715" cy="440" r="38"/>
    <text class="hot-label" x="715" y="368" text-anchor="middle">Mechanism notes</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="mechanism" data-cursor="use" data-tip="Wind the Mechanism" aria-label="Winding mechanism">
    <circle class="ring" cx="575" cy="385" r="28"/>
    <circle class="hit" cx="575" cy="385" r="52"/>
    <text class="hot-label" x="575" y="305" text-anchor="middle">Winding mechanism</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="lastlog" data-cursor="inspect" data-tip="Read Bram's Last Log" aria-label="Bram's last log">
    <circle class="ring" cx="250" cy="450" r="26"/>
    <circle class="hit" cx="250" cy="450" r="40"/>
    <text class="hot-label" x="250" y="406" text-anchor="middle">Bram's last log</text>
  </g>
  <g class="hotspot" tabindex="0" role="button" data-hotspot="cat" data-cursor="use" data-tip="Pet the Lighthouse Cat" aria-label="Lighthouse cat">
    <circle class="ring" cx="650" cy="450" r="26"/>
    <circle class="hit" cx="650" cy="450" r="34"/>
    <text class="hot-label" x="650" y="406" text-anchor="middle">Lighthouse cat</text>
  </g>
</svg>`
};

/* Inject the four scenes into #sceneBox as its first children, before the
   scene label and task chip (both absolutely positioned, so order is only
   about DOM tidiness). Called by main.js before init() wires hotspots. */
function injectScenes(){
  var box = document.getElementById('sceneBox');
  if(!box) return;
  var first = box.firstChild;
  Object.keys(SCENE_SVGS).forEach(function(key){
    var holder = document.createElement('div');
    holder.innerHTML = SCENE_SVGS[key].trim();
    var svg = holder.firstChild;
    if(svg) box.insertBefore(svg, first);
  });
}
