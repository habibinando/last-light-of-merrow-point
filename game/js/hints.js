/* ==========================================================================
   hints.js — the Hint button and the toast line: short feedback that
   never blocks the game. Hints are three levels deep now: the first
   press is a nudge, the second names where to look, the third spells
   out the step. The level is per puzzle stage — solving the stage
   resets the level, so a fresh puzzle always starts with a whisper,
   never a shout. The button reads "Hint again" while a deeper level
   is still waiting.
   ========================================================================== */
'use strict';

/* The toast's own hide timer, so a fresh toast always gets its full
   2.6 seconds on screen instead of inheriting the last one's. */
var toastHideTimer = null;

/* A short line on the toast, on its own — for moments that deserve a
   glance but not a spoken sentence. */
function toastNote(line){
  showToast(line);
  if(toastHideTimer) clearTimeout(toastHideTimer);
  toastHideTimer = setTimeout(function(){
    var t = $('toast');
    if(t) t.classList.remove('show');
  }, 2600);
}

/* Three levels per stage: a nudge, a place, a step. Every stage names
   something Wren can already see in the room — a fair hint never
   points at a secret, and even the third level only spells out what
   the room already shows. */
var HINT_STAGES = [
  { levels: [
    'Something glints under the loose rock by the shore — it looks shiftable.',
    'The loose rock sits low on the shore, left of the plaque — shift it and see what the sea hid under it.',
    'Click the loose rock by the shore. The rusty key under it opens the iron gate.'
  ] },
  { levels: [
    'The gate is locked tight. The key has to be somewhere close — try the loose rock.',
    'The key is under the loose rock on the shore. Take it, select it in your satchel, then click the gate.',
    'Select the Rusty Key in your satchel, then click the iron gate to unlock it.'
  ] },
  { levels: [
    'Bram kept his oil, his matches and his journal on the ground floor. Search the room.',
    'The journal lies on the ground floor, near the chart. Read it — it knows the safe\u2019s secret.',
    'Click Bram\u2019s journal on the ground floor and read what it says about the safe.'
  ] },
  { levels: [
    'The stairs lead up to Bram\u2019s study — but the plaque by the shore remembers the year the light first shone.',
    'Before you climb, read the bronze plaque on the shore. It remembers a year.',
    'Click the bronze plaque by the shore — the year on it is the year the light first shone.'
  ] },
  { levels: [
    'The wall safe wants the year the light first shone. The journal and the bronze plaque both know it.',
    'The code is the year on the bronze plaque — the journal says the same. Read both, then dial the safe.',
    'Dial 1-8-9-7 on the wall safe — but first read the journal and the plaque, or the safe will not listen.'
  ] },
  { levels: [
    'Turn each mirror until it clicks and glows warm. Each mirror needs two or three turns to align.',
    'Watch the beam: it travels from the desk lamp through the mirrors to the lamp-room door. Turn a mirror and see how far the light goes.',
    'Turn the mirrors until every beam segment glows — the first needs two turns, the second two, the third three, from where they started.'
  ] },
  { levels: [
    'The lamp room wants oil in the tank, a clean lens, and one firm turn of the winding key — then a struck match.',
    'Oil first, then the cloth on the lens, then the winding key on the mechanism — select each item in your satchel and click what it fits.',
    'Select the Oil Can and click the tank; the Lens Cloth on the lens; the Winding Key on the mechanism; then select the Matches and click the lamp.'
  ] },
  { levels: [
    'The lamp is lit. Dawn is coming, Wren.'
  ] }
];

/* Which stage the night is on, in the order the night needs it. */
function hintStageIndex(){
  if(!state.flags.rockMoved) return 0;
  if(!state.flags.gateOpen) return 1;
  if(!state.flags.journalRead) return 2;
  if(!state.flags.plaqueRead) return 3;
  if(!state.flags.safeOpen) return 4;
  if(!state.flags.mirrorsAligned) return 5;
  if(!state.flags.lampLit) return 6;
  return 7;
}

/* The current stage and how deep into it the player has asked. A new
   stage always starts back at the whisper. */
var hintStageIdx = -1;
var hintLevel = 0;

function hintText(){
  var idx = hintStageIndex();
  if(idx !== hintStageIdx){ hintStageIdx = idx; hintLevel = 0; }
  var stage = HINT_STAGES[idx];
  var line = stage.levels[hintLevel];
  var btn = $('hintBtn');
  if(btn) btn.textContent = (hintLevel < stage.levels.length - 1) ? 'Hint again' : 'Hint';
  if(hintLevel < stage.levels.length - 1) hintLevel++;
  return line;
}

/* The signal choice has its own three levels — a nudge, a place, a
   step — the same rhythm as the rest of the night, because the last
   puzzle deserves the same fairness. The level resets with the night. */
var SIGNAL_HINT_STAGES = [
  'The chart, the tide gauge and Bram\u2019s last log each hold a piece of the answer — read them all before you flash.',
  'The chart names the east channel, the tide gauge drowns the west, and Bram\u2019s log names the flash for the east.',
  'East channel, high water — answer with two long flashes, the old Merrow call.'
];
var signalHintLevel = 0;
function signalHintText(){
  var line = SIGNAL_HINT_STAGES[Math.min(signalHintLevel, SIGNAL_HINT_STAGES.length - 1)];
  if(signalHintLevel < SIGNAL_HINT_STAGES.length - 1) signalHintLevel++;
  return line;
}

/* A fresh night starts the hints over: stage zero, level zero, and the
   button back to a plain "Hint". Called from resetGame(). */
function resetHints(){
  hintStageIdx = -1;
  hintLevel = 0;
  signalHintLevel = 0;
  var btn = $('hintBtn');
  if(btn) btn.textContent = 'Hint';
  /* The signal dialog is built once and reused, so its hint line and
     button would otherwise keep last night's words. */
  var hl = $('signalHintLine');
  if(hl) hl.textContent = '';
  var hb = $('signalHintBtn');
  if(hb) hb.textContent = 'Hint';
}
