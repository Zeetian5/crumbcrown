// random.js — seeded randomness for Crumbcrown.
// Every run, map, shuffle and enemy choice draws from one seeded stream,
// so a seed string fully determines a run and screenshots can be staged
// by replaying the same decisions.

export function hashSeed(text) {
  let h = 2166136261 >>> 0;
  const s = String(text);
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export class Rng {
  constructor(seed) {
    this.state = (typeof seed === 'number' ? seed : hashSeed(seed)) >>> 0;
    if (this.state === 0) this.state = 0x9e3779b9;
  }

  // mulberry32 core step, returns a float in [0, 1).
  next() {
    this.state = (this.state + 0x6d2b79f5) >>> 0;
    let t = this.state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }

  int(lo, hi) {
    // Inclusive on both ends.
    return lo + Math.floor(this.next() * (hi - lo + 1));
  }

  chance(p) {
    return this.next() < p;
  }

  pick(list) {
    return list[Math.floor(this.next() * list.length)];
  }

  shuffle(list) {
    const out = list.slice();
    for (let i = out.length - 1; i > 0; i--) {
      const j = Math.floor(this.next() * (i + 1));
      const tmp = out[i];
      out[i] = out[j];
      out[j] = tmp;
    }
    return out;
  }

  // Weighted pick over [{weight, ...}] entries.
  weighted(entries) {
    let total = 0;
    for (const e of entries) total += e.weight;
    let roll = this.next() * total;
    for (const e of entries) {
      roll -= e.weight;
      if (roll <= 0) return e;
    }
    return entries[entries.length - 1];
  }

  // A child stream that does not disturb this one (map gen, shop stock).
  fork(label) {
    return new Rng((this.state ^ hashSeed(label)) >>> 0);
  }
}

export function dailySeed(date) {
  const d = date || new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `crumb-${y}-${m}-${day}`;
}

export function randomSeed(rng) {
  const words = ['jam', 'crumb', 'whisk', 'tart', 'sugar', 'oven', 'plum', 'mint',
    'honey', 'cocoa', 'berry', 'flour', 'spice', 'glaze', 'crust', 'scone'];
  const r = rng || new Rng((Date.now() % 2147483647) >>> 0);
  return `${r.pick(words)}-${r.pick(words)}-${r.int(10, 99)}`;
}
