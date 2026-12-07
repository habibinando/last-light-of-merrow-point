/* ==========================================================================
   data.js — game data as plain object literals (no fetch: the game must open
   from file://, where fetch is blocked, and the bounty forbids every
   network load). This file mirrors game/data/*.json — the JSON files are
   the human-readable source of the same content; this file is the runtime
   copy. Keep both in sync when editing.
   ========================================================================== */
'use strict';

/* Inventory items (5 slots in the satchel) */
var ITEMS = {
  'rusty-key':   { label:'Rusty Key',        icon:'key'     },
  'oil-can':     { label:'Oil Can',          icon:'can'     },
  'matches':     { label:'Matches',          icon:'matches' },
  'winding-key': { label:'Brass Winding Key',icon:'wkey',    short:'Winding Key' },
  'lens-cloth':  { label:'Lens Cloth',       icon:'cloth'   }
};

/* AI-generated item icons (Gemini, square JPG, dark navy #0F172A
   background). Keyed by icon kind from ITEMS[].icon; itemIcon() /
   itemCursor() pick them up automatically. The detailed SVG set in
   assets/items/ is backup only and is NOT wired in. 'journal' is the
   icon for Bram's journal document (a story document, not an inventory
   item, so it never shows in the satchel). */
var ICON_FILES = {
  key: 'rusty-key.jpg',
  can: 'oil-can.jpg',
  matches: 'matches.jpg',
  wkey: 'winding-key.jpg',
  cloth: 'lens-cloth.jpg',
  journal: 'journal.jpg'
};

/* Cursor-sized copies (128px): browsers ignore cursor images larger than
   128x128, so itemCursor() uses these while the dock shows the 400px art. */
var ICON_CURSOR_FILES = {
  key: 'rusty-key-c128.jpg',
  can: 'oil-can-c128.jpg',
  matches: 'matches-c128.jpg',
  wkey: 'winding-key-c128.jpg',
  cloth: 'lens-cloth-c128.jpg',
  journal: 'journal-c128.jpg'
};

/* Scenes: label, svg id (injected by scenes.js), objective text */
var SCENES = {
  shore:  { label:'The Shore',       svg:'scene-shore',
            task:'Find a way through the iron gate.' },
  ground: { label:'Ground Floor',    svg:'scene-ground',
            task:'Search the ground floor. Bram kept oil, matches and his journal here.' },
  study:  { label:'The Study',       svg:'scene-study',
            task:'Read the journal and the plaque, open the wall safe, then align the three mirrors to reach the lamp room.' },
  lamp:   { label:'The Lamp Room',   svg:'scene-lamp',
            task:'Fill the tank, clean the lens, wind the mechanism — then light the lamp.' }
};

/* Quest milestones for the HUD progress dots (in order) */
var QUEST_MILESTONES = [
  { id:'gate',    label:'Open the gate',    flag:'gateOpen' },
  { id:'safe',    label:'Open the safe',    flag:'safeOpen' },
  { id:'mirrors', label:'Align the mirrors',flag:'mirrorsAligned' },
  { id:'lamp',    label:'Light the lamp',   flag:'lampLit' }
];

/* The three story documents + the two short inscriptions.
   These are the full texts Wren reads in the game. */
var STORY = {
  plaque: {
    speaker:"Bram's plaque",
    text:'MERROW POINT — EST. 1897. The year the light first shone over these rocks. A year worth remembering.'
  },
  journal: {
    speaker:"Bram's journal",
    text:'"The safe\'s code is the year the light first shone — look to the plaque by the shore." Bram\'s hand, shaky but certain.'
  },
  letter: {
    speaker:"Bram's letter",
    text:'"If you are reading this, the storm has taken me — or the sea has. The light is yours now, whoever you are. Feed her oil, keep her lens clean, and never let her sleep." The letter was never sent.'
  },
  notes: {
    speaker:"Bram's notes",
    text:'"Wind the mechanism until the gears sing — one firm turn of the key, no more. The lens must be clean or the light will scatter. Oil first, always oil first." Bram\'s hand, careful as ever.'
  },
  /* Wren's own reason for being here: the ship due tonight carries
     her little sister home. The letter is folded into her satchel,
     creased from being read a hundred times. */
  wrenletter: {
    speaker:"Mira's letter",
    text:'"Dear Wren — the Merryweather sails tonight, and I will be on her, coming home at last. Two years is long enough. If the sea turns ugly, look for the light of Merrow Point and know I am looking for it too. — Mira." The paper is creased from being read a hundred times.'
  },
  /* Bram's fate, answered at last: he rowed out to set a warning
     lantern for the Merryweather, knowing the sea might keep him —
     and he left the light waiting for whoever would read his words. */
  lastlog: {
    speaker:"Bram's last log",
    text:'"Last entry. The Merryweather is due tonight and the lamp is dead, so I row out to the outer rocks to set the warning lantern myself. The sea is too rough to promise a return, and I will not pretend otherwise. Whoever you are, reading this: the light was never mine. It was always waiting for someone who would read my words and tend it. Feed her oil, keep her lens clean — and never let her sleep. One more thing, and mind it well: if a ship comes through the east channel, answer her with two long flashes — the old Merrow call. Three short is the west-channel call. And never flash one long and two short — that is the wreckers\' lure, and it calls ships onto the rocks. — Bram." The ink trails off, as if he stood up mid-sentence and never sat down again. He never came back.'
  },
  /* The tide gauge on the shore: which channel is open tonight. It is
     a clue, not one of the six story documents — reading it does not
     count toward the full epilogue, it only tells the truth. */
  tide: {
    speaker:'Tide gauge',
    text:'A tide post, its marks worn smooth by the sea. The gauge reads HIGH WATER — the west channel is drowned tonight, a frothing mess of broken water. Only the east channel runs clean and deep.'
  }
};

/* The signal choice at the lamp: three flashes, one true call. The
   answer is deducible, never a blind guess — the chart names the east
   channel, the tide gauge drowns the west, and Bram's last log holds
   the key. A wrong flash still lights the lamp, but the Merryweather
   turns for the wrong water. Runtime-only data (like QUEST_MILESTONES),
   no JSON mirror. */
var SIGNAL_OPTIONS = [
  { id:'two-long',         label:'Two long flashes',    correct:true  },
  { id:'three-short',      label:'Three short flashes', correct:false },
  { id:'long-short-short', label:'One long, two short', correct:false }
];

/* Opening / ambient narration */
var DIALOGUE = {
  intro:'Rain hammers the rocks. Somewhere out at sea, ships are feeling their way through the dark — and the light that should guide them is dead.',
  begin:'The gate is locked and the lamp is dead. Bram is gone. Somewhere out there, the Merryweather carries my sister Mira home through the dark — and dawn is coming.'
};
