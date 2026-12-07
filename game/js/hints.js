/* ==========================================================================
   hints.js — the Hint button and the toast line: short feedback that
   never blocks the game. Hints are contextual and one level deep — the
   next hint is always about the next thing Wren has not done yet, in
   the order the night needs it.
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

/* The next useful thing, in the order the night needs it. Every stage
   names something Wren can already see in the room — a fair hint never
   points at a secret. The mirror line is the honest one: from their
   starting angles the mirrors need two, two and three turns to align. */
function hintText(){
  if(!state.flags.rockMoved)
    return 'Something glints under the loose rock by the shore — it looks shiftable.';
  if(!state.flags.gateOpen)
    return 'The gate is locked tight. The key has to be somewhere close — try the loose rock.';
  if(!state.flags.journalRead)
    return 'Bram kept his oil, his matches and his journal on the ground floor. Search the room.';
  if(!state.flags.plaqueRead)
    return 'The stairs lead up to Bram\u2019s study — but the plaque by the shore remembers the year the light first shone.';
  if(!state.flags.safeOpen)
    return 'The wall safe wants the year the light first shone. The journal and the bronze plaque both know it.';
  if(!state.flags.mirrorsAligned)
    return 'Turn each mirror until it clicks and glows warm. Each mirror needs two or three turns to align.';
  if(!state.flags.lampLit)
    return 'The lamp room wants oil in the tank, a clean lens, and one firm turn of the winding key — then a struck match.';
  return 'The lamp is lit. Dawn is coming, Wren.';
}
