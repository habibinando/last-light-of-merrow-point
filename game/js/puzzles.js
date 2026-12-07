/* ==========================================================================
   puzzles.js — hotspot logic, mirror puzzle, safe keypad, hints, win/lose,
   reset. Gameplay is unchanged from the verified single-file build:
   the same puzzle chain, the same gating, the same state machine.
   Story texts come from STORY (data.js).
   ========================================================================== */
'use strict';

/* ---------- Hotspot logic ---------- */
function wrongItemMsg(itemLabel, target){
  return 'The ' + itemLabel + ' does not fit ' + target + '. It stays in the satchel.';
}
function useHotspot(id){
  if(state.status !== 'playing') return;
  state.clicks++;
  window._lastHot = document.querySelector('[data-hotspot="' + id + '"]');
  var sel = state.selected;
  var F = state.flags;

  function needItem(itemId, target, done){
    if(sel === itemId){
      done();
      removeItem(itemId);
      return true;
    }
    if(sel){
      say('Wren', wrongItemMsg(ITEMS[sel].label, target));
      playError();
      return true;
    }
    return false;
  }

  switch(id){
    case 'loose-rock':
      if(!F.rockMoved){
        F.rockMoved = true;
        addItem('rusty-key');
        document.querySelector('[data-hotspot="loose-rock"]').classList.add('done');
        setHotspotLabel('loose-rock', 'Loose rock (searched)');
        say('Wren', 'Under the loose rock — a rusty key, cold as the sea. Bram must have hidden it here. The gate will not stop us now.');
      } else {
        say('Wren', 'Only damp sand under the rock now. The key is already in my satchel.');
      }
      break;
    case 'plaque':
      F.plaqueRead = true;
      say(STORY.plaque.speaker, STORY.plaque.text);
      break;
    case 'gate':
      if(F.gateOpen){
        say('Wren', 'The gate stands open, creaking in the wind. The lighthouse door is just ahead.');
        break;
      }
      if(needItem('rusty-key', 'the iron gate', function(){
        F.gateOpen = true;
        playSuccess();
        document.querySelector('[data-hotspot="gate"]').classList.add('lit');
        setHotspotLabel('gate', 'Iron gate (open)');
        renderNav();
        say('Wren', 'The rusty key turns with a scream of old iron — and the gate swings open. The lighthouse is ours to enter.');
      })) break;
      say('Wren', 'An iron gate, locked tight, rusted by a hundred storms. There must be a key somewhere close by.');
      break;
    case 'boat':
      say('Wren', 'A beached rowboat, its paint long gone. Whoever rowed it here left in a hurry — or never left at all.');
      break;
    case 'sea':
      say('Wren', 'Waves hammer the rocks below. Somewhere out there, ships are steering blind. We do not have all night.');
      break;
    case 'door':
      say('Wren', 'A heavy iron door, rusted by a hundred storms. It is not locked — it only needs a shoulder. (The stairs inside lead up to the study.)');
      break;
    case 'oil-can':
      if(hasItem('oil-can') || F.oilFilled){
        say('Wren', 'The oil can is already mine. The tank upstairs is thirsty for it.');
      } else {
        addItem('oil-can');
        setHotspotLabel('oil-can', 'Oil can (taken)');
        say('Wren', 'A battered oil can, still half full. Bram kept his lamp fed — I will do the same.');
      }
      break;
    case 'matches':
      if(hasItem('matches')){
        say('Wren', 'Matches, safe in the satchel. One spark is all the lamp will need.');
      } else {
        addItem('matches');
        setHotspotLabel('matches', 'Box of matches (taken)');
        say('Wren', 'A box of matches, dry as bone. Careful with these — they are the last light in this house.');
      }
      break;
    case 'journal':
      F.journalRead = true;
      say(STORY.journal.speaker, STORY.journal.text);
      break;
    case 'stairs':
      showScene('study');
      say('Wren', 'Up the winding stairs, past the smell of oil and rain. Bram\'s study waits at the top.');
      break;
    case 'safe':
      if(F.safeOpen){
        say('Wren', 'The safe hangs open and empty. Its brass winding key and lens cloth are already in my satchel.');
      } else if(!(F.journalRead && F.plaqueRead)){
        playError();
        say('Wren', 'Four brass dials — but the code is a riddle I have not solved. Bram\'s journal and the bronze plaque by the shore both speak of a year. I should read them first.');
      } else {
        openSafe();
      }
      break;
    case 'mirror1': case 'mirror2': case 'mirror3':
      rotateMirror(id.replace('mirror','m'));
      break;
    case 'desk':
      say('Wren', 'Charts of the coast, a cold cup of tea, and a pencil worn to a stub. Bram left in the middle of his work.');
      break;
    case 'letter':
      say(STORY.letter.speaker, STORY.letter.text);
      break;
    case 'chart':
      say('Wren', 'A sodden chart of the coast, pricked with pins. One route is marked in red: a ship steering for Merrow Point through tonight\'s storm. Bram was expecting her.');
      break;
    case 'notes':
      say(STORY.notes.speaker, STORY.notes.text);
      break;
    case 'lampdoor':
      if(F.mirrorsAligned){
        showScene('lamp');
        say('Wren', 'The lamp room. The great lamp stands dark above the storm — but now I know how to wake it.');
      } else {
        say('Wren', 'The lamp-room door will not budge. Something in the wall holds it — the mirrors, perhaps. They catch the light strangely.');
      }
      break;
    case 'tank':
      if(F.oilFilled){
        say('Wren', 'The tank is full, oil gleaming at the brim. Ready.');
        break;
      }
      if(needItem('oil-can', 'the oil tank', function(){
        F.oilFilled = true;
        playSuccess();
        var lv = $('tankLevel');
        if(lv){ lv.setAttribute('width', '66'); }
        document.querySelector('[data-hotspot="tank"]').classList.add('lit');
        say('Wren', 'Oil glugs into the tank until it is full. One part done.');
      })) break;
      say('Wren', 'The oil tank is bone dry. No oil, no flame — I need to bring oil up here.');
      break;
    case 'lens':
      if(F.lensClean){
        say('Wren', 'The lens gleams now, every facet clear. It is ready to throw light for miles.');
        break;
      }
      if(needItem('lens-cloth', 'the dirty lens', function(){
        F.lensClean = true;
        playSuccess();
        document.querySelector('[data-hotspot="lens"]').classList.add('lit');
        say('Wren', 'Salt and soot wipe away, facet by facet, until the great lens shines like a held breath.');
      })) break;
      say('Wren', 'The Fresnel lens is filmed with salt and soot. Light would only scatter through it — it needs a proper cloth.');
      break;
    case 'mechanism':
      if(F.mechanismWound){
        say('Wren', 'The mechanism ticks steadily, wound tight. The lamp can turn now.');
        break;
      }
      if(needItem('winding-key', 'the winding mechanism', function(){
        F.mechanismWound = true;
        playSuccess();
        var gr = $('gearGroup');
        if(gr){ gr.classList.add('spinning'); }
        document.querySelector('[data-hotspot="mechanism"]').classList.add('lit');
        say('Wren', 'The brass key turns, gears catch, and the whole mechanism wakes with a slow, steady tick.');
      })) break;
      say('Wren', 'The winding mechanism is seized. It needs its brass key — the lamp cannot turn without it.');
      break;
    case 'lamp':
      if(F.lampLit){
        say('Wren', 'The lamp burns bright and steady. Merrow Point is awake again.');
        break;
      }
      var missing = [];
      if(!F.oilFilled) missing.push('oil in the tank');
      if(!F.lensClean) missing.push('a clean lens');
      if(!F.mechanismWound) missing.push('a wound mechanism');
      if(missing.length){
        playError();
        say('Wren', 'Not yet. The lamp still needs ' + missing.join(', ') + ' before it can burn.');
        break;
      }
      if(needItem('matches', 'the great lamp', function(){ lightLamp(); })) break;
      say('Wren', 'The lamp is ready — tank full, lens clean, mechanism wound. All it needs now is a spark.');
      break;
  }
  updateQuestDots();
}

/* Win-overlay timer handle: the win overlay appears 2.4s after the lamp
   lights, so the handle must be cancellable — if the player restarts
   inside that window, resetGame() cancels it (see below). Without the
   cancel, the overlay would pop back over the freshly reset game. */
var winTimer = null;

function lightLamp(){
  state.flags.lampLit = true;
  state.flags.won = true;
  state.status = 'won';
  stopTimer();
  playLampSwell();
  var lampSvg = $('scene-lamp');
  if(lampSvg) lampSvg.classList.add('dawn');
  var shade = $('lampShade');
  if(shade) shade.setAttribute('opacity', '0');
  var bulb = $('lampBulb');
  if(bulb){ bulb.style.setProperty('fill','var(--amber)'); bulb.setAttribute('opacity','0.9'); }
  var glow = $('glowCircle');
  if(glow) glow.setAttribute('opacity','0.9');
  var bl = $('beamLeft'), br = $('beamRight');
  if(bl) bl.setAttribute('opacity','0.45');
  if(br) br.setAttribute('opacity','0.45');
  var elapsed = DAWN_SECONDS - state.remaining;
  $('winTime').textContent = fmtTime(elapsed);
  $('winClicks').textContent = String(state.clicks);
  $('winHints').textContent = String(state.hints);
  /* Guarded: the overlay only opens while the run is still won — a
     restart inside the 2.4s window cancels this timer (resetGame) and
     the guard below stops a stale show even if the timer fired late. */
  winTimer = setTimeout(function(){
    winTimer = null;
    if(state.status === 'won') openDialog('winOverlay');
  }, 2400);
  say('Wren', 'The match flares — and the great lamp catches, roaring to life. Light sweeps the sea!');
  updateQuestDots();
}

/* ---------- Mirrors ---------- */
function applyMirrorAngles(){
  Object.keys(state.mirrors).forEach(function(k){
    var el = $('mirror' + k.slice(1));
    if(!el) return;
    var c = MIRROR_CENTER[k];
    /* Only the thin gold rotor turns now — the oval frame stays fixed so it
       keeps hugging the painted gilt frame behind it. Fallback: rotate the
       whole group if a rotor is ever missing. */
    var rotor = el.querySelector('.mirror-rotor');
    if(rotor) rotor.setAttribute('transform', 'rotate(' + state.mirrors[k] + ' ' + c[0] + ' ' + c[1] + ')');
    else el.setAttribute('transform', 'rotate(' + state.mirrors[k] + ' ' + c[0] + ' ' + c[1] + ')');
    el.classList.toggle('aligned', state.mirrors[k] === MIRROR_TARGET[k]);
  });
  updateMirrorBeams();
}
function updateMirrorBeams(){
  var m1ok = state.mirrors.m1 === MIRROR_TARGET.m1;
  var m2ok = state.mirrors.m2 === MIRROR_TARGET.m2;
  var m3ok = state.mirrors.m3 === MIRROR_TARGET.m3;
  var s0 = $('beamS0'), s1 = $('beamS1'), s2 = $('beamS2'), s3 = $('beamS3');
  if(s0) s0.setAttribute('class', 'beam dim');
  if(s1) s1.setAttribute('class', 'beam' + (m1ok ? ' lit' : ''));
  if(s2) s2.setAttribute('class', 'beam' + (m1ok && m2ok ? ' lit' : ''));
  if(s3) s3.setAttribute('class', 'beam' + (m1ok && m2ok && m3ok ? ' lit' : ''));
  var dr = $('doorReceiver');
  if(dr) dr.setAttribute('opacity', (m1ok && m2ok && m3ok) ? '1' : '0');
}
function rotateMirror(key){
  if(state.flags.mirrorsAligned) { say('Wren','The mirrors are already aligned. Their light holds the lamp-room door open.'); return; }
  state.mirrors[key] = (state.mirrors[key] + 90) % 360;
  applyMirrorAngles();
  playClick();
  var names = {m1:'first', m2:'second', m3:'third'};
  var correct = state.mirrors[key] === MIRROR_TARGET[key];
  var hot = document.querySelector('[data-hotspot="mirror' + key.slice(1) + '"]');
  if(hot) hot.classList.toggle('lit', correct);
  if(correct){
    playChime();
    say('Wren', 'The ' + names[key] + ' mirror clicks into place — and a warm beam of light runs from it toward the lamp-room door.');
  } else {
    say('Wren', 'The ' + names[key] + ' mirror turns with a soft click. Its light still falls wrong.');
  }
  checkMirrors();
}
function checkMirrors(){
  var ok = Object.keys(MIRROR_TARGET).every(function(k){ return state.mirrors[k] === MIRROR_TARGET[k]; });
  if(ok && !state.flags.mirrorsAligned){
    state.flags.mirrorsAligned = true;
    playSuccess();
    document.querySelector('[data-hotspot="lampdoor"]').classList.add('lit');
    renderNav();
    say('Wren', 'All three mirrors align! Light races along the wall — and the lamp-room door swings open with a sigh.');
  }
  updateQuestDots();
}

/* ---------- Safe keypad ---------- */
var keypadEntry = '';
function openSafe(){
  if(!(state.flags.journalRead && state.flags.plaqueRead)) return;
  keypadEntry = '';
  renderKeypadDisplay();
  $('keypadMsg').textContent = '';
  $('keypadMsg').classList.remove('err');
  /* Focus enters the dialog (and Tab is trapped inside it); closing
     returns focus to the safe hotspot. See ui.js openDialog. */
  openDialog('safeOverlay');
}
function renderKeypadDisplay(){
  var shown = '';
  for(var i=0;i<4;i++){ shown += (i < keypadEntry.length ? keypadEntry[i] : '_') + (i<3 ? ' ' : ''); }
  $('keypadDisplay').textContent = shown;
}
function buildKeypad(){
  var pad = $('keypad');
  pad.innerHTML = '';
  ['1','2','3','4','5','6','7','8','9','C','0','E'].forEach(function(k){
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = k === 'C' ? 'Clear' : (k === 'E' ? 'Enter' : k);
    if(k === 'C' || k === 'E') b.classList.add('key-fn');
    b.addEventListener('click', function(){
      if(state.status !== 'playing') return;
      ensureAudio(); playClick();
      if(k === 'C'){ keypadEntry = ''; renderKeypadDisplay(); $('keypadMsg').textContent = ''; return; }
      if(k === 'E'){
        if(keypadEntry.length !== 4){ $('keypadMsg').textContent = 'Four digits, keeper.'; return; }
        if(keypadEntry === SAFE_CODE && state.flags.journalRead && state.flags.plaqueRead){
          state.flags.safeOpen = true;
          playSuccess();
          var sl = $('safeLockLight');
          if(sl) sl.style.setProperty('fill', 'var(--good)');
          setHotspotLabel('safe', 'Wall safe (open)');
          addItem('winding-key');
          addItem('lens-cloth');
          closeDialog('safeOverlay');
          say('Wren', 'The safe clicks open! Inside: a brass winding key and a soft lens cloth. Bram thought of everything.');
          updateQuestDots();
        } else {
          playError();
          $('keypadMsg').textContent = 'Wrong code. The dials refuse to turn.';
          $('keypadMsg').classList.add('err');
          var card = $('safeCard');
          card.classList.remove('shake');
          void card.offsetWidth;
          card.classList.add('shake');
          keypadEntry = '';
          renderKeypadDisplay();
        }
        return;
      }
      if(keypadEntry.length < 4){ keypadEntry += k; renderKeypadDisplay(); }
    });
    pad.appendChild(b);
  });
}

/* ---------- Hints ---------- */
function hintText(){
  var F = state.flags;
  if(state.scene === 'lamp'){
    if(!F.oilFilled) return 'The tank is empty. The oil can from the ground floor will fill it — select it, then click the tank.';
    if(!F.lensClean) return 'The lens is filthy. The cloth from the safe will clean it — select it, then click the lens.';
    if(!F.mechanismWound) return 'The mechanism needs its brass key — from the safe in the study. Select the key, then click the gears.';
    return 'Everything is ready. Select the matches and click the great lamp.';
  }
  if(state.scene === 'study'){
    if(!F.safeOpen){
      if(!F.journalRead) return 'Read Bram\'s journal on the ground floor first — it tells you the safe\'s code.';
      if(!F.plaqueRead) return 'The journal says the code is the year the light first shone. The bronze plaque by the shore remembers that year — read it.';
      return 'The safe\'s code is the year the light first shone. The plaque by the shore remembers it: 1897.';
    }
    if(!F.mirrorsAligned) return 'Turn each mirror until it clicks and glows warm. Each mirror needs two or three turns to align.';
    return 'The lamp-room door is open. Go up.';
  }
  if(state.scene === 'ground'){
    if(!hasItem('oil-can')) return 'Take the oil can — the lamp upstairs will need it.';
    if(!hasItem('matches')) return 'Take the box of matches — a lamp needs a spark.';
    if(!F.journalRead) return 'Read the keeper\'s journal on the table. Bram left a clue about the safe.';
    return 'Head up the stairs to the study.';
  }
  if(!F.rockMoved) return 'Something glints under a loose rock by the shore.';
  if(!F.gateOpen) return 'The rusty key fits the iron gate. Select it in your satchel, then click the gate.';
  return 'Through the gate — the lighthouse door is waiting.';
}

/* ---------- Win / lose / restart ---------- */
function loseGame(){
  if(state.flags.won) return;
  state.status = 'lost';
  playError();
  openDialog('loseOverlay');
}
function resetGame(){
  /* Cancel the pending win-overlay timer first: without this, a restart
     inside the 2.4s after lighting the lamp would show the win overlay
     over the reset game (restart race). The status guard in lightLamp
     is the second line of defence. */
  if(winTimer){ clearTimeout(winTimer); winTimer = null; }
  stopTimer();
  state = freshState();
  document.body.style.cursor = '';
  hideTip();
  applyMirrorAngles();
  document.querySelectorAll('.hotspot.lit').forEach(function(h){ h.classList.remove('lit'); });
  document.querySelectorAll('.hotspot.done').forEach(function(h){ h.classList.remove('done'); });
  var shade = $('lampShade');
  if(shade) shade.setAttribute('opacity','0.88');
  var bulb = $('lampBulb');
  if(bulb){ bulb.style.removeProperty('fill'); bulb.setAttribute('opacity','0.08'); }
  var glow = $('glowCircle');
  if(glow) glow.setAttribute('opacity','0');
  var bl = $('beamLeft'), br = $('beamRight');
  if(bl) bl.setAttribute('opacity','0');
  if(br) br.setAttribute('opacity','0');
  var lv = $('tankLevel');
  if(lv) lv.setAttribute('width', '0');
  var gear = $('gearGroup');
  if(gear) gear.classList.remove('spinning');
  var lampSvg = $('scene-lamp');
  if(lampSvg) lampSvg.classList.remove('dawn');
  var sl = $('safeLockLight');
  if(sl) sl.style.setProperty('fill', 'var(--danger)');
  setHotspotLabel('loose-rock', 'Loose rock');
  setHotspotLabel('oil-can', 'Oil can');
  setHotspotLabel('matches', 'Box of matches');
  setHotspotLabel('safe', 'Wall safe');
  setHotspotLabel('gate', 'Iron gate');
  $('winOverlay').hidden = true;
  $('loseOverlay').hidden = true;
  $('safeOverlay').hidden = true;
  $('titleOverlay').hidden = false;
  /* The title is the top screen again: put keyboard focus on Begin so
     the game stays operable without a mouse after a restart. */
  $('beginBtn').focus();
  updateTimer();
  updateQuestDots();
  renderInventory();
  showScene('shore');
  say('Wren', DIALOGUE.intro);
}
