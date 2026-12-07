/* ==========================================================================
   puzzles.js — every rule that makes the lighthouse winnable.
   This module owns the puzzle chain, the safe, the mirrors, the lamp,
   the dawn countdown and the full reset. It never touches the network
   and never reads a file: all state lives in state.js, all words in
   data.js, all pictures in scenes.js, all sound in audio.js, all chrome
   (dialogs, toasts, inventory slots, tooltips) in ui.js. What this file
   does is decide: what happens when Wren touches something, and when
   the night is won or lost.
   ========================================================================== */
'use strict';

/* Timers this module owns. winDelayTimer holds the short pause between
   the lamp catching and the win card appearing, so a quick restart can
   still cancel it. toastHideTimer hides the pickup toast again. */
var winDelayTimer = null;
var toastHideTimer = null;

/* The safe's keypad entry, kept as plain text while the player types. */
var safeEntry = '';

/* ------------------------------------------------------------------ */
/* small helpers                                                       */
/* ------------------------------------------------------------------ */

/* The hotspot element for an id, or null when it is not on screen. */
function hotspotEl(id){
  return document.querySelector('[data-hotspot="' + id + '"]');
}

/* Refresh every piece of chrome that mirrors the state: the satchel,
   the quest dots, the travel buttons and the countdown. Cheap and
   idempotent, so call it after any flag or inventory change. */
function afterChange(){
  renderInventory();
  refreshQuestDots();
  refreshTravel();
  updateTimer();
  refreshCat();
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* The lighthouse cat: she remembers what the night has done. Her tail
   rises when the mirrors align; once the lamp is lit she curls up
   asleep beside it. One function, called after every flag change, so
   all four of her drawings (one per scene) always agree. */
var catLines = [
  'The cat blinks slowly, unbothered by the storm.',
  'She winds around my ankles, then settles back on the warm stones.',
  'A soft mew, almost lost under the rain.'
];
var catLineAt = 0;
function refreshCat(){
  var sleep = !!state.flags.won;
  var alert = !sleep && !!state.flags.mirrorsAligned;
  document.querySelectorAll('.lighthouse-cat').forEach(function(cat){
    cat.querySelectorAll('.cat-eye-open').forEach(function(e){ e.style.display = sleep ? 'none' : ''; });
    cat.querySelectorAll('.cat-eye-shut').forEach(function(e){ e.style.display = sleep ? '' : 'none'; });
    var tail = cat.querySelector('.cat-tail');
    if(tail) tail.style.transform = sleep ? 'rotate(58deg)' : (alert ? 'rotate(-30deg)' : '');
  });
}

/* The six story documents. The win epilogue changes when Wren has
   read them all — the night rewards a reader. */
var STORY_DOCS = ['plaqueRead', 'journalRead', 'letterRead', 'notesRead', 'wrenLetterRead', 'lastlogRead'];
function docsReadCount(){
  var n = 0;
  STORY_DOCS.forEach(function(f){ if(state.flags[f]) n++; });
  return n;
}

/* Toast: a short pickup line at the bottom of the screen. */
function toastNote(line){
  var box = document.getElementById('toast');
  if(!box) return;
  box.textContent = line;
  box.classList.add('show');
  if(toastHideTimer) clearTimeout(toastHideTimer);
  toastHideTimer = setTimeout(function(){
    box.classList.remove('show');
    toastHideTimer = null;
  }, 2600);
}

/* Give the player an item (once) and take one away again. Taking also
   drops the selection and the item cursor, because the thing in hand
   is gone. */
function giveItem(id){
  if(state.inventory.indexOf(id) === -1) state.inventory.push(id);
  renderInventory();
}
function takeItem(id){
  var at = state.inventory.indexOf(id);
  if(at !== -1) state.inventory.splice(at, 1);
  if(state.selected === id){
    state.selected = null;
    document.body.style.cursor = '';
  }
  renderInventory();
}

/* Rename a hotspot after the player changes it ("Loose rock" becomes
   "Loose rock (searched)"), in its label and in its hover tip alike. */
function renameHotspot(id, label){
  if(typeof setHotspotLabel === 'function'){ setHotspotLabel(id, label); return; }
  var el = hotspotEl(id);
  if(!el) return;
  el.setAttribute('aria-label', label);
  el.setAttribute('data-tip', label);
}
function markHotspot(id, cls){
  var el = hotspotEl(id);
  if(el) el.classList.add(cls);
}

/* ------------------------------------------------------------------ */
/* countdown: the dawn clock                                           */
/* ------------------------------------------------------------------ */

/* mm:ss for the compass timer. */
function clockText(seconds){
  var m = Math.floor(seconds / 60);
  var s = seconds % 60;
  return (m < 10 ? '0' + m : '' + m) + ':' + (s < 10 ? '0' + s : '' + s);
}

/* One tick of the dawn clock, driven by the wall clock so hiding the
   tab cannot pause the night. A paused or deadline-free night never
   ticks: the interval is cleared in both cases, this guard is the
   belt to its braces. */
function tickClock(){
  if(state.paused || state.untimed) return;
  var spent = Math.floor((Date.now() - state.startTime) / 1000);
  state.remaining = Math.max(0, DAWN_SECONDS - spent);
  updateTimer();
  if(state.remaining <= 0) endByDawn();
}

/* Begin the twenty minutes. Safe to call again: an old ticker dies.
   A deadline-free night (chosen in Night Settings) starts no ticker
   at all: the compass shows a dash and the dawn never comes. */
function startTimer(){
  if(state.timerId) clearInterval(state.timerId);
  state.startTime = Date.now();
  state.remaining = DAWN_SECONDS;
  state.paused = false;
  state.pauseCount = 0;
  state.pauseStartedAt = 0;
  state.untimed = !!(typeof a11yPrefs !== 'undefined' && a11yPrefs.untimed);
  if(state.untimed){ state.timerId = null; updateTimer(); if(typeof syncPauseUI === 'function') syncPauseUI(); return; }
  state.timerId = setInterval(tickClock, 250);
  updateTimer();
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Restart the ticker without resetting the dawn clock: used after a
   pause, or when the deadline is switched back on mid-night. */
function resumeClock(){
  if(state.timerId) clearInterval(state.timerId);
  if(state.untimed){ state.timerId = null; return; }
  state.timerId = setInterval(tickClock, 250);
}

/* Pause the dawn: stop the ticker and remember when, so the held time
   can be given back on resume. Nothing to pause on a deadline-free
   night — the clock is already still. */
function pauseGame(){
  if(state.status !== 'playing' || state.paused || state.untimed) return;
  state.paused = true;
  state.pauseStartedAt = Date.now();
  if(state.timerId){ clearInterval(state.timerId); state.timerId = null; }
  if(typeof syncPauseUI === 'function') syncPauseUI();
  if(typeof openDialog === 'function') openDialog('pauseVeil');
}

/* Resume the dawn: shift the start forward by the time held, so the
   player loses nothing to the pause, then tick again. */
function resumeGame(){
  if(!state.paused) return;
  var held = state.pauseStartedAt ? (Date.now() - state.pauseStartedAt) : 0;
  state.startTime += held;
  state.paused = false;
  state.pauseCount = (state.pauseCount || 0) + 1;
  state.pauseStartedAt = 0;
  resumeClock();
  updateTimer();
  if(typeof closeDialog === 'function') closeDialog('pauseVeil');
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Switch the deadline off or on mid-night. Turning it off saves the
   time left; turning it back on rebuilds the start from that saved
   time, so the clock never gifts a fresh twenty minutes. */
function setUntimedMode(on){
  if(on){
    state.untimed = true;
    state.savedRemaining = state.remaining;
    if(state.timerId){ clearInterval(state.timerId); state.timerId = null; }
    updateTimer();
  } else {
    state.untimed = false;
    if(state.status === 'playing' && !state.paused){
      var left = (typeof state.savedRemaining === 'number') ? state.savedRemaining : DAWN_SECONDS;
      state.startTime = Date.now() - (DAWN_SECONDS - left) * 1000;
      state.remaining = left;
      resumeClock();
      updateTimer();
    }
  }
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Dawn arrives with the lamp still dark: the ship is lost. */
function endByDawn(){
  if(state.timerId){ clearInterval(state.timerId); state.timerId = null; }
  state.status = 'lost';
  playError();
  showCard('loseOverlay', 'loseAgainBtn');
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Show an overlay card and put keyboard focus inside it. */
function showCard(cardId, focusId){
  var card = document.getElementById(cardId);
  if(!card) return;
  if(typeof openDialog === 'function'){ openDialog(cardId); return; }
  card.hidden = false;
  var target = focusId ? document.getElementById(focusId) : card.querySelector('button');
  if(target) target.focus();
}

/* Hide an overlay card again. */
function hideCard(cardId){
  var card = document.getElementById(cardId);
  if(!card) return;
  if(typeof closeDialog === 'function'){ closeDialog(cardId); return; }
  card.hidden = true;
}

/* ------------------------------------------------------------------ */
/* quest dots and travel buttons                                       */
/* ------------------------------------------------------------------ */

/* Light the quest dots for every milestone already reached. */
function refreshQuestDots(){
  var dots = document.querySelectorAll('#questDots .qdot');
  QUEST_MILESTONES.forEach(function(step, i){
    if(dots[i]) dots[i].classList.toggle('done', !!state.flags[step.flag]);
  });
}

/* Travel buttons again, after a flag opened or closed a way. */
function refreshTravel(){
  if(typeof renderNav === 'function' && renderNav !== refreshTravel) renderNav();
}

/* ------------------------------------------------------------------ */
/* mirrors: turning, beams, the door to the lamp room                  */
/* ------------------------------------------------------------------ */

/* Turn the painted rotor of one mirror to the angle the state holds.
   CSS rotation about the painted mirror's centre, so any transform
   the scene markup already carries is left alone. */
function applyMirrorAngles(){
  var keys = ['m1', 'm2', 'm3'];
  keys.forEach(function(key, i){
    var rotor = document.querySelector('#mirror' + (i + 1) + ' .mirror-rotor');
    if(!rotor) return;
    var c = MIRROR_CENTER[key];
    rotor.style.transformBox = 'view-box';
    rotor.style.transformOrigin = c[0] + 'px ' + c[1] + 'px';
    rotor.style.transform = 'rotate(' + state.mirrors[key] + 'deg)';
  });
  refreshBeams();
}

/* Which mirrors have already been announced as aligned, so the
   screen reader hears each one once — and hears the door open when
   the third one falls into place. */
var beamAnnounced = { m1:false, m2:false, m3:false };

/* Light the beams for the mirrors that sit on target, open the way
   when all three agree, and darken everything again when one drifts. */
function refreshBeams(){
  var hit = {
    m1: state.mirrors.m1 === MIRROR_TARGET.m1,
    m2: state.mirrors.m2 === MIRROR_TARGET.m2,
    m3: state.mirrors.m3 === MIRROR_TARGET.m3
  };
  var names = ['mirror1', 'mirror2', 'mirror3'];
  names.forEach(function(name, i){
    var el = document.getElementById(name);
    if(el) el.classList.toggle('aligned', !!hit['m' + (i + 1)]);
  });
  setBeam('beamS1', hit.m1);
  setBeam('beamS2', hit.m2);
  var all = hit.m1 && hit.m2 && hit.m3;
  setBeam('beamS3', all);
  var recv = document.getElementById('doorReceiver');
  if(recv) recv.setAttribute('opacity', all ? '1' : '0');
  var door = hotspotEl('lampdoor');
  if(door) door.classList.toggle('lit', all);
  var words = ['one', 'two', 'three'];
  ['m1', 'm2', 'm3'].forEach(function(k, i){
    if(hit[k] && !beamAnnounced[k]){
      beamAnnounced[k] = true;
      if(!all && typeof announceProgress === 'function') announceProgress('Mirror ' + words[i] + ' aligned.');
    }
    if(!hit[k]) beamAnnounced[k] = false;
  });
  if(all && !state.flags.mirrorsAligned){
    state.flags.mirrorsAligned = true;
    playSuccess();
    if(typeof announceProgress === 'function') announceProgress('All three mirrors aligned — the lamp room door is open.');
    say('Wren', 'The cat\'s ears prick up. She knows the light is close.');
    afterChange();
  } else if(!all && state.flags.mirrorsAligned){
    state.flags.mirrorsAligned = false;
    afterChange();
  }
}

/* One light-beam segment, lit or dark. */
function setBeam(id, lit){
  var seg = document.getElementById(id);
  if(seg) seg.classList.toggle('lit', !!lit);
}

/* Spin one mirror a quarter turn and see where the light falls now. */
function turnMirror(key){
  state.mirrors[key] = (state.mirrors[key] + 90) % 360;
  applyMirrorAngles();
}

/* ------------------------------------------------------------------ */
/* the wall safe and its brass keypad                                  */
/* ------------------------------------------------------------------ */

/* Build the keypad once: ten digit keys, a clear key and an enter key.
   The keys are plain buttons, so the focus trap and the screen reader
   treat them like any other control. */
function buildKeypad(){
  var pad = document.getElementById('keypad');
  if(!pad || pad.children.length) return;
  var keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Enter'];
  keys.forEach(function(k){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = k;
    b.addEventListener('click', function(){
      ensureAudio();
      if(k === 'Enter'){ pressKeypadEnter(); return; }
      if(k === 'Clear'){ safeEntry = ''; keypadNote(''); return; }
      pressKeypadDigit(k);
    });
    pad.appendChild(b);
  });
}

/* What the keypad's little message line says right now. */
function keypadNote(text){
  var line = document.getElementById('keypadMsg');
  if(line) line.textContent = text;
}

/* One digit tapped: add it to the entry (four at most) and show dots. */
function pressKeypadDigit(d){
  if(safeEntry.length >= 4) return;
  safeEntry += d;
  playClick();
  var dots = '';
  for(var i = 0; i < safeEntry.length; i++) dots += '•';
  keypadNote(dots);
}

/* Enter tapped: the year the light first shone opens the safe. */
function pressKeypadEnter(){
  if(safeEntry === SAFE_CODE){ openSafe(); return; }
  safeEntry = '';
  playError();
  keypadNote('Wrong code');
}

/* The safe swings open: Bram's winding key and lens cloth are inside. */
function openSafe(){
  state.flags.safeOpen = true;
  safeEntry = '';
  giveItem('winding-key');
  giveItem('lens-cloth');
  hideCard('safeOverlay');
  var lock = document.getElementById('safeLockLight');
  if(lock) lock.style.background = 'var(--good)';
  renameHotspot('safe', 'Wall safe (open)');
  playSuccess();
  toastNote('The safe opens — Brass Winding Key and Lens Cloth');
  if(typeof announceProgress === 'function') announceProgress('The safe is open — winding key and lens cloth inside.');
  afterChange();
}

/* Lift the safe's iron shutter, once the journal and the plaque have
   both been read. Anything less and it stays shut. */
function trySafe(){
  if(!state.flags.journalRead || !state.flags.plaqueRead){
    playError();
    say('Wren', 'The safe stays shut. Read them first — Bram’s journal and the bronze plaque by the shore.');
    return;
  }
  if(state.flags.safeOpen){
    say('Wren', 'The safe hangs open, empty now.');
    return;
  }
  safeEntry = '';
  keypadNote('');
  window._lastHot = hotspotEl('safe');
  showCard('safeOverlay', null);
}

/* ------------------------------------------------------------------ */
/* the lamp: lighting it wins the night                                */
/* ------------------------------------------------------------------ */

/* What the lamp still lacks, as a plain list of missing chores. */
function lampMissing(){
  var missing = [];
  if(!state.flags.oilFilled) missing.push('oil in the tank');
  if(!state.flags.lensClean) missing.push('a clean lens');
  if(!state.flags.mechanismWound) missing.push('a wound mechanism');
  return missing;
}

/* Strike the match. The dawn breaks over the lamp room at once; the
   win card itself waits a breath, so the light can sweep first. */
function lightLamp(){
  takeItem('matches');
  state.flags.lampLit = true;
  state.flags.won = true;
  state.status = 'won';
  var scene = document.getElementById('scene-lamp');
  if(scene) scene.classList.add('dawn');
  var shade = document.getElementById('lampShade');
  if(shade) shade.setAttribute('opacity', '0');
  var bulb = document.getElementById('lampBulb');
  if(bulb) bulb.setAttribute('opacity', '0.9');
  playLampSwell();
  afterChange();
  if(typeof announceProgress === 'function') announceProgress('The lamp is lit. Dawn breaks over Merrow Point.');
  if(winDelayTimer) clearTimeout(winDelayTimer);
  winDelayTimer = setTimeout(showWinCard, 2400);
}

/* The win card, only if the night is still won when its moment comes. */
function showWinCard(){
  winDelayTimer = null;
  if(state.status !== 'won') return;
  var spent = Math.floor((Date.now() - state.startTime) / 1000);
  var wt = document.getElementById('winTime');
  if(wt) wt.textContent = clockText(spent);
  var wc = document.getElementById('winClicks');
  if(wc) wc.textContent = String(state.clicks);
  var wm = document.getElementById('winMode');
  if(wm){
    /* Record how the night was played: a deadline-free night, and
       whether the dawn was paused, are part of the result. */
    var mode = state.untimed ? 'Untimed night — the dawn waited for you.' : 'Timed night';
    if(!state.untimed && state.pauseCount) mode += ' — paused ' + state.pauseCount + (state.pauseCount === 1 ? ' time' : ' times');
    wm.textContent = mode;
  }
  /* The epilogue changes with what Wren read. A reader who found
     every document — Mira's letter and Bram's last log among them —
     gets the full ending; anyone else is told what is still waiting
     in the dark. */
  var we = document.getElementById('winEpilog');
  if(we){
    if(docsReadCount() >= STORY_DOCS.length){
      we.textContent = 'On the Merryweather\'s deck, Mira watches the beam sweep the dark and knows her sister kept her promise. Bram waited years for someone who would read his last log and tend his lamp — tonight, that someone was you.';
    } else {
      we.textContent = 'The Merryweather turns for home. But not every word in this lighthouse was read tonight — Bram\'s last log, and a letter meant for one person, are still waiting in the dark.';
    }
  }
  showCard('winOverlay', 'winAgainBtn');
}

/* ------------------------------------------------------------------ */
/* useHotspot: the one front door for every touch in the game          */
/* ------------------------------------------------------------------ */

/* Wren touches something. Clicks only count while the night is being
   played — the title, win and lose screens are deaf to hotspots. */
function useHotspot(id){
  if(state.status !== 'playing') return;
  state.clicks++;
  var el = hotspotEl(id);
  if(el) window._lastHot = el;
  switch(id){
    /* ---- the shore ---- */
    case 'loose-rock': {
      if(!state.flags.rockMoved){
        state.flags.rockMoved = true;
        giveItem('rusty-key');
        renameHotspot('loose-rock', 'Loose rock (searched)');
        markHotspot('loose-rock', 'done');
        toastNote('Picked up the Rusty Key');
        playSuccess();
        say('Wren', 'Under the loose rock — a rusty key, cold as the sea.');
      } else {
        say('Wren', 'Nothing else under the rock.');
      }
      break;
    }
    case 'gate': {
      if(state.flags.gateOpen){
        say('Wren', 'The gate stands open to the ground floor.');
      } else if(state.selected === 'rusty-key'){
        state.flags.gateOpen = true;
        takeItem('rusty-key');
        markHotspot('gate', 'lit');
        playSuccess();
        say('Wren', 'The rusty key turns — the iron gate swings open.');
        if(typeof announceProgress === 'function') announceProgress('The iron gate is open.');
        afterChange();
      } else {
        playError();
        say('Wren', 'Locked tight. The key must be somewhere around here.');
      }
      break;
    }
    case 'plaque': {
      state.flags.plaqueRead = true;
      playChime();
      say(STORY.plaque.speaker, STORY.plaque.text);
      break;
    }
    case 'boat': {
      say('Wren', 'A beached rowboat, stove in by the rocks. No one is coming back for her.');
      break;
    }
    case 'sea': {
      say('Wren', 'The sea is black and restless. Somewhere out there, ships are feeling their way through the dark.');
      break;
    }
    case 'shiplog': {
      playChime();
      say('Wren', 'A waterlogged logbook, wedged between the rocks. The last line, in a shaking hand: "Merryweather due at dawn. Lamp dead. God keep them." Someone was watching the sea from this shore, long before I came.');
      break;
    }
    /* ---- the ground floor ---- */
    case 'door': {
      playChime();
      showScene('shore');
      break;
    }
    case 'oil-can': {
      if(state.inventory.indexOf('oil-can') === -1){
        giveItem('oil-can');
        renameHotspot('oil-can', 'Oil can (taken)');
        markHotspot('oil-can', 'done');
        toastNote('Picked up the Oil Can');
        playSuccess();
      } else {
        say('Wren', 'Already in my satchel.');
      }
      break;
    }
    case 'matches': {
      if(state.inventory.indexOf('matches') === -1){
        giveItem('matches');
        renameHotspot('matches', 'Matches (taken)');
        markHotspot('matches', 'done');
        toastNote('Picked up the Matches');
        playSuccess();
      } else {
        say('Wren', 'Already in my satchel.');
      }
      break;
    }
    case 'journal': {
      state.flags.journalRead = true;
      playChime();
      say(STORY.journal.speaker, STORY.journal.text);
      break;
    }
    case 'wren-letter': {
      state.flags.wrenLetterRead = true;
      playChime();
      say(STORY.wrenletter.speaker, STORY.wrenletter.text);
      break;
    }
    case 'pipe': {
      playChime();
      say('Wren', 'Bram\'s pipe, cold in its bowl. The tobacco tin beside it is empty — he smoked his last of it waiting out the last storm.');
      break;
    }
    case 'chart': {
      say('Wren', 'A sodden chart of the Merrow coast — the Merryweather’s course is marked in pencil, ending at these very rocks.');
      break;
    }
    case 'stairs': {
      playChime();
      showScene('study');
      break;
    }
    /* ---- the study ---- */
    case 'desk': {
      say('Wren', 'Bram’s desk, buried under charts and candle stubs. His lamp still smells faintly of oil.');
      break;
    }
    case 'letter': {
      state.flags.letterRead = true;
      playChime();
      say(STORY.letter.speaker, STORY.letter.text);
      break;
    }
    case 'photo': {
      playChime();
      say('Wren', 'A faded photograph, tucked behind the desk lamp: Bram as a young man, grinning, with a girl on his shoulders — me, at six, holding a toy lighthouse. He kept it where he could see it while he worked.');
      break;
    }
    case 'safe': {
      trySafe();
      break;
    }
    case 'mirror1': turnMirror('m1'); break;
    case 'mirror2': turnMirror('m2'); break;
    case 'mirror3': turnMirror('m3'); break;
    case 'lampdoor': {
      if(state.flags.mirrorsAligned){
        playChime();
        showScene('lamp');
      } else {
        say('Wren', 'The door to the lamp room will not budge — the mirrors are not aligned yet.');
      }
      break;
    }
    /* ---- the lamp room ---- */
    case 'notes': {
      state.flags.notesRead = true;
      playChime();
      say(STORY.notes.speaker, STORY.notes.text);
      break;
    }
    case 'lastlog': {
      state.flags.lastlogRead = true;
      playChime();
      say(STORY.lastlog.speaker, STORY.lastlog.text);
      break;
    }
    case 'tank': {
      if(state.selected === 'oil-can'){
        state.flags.oilFilled = true;
        takeItem('oil-can');
        var level = document.getElementById('tankLevel');
        if(level) level.setAttribute('width', '66');
        markHotspot('tank', 'lit');
        playSuccess();
        say('Wren', 'Oil glugs into the tank. The gauge climbs.');
        if(typeof announceProgress === 'function') announceProgress('Oil in the tank.');
        afterChange();
      } else if(state.selected){
        playError();
        say('Wren', 'That does not fit the oil tank — it needs the oil can.');
      } else {
        say('Wren', 'The tank is empty. It needs oil.');
      }
      break;
    }
    case 'lens': {
      if(state.selected === 'lens-cloth'){
        state.flags.lensClean = true;
        takeItem('lens-cloth');
        markHotspot('lens', 'lit');
        playSuccess();
        say('Wren', 'The cloth lifts the salt and soot. The lens shines clear.');
        if(typeof announceProgress === 'function') announceProgress('The lens is clean.');
        afterChange();
      } else if(state.selected){
        playError();
        say('Wren', 'That will only smear the lens — it needs a cloth.');
      } else {
        say('Wren', 'The lens is filmed with salt. It needs a cloth.');
      }
      break;
    }
    case 'mechanism': {
      if(state.selected === 'winding-key'){
        state.flags.mechanismWound = true;
        takeItem('winding-key');
        var gears = document.getElementById('gearGroup');
        if(gears) gears.classList.add('spinning');
        markHotspot('mechanism', 'lit');
        playSuccess();
        say('Wren', 'One firm turn — the gears catch and begin to sing.');
        if(typeof announceProgress === 'function') announceProgress('The mechanism is wound.');
        afterChange();
      } else if(state.selected){
        playError();
        say('Wren', 'That does not fit the mechanism.');
      } else {
        say('Wren', 'The mechanism is stiff with rust. It needs the brass winding key.');
      }
      break;
    }
    case 'lamp': {
      var missing = lampMissing();
      if(missing.length){
        say('Wren', 'Not yet — the lamp still needs ' + missing.join(', ') + '.');
      } else if(state.selected === 'matches'){
        lightLamp();
      } else if(state.selected){
        say('Wren', 'The lamp needs a flame — the matches will do it.');
      } else {
        say('Wren', 'The lamp is ready, but it needs a match to light it.');
      }
      break;
    }
    case 'cat': {
      playChime();
      if(!state.flags.catMet){
        state.flags.catMet = true;
        say('Wren', 'A lighthouse cat, grey as the storm, watching me with amber eyes. Bram\'s cat, then — she stayed when he left.');
      } else {
        say('Wren', catLines[catLineAt % catLines.length]);
        catLineAt++;
      }
      break;
    }
    default: {
      say('Wren', 'Nothing here but rain and stone.');
      break;
    }
  }
}

/* ------------------------------------------------------------------ */
/* hints: what Wren would think to try next                            */
/* ------------------------------------------------------------------ */

/* One nudge, fitted to how far the night has come. */
function hintText(){
  var f = state.flags;
  if(!f.gateOpen){
    if(!f.rockMoved) return 'Something glints under the loose rock by the shore — shift it and see.';
    return 'The rusty key should fit the iron gate. Select it in the satchel first.';
  }
  if(!f.journalRead) return 'Search the ground floor — Bram kept his journal there, and oil and matches too.';
  if(!f.plaqueRead) return 'The journal points to the bronze plaque by the shore — read it, then climb the stairs to the study and try the safe.';
  if(!f.safeOpen) return 'The safe’s code is the year the light first shone. Try the wall safe in the study.';
  if(!f.mirrorsAligned) return 'Turn each mirror until it clicks and glows warm. Each mirror needs two or three turns to align.';
  if(!f.lampLit) return 'The lamp room waits. Fill the tank, clean the lens, wind the mechanism — then light the lamp.';
  return 'Light the lamp!';
}

/* ------------------------------------------------------------------ */
/* reset: a brand-new night                                            */
/* ------------------------------------------------------------------ */

/* What every hotspot is called before Wren touches anything, so a
   fresh night can put every label and tip back where it started. */
var HOTSPOT_HOME = {
  'gate':       ['Iron gate', 'Unlock the Iron Gate'],
  'loose-rock': ['Loose rock', 'Shift the Loose Rock'],
  'plaque':     ['Bronze plaque', 'Read the Bronze Plaque'],
  'boat':       ['Beached boat', 'Look at the Beached Boat'],
  'sea':        ['Dark sea', 'Look Out to Sea'],
  'door':       ['Heavy door', 'Step Out to the Shore'],
  'oil-can':    ['Oil can', 'Take the Oil Can'],
  'matches':    ['Matches', 'Take the Matches'],
  'journal':    ['Bram’s journal', 'Read Bram’s Journal'],
  'chart':      ['Ship chart', 'Study the Ship Chart'],
  'stairs':     ['Stairs', 'Climb the Stairs'],
  'desk':       ['Desk', 'Search the Desk'],
  'letter':     ['Bram’s letter', 'Read Bram’s Letter'],
  'safe':       ['Wall safe', 'Open the Wall Safe'],
  'mirror1':    ['Mirror', 'Turn the Mirror'],
  'mirror2':    ['Mirror', 'Turn the Mirror'],
  'mirror3':    ['Mirror', 'Turn the Mirror'],
  'lampdoor':   ['Lamp room door', 'Enter the Lamp Room'],
  'lamp':       ['Lamp', 'Light the Lamp'],
  'tank':       ['Oil tank', 'Fill the Oil Tank'],
  'lens':       ['Lens', 'Clean the Lens'],
  'notes':      ['Bram’s notes', 'Read Bram’s Notes'],
  'mechanism':  ['Mechanism', 'Wind the Mechanism'],
  'wren-letter': ['Wren’s satchel', 'Open Wren’s Satchel'],
  'lastlog':    ['Bram’s last log', 'Read Bram’s Last Log'],
  'pipe':       ['Bram’s pipe', 'Look at Bram’s Pipe'],
  'photo':      ['Old photograph', 'Look at the Old Photograph'],
  'shiplog':    ['Waterlogged logbook', 'Read the Waterlogged Logbook'],
  'cat':        ['Lighthouse cat', 'Pet the Lighthouse Cat']
};

/* Put every hotspot back the way the night found it. */
function restoreHotspots(){
  Object.keys(HOTSPOT_HOME).forEach(function(id){
    var el = hotspotEl(id);
    if(!el) return;
    el.classList.remove('done', 'lit', 'near');
    el.setAttribute('aria-label', HOTSPOT_HOME[id][0]);
    el.setAttribute('data-tip', HOTSPOT_HOME[id][1]);
  });
}

/* Put the lamp room's machinery back to its cold, dark, empty state. */
function resetLampRoom(){
  var scene = document.getElementById('scene-lamp');
  if(scene) scene.classList.remove('dawn');
  var shade = document.getElementById('lampShade');
  if(shade) shade.setAttribute('opacity', '0.88');
  var bulb = document.getElementById('lampBulb');
  if(bulb) bulb.setAttribute('opacity', '0.08');
  var level = document.getElementById('tankLevel');
  if(level) level.setAttribute('width', '0');
  var gears = document.getElementById('gearGroup');
  if(gears) gears.classList.remove('spinning');
  var lock = document.getElementById('safeLockLight');
  if(lock) lock.style.background = 'var(--danger)';
  ['beamS1', 'beamS2', 'beamS3'].forEach(function(id){
    var seg = document.getElementById(id);
    if(seg) seg.classList.remove('lit');
  });
  var recv = document.getElementById('doorReceiver');
  if(recv) recv.setAttribute('opacity', '0');
}

/* Start over from the title screen: fresh state, fresh clock, fresh
   shore, every trace of the last night wiped away. A win card that
   was still on its way is cancelled first, so it can never pop back
   over the new night. */
function resetGame(){
  if(winDelayTimer){ clearTimeout(winDelayTimer); winDelayTimer = null; }
  if(state.timerId){ clearInterval(state.timerId); state.timerId = null; }
  if(toastHideTimer){ clearTimeout(toastHideTimer); toastHideTimer = null; }
  state = freshState();
  safeEntry = '';
  beamAnnounced = { m1:false, m2:false, m3:false };
  window._lastHot = null;
  document.body.style.cursor = '';
  var toast = document.getElementById('toast');
  if(toast) toast.classList.remove('show');
  ['winOverlay', 'loseOverlay', 'safeOverlay', 'pauseVeil'].forEach(function(id){
    var card = document.getElementById(id);
    if(card) card.hidden = true;
  });
  var title = document.getElementById('titleOverlay');
  if(title) title.hidden = false;
  keypadNote('');
  resetLampRoom();
  restoreHotspots();
  refreshCat();
  applyMirrorAngles();
  renderInventory();
  refreshQuestDots();
  refreshTravel();
  updateTimer();
  if(typeof syncPauseUI === 'function') syncPauseUI();
  showScene('shore');
}
