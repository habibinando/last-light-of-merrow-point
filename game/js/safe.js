/* ==========================================================================
   safe.js — the Study wall safe: brass-dial keypad, the 1897 code, and
   what Bram left inside. The safe only opens once Wren has read both
   the journal and the bronze plaque — guessing the year early is not
   enough, and the game says so out loud.
   ========================================================================== */
'use strict';

/* The digits Wren has dialled so far. Cleared whenever the safe is
   opened, closed, or a code is judged. */
var safeEntry = '';

/* Show the entered digits on the brass display, with blanks for the
   dials still to turn. */
function updateKeypadDisplay(){
  var shown = '';
  for(var i = 0; i < 4; i++){
    shown += (i < safeEntry.length ? safeEntry[i] : '_') + (i < 3 ? ' ' : '');
  }
  var display = $('keypadDisplay');
  if(display) display.textContent = shown;
}

/* One line under the dials — the safe's own voice for wrong codes and
   half-finished entries. */
function keypadNote(text){
  var msg = $('keypadMsg');
  if(msg) msg.textContent = text;
}

/* Build the brass dials once, at boot: digits, a clear key, and Enter.
   The buttons are real <button>s, so the focus trap and the keyboard
   both work on them without extra wiring. */
function buildKeypad(){
  var pad = $('keypad');
  if(!pad) return;
  pad.innerHTML = '';
  ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'Clear', '0', 'Enter'].forEach(function(label){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = label;
    if(label === 'Clear'){
      b.addEventListener('click', function(){
        safeEntry = '';
        playClick();
        updateKeypadDisplay();
      });
    } else if(label === 'Enter'){
      b.addEventListener('click', function(){
        playClick();
        pressKeypadEnter();
      });
    } else {
      b.addEventListener('click', function(){ pressKeypadDigit(label); });
    }
    pad.appendChild(b);
  });
  updateKeypadDisplay();
}

/* Dial one digit. Four dials is all the safe has — a fifth press is
   ignored rather than wrapping around. */
function pressKeypadDigit(d){
  if(safeEntry.length >= 4) return;
  safeEntry += String(d);
  playClick();
  updateKeypadDisplay();
}

/* Judge the four dials. A wrong code is refused out loud and the dials
   spin back to blank; the right code — the year the light first shone —
   opens the safe for real. */
function pressKeypadEnter(){
  if(safeEntry.length < 4){
    keypadNote('Four digits, Wren — the dials will not turn on fewer.');
    return;
  }
  if(safeEntry === SAFE_CODE){
    openSafe();
  } else {
    keypadNote('Wrong code — the safe stays shut.');
    playError();
    safeEntry = '';
    updateKeypadDisplay();
  }
}

/* Try the safe from the room: the hotspot action. An open safe just
   says so; a safe tried before its story is known stays shut and says
   why — guessing the year is not enough, Wren has to have read the
   journal and the bronze plaque first. Only then do the dials appear. */
function trySafe(){
  if(state.flags.safeOpen){
    say('Wren', 'The safe stands open — the winding key and the lens cloth are already in my satchel.');
    return;
  }
  if(!state.flags.journalRead || !state.flags.plaqueRead){
    say('Wren', 'The safe stays shut. Read them first — Bram\u2019s journal and the bronze plaque by the shore.');
    return;
  }
  safeEntry = '';
  updateKeypadDisplay();
  keypadNote('');
  showCard('safeOverlay');
}

/* The code was right — open the safe for real. Inside: the brass
   winding key and a clean lens cloth, wrapped in oilcloth — Bram
   thought of everything. The lock light turns green, the safe closes,
   and the satchel grows heavier. */
function openSafe(){
  state.flags.safeOpen = true;
  giveItem('winding-key');
  giveItem('lens-cloth');
  var light = $('safeLockLight');
  if(light) light.setAttribute('style', 'fill:var(--good)');
  renameHotspot('safe', 'Wall safe (open)');
  markHotspot('safe', 'done');
  playSuccess();
  hideCard('safeOverlay');
  say('Wren', 'The safe clicks open — a brass winding key and a clean lens cloth, wrapped in oilcloth. Bram thought of everything.');
  announceProgress('The wall safe is open. The brass winding key and the lens cloth are in your satchel.');
  toastNote('Brass Winding Key and Lens Cloth — added to your satchel');
  afterChange();
}
