// panels.js — close-up views: the keypad, the star-dial, the painting, the
// gilded shelf and the note. Each panel declares its click zones in one place
// so drawing and input can never drift apart.
import { BOOKS, DIAL_SYMBOLS, NOTE_LINES, PAINTING_SKIES } from './config.js';
import { drawSymbol, label, rr } from './art.js';

const CARD = { x: 330, y: 104, w: 620, h: 452 };

export function panelZones(state) {
  if (!state.panel) return [];
  const zones = [{ id: 'close', x: CARD.x + CARD.w - 56, y: CARD.y + 14, w: 42, h: 42, label: 'Close' }];
  if (state.panel === 'keypad') {
    const keys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'ENT'];
    keys.forEach((key, i) => {
      zones.push({
        id: `key:${key}`,
        x: 512 + (i % 3) * 92, y: 286 + Math.floor(i / 3) * 62, w: 80, h: 52,
        label: key === 'CLR' ? 'Clear' : key === 'ENT' ? 'Enter code' : `Digit ${key}`,
      });
    });
  }
  if (state.panel === 'dial') {
    for (let i = 0; i < 3; i++) {
      zones.push({ id: `wheel:${i}`, x: 452 + i * 140, y: 252, w: 116, h: 116, label: `Turn wheel ${i + 1}` });
    }
    zones.push({ id: 'dial:turn', x: 540, y: 448, w: 200, h: 56, label: 'Turn the ring' });
  }
  return zones;
}

function cardShell(ctx, state, title, subtitle) {
  ctx.fillStyle = 'rgba(5,7,16,0.66)';
  ctx.fillRect(0, 56, 1280, 566);
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  rr(ctx, CARD.x + 10, CARD.y + 14, CARD.w, CARD.h, 18); ctx.fill();
  const body = ctx.createLinearGradient(0, CARD.y, 0, CARD.y + CARD.h);
  body.addColorStop(0, '#2b3358'); body.addColorStop(1, '#1d2444');
  ctx.fillStyle = body; rr(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 18); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2.6; rr(ctx, CARD.x, CARD.y, CARD.w, CARD.h, 18); ctx.stroke();
  label(ctx, title, CARD.x + CARD.w / 2, CARD.y + 42, { size: 27, color: '#f2d488', weight: 'bold' });
  if (subtitle) label(ctx, subtitle, CARD.x + CARD.w / 2, CARD.y + 74, { size: 15.5, color: '#aeb9d4' });
  // close button
  const z = panelZones(state)[0];
  ctx.fillStyle = state.hover === 'close' ? '#713f36' : '#39436e';
  rr(ctx, z.x, z.y, z.w, z.h, 10); ctx.fill();
  label(ctx, '✕', z.x + z.w / 2, z.y + z.h / 2 + 1, { size: 20, color: '#e8e2cf', weight: 'bold' });
}

function drawKeypad(ctx, state) {
  cardShell(ctx, state, 'KEYPAD LOCK',
    state.locks.keypad ? 'Open. The keypad rests, smug and green.' : 'Four digits. The painting knows them.');
  ctx.fillStyle = '#0d2b1e'; rr(ctx, 500, 196, 280, 62, 10); ctx.fill();
  ctx.strokeStyle = '#2e7a52'; ctx.lineWidth = 2.4; rr(ctx, 500, 196, 280, 62, 10); ctx.stroke();
  const shown = state.locks.keypad ? 'OPEN' : state.keypadEntry.padEnd(4, '·').split('').join(' ');
  label(ctx, shown, 640, 228, { size: 36, color: '#7ee7a0', font: 'monospace', weight: 'bold' });
  for (const zone of panelZones(state).slice(1)) {
    const key = zone.id.slice(4);
    const hot = state.hover === zone.id;
    ctx.fillStyle = key === 'ENT' ? (hot ? '#3f9e63' : '#2e7a52') : key === 'CLR' ? (hot ? '#8a4a3a' : '#713f36') : (hot ? '#4c5a86' : '#39436e');
    rr(ctx, zone.x, zone.y, zone.w, zone.h, 10); ctx.fill();
    ctx.strokeStyle = 'rgba(233,196,106,0.5)'; ctx.lineWidth = 1.8; rr(ctx, zone.x, zone.y, zone.w, zone.h, 10); ctx.stroke();
    label(ctx, key, zone.x + zone.w / 2, zone.y + zone.h / 2 + 1,
      { size: key.length > 1 ? 19 : 26, color: '#f4e7bd', weight: 'bold', font: 'monospace' });
  }
}

function drawDial(ctx, state, now) {
  cardShell(ctx, state, 'STAR-DIAL LOCK',
    state.locks.dial ? 'Open. The ring sits exactly where the shelf said.' : 'Three wheels. Click a wheel to turn it; the gilded shelf remembers the order.');
  for (let i = 0; i < 3; i++) {
    const zone = panelZones(state)[1 + i];
    const cx = zone.x + zone.w / 2, cy = zone.y + zone.h / 2;
    ctx.fillStyle = '#141a30'; ctx.beginPath(); ctx.arc(cx, cy, 56, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = state.hover === zone.id ? '#ffe9a3' : '#c9a45c'; ctx.lineWidth = 4; ctx.stroke();
    ctx.strokeStyle = '#39436e'; ctx.lineWidth = 10;
    ctx.beginPath(); ctx.arc(cx, cy, 44, 0, Math.PI * 2); ctx.stroke();
    for (let t = 0; t < 12; t++) {
      const a = (t * Math.PI) / 6 + state.dial[i] * 0.4;
      ctx.strokeStyle = '#aeb9d4'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * 38, cy + Math.sin(a) * 38);
      ctx.lineTo(cx + Math.cos(a) * 44, cy + Math.sin(a) * 44);
      ctx.stroke();
    }
    drawSymbol(ctx, DIAL_SYMBOLS[state.dial[i]], cx, cy, 24, '#f2d488');
    label(ctx, DIAL_SYMBOLS[state.dial[i]].toUpperCase(), cx, cy + 82, { size: 15, color: '#e8e2cf', weight: 'bold' });
    label(ctx, `wheel ${i + 1}`, cx, cy - 78, { size: 13, color: '#9aa6cc' });
  }
  const turn = panelZones(state)[4];
  ctx.fillStyle = state.hover === turn.id ? '#3f9e63' : '#2e7a52';
  rr(ctx, turn.x, turn.y, turn.w, turn.h, 12); ctx.fill();
  ctx.strokeStyle = '#7ee7a0'; ctx.lineWidth = 2; rr(ctx, turn.x, turn.y, turn.w, turn.h, 12); ctx.stroke();
  label(ctx, 'TURN THE RING', turn.x + turn.w / 2, turn.y + turn.h / 2 + 1, { size: 19, color: '#eafff0', weight: 'bold' });
  void now;
}

function drawPaintingPanel(ctx, state, now) {
  cardShell(ctx, state, '“FOUR SKIES”', 'Hung where everyone can see it. Counted by almost no one.');
  const x0 = CARD.x + 36, y0 = CARD.y + 104, pw = (CARD.w - 72) / 4, ph = 252;
  PAINTING_SKIES.forEach((sky, i) => {
    const px = x0 + i * pw;
    ctx.fillStyle = '#0d1430'; rr(ctx, px + 5, y0, pw - 10, ph, 8); ctx.fill();
    ctx.strokeStyle = 'rgba(201,164,92,0.7)'; ctx.lineWidth = 2; rr(ctx, px + 5, y0, pw - 10, ph, 8); ctx.stroke();
    ctx.strokeStyle = 'rgba(160,190,255,0.6)'; ctx.lineWidth = 2;
    ctx.beginPath();
    sky.stars.forEach(([sx, sy], j) => {
      const cx = px + 16 + sx * (pw - 32);
      const cy = y0 + 24 + sy * (ph - 70);
      j === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    sky.stars.forEach(([sx, sy], j) => {
      const cx = px + 16 + sx * (pw - 32);
      const cy = y0 + 24 + sy * (ph - 70);
      const tw = Math.sin(now / 420 + i * 2.1 + j * 1.3) * 1.6;
      drawSymbol(ctx, 'star', cx, cy, 13 + tw, '#ffe9a3');
    });
    label(ctx, sky.name, px + pw / 2, y0 + ph + 26, { size: 17, color: '#f2d488', weight: 'bold' });
  });
  label(ctx, 'A brass plaque reads: “Count each sky, left to right.”', 640, CARD.y + CARD.h - 34, { size: 16, color: '#aeb9d4' });
}

function drawBooksPanel(ctx, state) {
  cardShell(ctx, state, 'THE TOP SHELF', 'Seven spines. Three of them are gilded — and gilding is never an accident here.');
  const x0 = CARD.x + 52, bw = (CARD.w - 104) / BOOKS.length, y0 = CARD.y + 120, bh = 238;
  BOOKS.forEach((book, i) => {
    const bx = x0 + i * bw;
    ctx.fillStyle = book.color; rr(ctx, bx + 3, y0, bw - 7, bh, 6); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(bx + 8, y0, 7, bh);
    if (book.gilt) {
      ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 3; rr(ctx, bx + 9, y0 + 12, bw - 19, bh - 24, 6); ctx.stroke();
      drawSymbol(ctx, book.gilt, bx + bw / 2 - 2, y0 + 74, 22, '#f2d488');
      label(ctx, book.gilt.toUpperCase(), bx + bw / 2 - 2, y0 + 118, { size: 13.5, color: '#f2d488', weight: 'bold' });
    }
    ctx.save();
    ctx.translate(bx + bw / 2 - 2, y0 + bh - 58);
    ctx.rotate(-Math.PI / 2);
    label(ctx, book.title.toUpperCase(), 0, 0, { size: 16, color: book.gilt ? '#f2d488' : '#cbbfa4', weight: 'bold' });
    ctx.restore();
  });
  ctx.fillStyle = '#5a4028'; ctx.fillRect(x0 - 12, y0 + bh, CARD.w - 80, 14);
  label(ctx, 'Left to right, the gilded ones speak first.', 640, CARD.y + CARD.h - 34, { size: 16, color: '#aeb9d4' });
}

function drawNotePanel(ctx, state) {
  cardShell(ctx, state, 'THE CARTOGRAPHER’S NOTE', 'Folded twice, hidden once, meant for whoever got this far.');
  ctx.save();
  ctx.translate(640, CARD.y + 262);
  ctx.rotate(-0.012);
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, -238, -128, 476, 272, 6); ctx.fill();
  ctx.fillStyle = '#efe3c2'; rr(ctx, -246, -138, 476, 272, 6); ctx.fill();
  ctx.strokeStyle = '#b8a678'; ctx.lineWidth = 2; rr(ctx, -246, -138, 476, 272, 6); ctx.stroke();
  NOTE_LINES.forEach((line, i) => {
    if (line) label(ctx, line, -8, -102 + i * 24, { size: 17.5, color: '#4a3a22', align: 'center' });
  });
  ctx.fillStyle = '#a63d40';
  ctx.beginPath(); ctx.arc(196, 102, 17, 0, Math.PI * 2); ctx.fill();
  drawSymbol(ctx, 'star', 196, 102, 9, '#efe3c2');
  ctx.restore();
}

export function drawPanel(ctx, state, now) {
  if (!state.panel) return;
  if (state.panel === 'keypad') drawKeypad(ctx, state);
  else if (state.panel === 'dial') drawDial(ctx, state, now);
  else if (state.panel === 'painting') drawPaintingPanel(ctx, state, now);
  else if (state.panel === 'books') drawBooksPanel(ctx, state);
  else if (state.panel === 'note') drawNotePanel(ctx, state);
}
