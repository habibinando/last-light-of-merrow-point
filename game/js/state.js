/* ==========================================================================
   state.js — game state, constants, navigation graph.
   The screen stack (game-ui-ux): title → playing → won | lost. Only the
   top screen takes input; lifecycle guards live in puzzles.js / main.js.
   ========================================================================== */
'use strict';

var DAWN_SECONDS = 20 * 60;
var SAFE_CODE = '1897';

var MIRROR_TARGET = { m1:90, m2:180, m3:0 };
var MIRROR_CENTER = { m1:[368,190], m2:[530,118], m3:[630,245] };

function freshState(){
  return {
    scene:'shore',
    inventory:[],
    selected:null,
    flags:{
      gateOpen:false, rockMoved:false, plaqueRead:false, journalRead:false,
      safeOpen:false, mirrorsAligned:false, oilFilled:false, lensClean:false,
      mechanismWound:false, lampLit:false, won:false
    },
    mirrors:{ m1:270, m2:0, m3:90 },
    clicks:0, hints:0,
    started:false, status:'title', startTime:0, remaining:DAWN_SECONDS, timerId:null
  };
}
var state = freshState();

/* Navigation graph: which moves are offered from each scene, and when.
   `when` is a predicate on the live state — the HUD is event-driven
   (game-ui-ux): renderNav() re-renders whenever flags change. */
var NAV = {
  shore:  [ { to:'ground', label:'Ground Floor', when:function(){ return state.flags.gateOpen; } } ],
  ground: [ { to:'shore',  label:'Shore',        when:function(){ return true; } },
            { to:'study',  label:'Study',        when:function(){ return true; } } ],
  study:  [ { to:'ground', label:'Ground Floor', when:function(){ return true; } },
            { to:'lamp',   label:'Lamp Room',    when:function(){ return state.flags.mirrorsAligned; } } ],
  lamp:   [ { to:'study',  label:'Study',        when:function(){ return true; } } ]
};
