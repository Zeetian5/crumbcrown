// audio.js — synthesized sound: WebAudio blips for cards, hits, coins
// and a gentle music-box loop. No audio files, no network. Everything
// no-ops when WebAudio is unavailable (headless screenshot renders).

let ctx = null;
let master = null;
let muted = false;
let musicTimer = null;
let musicStep = 0;

export function setMuted(value) {
  muted = value;
  if (master) master.gain.value = muted ? 0 : 0.5;
}

export function isMuted() {
  return muted;
}

function ensureContext() {
  if (ctx) return ctx;
  if (typeof window === 'undefined') return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain();
  master.gain.value = muted ? 0 : 0.5;
  master.connect(ctx.destination);
  return ctx;
}

function tone(freq, dur, type, vol, slideTo, delay) {
  const ac = ensureContext();
  if (!ac) return;
  if (ac.state === 'suspended') ac.resume();
  const start = ac.currentTime + (delay || 0);
  const osc = ac.createOscillator();
  const gain = ac.createGain();
  osc.type = type || 'sine';
  osc.frequency.setValueAtTime(freq, start);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), start + dur);
  gain.gain.setValueAtTime(vol || 0.18, start);
  gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
  osc.connect(gain);
  gain.connect(master);
  osc.start(start);
  osc.stop(start + dur + 0.02);
}

export function sfx(name) {
  switch (name) {
    case 'click': tone(660, 0.07, 'triangle', 0.12); break;
    case 'card': tone(420, 0.14, 'triangle', 0.14, 760); break;
    case 'attack': tone(220, 0.16, 'sawtooth', 0.12, 90); break;
    case 'block': tone(320, 0.12, 'square', 0.08, 240); break;
    case 'hit': tone(140, 0.2, 'sawtooth', 0.16, 60); break;
    case 'heal': tone(523, 0.22, 'sine', 0.14); tone(784, 0.3, 'sine', 0.12, null, 0.09); break;
    case 'coin': tone(988, 0.1, 'square', 0.07); tone(1319, 0.18, 'square', 0.07, null, 0.07); break;
    case 'relic': [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.24, 'triangle', 0.13, null, i * 0.09)); break;
    case 'victory': [392, 523, 659, 784, 1047].forEach((f, i) => tone(f, 0.34, 'triangle', 0.15, null, i * 0.12)); break;
    case 'defeat': [392, 330, 262, 196].forEach((f, i) => tone(f, 0.4, 'triangle', 0.14, null, i * 0.16)); break;
    case 'turn': tone(494, 0.1, 'triangle', 0.1, 587); break;
    case 'select': tone(880, 0.06, 'sine', 0.09); break;
    default: break;
  }
}

// Music-box waltz in C major, one note every 420ms with a soft bass.
const MELODY = [523, 659, 784, 659, 587, 698, 880, 698, 523, 659, 784, 1047, 988, 880, 784, 659];
const BASS = [131, 98, 110, 98];

export function startMusic() {
  if (musicTimer || typeof window === 'undefined') return;
  musicTimer = setInterval(() => {
    if (muted || !ctx) return;
    const note = MELODY[musicStep % MELODY.length];
    tone(note, 0.5, 'sine', 0.055);
    if (musicStep % 4 === 0) tone(BASS[(musicStep / 4) % BASS.length], 1.1, 'triangle', 0.05);
    musicStep++;
  }, 420);
}
