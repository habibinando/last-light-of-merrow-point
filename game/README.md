# The Last Light of Merrow Point

A complete point-and-click adventure game as a **modern multi-file
project** — no dependencies, no downloads, no accounts. Double-click
`index.html` in a desktop browser and play.

## Story

Wren, a young courier, reaches the Merrow Point lighthouse on a storm night.
Its lamp is dead, old Bram the keeper is gone, and ships are in danger —
among them the *Merryweather*, carrying Wren's little sister Mira home
after two years away. Restore the light before dawn — **20 real minutes**
on the clock (timestamp-based, so it keeps honest time even if the tab
sleeps). Bram's last log, Mira's letter, and Bram's unsent letter
fill in why the light matters and who is waiting for it. Bram's cat stayed
behind when he left — she is in every scene, and she remembers what you do.

## How to play

- **Click** glowing amber rings to examine things and pick things up.
- **Hover** a ring: it swells and glows as your cursor approaches, a
  tooltip names it, and the cursor itself changes to match — an eye for
  inspecting, a hand for interacting, a door arrow for moving on.
  Everything interactive is also keyboard reachable (Tab, then
  Enter/Space).
- **Inventory:** your satchel is a floating dock at the bottom of the
  screen. Click an item to select it — it rises with a golden aura and
  your cursor becomes the item's icon — then click something in the scene
  to use it there. A burst of sparks, a chime, and a toast mark a
  successful use. Click the item again to put it back. Using the wrong
  item gives you a helpful hint, not silence.
- **Story:** Wren's narration appears as a Visual Novel card at the
  bottom, with her portrait beside the text, a typewriter effect, and
  click-to-continue (click the card to finish the line instantly).
- **Quest tracker:** four dots in the objective chip fill in as you pass
  each milestone — gate, safe, mirrors, lamp.
- **Hide UI:** the header button (or the **H** key) fades the bottom
  UI, the objective chip, and the scene label away so you can admire
  the scene; the header itself stays visible so the toggle is always
  reachable. Press again (or H) to bring it back.
- **Timer:** the brass compass badge in the top-right shows the time
  left until dawn; its needle turns as the night runs out, and it glows
  red under five minutes.
- **Hint button:** gives a contextual clue based on where you are in the story.
  Hints come in three levels — a vague nudge, then a location, then the step
  itself ("Hint again" for the next level). Each puzzle tracks its own level.
- **Night Settings:** the Settings button (header and title screen) opens an
  in-game accessibility panel — text size (Normal / Large / Extra), High
  Contrast, Reduce Motion, keyboard help, and a Calm mode: pause the timer
  (Pause button or the **P** key) or play Untimed (no deadline; the win
  screen records which mode you used). Progress is announced to screen
  readers (aria-live): mirrors aligning, the safe opening, the lamp lit.
- **The lighthouse cat:** Bram's cat is in every scene. Pet her — she
  remembers the first meeting, her tail rises when the mirrors align, and
  she sleeps by the lamp when you win.
- **Restart:** resets everything and returns to the title screen.
- **Sound:** all audio is synthesized live with WebAudio (storm wind, clicks,
  chimes, success arpeggio, lamp swell). It only starts after you interact
  with the page. Mute button in the header and on the title screen.
- **Esc** closes the wall safe.

## Walkthrough (the full puzzle chain)

1. **The Shore** — click the loose rock to find the Rusty Key. Read the bronze
   plaque: the light first shone in **1897**. Select the key, click the iron
   gate, then go to the Ground Floor.
2. **Ground Floor** — take the Oil Can and the Matches. Read Bram's journal:
   the safe's code is the year the light first shone. (Optional: read the
   ship's chart on the wall — a ship is steering for Merrow Point tonight;
   read Wren's satchel for Mira's letter; Bram's cold pipe tells its own
   story.) Climb to the Study.
3. **The Study** — the wall safe only opens once you have read **both**
   the journal and the plaque — no guessing the code. Enter **1897** on
   the rusted iron-plate keypad (round brass dials) to get the Brass
   Winding Key and the Lens Cloth. Turn the three mirrors until each
   clicks into place: each mirror is a real oval glass mirror in a thin
   gold frame that hugs the painted gilt mirror behind it — only a thin
   gold reflection streak with an amber bead turns when you click it,
   and the streak glows warm once the mirror is at its true angle.
   A beam from the desk lamp runs from mirror to mirror as each one
   aligns, and lights the receiver by the lamp-room door. When all three
   align, the door opens. (Optional: read Bram's unsent letter on the
   desk map, and the old photograph of Wren and Bram.)
4. **The Lamp Room** — in any order: Oil Can on the tank (watch the gauge
   fill), Lens Cloth on the Fresnel lens, Brass Winding Key on the mechanism
   (the gears start turning). (Optional: read Bram's mechanism notes and
   his last log.) Then select the Matches and click the great lamp — the
   signal dialog asks which call to send: the chart, Bram's log, and the
   tide clock agree on the true call, **two long flashes**. Choose it and
   the *Merryweather* turns for the east channel; choose wrong and the
   lamp still lights, but the ship turns away into the dark. Dawn breaks,
   the ship comes home, and the light returns — you win. The win card
   offers "Look Back at the Study": the middle mirror now shows the
   *Merryweather* turning for home.

Trying to light the lamp early tells you exactly what is still missing.
Running out of time shows the losing screen ("The dawn came") with a Try
Again button — and the game locks until you restart.

## Project structure

```
index.html          Thin shell: mount points + local css/js only
css/
  theme.css         Design tokens (colour, type, space, motion, glass tiers)
  layout.css        Stage, top bar, bottom UI, overlays, responsive, safe area
  components.css    Buttons, compass, VN card, satchel dock, hotspots, keypad
  animations.css    Keyframes + reduced-motion guards
js/                 Classic scripts in load order (no modules: file:// blocks them)
  data.js           Items, scenes, quest milestones, story texts (runtime copy)
  state.js          State machine, constants, navigation graph
  scenes.js         The four SVG scenes (injected into #sceneBox at boot) + cat
  audio.js          Synthesized WebAudio (wind, clicks, chimes, lamp swell)
  ui.js             Typewriter, tooltip, inventory, quest dots, settings panel
  mirrors.js        Mirror puzzle + light beams (one job per file)
  safe.js           Wall-safe keypad + gating
  lamp.js           Tank, lens, mechanism, signal choice, dawn + homecoming
  hints.js          Three-level hint system + toasts
  timer.js          Timestamp timer, dawn lose, pause + untimed modes
  puzzles.js        Hotspot logic, win/lose/reset, epilogue, cat reactions
  main.js           Bootstrap: inject scenes, wire every control
data/
  items.json        Items + quest milestones (human-readable source)
  dialogue.json     Intro/begin lines + the six story documents
  story.json        Premise, puzzle chain, scene list
assets/
  title-bg.jpg      Canva artwork: storm lighthouse (title screen background)
  study-bg.jpg      Canva artwork: study library + three mirrors (Study scene background)
  ground-bg.jpg     Canva artwork: ground floor, iron gate + map + journal (Ground Floor scene background)
  lamp-bg.jpg       Canva artwork: lamp room, Fresnel lens + brass tank (Lamp Room scene background)
  shore-bg.jpg      Gemini artwork: storm shore, lighthouse + iron gate (Shore scene background)
  wren.jpg          Canva artwork: Wren's portrait, brass lamp (VN card)
  lamp.svg          Dark lamp art (title screen)
  lamp-lit.svg      Lit lamp art (win screen)
  items/            Gemini item icons (400px JPG, dark navy): rusty-key, oil-can,
                    matches, winding-key, lens-cloth, journal — plus 128px
                    cursor copies (*-c128.jpg, browsers ignore cursor images
                    larger than 128x128) and the detailed SVG set (BACKUP ONLY,
                    not wired into the game)
screenshots/        Fresh screenshots (JPEG, each ≤256 KiB, 1280×720): title, shore,
                    study (cover), lamp room, victory, ground floor, plus the
                    homecoming shot (07-homecoming.jpg — the Study after the
                    win, ship reflected in the middle mirror)
```

## Design

- **Palette** — ui-ux-pro-max colour search, "Alarm & World Clock"
  (time amber + night indigo on dark): primary `#D97706`, bright
  `#F59E0B`, background `#0F172A`, card `#192134`, muted `#94A3B8`;
  gold accent `#B59A5F` from design-it "Midnight Luxury". 60-30-10:
  60% dark navy, 30% panel/teal, 10% amber gold.
- **Type** — ui-ux-pro-max "Classic Elegant" pairing (Playfair Display +
  Inter), realised with system equivalents because the bounty forbids
  webfonts: old-style serif display face for headings, clean system sans
  for UI text.
- **Style** — design-it glassmorphism + antigravity spatial depth:
  real frosted glass (blur + saturate, translucent fill, bright lit
  edge, layered shadow, anti-banding grain), floating satchel dock,
  segmented nav, specular sweep on modal cards.
- **HUD** — game-ui-ux principles: anchors to edges/corners of a 16:9
  stage (reference 1920x1080), safe-area insets, event-driven HUD
  (quest dots, timer, inventory update on state change, never polling),
  screen stack title → playing → won/lost, focus management.
- **Artwork** — the title screen, the Study, Ground Floor, and Lamp Room
  backgrounds, and Wren's portrait are original Canva artwork made for
  this game (dark navy + amber gold, matching the palette), optimized
  with ffmpeg to local JPEGs (1920×1080; title 361 KB, study 352 KB,
  ground 214 KB, lamp 364 KB; portrait 600px, 80 KB). The **Shore**
  background is original **Gemini** artwork (1920×1080, 236 KB): the
  Canva shore art was rejected — it carries a faint "dreamstime" stock
  watermark across the middle, and an ffmpeg delogo test smeared a band
  across the lighthouse and sea. The Gemini replacement has no
  watermark: storm sea, the lighthouse, and the iron gate on the stone
  path. Hotspots were repositioned to the photo (gate on the painted
  gate, plaque plate set into the stone path beside the rock so it never
  covers its own hotspot ring, loose rock on the
  bottom-left rocks, beached boat drawn on the rocks, sea on the waves),
  and the animated slanted rain + fog still come from the code. The
  loose-rock ring sits at viewBox y=440, not lower, because the VN
  card covers viewBox y≥478 on the left side. The photos keep
  their painted details: the interactive SVG mirrors sit exactly over
  the painted ones in the Study, the desk-lamp beam, mirror glow, and
  receiver are still drawn live by the code, and in the Lamp Room the
  code-drawn gear outline sits on the painted gear, the tank gauge
  fills under the painted dial, and a small paper note is pinned on the
  tank for Bram's mechanism notes; the lamp bulb itself starts dark —
  the photo's lamp is already lit, so a dark ellipse shade (`#lampShade`,
  opacity 0.88) covers the lamp's centre and the bulb sits at opacity
  0.08 until the lamp is lit, when the shade fades out and the bulb
  glows amber at 0.9. Hotspots were repositioned to the
  photos (Ground Floor: door, oil can, matches, journal, chart, stairs;
  Lamp Room: lamp, tank, lens, notes, mechanism).
- **Item icons** — the inventory icons are **Gemini-generated** square
  JPGs (dark navy #0F172A background, golden rim light): Rusty Key,
  Oil Can, Matches, Brass Winding Key, Lens Cloth (400px, 7–12 KB each,
  shown as 26px navy tiles in the satchel), wired through `ICON_FILES`
  in `js/data.js` (`itemIcon()` in `js/ui.js`). Selecting an item turns
  the cursor into the item's icon — browsers ignore cursor images
  larger than 128x128, so `itemCursor()` uses 128px copies
  (`ICON_CURSOR_FILES`, `*-c128.jpg`, 1–2 KB each). The journal icon
  is also wired (`journal.jpg`) for Bram's journal document; the
  journal is a story document, not an inventory item, so it never
  shows in the satchel. The seven detailed SVG icons in `assets/items/`
  are a backup set only — the game code does not reference them.
- **Micro-interactions** — web-animation-skills: hover lift 6px, press
  scale .96, enter ease-out / exit ease-in; ambient loops (rain, fog,
  dust, aurora) are slow and decorative. Hotspot rings glow with a
  drop-shadow on hover/proximity; the satchel dock has a stitched
  leather edge; the safe plate carries four brass rivets; the objective
  chip floats with a soft shadow.

## Technical notes

- Zero external dependencies: no CDN, no external fonts or images, no
  `fetch`/`XHR`. All art is local (SVG + optimized JPEG photos in
  `assets/`); all sound is synthesized WebAudio.
- Works from `file://` on desktop browsers (classic scripts, no ES
  modules, no fetch — `data/*.json` are the human-readable source of the
  same content that `js/data.js` carries at runtime).
- Game lifecycle is a status machine (`title` / `playing` / `won` / `lost`);
  gameplay is locked once the game is won or lost.
- Design tokens live in `css/theme.css`; no literal colours or fonts
  outside the token block. No purple-blue gradients, no emoji icons
  (SVG only).
- Every interactive element has a `:focus-visible` style, inventory items
  are real `<button>`s with `aria-pressed`, and there are
  `prefers-reduced-motion` and `prefers-reduced-transparency` fallbacks.
- The win screen reports time taken, scene actions, and hints used
  ("scene actions" counts every hotspot use; the old "clicks" label
  undercounted it), the mode played (Timed / Untimed, pauses counted),
  and a branching epilogue: read all six documents and send the true
  signal and the ending names Mira on the *Merryweather*'s deck; miss
  either and the ending turns darker.
- Tested end-to-end headless (Chromium/Puppeteer, `/tmp/gametest/test9-game.js`):
  full playthrough, safe gating, mirror beams, lamp-room chain in a
  different order, win lock, timeout lock, restart after win and after
  loss — plus the new structure (4 stylesheets, 12 scripts, 4 injected
  scenes, no inline code), quest dots, toast, and the interface:
  typewriter, tooltips, proximity glow, custom cursors, satchel dock,
  compass timer, Hide UI, and a check that no hotspot is covered by any
  UI overlay — plus the Canva/Gemini integration (all five photo
  backgrounds decode at 1920×1080, title overlay uses the artwork,
  mirror centres and Study/Ground/Lamp/Shore hotspots sit on the painted
  elements, the Shore plaque and beached boat are drawn on the photo,
  the six Gemini item JPGs decode in the dock at 1/2/4 items and the
  128px cursor copies are used when an item is selected) — plus the
  Study restyle (real-glass oval mirrors with gold frames, turning
  reflection streaks, stone lamp-room doorway with warm glow, narrow
  objective chip that no longer covers the second mirror) — plus the
  round-2 audit fixes: restart inside 2.4s of lighting the lamp no
  longer re-opens the win overlay (the win timer is cancelled on reset
  and guarded by `state.status === 'won'`), mute drives one master gain
  node so the wind LFO goes truly silent, dialog focus enters every
  overlay with Tab trapped inside and focus returned on close, scene
  SVGs are labelled groups (`role="group"`) instead of images, hotspot
  tooltips follow the live label, the Shore plaque is clear of its ring,
  the lamp is dark until lit, Bram's notes now say "one firm turn of
  the key", inventory labels are 11px and fully visible (the long
  "Brass Winding Key" shows its short label "Winding Key" in the
  slot), the title instruction text is #d0d7e2 (WCAG AA), and the
  timeout message names the lost ship explicitly — plus the improvement
  round: the dedup fix (a single canonical `startTimer` in `timer.js`
  and no duplicate `updateTimer`/`renderNav` — the red compass glow
  under five minutes really fires now), the Night Settings accessibility
  panel (text size, high contrast, reduce motion, pause + untimed,
  aria-live progress announcements), Mira's letter and Bram's last log
  with a branching epilogue, the lighthouse cat NPC in all four scenes
  (she remembers the first meeting, perks up at aligned mirrors, sleeps
  by the lit lamp), the ship-signal deduction puzzle (chart + log + tide
  clock → the true call, two long flashes; a wrong signal still lights
  the lamp but the ship turns away), three-level hints, the C-1 module
  split (mirrors / safe / lamp / hints / timer, one job per file), and
  the light-first visuals (volumetric beams that widen per aligned
  mirror, mouse parallax that stills under reduced motion, storm-peak
  rain and dust, a staged dawn, and the post-win homecoming reflection
  in the middle mirror); and the round-2 audit fixes (ChatGPT v4: untimed
  mode survives Restart, untimed wins record real elapsed time, the pause
  button syncs on Begin, P is ignored while the signal dialog is open,
  three-level signal hints with unread-clue reminders, progress-aware cat
  dialogue, the safe-lock light resets properly, Bram's log now says he
  never came back, and the letter is Mira's; Gemini v4: a high-contrast
  :focus-visible ring + label on the cat hotspot, a guarded prefs store
  with an in-memory fallback when localStorage is blocked, and a 0–100%
  volume slider in Night Settings) — **452 assertions, 0 console errors,
  0 failed requests, 0 external requests**.
  A second, separate smoke test (`/tmp/gametest/smoke9.js`) opens the
  build from `file://` in real Chromium with networking disabled
  (request interception + DNS blocked): full puzzle chain including the
  signal choice, page reload mid-game, keyboard hotspot activation
  (Enter), Esc closes the safe, mute toggle, restart — **34 checks, all
  pass, zero http(s) network attempts**. Every screenshot is taken only
  after `window.__typingDone === true`, so the dialogue is never caught
  mid-typewriter.

## Interface

The UI is a full-bleed glassmorphism redesign: each scene fills the whole
16:9 viewport edge to edge, the header is a transparent frosted bar, and
the narration, satchel, and timer float above the scene as glass panels.
Atmosphere is built in the SVG itself — volumetric light shafts, a golden
glow that follows each mirror's angle, slanted animated rain, drifting
fog on the Shore, and floating dust in the Study. Nothing leaves the
project folder: still no CDN, no external fonts or images.
