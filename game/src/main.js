// main.js — boot and frame loop for The Cartographer's Vault.
// The room is redrawn every frame so starlight, lamp glow, hover rings and
// unlock flashes stay alive; all state lives in one object from state.js.
import { newGame } from './state.js';
import { drawRoom } from './art.js';
import { drawPanel } from './panels.js';
import { drawHud } from './hud.js';
import { attachInput } from './input.js';
import { applyShotPreset } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = newGame();

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  applyShotPreset(state, shot);
  document.body.classList.add('shot');
}

function restart() {
  const soundOn = state.soundOn;
  Object.assign(state, newGame());
  state.soundOn = soundOn;
}

attachInput(canvas, state, restart);

function frame(now) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  drawRoom(ctx, state, now);
  drawPanel(ctx, state, now);
  drawHud(ctx, state, now);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);

// A tiny handle for play-testing in the console; the game needs nothing else.
window.vault = { get state() { return state; }, restart };
