/* ==========================================================================
   ui.js — DOM helpers, typewriter VN narration, tooltip, inventory,
   scene/nav rendering, timer, toast, quest progress dots.
   The HUD is event-driven (game-ui-ux): render functions run when state
   changes, never on a poll loop (the timer is the only interval).
   ========================================================================== */
'use strict';

/* ---------- Helpers ---------- */
function $(id){ return document.getElementById(id); }

/* ---------- Dialog focus management (title, safe, win, lose) ----------
   Focus enters the dialog when it opens, Tab is trapped inside it, and
   closing returns focus to the element that had it before. The game
   must stay operable by keyboard alone, including after a restart. */
var dialogReturnFocus = null;
function focusableIn(el){
  return Array.prototype.slice.call(el.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'))
    .filter(function(e){ return !e.disabled && e.offsetParent !== null; });
}
function openDialog(id){
  var ov = $(id);
  if(!ov) return;
  dialogReturnFocus = document.activeElement;
  ov.hidden = false;
  var f = focusableIn(ov);
  if(f.length) f[0].focus();
}
function closeDialog(id){
  var ov = $(id);
  if(!ov) return;
  ov.hidden = true;
  if(dialogReturnFocus && document.contains(dialogReturnFocus)){
    try{ dialogReturnFocus.focus(); }catch(e){}
    dialogReturnFocus = null;
  }
}
function installFocusTrap(){
  document.addEventListener('keydown', function(e){
    if(e.key !== 'Tab') return;
    var open = ['titleOverlay','safeOverlay','winOverlay','loseOverlay','settingsOverlay','pauseVeil']
      .map(function(id){ return $(id); })
      .filter(function(o){ return o && !o.hidden; });
    /* The topmost open dialog owns the Tab trap (the last one in the
       list — e.g. settings opened above the title screen). */
    open = open[open.length - 1];
    if(!open) return;
    var f = focusableIn(open);
    if(!f.length) return;
    var first = f[0], last = f[f.length-1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
}

/* ---------- Typewriter narration (VN card) ---------- */
var typeTimer = null;
var typeFull = '';
window.__typingDone = true;
function say(speaker, text){
  $('narrSpeaker').textContent = speaker;
  var live = $('narrLive');
  if(live) live.textContent = speaker + ': ' + text;
  var el = $('narrText');
  typeFull = text;
  if(typeTimer){ clearInterval(typeTimer); typeTimer = null; }
  var reduced = reducedMotionOn();
  if(reduced){ el.textContent = text; window.__typingDone = true; updateContinue(); return; }
  var i = 0;
  window.__typingDone = false;
  updateContinue();
  el.textContent = '';
  typeTimer = setInterval(function(){
    i += 2;
    el.textContent = typeFull.slice(0, i);
    if(i >= typeFull.length){ clearInterval(typeTimer); typeTimer = null; window.__typingDone = true; updateContinue(); }
  }, 14);
}
function finishTyping(){
  if(!typeTimer) return;
  clearInterval(typeTimer); typeTimer = null;
  $('narrText').textContent = typeFull;
  window.__typingDone = true; updateContinue();
}
function updateContinue(){
  var c = $('vnContinue');
  if(!c) return;
  c.textContent = (window.__typingDone === false) ? '\u2026' : '\u25b8';
}

/* ---------- Sparkles on successful use ---------- */
function sparkAtEl(el){
  if(!el) return;
  if(reducedMotionOn()) return;
  var stage = $('stage');
  if(!stage) return;
  var box = stage.getBoundingClientRect();
  var r = el.getBoundingClientRect();
  if(r.width === 0) return;
  var cx = r.left - box.left + r.width / 2, cy = r.top - box.top + r.height / 2;
  for(var i=0;i<8;i++){
    var s = document.createElement('span');
    s.className = 'spark';
    var ang = Math.random()*Math.PI*2, dist = 18 + Math.random()*30;
    s.style.left = cx + 'px'; s.style.top = cy + 'px';
    s.style.setProperty('--dx', (Math.cos(ang)*dist).toFixed(1) + 'px');
    s.style.setProperty('--dy', (Math.sin(ang)*dist - 12).toFixed(1) + 'px');
    stage.appendChild(s);
    (function(node){ setTimeout(function(){ if(node.parentNode) node.parentNode.removeChild(node); }, 900); })(s);
  }
}

/* ---------- Toast: short pickup feedback (micro-interaction) ---------- */
var toastTimer = null;
function showToast(text){
  var t = $('toast');
  if(!t) return;
  t.textContent = text;
  t.classList.add('show');
  if(toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function(){ t.classList.remove('show'); }, 2600);
}

/* ---------- Floating cursor tooltip ---------- */
function showTip(el, x, y){
  var tip = $('cursorTip');
  if(!tip || !el) return;
  var t = el.getAttribute('data-tip');
  if(!t){ tip.hidden = true; return; }
  tip.textContent = t;
  tip.hidden = false;
  moveTip(x, y);
}
function moveTip(x, y){
  var tip = $('cursorTip');
  if(!tip || tip.hidden) return;
  var pad = 14;
  var w = tip.offsetWidth, h = tip.offsetHeight;
  var lx = Math.min(x + pad, window.innerWidth - w - 8);
  var ly = Math.min(y + pad, window.innerHeight - h - 8);
  tip.style.left = Math.max(8, lx) + 'px';
  tip.style.top = Math.max(8, ly) + 'px';
}
function hideTip(){
  var tip = $('cursorTip');
  if(tip) tip.hidden = true;
}

/* ---------- Hide-interface mode ---------- */
function toggleUI(){
  var stage = $('stage');
  var hidden = stage.classList.toggle('ui-hidden');
  var b = $('uiToggle');
  b.textContent = hidden ? 'Show UI' : 'Hide UI';
  b.setAttribute('aria-pressed', String(hidden));
}

/* ---------- Objective + quest dots ---------- */
function task(text){ $('taskText').textContent = text; }
function updateQuestDots(){
  var box = $('questDots');
  if(!box) return;
  QUEST_MILESTONES.forEach(function(m, i){
    var d = box.children[i];
    if(!d) return;
    var done = !!state.flags[m.flag];
    d.classList.toggle('done', done);
    d.title = m.label + (done ? ' — done' : '');
  });
}
function buildQuestDots(){
  var box = $('questDots');
  if(!box) return;
  box.innerHTML = '';
  QUEST_MILESTONES.forEach(function(m){
    var d = document.createElement('span');
    d.className = 'qdot';
    d.title = m.label;
    box.appendChild(d);
  });
  updateQuestDots();
}

/* ---------- Inventory ---------- */
function hasItem(id){ return state.inventory.indexOf(id) !== -1; }
function addItem(id){
  if(hasItem(id)) return;
  state.inventory.push(id);
  playChime();
  showToast(ITEMS[id].label + ' — added to your satchel');
  renderInventory();
}
function removeItem(id){
  var i = state.inventory.indexOf(id);
  if(i !== -1) state.inventory.splice(i,1);
  if(state.selected === id){ state.selected = null; document.body.style.cursor = ''; }
  renderInventory();
}
function setHotspotLabel(id, label){
  var el = document.querySelector('[data-hotspot="' + id + '"]');
  if(!el) return;
  el.setAttribute('aria-label', label);
  /* The floating tooltip reads data-tip, so it must follow the label —
     otherwise the tooltip keeps promising the old action ("Shift the
     Loose Rock" after the rock was already searched). */
  el.setAttribute('data-tip', label);
  var t = el.querySelector('.hot-label');
  if(t) t.textContent = label;
}

/* ---------- Scene + nav rendering ---------- */
function showScene(id){
  state.scene = id;
  Object.keys(SCENES).forEach(function(k){
    var el = $(SCENES[k].svg);
    /* NOTE: .hidden property does not reflect to the attribute on SVG
       elements in this engine, so toggle the attribute directly
       (CSS hides svg[hidden]). */
    if(k !== id) el.setAttribute('hidden', '');
    else el.removeAttribute('hidden');
  });
  var shown = $(SCENES[id].svg);
  if(shown){
    shown.classList.remove('entering');
    void shown.getBoundingClientRect();
    shown.classList.add('entering');
  }
  $('sceneLabel').textContent = SCENES[id].label;
  task(SCENES[id].task);
  updateQuestDots();
  renderNav();
  requestParallax();
}
function renderNav(){
  var row = $('navRow');
  row.innerHTML = '';
  (NAV[state.scene] || []).forEach(function(n){
    if(!n.when()) return;
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    var arrow = (n.to === 'lamp' || n.to === 'study') ? ' ↑' : (n.to === 'shore' || n.to === 'ground') ? '' : '';
    b.textContent = (n.to === 'shore' ? '← ' : '') + n.label + arrow;
    b.addEventListener('click', function(){
      ensureAudio(); playClick();
      showScene(n.to);
      say('Wren', n.to === 'ground' ? 'Inside at last. The air smells of salt, oil and old paper.' :
        n.to === 'study' ? 'Bram\'s study. Papers everywhere, a wall safe, and three mirrors catching what little light there is.' :
        n.to === 'lamp' ? 'The lamp room. The great lamp stands dark above the storm.' :
        'Back out on the shore. The sea has not calmed one bit.');
    });
    row.appendChild(b);
  });
}
/* ---------- Parallax: the painted backgrounds breathe (V-1) ----------
   The photo layer of the visible scene drifts a few pixels with the
   cursor — depth without a single new asset. Fine pointers only, and
   never under reduced motion (the manual toggle or the system one):
   a still night is part of the calm mode. The drift is throttled
   through one animation frame, and the photo carries a slight scale
   (components.css) so its edges never show. */
var parallaxTarget = { x: 0, y: 0 };
var parallaxQueued = false;
function parallaxOn(){
  if(reducedMotionOn()) return false;
  if(!window.matchMedia) return true;
  /* Only coarse (touch) pointers are excluded. Headless and
     unknown-pointer environments report (pointer: none) — treat
     those as mouse-capable, because the mousemove itself is the real
     trigger: if no mouse ever moves, nothing ever drifts. */
  return !window.matchMedia('(pointer: coarse)').matches;
}
function applyParallax(){
  parallaxQueued = false;
  var img = document.querySelector('.scene-svg:not([hidden]) .scene-photo');
  if(!img) return;
  if(!parallaxOn()){ img.style.transform = ''; return; }
  img.style.transform = 'translate(' + parallaxTarget.x.toFixed(1) + 'px,' +
    parallaxTarget.y.toFixed(1) + 'px) scale(1.03)';
}
function requestParallax(){
  if(parallaxQueued) return;
  parallaxQueued = true;
  requestAnimationFrame(applyParallax);
}
function initParallax(){
  var stage = $('stage');
  if(!stage) return;
  stage.addEventListener('mousemove', function(e){
    if(!parallaxOn()) return;
    var r = stage.getBoundingClientRect();
    if(r.width === 0) return;
    parallaxTarget.x = ((e.clientX - r.left) / r.width - 0.5) * 12;
    parallaxTarget.y = ((e.clientY - r.top) / r.height - 0.5) * 8;
    requestParallax();
  });
  stage.addEventListener('mouseleave', function(){
    parallaxTarget.x = 0; parallaxTarget.y = 0;
    requestParallax();
  });
}
initParallax();

/* The item icon: an <img> when the kind has an AI-generated JPG file
   (ICON_FILES in data.js), otherwise the built-in inline SVG fallback. */
function itemIcon(kind){
  if(typeof ICON_FILES !== 'undefined' && ICON_FILES[kind])
    return '<img class="inv-art" src="assets/items/' + ICON_FILES[kind] + '" alt="" draggable="false"/>';
  var s = '';
  if(kind === 'key') s = '<circle cx="13" cy="9" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M17 13 L24 20 M20 17 L23 20 M18 15 L21 18" stroke="currentColor" stroke-width="2" fill="none"/>';
  else if(kind === 'can') s = '<rect x="5" y="11" width="14" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M19 14 L25 11 L25 15 L19 17 M11 11 L13 5 L16 5 L14 11" stroke="currentColor" stroke-width="2" fill="none"/>';
  else if(kind === 'matches') s = '<rect x="5" y="9" width="16" height="11" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 13 L17 13 M9 16 L14 16" stroke="currentColor" stroke-width="2"/>';
  else if(kind === 'wkey') s = '<circle cx="13" cy="14" r="5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M13 9 L13 4 M13 4 L18 4 M13 4 L8 4" stroke="currentColor" stroke-width="2" fill="none"/>';
  else s = '<rect x="6" y="7" width="14" height="12" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M9 11 L17 11 M9 15 L15 15" stroke="currentColor" stroke-width="2"/>';
  return '<svg viewBox="0 0 30 26" aria-hidden="true">' + s + '</svg>';
}
function itemCursor(kind){
  /* Cursor-sized 128px copies: browsers ignore cursor images larger
     than 128x128, so the 400px dock art would silently fall back to
     the plain pointer. Fall back to the dock file if a copy is missing. */
  if(typeof ICON_CURSOR_FILES !== 'undefined' && ICON_CURSOR_FILES[kind])
    return "url('assets/items/" + ICON_CURSOR_FILES[kind] + "') 16 16, pointer";
  if(typeof ICON_FILES !== 'undefined' && ICON_FILES[kind])
    return "url('assets/items/" + ICON_FILES[kind] + "') 16 16, pointer";
  var svg = itemIcon(kind).replace(/currentColor/g, '%23ffb347');
  return 'url("data:image/svg+xml,' + encodeURIComponent(svg) + '") 15 13, pointer';
}
function renderInventory(){
  var box = $('invSlots');
  box.innerHTML = '';
  var total = 5;
  for(var i=0;i<total;i++){
    var id = state.inventory[i];
    if(id){
      var slot = document.createElement('button');
      slot.type = 'button';
      slot.className = 'inv-slot filled' + (state.selected === id ? ' selected' : '');
      slot.innerHTML = itemIcon(ITEMS[id].icon) + '<span>' + (ITEMS[id].short || ITEMS[id].label) + '</span>';
      slot.setAttribute('aria-pressed', String(state.selected === id));
      (function(itemId, el){
        el.addEventListener('click', function(){
          ensureAudio(); playClick();
          state.selected = (state.selected === itemId) ? null : itemId;
          document.body.style.cursor = state.selected ? itemCursor(ITEMS[state.selected].icon) : '';
          renderInventory();
          if(state.selected) say('Wren', ITEMS[itemId].label + ' — ready. Click something in the scene to use it.');
        });
      })(id, slot);
      box.appendChild(slot);
    } else {
      var empty = document.createElement('div');
      empty.className = 'inv-slot empty';
      empty.textContent = '— empty —';
      box.appendChild(empty);
    }
  }
}

/* ---------- Timer (timestamp-based: no drift under tab throttling) ---------- */
function fmtTime(s){
  var m = Math.floor(s/60), sec = s%60;
  return (m<10?'0':'')+m+':'+(sec<10?'0':'')+sec;
}
function updateTimer(){
  var t = $('timer');
  var comp = $('timerCompass');
  if(state.untimed){
    /* No deadline: the compass shows a dash instead of a countdown,
       and the low-time glow never applies. */
    t.textContent = '—';
    t.classList.remove('low');
    if(comp) comp.classList.remove('low');
    return;
  }
  t.textContent = fmtTime(state.remaining);
  var low = state.remaining <= 300 && state.remaining > 0;
  t.classList.toggle('low', low);
  if(comp) comp.classList.toggle('low', low);
  var needle = $('compassNeedle');
  if(needle) needle.style.transform = 'rotate(' + Math.round(360 * (1 - state.remaining / DAWN_SECONDS)) + 'deg)';
  /* The storm peaks in the last minute (V-1): a third rain layer on
     the Shore and thicker dust in the Study, driven by .storm-peak
     on #sceneBox. Untimed nights never peak — with no deadline there
     is no last minute — and the class clears itself on reset, when
     the clock is back to twenty minutes. */
  var box = $('sceneBox');
  if(box){
    var peak = !state.untimed && state.status === 'playing' &&
      state.remaining <= 60 && state.remaining > 0;
    box.classList.toggle('storm-peak', peak);
  }
}
function stopTimer(){ if(state.timerId){ clearInterval(state.timerId); state.timerId = null; } }

/* ==========================================================================
   Accessibility settings (A-1) — WCAG 2.2 AA in-game panel.
   Preferences live here (ui.js), not in the game state: a restart starts
   a new night, but the player's eyes and hands do not change. The two
   timer modes (paused, untimed) live on `state` instead, because the
   dawn clock in puzzles.js owns them and a fresh night must clear them.
   ========================================================================== */

/* Player-chosen access preferences (persist for the whole visit). */
var a11yPrefs = { textSize:'normal', highContrast:false, reducedMotion:false, untimed:false, volume:100 };

/* Remembered choices (Gemini v4 P1): load whatever the guarded store
   (state.js) still holds and validate every field — a bad or partial
   record falls back to the defaults above. The untimed mode is also
   handed to the live clock here, so a remembered choice is already in
   force when the night begins (resetGame re-applies it on replays). */
(function loadPrefs(){
  if(typeof prefsRead !== 'function') return;
  var saved = prefsRead() || {};
  if(['normal','large','extra'].indexOf(saved.textSize) !== -1) a11yPrefs.textSize = saved.textSize;
  if(typeof saved.highContrast === 'boolean') a11yPrefs.highContrast = saved.highContrast;
  if(typeof saved.reducedMotion === 'boolean') a11yPrefs.reducedMotion = saved.reducedMotion;
  if(typeof saved.untimed === 'boolean') a11yPrefs.untimed = saved.untimed;
  if(typeof saved.volume === 'number' && saved.volume >= 0 && saved.volume <= 100) a11yPrefs.volume = saved.volume;
  if(a11yPrefs.untimed && typeof state !== 'undefined') state.untimed = true;
})();

/* Reduced motion is on when the player asked for it here OR the system
   asked for it (prefers-reduced-motion). The typewriter and the sparkles
   both consult this one helper. */
function reducedMotionOn(){
  return a11yPrefs.reducedMotion ||
    (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
}

/* Announce a milestone to screen readers on its own live region, apart
   from the narration line. Clearing first makes repeated milestones
   announce instead of being swallowed as "the same text". */
function announceProgress(text){
  var live = $('a11yLive');
  if(!live) return;
  live.textContent = '';
  setTimeout(function(){ live.textContent = text; }, 30);
}

/* Apply every preference as a class on <html> and mirror it in the
   panel controls, so the panel always shows the truth. */
function a11yApply(){
  var root = document.documentElement;
  root.classList.toggle('a11y-text-lg', a11yPrefs.textSize === 'large');
  root.classList.toggle('a11y-text-xl', a11yPrefs.textSize === 'extra');
  root.classList.toggle('a11y-hc', a11yPrefs.highContrast);
  root.classList.toggle('a11y-rm', a11yPrefs.reducedMotion);
  document.querySelectorAll('[data-textsize]').forEach(function(b){
    b.setAttribute('aria-pressed', String(b.getAttribute('data-textsize') === a11yPrefs.textSize));
  });
  var ct = $('contrastToggle');
  if(ct){ ct.setAttribute('aria-pressed', String(a11yPrefs.highContrast)); ct.textContent = a11yPrefs.highContrast ? 'On' : 'Off'; }
  var mt = $('motionToggle');
  if(mt){ mt.setAttribute('aria-pressed', String(a11yPrefs.reducedMotion)); mt.textContent = a11yPrefs.reducedMotion ? 'On' : 'Off'; }
  var ut = $('untimedToggle');
  if(ut){ ut.setAttribute('aria-pressed', String(a11yPrefs.untimed)); ut.textContent = a11yPrefs.untimed ? 'On' : 'Off'; }
  var chip = $('timeChip');
  if(chip) chip.textContent = a11yPrefs.untimed ? 'No time limit' : '20 minutes until dawn';
  /* Calming the motion also stills the parallax drift at once — the
     photo must not keep sliding after the player asked it to stop. */
  if(reducedMotionOn()){
    document.querySelectorAll('.scene-photo').forEach(function(img){
      img.style.transform = '';
    });
  }
  var vs = $('volumeSlider');
  if(vs){ vs.value = String(a11yPrefs.volume); }
  var vv = $('volumeValue');
  if(vv){ vv.textContent = a11yPrefs.volume + '%'; }
  /* Remember the choices on this device (guarded storage in state.js);
     a restricted store silently keeps the in-memory copy instead. */
  if(typeof prefsWrite === 'function') prefsWrite(a11yPrefs);
}

function setTextSize(size){
  if(['normal','large','extra'].indexOf(size) === -1) return;
  a11yPrefs.textSize = size;
  a11yApply();
}
function setHighContrast(on){ a11yPrefs.highContrast = !!on; a11yApply(); }
function setReducedMotion(on){ a11yPrefs.reducedMotion = !!on; a11yApply(); }

/* Untimed is a preference AND a live timer mode: the panel owns the
   choice, puzzles.js owns the clock, so hand the mode over there. */
function setUntimed(on){
  a11yPrefs.untimed = !!on;
  a11yApply();
  if(typeof setUntimedMode === 'function') setUntimedMode(a11yPrefs.untimed);
}

/* Granular volume (Gemini v4 P2): 0–100 from the slider, kept on the
   prefs so it is remembered with everything else. */
function setVolumePct(p){
  p = Math.max(0, Math.min(100, Math.round(Number(p) || 0)));
  a11yPrefs.volume = p;
  if(typeof setVolume === 'function') setVolume(p / 100);
  a11yApply();
}

/* The volume row is built here at runtime (the settings markup is
   static HTML) and tucked in before the Keyboard row, so the slider
   sits with the other Night Settings instead of trailing the panel. */
function buildVolumeRow(){
  var grid = document.querySelector('#settingsOverlay .settings-grid');
  if(!grid || $('volumeSlider')) return;
  var row = document.createElement('div');
  row.className = 'setting-row';
  row.innerHTML = '<label class="setting-label" for="volumeSlider">Volume</label>' +
    '<input type="range" id="volumeSlider" min="0" max="100" step="5" value="100" aria-describedby="volumeValue">' +
    '<span class="setting-hint" id="volumeValue">100%</span>';
  var kb = grid.querySelector('.kbd-help');
  var anchor = kb ? kb.closest('.setting-row') : null;
  if(anchor) grid.insertBefore(row, anchor); else grid.appendChild(row);
  var slider = $('volumeSlider');
  slider.addEventListener('input', function(){ setVolumePct(Number(slider.value)); });
}

function openSettings(){ openDialog('settingsOverlay'); }
function closeSettings(){ closeDialog('settingsOverlay'); }

/* Keep the Pause button honest: disabled before the night starts and
   while no deadline runs; its label follows the paused state. The veil
   itself is owned by openDialog/closeDialog in puzzles.js. */
function syncPauseUI(){
  var b = $('pauseBtn');
  if(!b) return;
  var playing = state.status === 'playing';
  b.disabled = !playing || !!state.untimed;
  b.setAttribute('aria-pressed', String(!!state.paused));
  b.textContent = state.paused ? 'Resume' : 'Pause';
}

function togglePause(){
  if(state.status !== 'playing') return;
  if(state.paused){ resumeGame(); }
  else { pauseGame(); }
  syncPauseUI();
}

/* Wire every settings control. Runs at script load (the scripts sit at
   the end of <body>, so the static markup is already there). */
function wireA11y(){
  buildVolumeRow();
  if(typeof setVolume === 'function') setVolume(a11yPrefs.volume / 100);
  a11yApply();
  var sb = $('settingsBtn');
  if(sb) sb.addEventListener('click', function(){ ensureAudio(); playClick(); openSettings(); });
  var tsb = $('titleSettingsBtn');
  if(tsb) tsb.addEventListener('click', function(){ ensureAudio(); playClick(); openSettings(); });
  var cb = $('settingsCloseBtn');
  if(cb) cb.addEventListener('click', function(){ ensureAudio(); playClick(); closeSettings(); });
  document.querySelectorAll('[data-textsize]').forEach(function(b){
    b.addEventListener('click', function(){ ensureAudio(); playClick(); setTextSize(b.getAttribute('data-textsize')); });
  });
  var ct = $('contrastToggle');
  if(ct) ct.addEventListener('click', function(){ ensureAudio(); playClick(); setHighContrast(!a11yPrefs.highContrast); });
  var mt = $('motionToggle');
  if(mt) mt.addEventListener('click', function(){ ensureAudio(); playClick(); setReducedMotion(!a11yPrefs.reducedMotion); });
  var ut = $('untimedToggle');
  if(ut) ut.addEventListener('click', function(){ ensureAudio(); playClick(); setUntimed(!a11yPrefs.untimed); });
  var pb = $('pauseBtn');
  if(pb) pb.addEventListener('click', function(){ ensureAudio(); playClick(); togglePause(); });
  var rb = $('resumeBtn');
  if(rb) rb.addEventListener('click', function(){ ensureAudio(); playClick(); togglePause(); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && !$('settingsOverlay').hidden){ closeSettings(); return; }
    /* P is deaf while the signal dialog is open: the choice cannot be
       dismissed, so the clock must not be paused or resumed under it.
       The dialog is built at runtime, so it may not exist yet. */
    var sig = $('signalOverlay');
    if((e.key === 'p' || e.key === 'P') && state.status === 'playing' && $('settingsOverlay').hidden && $('safeOverlay').hidden && (!sig || sig.hidden)){ togglePause(); }
  });
}
wireA11y();
