/* ==========================================================================
   timer.js — the dawn clock, the one and only copy. There used to be
   two startTimer()s (one in puzzles.js, one in ui.js that called a
   handler which never existed); the ui.js one is gone, and this
   module owns the whole clock: ticking, pausing, and the untimed mode
   from the accessibility panel. The clock is timestamp-based, so a
   throttled tab cannot steal or gift the player any seconds.
   ========================================================================== */
'use strict';

/* Minutes and seconds, zero-padded: the compass face and the win card
   both read from this one formatter. */
function clockText(seconds){
  var m = Math.floor(seconds / 60), s = seconds % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

/* One tick: re-derive the remaining time from the wall clock, repaint
   the compass, and end the night the moment dawn arrives. */
function tickClock(){
  var elapsed = Math.floor((Date.now() - state.startTime) / 1000);
  state.remaining = Math.max(0, DAWN_SECONDS - elapsed);
  updateTimer();
  if(state.remaining <= 0){
    stopTimer();
    endByDawn();
  }
}

/* Start the night's clock from the top. In untimed mode there is no
   ticker at all — the compass shows a dash and the clock simply does
   not run until the deadline is switched back on. */
function startTimer(){
  stopTimer();
  state.startTime = Date.now();
  if(state.untimed){
    updateTimer();
    return;
  }
  tickClock();
  state.timerId = setInterval(tickClock, 250);
}

/* Restart the ticker from the time the player still has — not from the
   top. Used when the deadline comes back on mid-night: the clock
   resumes where it stopped, it does not hand out a fresh 20 minutes. */
function resumeClock(){
  stopTimer();
  state.startTime = Date.now() - (DAWN_SECONDS - state.remaining) * 1000;
  if(state.untimed) return;
  tickClock();
  state.timerId = setInterval(tickClock, 250);
}

/* The signal choice is a closed room: while the Merryweather waits
   for her call, no pause may open and no resume may restart the
   deadline — the clock must not run out on a choice that cannot be
   dismissed. The dialog is built at runtime, so it may not exist yet. */
function signalDialogOpen(){
  var sig = document.getElementById('signalOverlay');
  return !!(sig && !sig.hidden);
}

/* Hold the storm still: stop the ticker, remember the moment, and
   raise the pause veil. The pause button refuses the untimed night —
   with no deadline running there is nothing to hold. */
function pauseGame(){
  if(state.status !== 'playing' || state.paused || state.untimed) return;
  if(signalDialogOpen()) return;
  state.paused = true;
  state.pauses = (state.pauses || 0) + 1;
  state.pausedAt = Date.now();
  stopTimer();
  openDialog('pauseVeil');
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Let the storm breathe again: shift the start line by exactly the
   paused stretch, so the player loses not one second to the pause,
   then restart the ticker and lower the veil. */
function resumeGame(){
  if(!state.paused) return;
  if(signalDialogOpen()) return;
  state.paused = false;
  state.startTime += (Date.now() - (state.pausedAt || Date.now()));
  closeDialog('pauseVeil');
  if(!state.untimed){
    tickClock();
    state.timerId = setInterval(tickClock, 250);
  }
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Switch the deadline on or off mid-night. Turning it off stops the
   ticker and freezes the clock; turning it back on resumes from the
   saved time through resumeClock(). The panel in ui.js owns the
   choice, this module owns the clock. */
function setUntimedMode(on){
  state.untimed = !!on;
  if(state.untimed){
    stopTimer();
    updateTimer();
  } else if(state.status === 'playing'){
    resumeClock();
  } else {
    updateTimer();
  }
  if(typeof syncPauseUI === 'function') syncPauseUI();
}

/* Dawn arrived and the lamp never came. The clock is already stopped;
   this only settles the night: the timer reads 00:00, the status
   locks the hotspots, and the lose card takes the stage. */
function endByDawn(){
  stopTimer();
  state.remaining = 0;
  updateTimer();
  state.status = 'lost';
  openDialog('loseOverlay');
  announceProgress('Dawn came. The ship that needed the light is lost in the fog.');
}
