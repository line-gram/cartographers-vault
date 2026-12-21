// hud.js — the frame around the room: title bar with lock progress and timer,
// the inventory tray, the narrator's message line, and the escape overlay.
import { HINTS, ITEMS, VIEW } from './config.js';
import { drawItemIcon, drawSymbol, label, rr } from './art.js';
import { elapsedSeconds, formatClock, hintStage, locksOpen, say } from './state.js';
import { sfx, setSound } from './audio.js';

const SLOT = { x: 196, y: 634, w: 92, h: 72, gap: 12 };

export function hudZones(state) {
  const zones = [
    { id: 'hint', x: 1052, y: 10, w: 96, h: 36, label: 'Hint (H)' },
    { id: 'sound', x: 1158, y: 10, w: 104, h: 36, label: state.soundOn ? 'Sound on' : 'Sound off' },
  ];
  state.inventory.forEach((itemId, i) => {
    zones.push({
      id: `item:${itemId}`,
      x: SLOT.x + i * (SLOT.w + SLOT.gap), y: SLOT.y, w: SLOT.w, h: SLOT.h,
      label: ITEMS[itemId].name,
    });
  });
  if (state.escaped) zones.push({ id: 'again', x: 520, y: 482, w: 240, h: 54, label: 'Play again' });
  return zones;
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function drawTopBar(ctx, state, now) {
  const bar = ctx.createLinearGradient(0, 0, 0, VIEW.topBar);
  bar.addColorStop(0, '#232a4a'); bar.addColorStop(1, '#171d36');
  ctx.fillStyle = bar; ctx.fillRect(0, 0, VIEW.w, VIEW.topBar);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, VIEW.topBar - 2, VIEW.w, 2);
  drawSymbol(ctx, 'moon', 34, 28, 15, '#f2d488');
  label(ctx, 'THE CARTOGRAPHER’S VAULT', 60, 29, { size: 21, color: '#f4e7bd', align: 'left', weight: 'bold' });
  label(ctx, 'an escape room in one frame', 60, 48, { size: 11.5, color: '#8f9ac2', align: 'left' });

  // lock progress: three lamps with names, so progress reads at a glance
  const locks = [['keypad', 'KEYPAD'], ['dial', 'STAR-DIAL'], ['key', 'IRON KEY']];
  locks.forEach(([id, name], i) => {
    const x = 520 + i * 128;
    ctx.fillStyle = state.locks[id] ? '#7ee7a0' : '#e05d5d';
    ctx.beginPath(); ctx.arc(x, 22, 8, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = 'rgba(0,0,0,0.4)'; ctx.lineWidth = 2; ctx.stroke();
    label(ctx, name, x, 42, { size: 11, color: state.locks[id] ? '#7ee7a0' : '#c8cede', weight: 'bold' });
  });
  label(ctx, `${locksOpen(state)}/3`, 918, 29, { size: 16, color: '#e8e2cf', weight: 'bold' });
  label(ctx, formatClock(elapsedSeconds(state, now)), 994, 29, { size: 17, color: '#aeb9d4', font: 'monospace', weight: 'bold' });

  for (const zone of hudZones(state).slice(0, 2)) {
    const hot = state.hover === zone.id;
    ctx.fillStyle = hot ? '#4c5a86' : '#2b3358';
    rr(ctx, zone.x, zone.y, zone.w, zone.h, 9); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.65)'; ctx.lineWidth = 1.8; rr(ctx, zone.x, zone.y, zone.w, zone.h, 9); ctx.stroke();
    label(ctx, zone.id === 'hint' ? '✦ Hint' : (state.soundOn ? '♪ Sound' : '♪ Muted'),
      zone.x + zone.w / 2, zone.y + zone.h / 2 + 1, { size: 15.5, color: '#f4e7bd', weight: 'bold' });
  }
}

function drawInventory(ctx, state, now) {
  const y0 = VIEW.roomBottom;
  const bar = ctx.createLinearGradient(0, y0, 0, VIEW.h);
  bar.addColorStop(0, '#1d2444'); bar.addColorStop(1, '#141a30');
  ctx.fillStyle = bar; ctx.fillRect(0, y0, VIEW.w, VIEW.h - y0);
  ctx.fillStyle = '#c9a45c'; ctx.fillRect(0, y0, VIEW.w, 2);
  label(ctx, 'INVENTORY', 28, y0 + 34, { size: 15, color: '#f2d488', align: 'left', weight: 'bold' });
  label(ctx, 'what you have found', 28, y0 + 58, { size: 12, color: '#8f9ac2', align: 'left' });
  label(ctx, `${state.inventory.length} / 4`, 150, y0 + 46, { size: 14, color: '#aeb9d4', weight: 'bold' });

  for (let i = 0; i < 4; i++) {
    const x = SLOT.x + i * (SLOT.w + SLOT.gap);
    const itemId = state.inventory[i];
    const selected = itemId && state.selected === itemId;
    const hot = itemId && state.hover === `item:${itemId}`;
    const pop = itemId && now - state.pickupAt < 450 && i === state.inventory.length - 1
      ? 1 + Math.sin((now - state.pickupAt) / 450 * Math.PI) * 0.14 : 1;
    ctx.fillStyle = selected ? '#3d4a7a' : '#232a4a';
    rr(ctx, x, SLOT.y, SLOT.w, SLOT.h, 12); ctx.fill();
    ctx.strokeStyle = selected || hot ? '#ffe9a3' : 'rgba(201,164,92,0.45)';
    ctx.lineWidth = selected ? 3 : 1.8;
    rr(ctx, x, SLOT.y, SLOT.w, SLOT.h, 12); ctx.stroke();
    if (itemId) {
      drawItemIcon(ctx, itemId, x + SLOT.w / 2, SLOT.y + 28, pop);
      label(ctx, ITEMS[itemId].name, x + SLOT.w / 2, SLOT.y + 58, { size: 12.5, color: '#f4e7bd', weight: 'bold' });
    } else {
      label(ctx, '·', x + SLOT.w / 2, SLOT.y + 36, { size: 26, color: '#39436e' });
    }
  }

  // narrator line, right of the tray
  const mx = 640;
  ctx.fillStyle = 'rgba(11,14,26,0.55)';
  rr(ctx, mx, y0 + 12, VIEW.w - mx - 18, 74, 12); ctx.fill();
  ctx.strokeStyle = 'rgba(201,164,92,0.35)'; ctx.lineWidth = 1.6;
  rr(ctx, mx, y0 + 12, VIEW.w - mx - 18, 74, 12); ctx.stroke();
  ctx.font = 'italic 16.5px Georgia, serif';
  const lines = wrapText(ctx, state.message, VIEW.w - mx - 52);
  lines.forEach((line, i) => {
    label(ctx, line, mx + 18, y0 + 32 + i * 21, { size: 16.5, color: '#e8e2cf', align: 'left' });
  });
}

function drawTooltip(ctx, state) {
  if (!state.hoverLabel || state.escaped) return;
  ctx.font = 'bold 14.5px Georgia, serif';
  const w = ctx.measureText(state.hoverLabel).width + 26;
  const x = Math.min(Math.max(10, state.pointer.x - w / 2), VIEW.w - w - 10);
  const y = Math.max(VIEW.topBar + 8, state.pointer.y - 46);
  ctx.fillStyle = 'rgba(11,14,26,0.92)';
  rr(ctx, x, y, w, 32, 9); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 1.6; rr(ctx, x, y, w, 32, 9); ctx.stroke();
  label(ctx, state.hoverLabel, x + w / 2, y + 17, { size: 14.5, color: '#ffe9a3', weight: 'bold' });
}

function drawEscapeOverlay(ctx, state, now) {
  if (!state.escaped) return;
  ctx.fillStyle = 'rgba(20,14,4,0.45)';
  ctx.fillRect(0, VIEW.topBar, VIEW.w, VIEW.roomBottom - VIEW.topBar);
  const card = { x: 390, y: 168, w: 500, h: 380 };
  ctx.fillStyle = 'rgba(0,0,0,0.45)'; rr(ctx, card.x + 10, card.y + 14, card.w, card.h, 20); ctx.fill();
  const body = ctx.createLinearGradient(0, card.y, 0, card.y + card.h);
  body.addColorStop(0, '#fff6d8'); body.addColorStop(1, '#f2d488');
  ctx.fillStyle = body; rr(ctx, card.x, card.y, card.w, card.h, 20); ctx.fill();
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 3; rr(ctx, card.x, card.y, card.w, card.h, 20); ctx.stroke();
  drawSymbol(ctx, 'sun', 640, card.y + 66, 30, '#b8860b');
  label(ctx, 'YOU ESCAPED', 640, card.y + 128, { size: 42, color: '#5d4210', weight: 'bold' });
  label(ctx, 'The cartographer’s vault keeps its secrets no longer.', 640, card.y + 166, { size: 16.5, color: '#7a5c2c' });
  const secs = elapsedSeconds(state, now);
  const stats = [
    ['Time inside', formatClock(secs)],
    ['Hints taken', String(state.hintsUsed)],
    ['Wrong tries', String(state.wrongTries)],
    ['Locks opened', '3 / 3'],
  ];
  stats.forEach(([name, value], i) => {
    const x = card.x + 78 + (i % 2) * 220;
    const y = card.y + 204 + Math.floor(i / 2) * 56;
    label(ctx, name.toUpperCase(), x, y, { size: 12, color: '#8a6a34', weight: 'bold' });
    label(ctx, value, x, y + 26, { size: 25, color: '#4a3608', weight: 'bold', font: 'monospace' });
  });
  const zone = hudZones(state).find((z) => z.id === 'again');
  ctx.fillStyle = state.hover === 'again' ? '#2e7a52' : '#3c5a44';
  rr(ctx, zone.x, zone.y, zone.w, zone.h, 14); ctx.fill();
  label(ctx, '↻  Play again', zone.x + zone.w / 2, zone.y + zone.h / 2 + 1, { size: 20, color: '#eafff0', weight: 'bold' });
}

export function drawHud(ctx, state, now) {
  drawTopBar(ctx, state, now);
  drawInventory(ctx, state, now);
  drawEscapeOverlay(ctx, state, now);
  drawTooltip(ctx, state);
}

export function clickHud(state, zoneId, now, restart) {
  if (zoneId === 'hint') {
    // A hint only once the room has stalled: 25 quiet seconds, or the very
    // first click of a player who is plainly lost.
    const stalled = !state.startedAt || now - state.lastActionAt > 25000 || state.hintsUsed > 0;
    if (!stalled && !state.shotMode) {
      sfx.click();
      say(state, 'The room believes in you a little longer. Poke something first — a hint comes once you stall.', now);
      return;
    }
    state.hintsUsed += 1;
    sfx.page();
    say(state, `Hint: ${HINTS[hintStage(state)]}`, now);
  } else if (zoneId === 'sound') {
    setSound(state, !state.soundOn);
    say(state, state.soundOn ? 'Sound on: clicks, turns and one breathing vault.' : 'Sound off. The vault holds its breath.', now);
  } else if (zoneId === 'again') {
    restart();
  }
}
