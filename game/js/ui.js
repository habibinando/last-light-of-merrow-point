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
    var open = ['titleOverlay','safeOverlay','winOverlay','loseOverlay']
      .map(function(id){ return $(id); })
      .filter(function(o){ return o && !o.hidden; })[0];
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
  var reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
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
  $('timer').textContent = fmtTime(state.remaining);
  var low = state.remaining <= 300 && state.remaining > 0;
  $('timer').classList.toggle('low', low);
  var comp = $('timerCompass');
  if(comp) comp.classList.toggle('low', low);
  var needle = $('compassNeedle');
  if(needle) needle.style.transform = 'rotate(' + Math.round(360 * (1 - state.remaining / DAWN_SECONDS)) + 'deg)';
}
function startTimer(){
  stopTimer();
  state.startTime = Date.now();
  var tick = function(){
    var elapsed = Math.floor((Date.now() - state.startTime) / 1000);
    state.remaining = Math.max(0, DAWN_SECONDS - elapsed);
    updateTimer();
    if(state.remaining <= 0){ stopTimer(); loseGame(); }
  };
  tick();
  state.timerId = setInterval(tick, 250);
}
function stopTimer(){ if(state.timerId){ clearInterval(state.timerId); state.timerId = null; } }
