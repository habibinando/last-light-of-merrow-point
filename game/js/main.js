/* ==========================================================================
   main.js — bootstrap: inject the SVG scenes, then wire every control.
   Runs on DOMContentLoaded, after data/state/scenes/audio/ui and the
   puzzle modules (mirrors/safe/lamp/hints/timer/puzzles) have loaded
   (classic scripts, in order — no modules, so the game opens
   from file:// with zero network loads).
   ========================================================================== */
'use strict';

function init(){
  injectScenes();
  buildQuestDots();
  buildKeypad();
  applyMirrorAngles();
  renderInventory();
  updateTimer();
  showScene('shore');
  installFocusTrap();
  /* Title is the top screen at boot: keyboard users start on Begin. */
  $('beginBtn').focus();
  document.querySelectorAll('.hotspot').forEach(function(h){
    var go = function(){
      ensureAudio();
      if(state.status !== 'playing') return;
      playClick();
      useHotspot(h.getAttribute('data-hotspot'));
    };
    h.addEventListener('click', go);
    h.addEventListener('keydown', function(e){ if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); go(); } });
  });
  $('beginBtn').addEventListener('click', function(){
    ensureAudio();
    if(audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
    playChime();
    state.started = true;
    state.status = 'playing';
    $('titleOverlay').hidden = true;
    startTimer();
    /* The Pause button was disabled on the title screen; the night has
       started now, so the button must wake up with it — not only after
       the first hotspot is touched. */
    if(typeof syncPauseUI === 'function') syncPauseUI();
    say('Wren', DIALOGUE.begin);
  });
  $('muteBtn').addEventListener('click', function(){ ensureAudio(); setMuted(!muted); });
  $('titleMuteBtn').addEventListener('click', function(){ ensureAudio(); setMuted(!muted); });
  $('hintBtn').addEventListener('click', function(){
    if(state.status !== 'playing'){ say('Wren', 'Press "Begin the Night" first — the storm can wait a moment longer.'); return; }
    state.hints++;
    ensureAudio(); playClick();
    say('Hint', hintText());
  });
  $('restartBtn').addEventListener('click', function(){ ensureAudio(); playClick(); resetGame(); });
  $('safeCloseBtn').addEventListener('click', function(){ ensureAudio(); playClick(); closeDialog('safeOverlay'); });
  document.addEventListener('keydown', function(e){
    if(e.key === 'Escape' && !$('safeOverlay').hidden){ closeDialog('safeOverlay'); }
    if((e.key === 'h' || e.key === 'H') && $('safeOverlay').hidden && $('titleOverlay').hidden){ toggleUI(); }
  });
  $('winAgainBtn').addEventListener('click', function(){ resetGame(); });
  $('loseAgainBtn').addEventListener('click', function(){ resetGame(); });
  $('vnCard').addEventListener('click', function(){ ensureAudio(); finishTyping(); });
  $('uiToggle').addEventListener('click', function(){ ensureAudio(); playClick(); toggleUI(); });
  document.querySelectorAll('.hotspot').forEach(function(h){
    h.addEventListener('mouseenter', function(e){ showTip(h, e.clientX, e.clientY); });
    h.addEventListener('mousemove', function(e){ moveTip(e.clientX, e.clientY); });
    h.addEventListener('mouseleave', hideTip);
    h.addEventListener('focus', function(){
      var r = h.getBoundingClientRect();
      showTip(h, r.left + r.width / 2, r.top - 8);
    });
    h.addEventListener('blur', hideTip);
  });
  var sceneBox = $('sceneBox');
  var proxRaf = false;
  sceneBox.addEventListener('pointermove', function(e){
    if(proxRaf) return; proxRaf = true;
    requestAnimationFrame(function(){
      proxRaf = false;
      var px = e.clientX, py = e.clientY;
      document.querySelectorAll('.hotspot').forEach(function(h){
        var svg = h.closest('svg');
        if(!svg || svg.hasAttribute('hidden')) return;
        var r = h.getBoundingClientRect();
        if(r.width === 0) return;
        var cx = r.left + r.width / 2, cy = r.top + r.height / 2;
        h.classList.toggle('near', Math.hypot(px - cx, py - cy) < 150);
      });
    });
  });
  sceneBox.addEventListener('pointerleave', function(){
    document.querySelectorAll('.hotspot.near').forEach(function(h){ h.classList.remove('near'); });
  });
}
document.addEventListener('DOMContentLoaded', init);
