// config.js — the vault's fixed facts: layout, puzzle answers, item catalogue.
// Every answer is discoverable inside the room; nothing here is random per run,
// so a player who reads the room can always reason their way out.

export const VIEW = { w: 1280, h: 720, topBar: 56, roomBottom: 622 };

// The keypad code is the star count of each framed sky in the painting,
// read left to right. The painting is drawn from these same counts, so the
// clue and the lock can never disagree.
export const PAINTING_SKIES = [
  { name: 'The Kite', stars: [[.22,.30],[.45,.18],[.62,.42],[.38,.62]] },
  { name: 'The Twins', stars: [[.34,.36],[.66,.30]] },
  { name: 'The River', stars: [[.14,.66],[.32,.50],[.50,.56],[.68,.34],[.84,.22]] },
  { name: 'The Anchor', stars: [[.50,.16],[.28,.58],[.72,.58]] },
];
export const KEYPAD_CODE = PAINTING_SKIES.map((s) => s.stars.length).join('');

// The star-dial wants the gilded symbols on the top shelf, left to right.
// BOOKS is drawn on the shelf exactly as listed: only three spines are gilded.
export const DIAL_SYMBOLS = ['moon', 'comet', 'wave', 'star', 'sun'];
export const BOOKS = [
  { title: 'Tides', color: '#5d3a4e', gilt: null },
  { title: 'Orbits', color: '#2e4a5e', gilt: 'moon' },
  { title: 'Comets', color: '#6e5636', gilt: null },
  { title: 'Charts', color: '#3c5a44', gilt: 'comet' },
  { title: 'Reefs', color: '#54486e', gilt: null },
  { title: 'Currents', color: '#274b52', gilt: 'wave' },
  { title: 'Almanac', color: '#713f36', gilt: null },
];
export const DIAL_ANSWER = BOOKS.filter((b) => b.gilt).map((b) => b.gilt);

export const ITEMS = {
  brassKey:    { name: 'Brass key',    blurb: 'Small, warm, and smelling faintly of rug dust.' },
  note:        { name: 'Folded note',  blurb: 'The cartographer’s hand, hurried but legible.' },
  screwdriver: { name: 'Screwdriver',  blurb: 'Flat head, well used. Screws fear it.' },
  ironKey:     { name: 'Iron key',     blurb: 'Heavy enough to be the door’s own key.' },
};

export const NOTE_LINES = [
  'If you are reading this, the rug kept its secret badly.',
  '',
  'Count each sky in my painting, left to right —',
  'the keypad listens to arithmetic.',
  '',
  'The gilded spines on the top shelf, left to right,',
  'tell the star-dial where to rest.',
  '',
  'And the vent keeps what the door wants most.',
  'Mind the screws. — E. Vane, cartographer',
];

// Clickable regions of the room, in canvas coordinates. Order matters only
// for overlap: the door's three locks sit inside the door region, so the
// locks are listed (and therefore tested) before the door itself.
export const HOTSPOTS = [
  { id: 'keypad',  label: 'Keypad lock',   x: 1006, y: 300, w: 62,  h: 92 },
  { id: 'dial',    label: 'Star-dial lock', x: 1086, y: 292, w: 84,  h: 84 },
  { id: 'keyhole', label: 'Iron keyhole',  x: 1046, y: 424, w: 74,  h: 66 },
  { id: 'door',    label: 'Vault door',    x: 986,  y: 104, w: 196, h: 404 },
  { id: 'painting', label: 'Painting of four skies', x: 404, y: 96, w: 300, h: 196 },
  { id: 'books',   label: 'Bookshelf',     x: 104,  y: 118, w: 226, h: 360 },
  { id: 'clock',   label: 'Stopped clock', x: 344,  y: 104, w: 52,  h: 92 },
  { id: 'window',  label: 'Window',        x: 736,  y: 92,  w: 188, h: 252 },
  { id: 'vent',    label: 'Wall vent',     x: 790,  y: 384, w: 104, h: 76 },
  { id: 'drawer',  label: 'Desk drawer',   x: 420,  y: 452, w: 196, h: 62 },
  { id: 'lamp',    label: 'Desk lamp',     x: 648,  y: 356, w: 74,  h: 104 },
  { id: 'globe',   label: 'Globe',         x: 356,  y: 366, w: 66,  h: 88 },
  { id: 'plant',   label: 'Fern in a pot', x: 330,  y: 478, w: 74,  h: 118 },
  { id: 'rug',     label: 'Rug corner',    x: 448,  y: 540, w: 420, h: 72 },
];

export const HINTS = [
  'Something small hides where feet rarely press. Try the rug’s corner.',
  'A brass key wants a brass lock. The desk drawer is listening.',
  'Read the note, then look for screws that a screwdriver could persuade.',
  'Count the stars in each framed sky of the painting, left to right.',
  'Only three book spines are gilded. Their symbols, left to right, set the dial.',
  'Three locks, three answers. When all three glow green, take the handle.',
];

export const INTRO = 'You wake in the cartographer’s vault. Three locks hold the door — and the room, politely, holds every answer.';
