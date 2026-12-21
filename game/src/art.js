// art.js — the room itself, drawn in canvas vector shapes: one frame holding
// the bookshelf, the painting of four skies, the window, the desk and the
// three-lock door. No images are loaded; every pixel is code.
import { BOOKS, HOTSPOTS, PAINTING_SKIES } from './config.js';
import { has } from './state.js';

export function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function label(ctx, text, x, y, { size = 15, color = '#e8e2cf', align = 'center', font = 'Georgia, serif', weight = '' } = {}) {
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px ${font}`.trim();
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x, y);
}

function star4(ctx, x, y, r, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const ang = (i * Math.PI) / 4;
    const rad = i % 2 === 0 ? r : r * 0.34;
    const px = Math.cos(ang) * rad, py = Math.sin(ang) * rad;
    i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// The five dial/book symbols, drawn identically on spines and on the dial so
// the player matches shapes, not words.
export function drawSymbol(ctx, symbol, x, y, r, color = '#e9c46a') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = Math.max(2, r * 0.16);
  ctx.lineCap = 'round';
  if (symbol === 'moon') {
    ctx.beginPath();
    ctx.arc(x, y, r, Math.PI * 0.32, Math.PI * 1.68);
    ctx.arc(x + r * 0.52, y, r * 0.8, Math.PI * 1.55, Math.PI * 0.45, true);
    ctx.closePath();
    ctx.fill();
  } else if (symbol === 'comet') {
    ctx.beginPath(); ctx.arc(x + r * 0.35, y - r * 0.35, r * 0.34, 0, Math.PI * 2); ctx.fill();
    for (const off of [-0.45, 0, 0.45]) {
      ctx.beginPath();
      ctx.moveTo(x + r * 0.1, y - r * 0.1 + off * r * 0.5);
      ctx.lineTo(x - r * 0.95, y + r * 0.8 + off * r * 0.7);
      ctx.stroke();
    }
  } else if (symbol === 'wave') {
    for (const dy of [-0.38, 0.28]) {
      ctx.beginPath();
      for (let i = 0; i <= 24; i++) {
        const px = x - r + (2 * r * i) / 24;
        const py = y + dy * r + Math.sin((i / 24) * Math.PI * 2) * r * 0.24;
        i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
      }
      ctx.stroke();
    }
  } else if (symbol === 'star') {
    star4(ctx, x, y, r, color);
  } else if (symbol === 'sun') {
    ctx.beginPath(); ctx.arc(x, y, r * 0.48, 0, Math.PI * 2); ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(x + Math.cos(a) * r * 0.62, y + Math.sin(a) * r * 0.62);
      ctx.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r);
      ctx.stroke();
    }
  }
  ctx.restore();
}

// Inventory icons, also reused for the key glinting under the rug.
export function drawItemIcon(ctx, itemId, x, y, s = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.lineCap = 'round';
  if (itemId === 'brassKey' || itemId === 'ironKey') {
    const metal = itemId === 'brassKey' ? '#e9c46a' : '#b9c2d6';
    ctx.strokeStyle = metal;
    ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(-14, 0, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-5, 0); ctx.lineTo(24, 0); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(15, 9); ctx.moveTo(23, 0); ctx.lineTo(23, 12); ctx.stroke();
  } else if (itemId === 'screwdriver') {
    ctx.strokeStyle = '#c8d2e8'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(2, -2); ctx.lineTo(24, -20); ctx.stroke();
    ctx.strokeStyle = '#b3543f'; ctx.lineWidth = 11;
    ctx.beginPath(); ctx.moveTo(-20, 16); ctx.lineTo(-2, 2); ctx.stroke();
    ctx.strokeStyle = '#8a3b2a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-16, 10); ctx.lineTo(-10, 16); ctx.moveTo(-11, 5); ctx.lineTo(-5, 11); ctx.stroke();
  } else if (itemId === 'note') {
    ctx.fillStyle = '#efe3c2';
    rr(ctx, -17, -22, 34, 44, 3); ctx.fill();
    ctx.strokeStyle = '#b8a678'; ctx.lineWidth = 2; ctx.stroke();
    ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 2.4;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath(); ctx.moveTo(-11, -12 + i * 9); ctx.lineTo(11 - (i % 2) * 5, -12 + i * 9); ctx.stroke();
    }
    ctx.fillStyle = '#a63d40';
    ctx.beginPath(); ctx.arc(9, 15, 6, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawWallsAndFloor(ctx, state, now) {
  const wall = ctx.createLinearGradient(0, 56, 0, 478);
  wall.addColorStop(0, '#2b3358');
  wall.addColorStop(0.7, '#232a4a');
  wall.addColorStop(1, '#1b213e');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 56, 1280, 422);
  // damask dots, faint enough to feel like wallpaper, not noise
  ctx.fillStyle = 'rgba(233,196,106,0.07)';
  for (let y = 86; y < 460; y += 44) {
    for (let x = 40 + ((y / 44) % 2) * 22; x < 1260; x += 44) {
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
    }
  }
  // side walls in shadow, so the back wall reads as one room
  const left = ctx.createLinearGradient(0, 0, 90, 0);
  left.addColorStop(0, 'rgba(5,7,16,0.85)'); left.addColorStop(1, 'rgba(5,7,16,0)');
  ctx.fillStyle = left; ctx.fillRect(0, 56, 90, 566);
  const right = ctx.createLinearGradient(1280, 0, 1190, 0);
  right.addColorStop(0, 'rgba(5,7,16,0.85)'); right.addColorStop(1, 'rgba(5,7,16,0)');
  ctx.fillStyle = right; ctx.fillRect(1190, 56, 90, 566);
  // wainscot + skirting
  ctx.fillStyle = '#171d36'; ctx.fillRect(0, 428, 1280, 50);
  ctx.fillStyle = '#39436e'; ctx.fillRect(0, 428, 1280, 4);
  // floorboards in perspective
  const floor = ctx.createLinearGradient(0, 478, 0, 622);
  floor.addColorStop(0, '#4a3626'); floor.addColorStop(1, '#2e2015');
  ctx.fillStyle = floor; ctx.fillRect(0, 478, 1280, 144);
  ctx.strokeStyle = 'rgba(0,0,0,0.35)'; ctx.lineWidth = 2;
  for (let i = 0; i <= 16; i++) {
    const topX = 60 + i * 72;
    ctx.beginPath(); ctx.moveTo(topX, 478); ctx.lineTo(640 + (topX - 640) * 1.9, 622); ctx.stroke();
  }
  for (const [y] of [[500], [528], [562], [600]]) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
  }
  if (!state.lampOn) {
    ctx.fillStyle = 'rgba(4,6,18,0.45)';
    ctx.fillRect(0, 56, 1280, 566);
  }
  void now;
}

function drawBookshelf(ctx, state) {
  const { x, y, w, h } = { x: 104, y: 118, w: 226, h: 360 };
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 8, y + 10, w, h, 8); ctx.fill();
  ctx.fillStyle = '#3d2b1c'; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#2c1e12'; rr(ctx, x + 12, y + 12, w - 24, h - 24, 5); ctx.fill();
  const shelfYs = [y + 108, y + 216, y + 324];
  // top shelf: the seven named books, three of them gilded — the dial clue
  const bw = (w - 40) / BOOKS.length;
  BOOKS.forEach((book, i) => {
    const bx = x + 20 + i * bw;
    ctx.fillStyle = book.color;
    rr(ctx, bx + 1, y + 24, bw - 3, 80, 3); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.13)'; ctx.fillRect(bx + 3, y + 24, 4, 80);
    if (book.gilt) {
      ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2;
      rr(ctx, bx + 4, y + 30, bw - 9, 68, 3); ctx.stroke();
      drawSymbol(ctx, book.gilt, bx + bw / 2 - 1, y + 56, 11, '#f2d488');
    }
    ctx.save();
    ctx.translate(bx + bw / 2 - 1, y + 82);
    ctx.rotate(-Math.PI / 2);
    label(ctx, book.title, 0, 0, { size: 10.5, color: book.gilt ? '#f2d488' : '#cbbfa4' });
    ctx.restore();
  });
  // lower shelves: anonymous rows, a jar, a rolled chart
  const palette = ['#54486e', '#2e4a5e', '#6e5636', '#3c5a44', '#713f36', '#274b52', '#5d3a4e'];
  for (let s = 0; s < 2; s++) {
    let bx = x + 20;
    let i = s * 7;
    while (bx < x + w - 46) {
      const width = 16 + ((i * 37) % 13);
      const height = 66 + ((i * 23) % 22);
      ctx.fillStyle = palette[i % palette.length];
      rr(ctx, bx, shelfYs[s + 1] - height, width, height, 2); ctx.fill();
      ctx.fillStyle = 'rgba(233,196,106,0.5)';
      ctx.fillRect(bx + 2, shelfYs[s + 1] - height + 8, width - 4, 2);
      bx += width + 3; i++;
    }
  }
  ctx.fillStyle = '#7d8aa8';
  ctx.beginPath(); ctx.ellipse(x + w - 34, shelfYs[2] - 22, 15, 22, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#aeb9d4';
  ctx.beginPath(); ctx.ellipse(x + w - 38, shelfYs[2] - 30, 6, 12, -0.4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#5a4028';
  for (const sy of shelfYs) ctx.fillRect(x + 10, sy, w - 20, 9);
  label(ctx, 'top shelf — three spines are gilded', x + w / 2, y + h + 16, { size: 13, color: '#9aa6cc' });
  void state;
}

function drawPainting(ctx, state, now) {
  const { x, y, w, h } = { x: 404, y: 96, w: 300, h: 196 };
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 8, y + 10, w, h, 8); ctx.fill();
  const frame = ctx.createLinearGradient(x, y, x + w, y + h);
  frame.addColorStop(0, '#8a6a34'); frame.addColorStop(0.5, '#c9a45c'); frame.addColorStop(1, '#7a5c2c');
  ctx.fillStyle = frame; rr(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#0d1430'; rr(ctx, x + 12, y + 12, w - 24, h - 40, 4); ctx.fill();
  const panelW = (w - 24) / 4;
  PAINTING_SKIES.forEach((sky, i) => {
    const px = x + 12 + i * panelW;
    if (i > 0) { ctx.strokeStyle = 'rgba(201,164,92,0.55)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(px, y + 14); ctx.lineTo(px, y + h - 30); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(160,190,255,0.55)'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    sky.stars.forEach(([sx, sy], j) => {
      const cx = px + 8 + sx * (panelW - 16);
      const cy = y + 26 + sy * (h - 84);
      j === 0 ? ctx.moveTo(cx, cy) : ctx.lineTo(cx, cy);
    });
    ctx.stroke();
    sky.stars.forEach(([sx, sy], j) => {
      const cx = px + 8 + sx * (panelW - 16);
      const cy = y + 26 + sy * (h - 84);
      const twinkle = state.lampOn ? 0 : Math.sin(now / 300 + i * 2 + j) * 1.4;
      star4(ctx, cx, cy, (state.lampOn ? 6.5 : 8.5) + twinkle, state.lampOn ? '#f4e7bd' : '#ffe9a3');
    });
    label(ctx, sky.name, px + panelW / 2, y + h - 15, { size: 12.5, color: '#2e2410', weight: 'bold' });
  });
  label(ctx, '“Four skies, counted left to right.”', x + w / 2, y + h + 17, { size: 13.5, color: '#9aa6cc' });
}

function drawClockAndWindow(ctx, state, now) {
  // stopped clock between shelf and painting
  const cx = 370, cy = 146;
  ctx.fillStyle = '#3d2b1c'; ctx.beginPath(); ctx.arc(cx, cy, 27, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#efe6cc'; ctx.beginPath(); ctx.arc(cx, cy, 22, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a3a22'; ctx.lineWidth = 2;
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 17, cy + Math.sin(a) * 17);
    ctx.lineTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20);
    ctx.stroke();
  }
  ctx.lineWidth = 3.4; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 4, cy - 13); ctx.stroke();   // hour near twelve
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx - 15, cy + 7); ctx.stroke();   // minute on nine-ish
  ctx.fillStyle = '#a63d40'; ctx.beginPath(); ctx.arc(cx, cy, 3.4, 0, Math.PI * 2); ctx.fill();
  label(ctx, 'stopped', cx, cy + 40, { size: 12, color: '#9aa6cc' });

  // arched window: night sky, moon, slow stars
  const { x, y, w, h } = { x: 736, y: 92, w: 188, h: 252 };
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, x + 8, y + 10, w, h, 40); ctx.fill();
  const sky = ctx.createLinearGradient(0, y, 0, y + h);
  sky.addColorStop(0, '#101a3e'); sky.addColorStop(1, '#27335f');
  ctx.save();
  rr(ctx, x, y, w, h, 44); ctx.clip();
  ctx.fillStyle = sky; ctx.fillRect(x, y, w, h);
  for (let i = 0; i < 46; i++) {
    const sx = x + ((i * 67) % (w - 16)) + 8;
    const sy = y + ((i * 41) % (h - 90)) + 12;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(now / 900 + i * 1.7));
    ctx.fillStyle = `rgba(244,231,189,${0.35 + tw * 0.6})`;
    ctx.beginPath(); ctx.arc(sx, sy, i % 7 === 0 ? 2.2 : 1.3, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = '#f4e7bd';
  ctx.beginPath(); ctx.arc(x + w - 48, y + 58, 24, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#16204a';
  ctx.beginPath(); ctx.arc(x + w - 36, y + 50, 21, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#0b1128';
  ctx.beginPath();
  ctx.moveTo(x, y + h); ctx.lineTo(x, y + h - 44);
  ctx.quadraticCurveTo(x + w * 0.35, y + h - 84, x + w * 0.62, y + h - 40);
  ctx.quadraticCurveTo(x + w * 0.85, y + h - 66, x + w, y + h - 34);
  ctx.lineTo(x + w, y + h); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.strokeStyle = '#4a3626'; ctx.lineWidth = 10; rr(ctx, x, y, w, h, 44); ctx.stroke();
  ctx.strokeStyle = '#33241a'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(x + w / 2, y + 4); ctx.lineTo(x + w / 2, y + h - 4); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 4, y + h * 0.52); ctx.lineTo(x + w - 4, y + h * 0.52); ctx.stroke();
  // curtains
  ctx.fillStyle = '#5d2f3e';
  for (const side of [0, 1]) {
    const bx = side === 0 ? x - 6 : x + w - 30;
    ctx.beginPath();
    ctx.moveTo(bx, y - 6); ctx.lineTo(bx + 36, y - 6);
    ctx.quadraticCurveTo(bx + (side === 0 ? 4 : 32), y + h * 0.55, bx + 16, y + h + 4);
    ctx.lineTo(bx - 2, y + h + 4); ctx.closePath(); ctx.fill();
  }
  void state;
}

function drawVent(ctx, state) {
  const { x, y, w, h } = { x: 790, y: 384, w: 104, h: 76 };
  ctx.fillStyle = '#232a42'; rr(ctx, x - 5, y - 5, w + 10, h + 10, 8); ctx.fill();
  if (state.ventOpen) {
    ctx.fillStyle = '#05070f'; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.strokeStyle = '#39436e'; ctx.lineWidth = 3; rr(ctx, x + 3, y + 3, w - 6, h - 6, 5); ctx.stroke();
    if (!has(state, 'ironKey')) drawItemIcon(ctx, 'ironKey', x + w / 2, y + h / 2, 1.15);
    // the removed grille, leaning against the wall below
    ctx.save();
    ctx.translate(x + w / 2, y + h + 30); ctx.rotate(-0.06);
    ctx.fillStyle = '#39436e'; rr(ctx, -w / 2, -22, w, 44, 6); ctx.fill();
    ctx.fillStyle = '#1b213e';
    for (let i = 0; i < 3; i++) { rr(ctx, -w / 2 + 10, -14 + i * 13, w - 20, 6, 3); ctx.fill(); }
    ctx.restore();
  } else {
    ctx.fillStyle = '#39436e'; rr(ctx, x, y, w, h, 6); ctx.fill();
    ctx.fillStyle = '#1b213e';
    for (let i = 0; i < 4; i++) rr(ctx, x + 12, y + 12 + i * 15, w - 24, 7, 3), ctx.fill();
    for (const [sx, sy] of [[x + 10, y + 10], [x + w - 10, y + 10], [x + 10, y + h - 10], [x + w - 10, y + h - 10]]) {
      ctx.fillStyle = '#aeb9d4'; ctx.beginPath(); ctx.arc(sx, sy, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#4a5578'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(sx - 3.4, sy); ctx.lineTo(sx + 3.4, sy); ctx.stroke();
    }
  }
  label(ctx, state.ventOpen ? 'vent — open' : 'vent — screwed shut', x + w / 2, y + h + 17, { size: 12.5, color: '#9aa6cc' });
}

function lockLamp(ctx, x, y, open, now, flashAt) {
  const glow = open && now - flashAt < 900 ? 10 + Math.sin(now / 60) * 4 : 0;
  if (open) {
    const g = ctx.createRadialGradient(x, y, 2, x, y, 26 + glow);
    g.addColorStop(0, 'rgba(126,231,160,0.75)'); g.addColorStop(1, 'rgba(126,231,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 26 + glow, 0, Math.PI * 2); ctx.fill();
  }
  ctx.fillStyle = open ? '#7ee7a0' : '#e05d5d';
  ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = 'rgba(0,0,0,0.45)'; ctx.lineWidth = 2; ctx.stroke();
  label(ctx, open ? 'OPEN' : 'LOCKED', x, y + 20, { size: 10.5, color: open ? '#7ee7a0' : '#e89a9a', weight: 'bold' });
}

function drawDoor(ctx, state, now) {
  const { x, y, w, h } = { x: 986, y: 104, w: 196, h: 404 };
  ctx.fillStyle = 'rgba(0,0,0,0.4)'; rr(ctx, x + 10, y + 12, w, h, 12); ctx.fill();
  if (state.escaped) {
    const light = ctx.createLinearGradient(x, y, x + w, y + h);
    light.addColorStop(0, '#fff3c4'); light.addColorStop(1, '#f2b95e');
    ctx.fillStyle = light; rr(ctx, x, y, w, h, 12); ctx.fill();
    label(ctx, 'morning,', x + w / 2, y + 150, { size: 30, color: '#7a5210' });
    label(ctx, 'at last', x + w / 2, y + 190, { size: 30, color: '#7a5210' });
    return;
  }
  const steel = ctx.createLinearGradient(x, y, x + w, y);
  steel.addColorStop(0, '#3a4468'); steel.addColorStop(0.5, '#4c5a86'); steel.addColorStop(1, '#333e60');
  ctx.fillStyle = steel; rr(ctx, x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#232a42'; ctx.lineWidth = 5; rr(ctx, x + 12, y + 12, w - 24, h - 24, 9); ctx.stroke();
  ctx.strokeStyle = 'rgba(233,196,106,0.35)'; ctx.lineWidth = 2; rr(ctx, x + 20, y + 20, w - 40, h - 40, 7); ctx.stroke();
  // rivets
  ctx.fillStyle = '#aeb9d4';
  for (let i = 0; i < 6; i++) {
    for (const rx of [x + 12, x + w - 12]) {
      ctx.beginPath(); ctx.arc(rx, y + 34 + i * 68, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
  label(ctx, 'THE VAULT DOOR', x + w / 2, y + 44, { size: 17, color: '#e9c46a', weight: 'bold' });
  label(ctx, 'three locks, one way out', x + w / 2, y + 68, { size: 12.5, color: '#aeb9d4' });
  // porthole
  ctx.fillStyle = '#101a3e'; ctx.beginPath(); ctx.arc(x + w / 2, y + 122, 30, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 5; ctx.stroke();
  star4(ctx, x + w / 2 - 12, y + 112, 6, '#f4e7bd');
  star4(ctx, x + w / 2 + 14, y + 130, 4.5, '#f4e7bd');
  ctx.fillStyle = '#f4e7bd'; ctx.beginPath(); ctx.arc(x + w / 2 + 8, y + 108, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#101a3e'; ctx.beginPath(); ctx.arc(x + w / 2 + 12, y + 105, 6, 0, Math.PI * 2); ctx.fill();

  // lock 1: keypad plate
  ctx.fillStyle = '#1b213e'; rr(ctx, 1006, 300, 62, 92, 8); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, 1006, 300, 62, 92, 8); ctx.stroke();
  ctx.fillStyle = '#0d2b1e'; rr(ctx, 1014, 308, 46, 20, 4); ctx.fill();
  label(ctx, state.locks.keypad ? '····' : (state.keypadEntry.padEnd(4, '·')), 1037, 319, { size: 15, color: '#7ee7a0', font: 'monospace', weight: 'bold' });
  ctx.fillStyle = '#39436e';
  for (let r = 0; r < 3; r++) for (let c = 0; c < 3; c++) { rr(ctx, 1016 + c * 16, 336 + r * 15, 12, 11, 3); ctx.fill(); }
  label(ctx, 'KEYPAD', 1037, 406, { size: 11, color: '#e8e2cf', weight: 'bold' });
  lockLamp(ctx, 1037, 272, state.locks.keypad, now, state.unlockFlashAt);

  // lock 2: star dial
  ctx.fillStyle = '#1b213e'; ctx.beginPath(); ctx.arc(1128, 334, 42, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 3; ctx.stroke();
  ctx.strokeStyle = '#39436e'; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(1128, 334, 33, 0, Math.PI * 2); ctx.stroke();
  for (let i = 0; i < 12; i++) {
    const a = (i * Math.PI) / 6;
    ctx.strokeStyle = '#aeb9d4'; ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(1128 + Math.cos(a) * 28, 334 + Math.sin(a) * 28);
    ctx.lineTo(1128 + Math.cos(a) * 33, 334 + Math.sin(a) * 33);
    ctx.stroke();
  }
  drawSymbol(ctx, 'star', 1128, 334, 15, '#f2d488');
  label(ctx, 'STAR-DIAL', 1128, 392, { size: 11, color: '#e8e2cf', weight: 'bold' });
  lockLamp(ctx, 1128, 272, state.locks.dial, now, state.unlockFlashAt);

  // lock 3: iron keyhole + handle
  ctx.fillStyle = '#1b213e'; rr(ctx, 1046, 424, 74, 66, 10); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, 1046, 424, 74, 66, 10); ctx.stroke();
  ctx.fillStyle = '#05070f';
  ctx.beginPath(); ctx.arc(1083, 448, 11, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.moveTo(1077, 452); ctx.lineTo(1089, 452); ctx.lineTo(1092, 476); ctx.lineTo(1074, 476); ctx.closePath(); ctx.fill();
  label(ctx, 'IRON KEY', 1083, 502, { size: 11, color: '#e8e2cf', weight: 'bold' });
  lockLamp(ctx, 1083, 410, state.locks.key, now, state.unlockFlashAt);
  // wheel handle, left of the keyhole plate
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 7;
  ctx.beginPath(); ctx.arc(1018, 457, 22, 0, Math.PI * 2); ctx.stroke();
  ctx.lineWidth = 5;
  for (let i = 0; i < 3; i++) {
    const a = (i * Math.PI * 2) / 3 + 0.5;
    ctx.beginPath(); ctx.moveTo(1018, 457); ctx.lineTo(1018 + Math.cos(a) * 22, 457 + Math.sin(a) * 22); ctx.stroke();
  }
}

function drawDesk(ctx, state, now) {
  // rug first (under desk legs, over floor)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(470, 540); ctx.lineTo(846, 540); ctx.lineTo(900, 614); ctx.lineTo(416, 614);
  ctx.closePath();
  const rug = ctx.createLinearGradient(0, 540, 0, 614);
  rug.addColorStop(0, '#6e3348'); rug.addColorStop(1, '#4c2233');
  ctx.fillStyle = rug; ctx.fill();
  ctx.clip();
  ctx.strokeStyle = 'rgba(233,196,106,0.55)'; ctx.lineWidth = 3;
  ctx.strokeRect(452, 548, 412, 58);
  ctx.strokeStyle = 'rgba(233,196,106,0.3)';
  for (let i = 0; i < 7; i++) {
    ctx.beginPath();
    ctx.moveTo(500 + i * 56, 578); ctx.lineTo(528 + i * 56, 556); ctx.lineTo(556 + i * 56, 578); ctx.lineTo(528 + i * 56, 600);
    ctx.closePath(); ctx.stroke();
  }
  ctx.restore();
  if (state.rugLifted) {
    ctx.fillStyle = '#3a2a1c';
    ctx.beginPath(); ctx.moveTo(416, 614); ctx.lineTo(528, 614); ctx.lineTo(470, 556); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a4a5e';
    ctx.beginPath(); ctx.moveTo(470, 556); ctx.lineTo(528, 614); ctx.lineTo(566, 580); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 2.4; ctx.stroke();
    if (!has(state, 'brassKey')) drawItemIcon(ctx, 'brassKey', 478, 596, 1.1);
  } else {
    const glint = 0.5 + 0.5 * Math.sin(now / 500);
    star4(ctx, 448, 602, 5 + glint * 3, `rgba(255,233,163,${0.35 + glint * 0.5})`);
  }

  // desk body
  ctx.fillStyle = 'rgba(0,0,0,0.35)'; rr(ctx, 378, 520, 360, 26, 10); ctx.fill();
  ctx.fillStyle = '#4a3626'; rr(ctx, 370, 430, 362, 96, 8); ctx.fill();
  ctx.fillStyle = '#5d4530'; rr(ctx, 362, 420, 378, 20, 7); ctx.fill();
  ctx.fillStyle = '#33241a';
  ctx.fillRect(386, 526, 20, 44); ctx.fillRect(696, 526, 20, 44);
  // drawer front
  const d = { x: 420, y: 452, w: 196, h: 62 };
  ctx.fillStyle = state.drawerOpen ? '#241708' : '#3d2b1c';
  rr(ctx, d.x, d.y, d.w, d.h, 7); ctx.fill();
  ctx.strokeStyle = '#c9a45c'; ctx.lineWidth = 2; rr(ctx, d.x + 6, d.y + 6, d.w - 12, d.h - 12, 5); ctx.stroke();
  if (state.drawerOpen) {
    if (!has(state, 'screwdriver')) drawItemIcon(ctx, 'screwdriver', d.x + 52, d.y + 32, 1);
    if (!has(state, 'note')) drawItemIcon(ctx, 'note', d.x + 128, d.y + 32, 0.95);
    label(ctx, 'drawer — open', d.x + d.w / 2, d.y + d.h + 15, { size: 12.5, color: '#9aa6cc' });
  } else {
    ctx.strokeStyle = '#e9c46a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 26, 13, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
    ctx.fillStyle = '#e9c46a';
    ctx.beginPath(); ctx.arc(d.x + d.w / 2, d.y + 42, 5, 0, Math.PI * 2); ctx.fill();
    label(ctx, 'locked drawer', d.x + d.w / 2, d.y + d.h + 15, { size: 12.5, color: '#9aa6cc' });
  }
  // papers, ink, quill on the desktop
  ctx.save();
  ctx.translate(520, 414); ctx.rotate(-0.06);
  ctx.fillStyle = '#efe3c2'; rr(ctx, -52, -14, 104, 30, 3); ctx.fill();
  ctx.strokeStyle = '#7a6a45'; ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-42, -6 + i * 8); ctx.lineTo(30 - i * 12, -6 + i * 8); ctx.stroke(); }
  ctx.restore();
  ctx.fillStyle = '#1b213e'; rr(ctx, 596, 398, 20, 22, 4); ctx.fill();
  ctx.strokeStyle = '#e8e2cf'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(604, 400); ctx.quadraticCurveTo(622, 378, 640, 376); ctx.stroke();

  // globe
  const gx = 389, gy = 392, spin = state.globeSpin;
  ctx.strokeStyle = '#8a6a34'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(gx, gy + 26); ctx.lineTo(gx, gy + 44); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(gx - 20, gy + 46); ctx.lineTo(gx + 20, gy + 46); ctx.stroke();
  const globe = ctx.createRadialGradient(gx - 10, gy - 12, 6, gx, gy, 34);
  globe.addColorStop(0, '#7fa6c9'); globe.addColorStop(1, '#2e4a6e');
  ctx.fillStyle = globe; ctx.beginPath(); ctx.arc(gx, gy, 31, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#7d9b6a';
  for (let i = 0; i < 4; i++) {
    const a = spin + i * 1.7;
    const ex = gx + Math.sin(a) * 20;
    if (Math.cos(a) > -0.25) {
      ctx.beginPath(); ctx.ellipse(ex, gy - 8 + (i % 3) * 11, 9, 6, a, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.strokeStyle = 'rgba(201,164,92,0.8)'; ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.ellipse(gx, gy, 34, 12, -0.42, 0, Math.PI * 2); ctx.stroke();

  // lamp with a warm pool of light
  const lx = 685;
  if (state.lampOn) {
    const glow = ctx.createRadialGradient(lx, 392, 10, lx, 392, 240);
    glow.addColorStop(0, 'rgba(255,214,140,0.34)'); glow.addColorStop(1, 'rgba(255,214,140,0)');
    ctx.fillStyle = glow; ctx.beginPath(); ctx.arc(lx, 392, 240, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#2c1e12'; ctx.lineWidth = 6; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(lx, 420); ctx.lineTo(lx, 384); ctx.stroke();
  ctx.fillStyle = state.lampOn ? '#f2b95e' : '#6e5636';
  ctx.beginPath();
  ctx.moveTo(lx - 30, 388); ctx.lineTo(lx - 16, 356); ctx.lineTo(lx + 16, 356); ctx.lineTo(lx + 30, 388);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = state.lampOn ? '#ffe9a3' : '#4a3a22';
  ctx.beginPath(); ctx.ellipse(lx, 388, 30, 6, 0, 0, Math.PI * 2); ctx.fill();

  // fern
  const px = 367, py = 560;
  ctx.fillStyle = '#8a4a3a';
  ctx.beginPath(); ctx.moveTo(px - 26, py); ctx.lineTo(px + 26, py); ctx.lineTo(px + 19, py + 40); ctx.lineTo(px - 19, py + 40); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a65a46'; rr(ctx, px - 29, py - 10, 58, 13, 4); ctx.fill();
  ctx.strokeStyle = '#4c7a52'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) {
    const a = -Math.PI / 2 + (i - 4) * 0.34;
    const len = 52 + ((i * 29) % 26);
    ctx.beginPath();
    ctx.moveTo(px, py - 8);
    ctx.quadraticCurveTo(px + Math.cos(a) * len * 0.6, py - 8 + Math.sin(a) * len * 0.8,
      px + Math.cos(a) * len, py - 8 + Math.sin(a) * len + 18);
    ctx.stroke();
  }
}

export function drawRoom(ctx, state, now) {
  ctx.save();
  const shakeAge = now - state.shakeAt;
  if (shakeAge < 320) ctx.translate(Math.sin(shakeAge / 22) * 5 * (1 - shakeAge / 320), 0);
  drawWallsAndFloor(ctx, state, now);
  drawBookshelf(ctx, state);
  drawPainting(ctx, state, now);
  drawClockAndWindow(ctx, state, now);
  drawVent(ctx, state);
  drawDoor(ctx, state, now);
  drawDesk(ctx, state, now);
  // hover ring
  if (state.hover && !state.panel && !state.escaped) {
    const spot = HOTSPOTS.find((s) => s.id === state.hover);
    if (spot) {
      ctx.strokeStyle = 'rgba(255,233,163,0.9)';
      ctx.lineWidth = 2.6;
      ctx.setLineDash([8, 6]);
      rr(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12);
      ctx.stroke();
      ctx.setLineDash([]);
    }
  }
  ctx.restore();
}
