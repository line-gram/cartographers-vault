// input.js — mouse and keyboard routing. Hit testing runs front-to-back:
// panel zones, then HUD zones, then the room's hotspots (locks before door).
import { HOTSPOTS } from './config.js';
import { panelZones } from './panels.js';
import { hudZones, clickHud } from './hud.js';
import { clickHotspot, clickInventory, clickPanelZone, pressKeypad } from './puzzles.js';
import { ensureAudio } from './audio.js';

function inside(zone, x, y) {
  return x >= zone.x && x <= zone.x + zone.w && y >= zone.y && y <= zone.y + zone.h;
}

export function zoneAt(state, x, y) {
  for (const zone of panelZones(state)) if (inside(zone, x, y)) return { kind: 'panel', ...zone };
  for (const zone of hudZones(state)) if (inside(zone, x, y)) return { kind: 'hud', ...zone };
  if (!state.panel && !state.escaped) {
    for (const spot of HOTSPOTS) if (inside(spot, x, y)) return { kind: 'room', ...spot };
  }
  return null;
}

export function attachInput(canvas, state, restart) {
  const toCanvas = (event) => {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  };

  canvas.addEventListener('pointermove', (event) => {
    const { x, y } = toCanvas(event);
    state.pointer = { x, y };
    const zone = zoneAt(state, x, y);
    state.hover = zone ? zone.id : null;
    state.hoverLabel = zone ? zone.label : '';
    canvas.style.cursor = zone ? 'pointer' : 'default';
  });

  canvas.addEventListener('pointerdown', (event) => {
    ensureAudio(state);
    const { x, y } = toCanvas(event);
    state.pointer = { x, y };
    const zone = zoneAt(state, x, y);
    if (!zone) {
      // clicking the dimmed room closes a close-up; clicking inside its card does not
      const inCard = x >= 330 && x <= 950 && y >= 104 && y <= 556;
      if (state.panel && !inCard) state.panel = null;
      return;
    }
    const now = performance.now();
    if (zone.kind === 'panel') clickPanelZone(state, zone.id, now);
    else if (zone.kind === 'hud') {
      if (zone.id.startsWith('item:')) clickInventory(state, zone.id.slice(5), now);
      else clickHud(state, zone.id, now, restart);
    } else clickHotspot(state, zone.id, now, x);
    const after = zoneAt(state, x, y);
    state.hover = after ? after.id : null;
    state.hoverLabel = after ? after.label : '';
  });

  window.addEventListener('keydown', (event) => {
    ensureAudio(state);
    const now = performance.now();
    if (event.key === 'Escape' && state.panel) {
      state.panel = null;
    } else if (event.key.toLowerCase() === 'h') {
      clickHud(state, 'hint', now, restart);
    } else if (state.panel === 'keypad' && /^[0-9]$/.test(event.key)) {
      pressKeypad(state, event.key, now);
    } else if (state.panel === 'keypad' && event.key === 'Enter') {
      pressKeypad(state, 'ENT', now);
    } else if (state.panel === 'keypad' && event.key === 'Backspace') {
      pressKeypad(state, 'CLR', now);
    } else if (event.key.toLowerCase() === 'r' && state.escaped) {
      restart();
    }
  });
}
