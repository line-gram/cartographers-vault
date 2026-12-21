// puzzles.js — the chain of the room. Each link answers the previous one:
// rug → brass key → drawer → note + screwdriver → vent → iron key, while the
// painting counts out the keypad code and the gilded shelf sets the dial.
import { DIAL_ANSWER, DIAL_SYMBOLS, ITEMS, KEYPAD_CODE } from './config.js';
import { give, has, locksOpen, say } from './state.js';
import { sfx } from './audio.js';

function touch(state, now) {
  if (!state.startedAt) state.startedAt = now;
  state.lastActionAt = now;
}

function unlock(state, lock, text, now) {
  state.locks[lock] = true;
  state.unlockFlashAt = now;
  sfx.unlock();
  const open = locksOpen(state);
  say(state, open === 3
    ? `${text} That was the third lock — take the wheel handle and go.`
    : `${text} ${open} of 3 locks open.`, now);
}

function deny(state, text, now) {
  state.shakeAt = now;
  state.wrongTries += 1;
  sfx.denied();
  say(state, text, now);
}

export function pressKeypad(state, key, now = performance.now()) {
  touch(state, now);
  if (state.locks.keypad) { say(state, 'The keypad already glows green. One lock down.', now); return; }
  if (key === 'CLR') {
    state.keypadEntry = '';
    sfx.click();
    say(state, 'Cleared. The keypad waits, patient as arithmetic.', now);
    return;
  }
  if (key === 'ENT') {
    if (state.keypadEntry === KEYPAD_CODE) {
      state.panel = null;
      unlock(state, 'keypad', 'The keypad chirps — four skies, counted correctly.', now);
    } else {
      state.keypadEntry = '';
      deny(state, 'A flat buzz. Wrong count — the painting, left to right, star by star.', now);
    }
    return;
  }
  if (state.keypadEntry.length < 4) {
    state.keypadEntry += key;
    sfx.beep(state.keypadEntry.length);
    if (state.keypadEntry.length === 4) say(state, 'Four digits in. Press ENT — or CLR to recount.', now);
  }
}

export function turnWheel(state, index, now = performance.now()) {
  touch(state, now);
  if (state.locks.dial) { say(state, 'The dial rests where the shelf told it to. Leave it proud.', now); return; }
  state.dial[index] = (state.dial[index] + 1) % DIAL_SYMBOLS.length;
  sfx.dialTurn();
  say(state, `Wheel ${index + 1} clicks to ${DIAL_SYMBOLS[state.dial[index]]}.`, now);
}

export function turnRing(state, now = performance.now()) {
  touch(state, now);
  if (state.locks.dial) { say(state, 'Already open — the ring has done its one job.', now); return; }
  const attempt = state.dial.map((i) => DIAL_SYMBOLS[i]);
  if (attempt.join() === DIAL_ANSWER.join()) {
    state.panel = null;
    unlock(state, 'dial', `The ring turns freely: ${attempt.join(', ')} — the shelf was right.`, now);
  } else {
    deny(state, 'The ring grinds and refuses. Three gilded spines, left to right — no more, no less.', now);
  }
}

function tryKeyhole(state, now) {
  if (state.locks.key) { say(state, 'The iron key already turned. That lock is history.', now); return; }
  if (has(state, 'ironKey')) {
    state.selected = null;
    sfx.keyTurn();
    unlock(state, 'key', 'The iron key turns with a deep, satisfied clunk.', now);
  } else {
    deny(state, 'A heavy iron keyhole. Whatever fits it is heavy too — and hidden. The note had a word for where.', now);
  }
}

function tryDoor(state, now) {
  const open = locksOpen(state);
  if (open === 3) {
    state.escaped = true;
    state.finishedAt = now;
    sfx.escape();
    say(state, 'The wheel spins, the bolts sigh back, and morning pours in. You are out.', now);
  } else {
    deny(state, `The door does not move. ${open} of 3 locks open — keypad, star-dial, iron key.`, now);
  }
}

export function clickHotspot(state, id, now = performance.now(), clickX = null) {
  touch(state, now);
  switch (id) {
    case 'rug':
      if (!state.rugLifted) {
        state.rugLifted = true;
        sfx.wood();
        say(state, 'The rug’s corner lifts — and there, in the dust, a brass key. Click it to take it.', now);
      } else if (!has(state, 'brassKey')) {
        give(state, 'brassKey', now);
        sfx.pickup();
        say(state, 'Brass key taken. Small lock, somewhere. The desk drawer looks suddenly relevant.', now);
      } else {
        say(state, 'Just dust and a rug that has confessed everything.', now);
      }
      break;
    case 'drawer':
      if (!state.drawerOpen) {
        if (has(state, 'brassKey')) {
          state.drawerOpen = true;
          state.selected = null;
          sfx.keyTurn();
          say(state, 'The brass key turns. Inside: a folded note and a screwdriver. Click each to take it.', now);
        } else {
          deny(state, 'Locked. A small brass keyhole — the key is somewhere soft and low, perhaps.', now);
        }
      } else if (!has(state, 'note') && !has(state, 'screwdriver') && clickX !== null && clickX < 518) {
        // the screwdriver is drawn on the drawer's left, the note on its right
        give(state, 'screwdriver', now);
        sfx.pickup();
        say(state, 'Screwdriver taken. The folded note still waits beside it.', now);
      } else if (!has(state, 'note')) {
        give(state, 'note', now);
        sfx.page();
        say(state, 'Folded note taken. Click it in your inventory to read the cartographer’s hand.', now);
      } else if (!has(state, 'screwdriver')) {
        give(state, 'screwdriver', now);
        sfx.pickup();
        say(state, 'Screwdriver taken. Somewhere in this room, screws are nervous.', now);
      } else {
        say(state, 'The drawer holds only pencil shavings and good memories.', now);
      }
      break;
    case 'vent':
      if (!state.ventOpen) {
        if (has(state, 'screwdriver')) {
          state.ventOpen = true;
          state.selected = null;
          sfx.screw();
          say(state, 'Four screws surrender. Behind the vent grille: a heavy iron key. Click it to take it.', now);
        } else {
          deny(state, 'Screwed shut with four flat-head screws. You need a screwdriver — the desk may keep one.', now);
        }
      } else if (!has(state, 'ironKey')) {
        give(state, 'ironKey', now);
        sfx.pickup();
        say(state, 'Iron key taken — heavy, cold, unmistakably the door’s.', now);
      } else {
        say(state, 'An empty vent, breathing faintly. Nothing else hides here.', now);
      }
      break;
    case 'painting':
      state.panel = 'painting';
      sfx.page();
      say(state, 'Four framed skies. A plaque: “Count each sky, left to right.”', now);
      break;
    case 'books':
      state.panel = 'books';
      sfx.page();
      say(state, 'The top shelf, close up. Three spines carry gilded symbols.', now);
      break;
    case 'keypad':
      state.panel = 'keypad';
      sfx.click();
      say(state, state.locks.keypad ? 'The keypad lock is open.' : 'A four-digit keypad. Somewhere, the room is counting for you.', now);
      break;
    case 'dial':
      state.panel = 'dial';
      sfx.click();
      say(state, state.locks.dial ? 'The star-dial lock is open.' : 'Three wheels of symbols. The shelf has opinions about their order.', now);
      break;
    case 'keyhole':
      tryKeyhole(state, now);
      break;
    case 'door':
      tryDoor(state, now);
      break;
    case 'lamp':
      state.lampOn = !state.lampOn;
      sfx.click();
      say(state, state.lampOn
        ? 'The lamp flares back to life. The room exhales.'
        : 'Darkness — and the painting’s stars burn brighter. Counting is easier by starlight.', now);
      break;
    case 'globe':
      state.globeSpin += 1.9;
      sfx.dialTurn();
      say(state, 'The globe spins and settles on an ocean nobody has named yet. No lock cares.', now);
      break;
    case 'clock':
      sfx.click();
      say(state, 'Stopped at eleven forty-seven, mid-tick, years ago. The cartographer liked a dramatic hour.', now);
      break;
    case 'window':
      sfx.click();
      say(state, 'A crescent moon and locked bars. The view is a clue about nothing — just beautiful.', now);
      break;
    case 'plant':
      sfx.page();
      say(state, 'A fern, thriving on neglect. No key in the soil — you checked thoroughly.', now);
      break;
    default:
      break;
  }
}

export function clickInventory(state, itemId, now = performance.now()) {
  touch(state, now);
  if (itemId === 'note') {
    state.panel = 'note';
    sfx.page();
    say(state, 'The cartographer’s note, read again by lamplight.', now);
    return;
  }
  state.selected = state.selected === itemId ? null : itemId;
  sfx.click();
  say(state, state.selected
    ? `${ITEMS[itemId].name} in hand. ${ITEMS[itemId].blurb}`
    : `${ITEMS[itemId].name} put away.`, now);
}

export function clickPanelZone(state, zoneId, now = performance.now()) {
  touch(state, now);
  if (zoneId === 'close') {
    state.panel = null;
    sfx.click();
    return;
  }
  if (zoneId.startsWith('key:')) pressKeypad(state, zoneId.slice(4), now);
  else if (zoneId.startsWith('wheel:')) turnWheel(state, Number(zoneId.slice(6)), now);
  else if (zoneId === 'dial:turn') turnRing(state, now);
}
