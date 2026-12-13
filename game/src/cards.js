// cards.js — the Crumbcrown card library.
// Cards are data: an effect descriptor the combat engine interprets.
// Card text is generated from the descriptor, so numbers on the card
// always match what the engine does, upgraded or not.

export const STATUS_INFO = {
  caramel: { name: 'Caramelized', short: 'CARAMEL', color: '#c46a1b', text: 'Takes 50% more attack damage.' },
  soggy: { name: 'Soggy', short: 'SOGGY', color: '#5b7f95', text: 'Deals 25% less attack damage.' },
  mold: { name: 'Mold', short: 'MOLD', color: '#4d7c3a', text: 'Loses that much HP each turn, then fades by 1.' },
  whisked: { name: 'Whisked', short: 'WHISK', color: '#b03a5b', text: 'Attacks deal that much more damage.' },
  piped: { name: 'Piped', short: 'PIPED', color: '#2e7f86', text: 'Block cards grant that much more Block.' },
  proofing: { name: 'Proofing', short: 'PROOF', color: '#7a5aa0', text: 'Heals that much HP each turn.' },
  shards: { name: 'Sugar Shards', short: 'SHARDS', color: '#a03d63', text: 'Attackers take that much damage back.' },
};

export const RARITY_COLORS = {
  starter: '#8a6d4f',
  common: '#7d8a99',
  uncommon: '#2e8f86',
  rare: '#d99a26',
};

export const TYPE_COLORS = {
  attack: '#c2433f',
  skill: '#2e7f86',
  power: '#7a5aa0',
};

// fx fields the engine understands:
//   dmg, hits, block, draw, sugar, heal, gold, stripBlock, doubleBlock,
//   blockAsDmg, dmgPerHand, apply {status: n} to target, applyAll,
//   self {status: n}, power (string flag), exhaust, retain, vanish.
export const CARDS = [
  // ---- starter -------------------------------------------------------
  { id: 'whisk-slash', name: 'Whisk Slash', cost: 1, type: 'attack', rarity: 'starter', target: 'enemy', icon: 'whisk', fx: { dmg: 6 } },
  { id: 'tart-shield', name: 'Tart Shield', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'shield', fx: { block: 5 } },
  { id: 'piping-flourish', name: 'Piping Flourish', cost: 1, type: 'skill', rarity: 'starter', target: 'self', icon: 'piping', fx: { block: 4, draw: 1 } },

  // ---- common --------------------------------------------------------
  { id: 'rolling-pin', name: 'Rolling Pin', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'pin', fx: { dmg: 8 } },
  { id: 'jam-toss', name: 'Jam Toss', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'jam', fx: { dmg: 5, apply: { caramel: 1 } } },
  { id: 'butter-guard', name: 'Butter Guard', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'butter', fx: { block: 8 } },
  { id: 'cinnamon-jab', name: 'Cinnamon Jab', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'spice', fx: { dmg: 4 } },
  { id: 'frosting-wall', name: 'Frosting Wall', cost: 2, type: 'skill', rarity: 'common', target: 'self', icon: 'wall', fx: { block: 13 } },
  { id: 'berry-barrage', name: 'Berry Barrage', cost: 1, type: 'attack', rarity: 'common', target: 'enemy', icon: 'berry', fx: { dmg: 3, hits: 3 } },
  { id: 'soggy-sponge', name: 'Soggy Sponge', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'sponge', fx: { apply: { soggy: 2 } } },
  { id: 'honey-drizzle', name: 'Honey Drizzle', cost: 1, type: 'skill', rarity: 'common', target: 'self', icon: 'honey', fx: { block: 4, heal: 4 } },
  { id: 'flour-bomb', name: 'Flour Bomb', cost: 1, type: 'attack', rarity: 'common', target: 'all', icon: 'flour', fx: { dmg: 4 } },
  { id: 'milk-splash', name: 'Milk Splash', cost: 1, type: 'skill', rarity: 'common', target: 'enemy', icon: 'milk', fx: { block: 5, apply: { soggy: 1 } } },
  { id: 'crumb-toss', name: 'Crumb Toss', cost: 0, type: 'attack', rarity: 'common', target: 'enemy', icon: 'crumb', fx: { dmg: 2, draw: 1, exhaust: true } },
  { id: 'quick-taste', name: 'Quick Taste', cost: 0, type: 'skill', rarity: 'common', target: 'self', icon: 'spoon', fx: { draw: 1, block: 2 } },

  // ---- uncommon ------------------------------------------------------
  { id: 'caramel-crack', name: 'Caramel Crack', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'crack', fx: { dmg: 14, apply: { caramel: 2 } } },
  { id: 'meringue-dome', name: 'Meringue Dome', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'dome', fx: { block: 11, self: { piped: 1 } } },
  { id: 'whisk-frenzy', name: 'Whisk Frenzy', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'whisk', fx: { dmg: 5, hits: 2, draw: 1 } },
  { id: 'moldy-surprise', name: 'Moldy Surprise', cost: 1, type: 'skill', rarity: 'uncommon', target: 'enemy', icon: 'mold', fx: { apply: { mold: 6 } } },
  { id: 'sugar-surge', name: 'Sugar Surge', cost: 0, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'bolt', fx: { sugar: 2, exhaust: true } },
  { id: 'second-helping', name: 'Second Helping', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'plate', fx: { draw: 2 } },
  { id: 'brittle-shards', name: 'Brittle Shards', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'shards', fx: { block: 5, self: { shards: 3 } } },
  { id: 'tempered-blade', name: 'Tempered Blade', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'blade', fx: { self: { whisked: 2 } } },
  { id: 'piping-mastery', name: 'Piping Mastery', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'piping', fx: { self: { piped: 2 } } },
  { id: 'proofing-dough', name: 'Proofing Dough', cost: 1, type: 'power', rarity: 'uncommon', target: 'self', icon: 'dough', fx: { self: { proofing: 2 } } },
  { id: 'jam-cannon', name: 'Jam Cannon', cost: 2, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'cannon', fx: { dmg: 18 } },
  { id: 'layer-cake', name: 'Layer Cake', cost: 2, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'cake', fx: { block: 8, draw: 1, heal: 2 } },
  { id: 'spice-cloud', name: 'Spice Cloud', cost: 1, type: 'skill', rarity: 'uncommon', target: 'all', icon: 'spice', fx: { applyAll: { soggy: 1, caramel: 1 } } },
  { id: 'plate-spin', name: 'Plate Spin', cost: 1, type: 'attack', rarity: 'uncommon', target: 'enemy', icon: 'plate', fx: { blockAsDmg: true } },
  { id: 'golden-crumb', name: 'Golden Crumb', cost: 1, type: 'skill', rarity: 'uncommon', target: 'self', icon: 'crumb', fx: { gold: 12, draw: 1, exhaust: true } },

  // ---- rare ----------------------------------------------------------
  { id: 'gateau-slam', name: 'Gâteau Slam', cost: 3, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'cake', fx: { dmg: 26, apply: { caramel: 2 } } },
  { id: 'royal-icing', name: 'Royal Icing', cost: 2, type: 'skill', rarity: 'rare', target: 'self', icon: 'dome', fx: { block: 16, draw: 1, self: { piped: 1 } } },
  { id: 'souffle-rise', name: 'Soufflé Rise', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'dough', fx: { power: 'sugarPerTurn' } },
  { id: 'golden-whisk', name: 'Golden Whisk', cost: 2, type: 'power', rarity: 'rare', target: 'self', icon: 'whisk', fx: { self: { whisked: 3, piped: 1 } } },
  { id: 'feast-of-saints', name: 'Feast of Saints', cost: 3, type: 'skill', rarity: 'rare', target: 'self', icon: 'plate', fx: { heal: 12, draw: 3, exhaust: true } },
  { id: 'mirror-glaze', name: 'Mirror Glaze', cost: 1, type: 'skill', rarity: 'rare', target: 'self', icon: 'mirror', fx: { doubleBlock: true } },
  { id: 'cakequake', name: 'Cakequake', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'cake', fx: { dmg: 10, applyAll: { soggy: 1 } } },
  { id: 'sugar-nova', name: 'Sugar Nova', cost: 2, type: 'attack', rarity: 'rare', target: 'all', icon: 'bolt', fx: { dmg: 7, applyAll: { caramel: 1 } } },
  { id: 'chefs-kiss', name: "Chef's Kiss", cost: 0, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'spoon', fx: { dmg: 6, draw: 1, sugar: 1, exhaust: true } },
  { id: 'wedding-tier', name: 'Wedding Tier', cost: 3, type: 'skill', rarity: 'rare', target: 'self', icon: 'cake', fx: { block: 20, heal: 6 } },
  { id: 'espresso-shot', name: 'Espresso Shot', cost: 0, type: 'skill', rarity: 'rare', target: 'self', icon: 'cup', fx: { sugar: 1, draw: 1, exhaust: true } },
  { id: 'pantry-raid', name: 'Pantry Raid', cost: 1, type: 'attack', rarity: 'rare', target: 'enemy', icon: 'jam', fx: { dmgPerHand: 3 } },
];

const BY_ID = new Map(CARDS.map((c) => [c.id, c]));
let nextUid = 1;

export function cardDef(id) {
  return BY_ID.get(id);
}

export function makeCard(id, upgraded) {
  return { uid: nextUid++, id, up: !!upgraded };
}

// The effective definition of a card instance: base numbers with the
// upgrade transform applied (+3 damage, +3 Block, +1 status, +3 heal).
export function effectiveDef(inst) {
  const base = BY_ID.get(inst.id);
  if (!inst.up) return base;
  const fx = { ...base.fx };
  if (fx.dmg) fx.dmg += fx.hits && fx.hits > 1 ? 2 : 3;
  if (fx.block) fx.block += 3;
  if (fx.heal) fx.heal += 3;
  if (fx.gold) fx.gold += 6;
  if (fx.dmgPerHand) fx.dmgPerHand += 1;
  if (fx.apply) fx.apply = bumpStatuses(fx.apply);
  if (fx.applyAll) fx.applyAll = bumpStatuses(fx.applyAll);
  if (fx.self) fx.self = bumpStatuses(fx.self);
  return { ...base, name: `${base.name}+`, fx };
}

function bumpStatuses(map) {
  const out = {};
  for (const [k, v] of Object.entries(map)) out[k] = v + 1;
  return out;
}

export function starterDeck() {
  const ids = [
    'whisk-slash', 'whisk-slash', 'whisk-slash', 'whisk-slash', 'whisk-slash',
    'tart-shield', 'tart-shield', 'tart-shield', 'tart-shield',
    'piping-flourish',
  ];
  return ids.map((id) => makeCard(id));
}

const RARITY_WEIGHTS = [
  { rarity: 'common', weight: 62 },
  { rarity: 'uncommon', weight: 30 },
  { rarity: 'rare', weight: 8 },
];

// Three distinct reward choices; elites and late tiers roll richer.
export function rollRewardCards(rng, luck) {
  const bonus = luck || 0;
  const chosen = [];
  const seen = new Set();
  let guard = 0;
  while (chosen.length < 3 && guard++ < 200) {
    const weights = RARITY_WEIGHTS.map((w) => ({
      rarity: w.rarity,
      weight: w.rarity === 'common' ? Math.max(20, w.weight - bonus * 4) : w.weight + bonus * 3,
    }));
    const rarity = rng.weighted(weights).rarity;
    const pool = CARDS.filter((c) => c.rarity === rarity && !seen.has(c.id));
    if (!pool.length) continue;
    const def = rng.pick(pool);
    seen.add(def.id);
    chosen.push(makeCard(def.id, rng.chance(0.12 + bonus * 0.05)));
  }
  return chosen;
}

export function shopCardPrice(inst, rng) {
  const def = effectiveDef(inst);
  const base = { common: 45, uncommon: 75, rare: 150, starter: 30 }[def.rarity];
  return Math.round(base * (0.9 + rng.next() * 0.25)) + (inst.up ? 25 : 0);
}

// Human-readable card text, generated from the effect descriptor.
export function describeCard(inst) {
  const def = effectiveDef(inst);
  const fx = def.fx;
  const lines = [];
  if (fx.dmg) {
    const hits = fx.hits && fx.hits > 1 ? ` ×${fx.hits}` : '';
    const who = def.target === 'all' ? ' to ALL enemies' : '';
    lines.push(`Deal ${fx.dmg}${hits} damage${who}.`);
  }
  if (fx.blockAsDmg) lines.push('Deal damage equal to your Block.');
  if (fx.dmgPerHand) lines.push(`Deal ${fx.dmgPerHand} damage for each card in your hand.`);
  if (fx.block) lines.push(`Gain ${fx.block} Block.`);
  if (fx.doubleBlock) lines.push('Double your Block.');
  if (fx.apply) {
    for (const [s, n] of Object.entries(fx.apply)) {
      lines.push(`Apply ${n} ${STATUS_INFO[s].name}.`);
    }
  }
  if (fx.applyAll) {
    for (const [s, n] of Object.entries(fx.applyAll)) {
      lines.push(`Apply ${n} ${STATUS_INFO[s].name} to ALL enemies.`);
    }
  }
  if (fx.self) {
    for (const [s, n] of Object.entries(fx.self)) {
      lines.push(`Gain ${n} ${STATUS_INFO[s].name}.`);
    }
  }
  if (fx.power === 'sugarPerTurn') lines.push('Gain 1 Sugar at the start of each turn.');
  if (fx.draw) lines.push(`Draw ${fx.draw} card${fx.draw > 1 ? 's' : ''}.`);
  if (fx.sugar) lines.push(`Gain ${fx.sugar} Sugar.`);
  if (fx.heal) lines.push(`Heal ${fx.heal} HP.`);
  if (fx.gold) lines.push(`Gain ${fx.gold} gold.`);
  if (fx.exhaust) lines.push('Exhaust.');
  return lines.join(' ');
}
