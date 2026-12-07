/* ==========================================================================
   audio.js — all sound is synthesized with WebAudio (wind bed, clicks,
   chimes, lamp swell). No audio files, no network. AudioContext starts
   only after a user gesture (ensureAudio). Every sound routes through
   ONE master gain node, so Mute truly silences everything (the wind LFO
   used to bypass mute by driving the wind gain directly).
   ========================================================================== */
'use strict';

var audioCtx = null, windNodes = null, muted = false, masterGain = null, volume = 1;

function ensureAudio(){
  if(audioCtx) return;
  try{
    var AC = window.AudioContext || window.webkitAudioContext;
    if(!AC) return;
    audioCtx = new AC();
    /* Master gain: the single volume tap for the whole game. */
    masterGain = audioCtx.createGain();
    masterGain.gain.value = muted ? 0 : volume;
    masterGain.connect(audioCtx.destination);
    window.__masterGain = masterGain;
    startWind();
  }catch(e){ audioCtx = null; }
}
function startWind(){
  if(!audioCtx || windNodes) return;
  var len = audioCtx.sampleRate * 2;
  var buf = audioCtx.createBuffer(1, len, audioCtx.sampleRate);
  var data = buf.getChannelData(0);
  for(var i=0;i<len;i++){ data[i] = Math.random()*2-1; }
  var src = audioCtx.createBufferSource();
  src.buffer = buf; src.loop = true;
  var filt = audioCtx.createBiquadFilter();
  filt.type = 'lowpass'; filt.frequency.value = 420;
  var gain = audioCtx.createGain();
  gain.gain.value = 0.045;
  src.connect(filt); filt.connect(gain); gain.connect(masterGain || audioCtx.destination);
  src.start();
  windNodes = { gain:gain };
  var lfo = audioCtx.createOscillator();
  lfo.frequency.value = 0.07;
  var lfoGain = audioCtx.createGain();
  lfoGain.gain.value = 0.02;
  lfo.connect(lfoGain); lfoGain.connect(gain.gain); lfo.start();
}
function tone(freq, start, dur, type, vol){
  if(!audioCtx || muted) return;
  var o = audioCtx.createOscillator();
  var g = audioCtx.createGain();
  o.type = type || 'sine';
  o.frequency.value = freq;
  var t = audioCtx.currentTime + (start || 0);
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol || 0.12, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); g.connect(masterGain || audioCtx.destination);
  o.start(t); o.stop(t + dur + 0.05);
}
function playClick(){ tone(660, 0, 0.07, 'triangle', 0.10); }
function playChime(){ tone(880, 0, 0.18, 'sine', 0.12); tone(1318, 0.12, 0.25, 'sine', 0.10); sparkAtEl(window._lastHot); }
function playSuccess(){ [523,659,784,1046].forEach(function(f,i){ tone(f, i*0.11, 0.28, 'sine', 0.12); }); sparkAtEl(window._lastHot); }
function playLampSwell(){
  if(!audioCtx || muted) return;
  [262,330,392,523,659].forEach(function(f,i){ tone(f, i*0.16, 0.9, 'sine', 0.10); });
  tone(1046, 0.8, 1.4, 'sine', 0.08);
}
function playError(){ tone(180, 0, 0.18, 'sawtooth', 0.07); tone(140, 0.12, 0.22, 'sawtooth', 0.06); }
function setMuted(m){
  muted = m;
  /* The master gain is the mute switch now: the wind gain stays at its
     level (the LFO still breathes through it) but nothing reaches the
     speakers while the master sits at 0. Un-muting restores the
     slider's level, not full blast. */
  if(masterGain) masterGain.gain.value = muted ? 0 : volume;
  $('muteBtn').textContent = muted ? 'Sound: off' : 'Sound: on';
  $('muteBtn').setAttribute('aria-pressed', String(muted));
  $('titleMuteBtn').textContent = muted ? 'Sound: off' : 'Sound: on';
}

/* Granular volume (Gemini v4 P2): the slider in Night Settings drives
   this level, 0–1. Safe before the audio context exists — the value is
   kept and applied when ensureAudio() builds the master gain. */
function setVolume(v){
  volume = Math.max(0, Math.min(1, Number(v) || 0));
  if(masterGain) masterGain.gain.value = muted ? 0 : volume;
}
