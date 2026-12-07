/* ==========================================================================
   mirrors.js — the Study mirror puzzle: aiming the three mirrors so the
   desk lamp's beam reaches the lamp-room door.
   One job: mirrors + beams. The hotspot dispatcher lives in puzzles.js,
   the mirror art lives in scenes.js, the targets live in state.js.
   ========================================================================== */
'use strict';

/* Has each mirror's alignment been announced to the live region yet?
   A milestone is announced once, the first time its mirror clicks in —
   repeating it on every later turn would drown the screen reader. */
var beamAnnounced = { m1:false, m2:false, m3:false };

/* How far the light has travelled: the count of mirrors sitting on
   their target. The Study svg carries it as data-beam-depth, and the
   CSS grows the lit beams wider and hotter with it (V-1) — the beam
   is volumetric by stages, not on-or-off. Called from both
   applyMirrorAngles (which also runs on reset) and refreshBeams, so
   the depth can never drift out of step with the mirrors. */
function beamDepth(){
  var n = 0;
  ['m1', 'm2', 'm3'].forEach(function(k){
    if(state.mirrors[k] === MIRROR_TARGET[k]) n++;
  });
  return n;
}
function applyBeamDepth(){
  var study = $('scene-study');
  if(study) study.setAttribute('data-beam-depth', String(beamDepth()));
}

/* Point each mirror's rotor at its current angle and mark the ones that
   sit on their target. The rotor turns around the mirror's own centre
   (the rotate() centre comes from MIRROR_CENTER in state.js), so the
   gold bead visibly travels as the player turns the mirror. */
function applyMirrorAngles(){
  ['m1', 'm2', 'm3'].forEach(function(key, i){
    var mirror = $('mirror' + (i + 1));
    if(!mirror) return;
    var rotor = mirror.querySelector('.mirror-rotor');
    var centre = MIRROR_CENTER[key];
    if(rotor && centre){
      rotor.setAttribute('transform',
        'rotate(' + state.mirrors[key] + ' ' + centre[0] + ' ' + centre[1] + ')');
    }
    mirror.setAttribute('data-angle', String(state.mirrors[key]));
    mirror.classList.toggle('aligned', state.mirrors[key] === MIRROR_TARGET[key]);
  });
  applyBeamDepth();
}

/* Light or dim one beam segment. The first segment (desk lamp to the
   first mirror) is the source beam: it stays lit while the lamp burns,
   and only ever dims, never vanishes. */
function setBeam(id, lit){
  var el = $(id);
  if(!el) return;
  el.classList.toggle('lit', !!lit);
  if(id === 'beamS0') el.classList.toggle('dim', !lit);
}

/* Re-derive the whole beam path from the mirror angles. The beam only
   travels as far as the mirrors carry it: S1 needs mirror one, S2 needs
   one and two, S3 needs all three. When the path is complete the door
   receiver glows, the lamp-room door lights up, the cat perks up, and
   the mirrors count as aligned — and when a mirror is turned away
   again, every one of those unwinds the same way. */
function refreshBeams(){
  var aligned = {
    m1: state.mirrors.m1 === MIRROR_TARGET.m1,
    m2: state.mirrors.m2 === MIRROR_TARGET.m2,
    m3: state.mirrors.m3 === MIRROR_TARGET.m3
  };
  setBeam('beamS0', true);
  setBeam('beamS1', aligned.m1);
  setBeam('beamS2', aligned.m1 && aligned.m2);
  var all = aligned.m1 && aligned.m2 && aligned.m3;
  setBeam('beamS3', all);
  applyBeamDepth();
  var receiver = $('doorReceiver');
  if(receiver) receiver.setAttribute('opacity', all ? '1' : '0');
  var door = hotspotEl('lampdoor');
  if(door) door.classList.toggle('lit', all);
  if(all && !state.flags.mirrorsAligned){
    state.flags.mirrorsAligned = true;
    announceProgress('All three mirrors are aligned — the beam reaches the lamp-room door.');
    refreshCat();
  } else if(!all && state.flags.mirrorsAligned){
    state.flags.mirrorsAligned = false;
    refreshCat();
  }
  if(aligned.m1 && !beamAnnounced.m1){
    beamAnnounced.m1 = true;
    announceProgress('The first mirror is aligned — the beam finds the second mirror.');
  }
  if(aligned.m2 && !beamAnnounced.m2){
    beamAnnounced.m2 = true;
    announceProgress('The second mirror is aligned — the beam finds the third mirror.');
  }
  if(aligned.m3 && !beamAnnounced.m3){
    beamAnnounced.m3 = true;
    announceProgress('The third mirror is aligned — the beam reaches the door.');
  }
}

/* Turn one mirror a quarter-turn clockwise, then re-aim everything.
   The hint is honest about the counts: from their starting angles the
   mirrors need two, two and three turns to line up. */
function turnMirror(key){
  if(state.status !== 'playing') return;
  state.mirrors[key] = (state.mirrors[key] + 90) % 360;
  playClick();
  applyMirrorAngles();
  refreshBeams();
  afterChange();
}
