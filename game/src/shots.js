// shots.js — deterministic screenshot presets (?shot=cover|keypad|dial|escape).
// Each preset puts the real game into a real mid-play state — same code paths,
// same renderer — so the screenshots are honest renders of play.
import { give, say } from './state.js';

function midGame(state, now) {
  state.startedAt = now - 4 * 60 * 1000 - 37000;
  state.lastActionAt = now - 60000;
  state.rugLifted = true;
  state.drawerOpen = true;
  state.ventOpen = true;
  give(state, 'brassKey', now - 5000);
  give(state, 'note', now - 5000);
  give(state, 'screwdriver', now - 5000);
  give(state, 'ironKey', now - 5000);
  state.locks.keypad = true;
  state.keypadEntry = '4253';
}

export function applyShotPreset(state, name, now = performance.now()) {
  state.shotMode = true;
  state.soundOn = false;
  if (name === 'cover') {
    midGame(state, now);
    state.hover = 'dial';
    state.hoverLabel = 'Star-dial lock';
    state.pointer = { x: 1128, y: 330 };
    say(state, 'One lock open, two to go. The gilded shelf remembers the dial; the iron key waits its turn.', now - 60000);
  } else if (name === 'keypad') {
    midGame(state, now);
    state.locks.keypad = false;
    state.keypadEntry = '42';
    state.panel = 'keypad';
    say(state, 'Counting skies: the Kite four, the Twins two…', now - 60000);
  } else if (name === 'dial') {
    midGame(state, now);
    state.panel = 'dial';
    state.dial = [0, 1, 0]; // moon, comet, moon — one wheel still wrong
    say(state, 'Moon, comet… the third gilded spine was a wave.', now - 60000);
  } else if (name === 'escape') {
    midGame(state, now);
    state.locks = { keypad: true, dial: true, key: true };
    state.escaped = true;
    state.finishedAt = now;
    state.hintsUsed = 1;
    state.wrongTries = 2;
    say(state, 'The wheel spins, the bolts sigh back, and morning pours in. You are out.', now - 60000);
  }
  state.messageAt = now - 60000;
  state.lastActionAt = now - 60000;
  state.pickupAt = now - 5000;
  return state;
}
