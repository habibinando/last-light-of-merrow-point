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
  var left = $('beamLeft');
  if(left) left.setAttribute('opacity', '0.5');
  var right = $('beamRight');
  if(right) right.setAttribute('opacity', '0.5');
  afterChange();
  announceProgress('The lamp is lit — the beam sweeps the sea.');
  if(winDelayTimer) clearTimeout(winDelayTimer);
  winDelayTimer = setTimeout(showWinCard, 2400);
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
  var spent = DAWN_SECONDS - state.remaining;
  $('winTime').textContent = clockText(spent);
  $('winClicks').textContent = String(state.clicks);
  $('winHints').textContent = String(state.hints);
  var full = docsReadCount() === 6;
  $('winEpilog').textContent = full
    ? 'From the deck of the Merryweather, Mira watches the beam sweep the sea and knows her sister kept the light. Bram waited a lifetime for someone who would read his words and tend his lamp — tonight, that someone was you.'
    : 'The beam holds, but not every word of Bram\u2019s was read tonight — some part of his story is still waiting in the dark.';
  var pauses = state.pauses || 0;
  $('winMode').textContent = state.untimed
    ? 'Untimed night — the dawn waited for you.'
    : 'Timed night — paused ' + pauses + (pauses === 1 ? ' time.' : ' times.');
  openDialog('winOverlay');
  announceProgress('The lamp is lit. Dawn breaks over Merrow Point.');
}
