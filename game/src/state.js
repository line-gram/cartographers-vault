// state.js — one mutable game state plus the small helpers every module shares.
import { INTRO } from './config.js';

export function newGame() {
  return {
    startedAt: null,        // ms timestamp of the first meaningful click
    finishedAt: null,
    message: INTRO,
    messageAt: 0,
    inventory: [],          // item ids, in the order found
    selected: null,         // inventory item id currently in hand
    panel: null,            // 'keypad' | 'dial' | 'painting' | 'books' | 'note' | 'drawer' | 'vent'
    hover: null,            // hotspot id under the pointer
    hoverLabel: '',
    pointer: { x: 0, y: 0 },
    // puzzle progress
    rugLifted: false,
    drawerOpen: false,
    ventOpen: false,
    lampOn: true,
    globeSpin: 0,
    keypadEntry: '',
    dial: [0, 0, 0],        // index into DIAL_SYMBOLS for each of the three wheels
    locks: { keypad: false, dial: false, key: false },
    escaped: false,
    // feel: timestamps the renderer animates from
    shakeAt: 0,
    unlockFlashAt: 0,
    pickupAt: 0,
    lastActionAt: 0,
    hintsUsed: 0,
    wrongTries: 0,
    soundOn: true,
    shotMode: false,
  };
}

export function say(state, text, now = performance.now()) {
  state.message = text;
  state.messageAt = now;
  state.lastActionAt = now;
}

export function give(state, itemId, now = performance.now()) {
  if (!state.inventory.includes(itemId)) {
    state.inventory.push(itemId);
    state.pickupAt = now;
  }
}

export function has(state, itemId) {
  return state.inventory.includes(itemId);
}

export function locksOpen(state) {
  return Object.values(state.locks).filter(Boolean).length;
}

// Which hint fits the player's current frontier — the first unfinished link
// of the chain, so a hint never spoils a puzzle they have not reached.
export function hintStage(state) {
  if (!has(state, 'brassKey') && !state.drawerOpen) return 0;
  if (!state.drawerOpen) return 1;
  if (!has(state, 'ironKey')) return 2;
  if (!state.locks.keypad) return 3;
  if (!state.locks.dial) return 4;
  return 5;
}

export function elapsedSeconds(state, now = performance.now()) {
  if (!state.startedAt) return 0;
  const end = state.finishedAt || now;
  return Math.max(0, Math.floor((end - state.startedAt) / 1000));
}

export function formatClock(totalSeconds) {
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
