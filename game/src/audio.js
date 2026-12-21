// audio.js — every sound is synthesized with WebAudio: no files, no network.
// A soft room tone under small, weighty clicks, turns and unlock chimes.

let ctx = null;
let master = null;
let roomTone = null;

export function ensureAudio(state) {
  if (ctx || !state.soundOn) return;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  startRoomTone();
}

function startRoomTone() {
  // Two detuned low sines through a slow swell: a vault breathing.
  const gain = ctx.createGain();
  gain.gain.value = 0.016;
  const lfo = ctx.createOscillator();
  lfo.frequency.value = 0.07;
  const lfoGain = ctx.createGain();
  lfoGain.gain.value = 0.008;
  lfo.connect(lfoGain).connect(gain.gain);
  for (const freq of [55, 82.4]) {
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.value = freq;
    osc.connect(gain);
    osc.start();
  }
  gain.connect(master);
  lfo.start();
  roomTone = gain;
}

function tone({ freq = 440, end = null, type = 'sine', dur = 0.15, vol = 0.2, delay = 0 }) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t0);
  if (end) osc.frequency.exponentialRampToValueAtTime(Math.max(30, end), t0 + dur);
  gain.gain.setValueAtTime(0, t0);
  gain.gain.linearRampToValueAtTime(vol, t0 + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  osc.connect(gain).connect(master);
  osc.start(t0);
  osc.stop(t0 + dur + 0.05);
}

function noiseBurst({ dur = 0.08, vol = 0.12, freq = 1800, delay = 0 }) {
  if (!ctx) return;
  const t0 = ctx.currentTime + delay;
  const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
  const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < len; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = freq;
  const gain = ctx.createGain();
  gain.gain.value = vol;
  src.connect(filter).connect(gain).connect(master);
  src.start(t0);
}

export const sfx = {
  click() { tone({ freq: 660, end: 420, type: 'triangle', dur: 0.07, vol: 0.10 }); },
  pickup() { tone({ freq: 880, dur: 0.12, vol: 0.14 }); tone({ freq: 1318, dur: 0.16, vol: 0.12, delay: 0.07 }); },
  page() { noiseBurst({ dur: 0.16, vol: 0.07, freq: 2600 }); },
  wood() { tone({ freq: 140, end: 80, type: 'triangle', dur: 0.18, vol: 0.22 }); noiseBurst({ dur: 0.1, vol: 0.05, freq: 700 }); },
  keyTurn() { noiseBurst({ dur: 0.05, vol: 0.14, freq: 3200 }); tone({ freq: 1180, dur: 0.06, vol: 0.08, delay: 0.05 }); noiseBurst({ dur: 0.06, vol: 0.16, freq: 2400, delay: 0.12 }); },
  screw() { for (let i = 0; i < 4; i++) noiseBurst({ dur: 0.04, vol: 0.08, freq: 3600 - i * 300, delay: i * 0.09 }); },
  dialTurn() { tone({ freq: 320, end: 210, type: 'square', dur: 0.09, vol: 0.05 }); noiseBurst({ dur: 0.05, vol: 0.08, freq: 1500 }); },
  beep(n = 0) { tone({ freq: 740 + n * 60, type: 'square', dur: 0.09, vol: 0.06 }); },
  denied() { tone({ freq: 196, type: 'square', dur: 0.16, vol: 0.09 }); tone({ freq: 185, type: 'square', dur: 0.22, vol: 0.09, delay: 0.14 }); },
  unlock() {
    tone({ freq: 523, dur: 0.22, vol: 0.16 });
    tone({ freq: 784, dur: 0.26, vol: 0.16, delay: 0.1 });
    tone({ freq: 1046, dur: 0.4, vol: 0.15, delay: 0.2 });
    noiseBurst({ dur: 0.08, vol: 0.12, freq: 2800, delay: 0.02 });
  },
  escape() {
    [392, 523, 659, 784, 1046].forEach((f, i) => tone({ freq: f, dur: 0.5, vol: 0.15, delay: i * 0.13 }));
    noiseBurst({ dur: 0.5, vol: 0.05, freq: 900, delay: 0.1 });
  },
};

export function setSound(state, on) {
  state.soundOn = on;
  if (master) master.gain.value = on ? 0.5 : 0;
  if (on) ensureAudio(state);
}
