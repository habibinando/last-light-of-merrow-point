/* ==========================================================================
   lamp.js — the Lamp Room finale: what the great lamp still needs, the
   lighting itself, and the dawn that follows. The lamp only lights when
   the tank is full, the lens is clean, the mechanism is wound, and
   Wren is holding a struck match — in any order.
   ========================================================================== */
'use strict';

/* The delayed win card. Kept on a handle so a restart inside the
   2.4-second lighting window cancels it — otherwise the win overlay
   would pop back over the reset game. */
var winDelayTimer = null;

/* The dawn unfolds in stages (V-1): sky, then sea, then the ship,
   then the sweeping beams. Each stage is a timeout on this list, so
   a restart can cancel the whole sequence at once — otherwise a
   dawn staged for the old night would bloom over the new one. */
var dawnStageTimers = [];
function clearDawnStages(){
  dawnStageTimers.forEach(function(t){ clearTimeout(t); });
  dawnStageTimers = [];
  var scene = $('scene-lamp');
  if(scene) scene.classList.remove('dawn-sea', 'dawn-ship', 'dawn-beam');
}

/* What is still missing before the lamp can catch? Each entry is a
   plain sentence fragment, so the "not yet" message reads like Wren
   thinking out loud instead of a checklist. */
function lampMissing(){
  var missing = [];
  if(!state.flags.oilFilled) missing.push('there is no oil in the tank');
  if(!state.flags.lensClean) missing.push('the lens is still grimy');
  if(!state.flags.mechanismWound) missing.push('the mechanism is unwound');
  if(state.selected !== 'matches') missing.push('you need a struck match');
  return missing;
}

/* Strike the match. If anything is missing, Wren says what — the lamp
   never fails silently. If everything is ready, the shade lifts, the
   bulb wakes, the dawn sky rolls in, and the win card follows after
   the light has had a moment to sweep the sea. */
function lightLamp(){
  if(state.status !== 'playing') return;
  var missing = lampMissing();
  if(missing.length){
    say('Wren', 'Not yet — ' + missing.join(', ') + '.');
    return;
  }
  takeItem('matches');
  playLampSwell();
  state.flags.lampLit = true;
  var scene = $('scene-lamp');
  if(scene) scene.classList.add('dawn');
  var shade = $('lampShade');
  if(shade) shade.setAttribute('opacity', '0');
  var bulb = $('lampBulb');
  if(bulb) bulb.setAttribute('opacity', '0.9');
  /* The dawn arrives in stages, not all at once: the sky warms the
     moment the lamp catches, the sea catches fire under it, the ship
     sails in, and only then do the beams sweep the water. Under
     reduced motion the whole dawn arrives at once — staging is
     spectacle, and spectacle waits on no one. The beams are driven
     by the .dawn-beam class now (components.css), not by an opacity
     attribute, so they sweep in with a real transition. */
  if(reducedMotionOn()){
    if(scene) scene.classList.add('dawn-sea', 'dawn-ship', 'dawn-beam');
  } else {
    dawnStageTimers.push(setTimeout(function(){
      var s = $('scene-lamp');
      if(s && state.status === 'playing') s.classList.add('dawn-sea');
    }, 450));
    dawnStageTimers.push(setTimeout(function(){
      var s = $('scene-lamp');
      if(s && state.status === 'playing') s.classList.add('dawn-ship');
    }, 950));
    dawnStageTimers.push(setTimeout(function(){
      var s = $('scene-lamp');
      if(s && state.status === 'playing') s.classList.add('dawn-beam');
    }, 1500));
  }
  afterChange();
  announceProgress('The lamp is lit — the beam sweeps the sea.');
  /* The dawn clock stops while Wren chooses the signal: the decision
     is the puzzle, not a race against the last seconds. The win card
     is scheduled from the choice now, not from the lighting. */
  if(typeof stopTimer === 'function') stopTimer();
  say('Wren', 'The lamp burns — now the signal. Bram\u2019s log, the chart, and the tide gauge know the answer. I have to choose the flash the Merryweather is waiting for.');
  openSignalDialog();
}

/* The signal choice: a dialog built at runtime (index.html is frozen
   for this wave, so the overlay is assembled here from the same
   .overlay/.overlay-card/.btn classes the static cards use). The
   choice is the last puzzle: three flashes, one true call. There is
   no dismiss — the beam only gets one true call tonight — and Tab
   stays trapped among the three buttons by a local handler, because
   ui.js only traps the dialogs it knows by id. */
function buildSignalDialog(){
  if($('signalOverlay')) return;
  var ov = document.createElement('div');
  ov.className = 'overlay';
  ov.id = 'signalOverlay';
  ov.hidden = true;
  ov.setAttribute('role', 'dialog');
  ov.setAttribute('aria-modal', 'true');
  ov.setAttribute('aria-labelledby', 'signalHeading');
  var card = document.createElement('div');
  card.className = 'overlay-card';
  var h = document.createElement('h2');
  h.id = 'signalHeading';
  h.textContent = 'Flash the Signal';
  var lede = document.createElement('p');
  lede.className = 'lede';
  lede.textContent = 'The lamp burns — but a light is not a signal. The Merryweather is out there in the dark, waiting for the call she knows. Bram\u2019s log, the chart, and the tide gauge know the answer.';
  /* Which clues Wren has actually read — filled in when the dialog
     opens, so a guess is never blind, only impatient. */
  var clues = document.createElement('p');
  clues.className = 'fine';
  clues.id = 'signalClues';
  var actions = document.createElement('div');
  actions.className = 'actions';
  SIGNAL_OPTIONS.forEach(function(opt){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.setAttribute('data-signal', opt.id);
    b.textContent = opt.label;
    b.addEventListener('click', function(){ chooseSignal(opt.id); });
    actions.appendChild(b);
  });
  /* A hint for the last puzzle, three levels deep like every other
     hint in the night — it names the answer, it never blocks it. */
  var hintBtn = document.createElement('button');
  hintBtn.type = 'button';
  hintBtn.className = 'btn ghost';
  hintBtn.id = 'signalHintBtn';
  hintBtn.textContent = 'Hint';
  hintBtn.addEventListener('click', function(){
    var line = document.getElementById('signalHintLine');
    if(line) line.textContent = signalHintText();
    hintBtn.textContent = (signalHintLevel < SIGNAL_HINT_STAGES.length - 1) ? 'Hint again' : 'Hint';
  });
  var hintLine = document.createElement('p');
  hintLine.className = 'lede';
  hintLine.id = 'signalHintLine';
  var fine = document.createElement('p');
  fine.className = 'fine';
  fine.textContent = 'Choose carefully — the beam only gets one true call tonight.';
  card.appendChild(h);
  card.appendChild(lede);
  card.appendChild(clues);
  card.appendChild(actions);
  card.appendChild(hintBtn);
  card.appendChild(hintLine);
  card.appendChild(fine);
  ov.appendChild(card);
  /* Trap Tab among the three choices; Escape does nothing — the
     signal must be chosen, there is no stepping away from it. */
  ov.addEventListener('keydown', function(e){
    if(e.key === 'Escape'){ e.preventDefault(); return; }
    if(e.key !== 'Tab') return;
    var btns = Array.prototype.slice.call(ov.querySelectorAll('button'));
    if(!btns.length) return;
    var first = btns[0], last = btns[btns.length - 1];
    if(e.shiftKey && document.activeElement === first){ e.preventDefault(); last.focus(); }
    else if(!e.shiftKey && document.activeElement === last){ e.preventDefault(); first.focus(); }
  });
  document.body.appendChild(ov);
}

/* Which of the three clues Wren has actually read — shown in the
   dialog, so a guess is never blind, only impatient. The clues
   remind; they never block the choice. */
function refreshSignalClues(){
  var el = $('signalClues');
  if(!el) return;
  var clues = [
    { flag:'chartRead', label:'Ship chart' },
    { flag:'tideRead', label:'Tide gauge' },
    { flag:'lastlogRead', label:'Bram\u2019s last log' }
  ];
  var unread = clues.filter(function(c){ return !state.flags[c.flag]; });
  if(!unread.length){
    el.textContent = 'You have read every clue — the chart, the tide gauge, and Bram\u2019s last log. The answer is yours to flash.';
  } else {
    el.textContent = 'Clues you have not read yet: ' + unread.map(function(c){ return c.label; }).join(', ') + '. You can still guess — but the answer is written down, waiting.';
  }
}

function openSignalDialog(){
  buildSignalDialog();
  refreshSignalClues();
  openDialog('signalOverlay');
}

/* One flash is chosen. The lamp keeps burning, the choice is recorded,
   and the dawn card follows after the beam has had its moment to sweep
   the sea — the win delay starts here now, not at the lighting. */
function chooseSignal(id){
  var opt = null;
  SIGNAL_OPTIONS.forEach(function(o){ if(o.id === id) opt = o; });
  if(!opt || state.status !== 'playing') return;
  state.flags.signal = id;
  state.flags.signalCorrect = !!opt.correct;
  closeDialog('signalOverlay');
  playChime();
  announceProgress(opt.correct
    ? 'Two long flashes — the old Merrow call sweeps out to sea.'
    : 'The signal goes out — but it is not the call the Merryweather knows.');
  if(winDelayTimer) clearTimeout(winDelayTimer);
  winDelayTimer = setTimeout(showWinCard, 2400);
}

/* "Look Back at the Study": a second button on the win card, built
   at runtime because the static markup is frozen for this wave. It
   closes the win card and shows the Study — hotspots stay locked
   (the night is won), but the homecoming reflection is there to be
   seen, and Wren says what she sees. Built once; a second win in
   the same visit finds the button already there. */
function addLookBackButton(){
  var actions = document.querySelector('#winOverlay .actions');
  if(!actions || $('winLookBackBtn')) return;
  var b = document.createElement('button');
  b.type = 'button';
  b.className = 'btn';
  b.id = 'winLookBackBtn';
  b.textContent = 'Look Back at the Study';
  b.addEventListener('click', function(){
    closeDialog('winOverlay');
    showScene('study');
    say('Wren', 'In the middle mirror — the Merryweather, turning for home. The light brought her in, just like Bram said it would.');
  });
  actions.appendChild(b);
}

/* The dawn card. Guarded: a restart during the lighting window leaves
   the status at title, and a stale timer must never resurrect the win.
   The epilogue depends on how much of Bram's story Wren actually read:
   every word earns the full ending, a hurried night earns the partial
   one — and the card always notes whether the dawn had a deadline. */
function showWinCard(){
  if(state.status !== 'playing') return;
  state.status = 'won';
  state.flags.won = true;
  refreshCat();
  /* The night is won — and the Study changes with it (E-1): the
     middle mirror now holds the Merryweather turning for home, a
     scene worth re-reading. The win card offers a way back to look. */
  var study = $('scene-study');
  if(study) study.classList.add('homecoming');
  addLookBackButton();
  /* Time to light the lamp: in a timed night it is the deadline minus
     what is left; in an untimed night the clock never ran down, so the
     time is measured from the night's start instead — otherwise every
     untimed win would read 00:00. Pauses are already excluded: the
     start line shifts by every paused stretch. */
  var spent = state.untimed
    ? Math.floor((Date.now() - (state.startTime || Date.now())) / 1000)
    : (DAWN_SECONDS - state.remaining);
  $('winTime').textContent = clockText(spent);
  $('winClicks').textContent = String(state.clicks);
  $('winHints').textContent = String(state.hints);
  var full = docsReadCount() === 6;
  /* The ending has two axes now: how much of Bram's story was read,
     and whether the signal was the true call. A wrong flash still
     lights the lamp — but the Merryweather turns for the wrong water.
     A missing signal (no choice was ever made) counts as a wrong one:
     a light with no call is no guide at all. */
  var trueCall = !!state.flags.signalCorrect;
  var epilog;
  if(full && trueCall){
    epilog = 'From the deck of the Merryweather, Mira watches the beam sweep the sea — and then the lamp flashes twice, long and true, the old Merrow call. The Merryweather turns for the east channel and comes home. Bram waited a lifetime for someone who would read his words and tend his lamp — tonight, that someone was you.';
  } else if(full && !trueCall){
    epilog = 'The beam holds, but the signal was wrong. The Merryweather, called toward the wrong water, turns away into the dark — and somewhere out there, Mira is still looking for a light that speaks true. Bram waited a lifetime for someone who would read his words — tonight, the words were read, but the call was not his.';
  } else if(!full && trueCall){
    epilog = 'The Merryweather turns for the east channel and comes home — the signal was true, even if not every word of Bram\u2019s was read tonight. Some part of his story is still waiting in the dark.';
  } else {
    epilog = 'The beam holds, but the signal was wrong — the Merryweather turns away into the dark, and not every word of Bram\u2019s was read tonight. Some part of his story is still waiting in the dark.';
  }
  $('winEpilog').textContent = epilog;
  var pauses = state.pauses || 0;
  $('winMode').textContent = state.untimed
    ? 'Untimed night — the dawn waited for you.'
    : 'Timed night — paused ' + pauses + (pauses === 1 ? ' time.' : ' times.');
  openDialog('winOverlay');
  announceProgress('The lamp is lit. Dawn breaks over Merrow Point.');
}
