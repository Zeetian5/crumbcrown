// run.js — run structure: the 15-tier map, relics, events, shop stock,
// badges, and the persistent state that carries between rooms.

import { makeCard, rollRewardCards, shopCardPrice } from './cards.js';
import { starterDeck } from './cards.js';

export const MAX_FLOOR = 15;

export const RELICS = [
  { id: 'copper-whisk', name: 'Copper Whisk', icon: 'whisk', text: 'Start each combat with 1 Whisked.' },
  { id: 'sugar-cube', name: 'Sugar Cube', icon: 'cube', text: 'Gain 1 extra Sugar on turn 1.' },
  { id: 'iron-tart-tin', name: 'Iron Tart Tin', icon: 'shield', text: 'Start each combat with 6 Block.' },
  { id: 'spice-rack', name: 'Spice Rack', icon: 'spice', text: 'Enemies start Caramelized 1.' },
  { id: 'jam-jar', name: 'Jam Jar', icon: 'jam', text: 'Heal 3 HP after each victory.' },
  { id: 'golden-spoon', name: 'Golden Spoon', icon: 'spoon', text: 'Earn 30% more gold.' },
  { id: 'recipe-book', name: 'Recipe Book', icon: 'book', text: 'Draw 1 extra card on turn 1.' },
  { id: 'oven-mitt', name: 'Oven Mitt', icon: 'mitt', text: 'Take 1 less damage from each hit.' },
  { id: 'crumb-compass', name: 'Crumb Compass', icon: 'compass', text: 'Shop prices are 25% lower.' },
  { id: 'honeycomb', name: 'Honeycomb', icon: 'honey', text: 'Heal 1 HP at the start of each turn.' },
  { id: 'pepper-mill', name: 'Pepper Mill', icon: 'pepper', text: 'Start each combat with 2 Sugar Shards.' },
  { id: 'vanilla-pod', name: 'Vanilla Pod', icon: 'pod', text: '+12 Max HP. Heal 12 now.' },
  { id: 'marble-rolling-pin', name: 'Marble Rolling Pin', icon: 'pin', text: 'Your first Attack each combat deals +6.' },
  { id: 'brass-scale', name: 'Brass Scale', icon: 'scale', text: 'Gain 6 gold at the start of each combat.' },
];

const RELIC_BY_ID = new Map(RELICS.map((r) => [r.id, r]));
export function relicDef(id) { return RELIC_BY_ID.get(id); }

export const BADGES = [
  { id: 'first-blood', name: 'First Taste', text: 'Win a combat', icon: 'sword' },
  { id: 'untouchable', name: 'Spotless Apron', text: 'Win taking no damage', icon: 'shield' },
  { id: 'elite-slayer', name: 'Elite Slayer', text: 'Beat an elite', icon: 'crown' },
  { id: 'hoarder', name: 'Golden Hoard', text: 'Hold 150 gold', icon: 'coin' },
  { id: 'full-pantry', name: 'Full Pantry', text: 'Own 5 relics', icon: 'jam' },
  { id: 'climber', name: 'Tier Climber', text: 'Reach tier 10', icon: 'arrow-up' },
];

export const NODE_INFO = {
  combat: { name: 'Combat', icon: 'sword', color: '#c2433f' },
  elite: { name: 'Elite', icon: 'crown', color: '#a03d63' },
  rest: { name: 'Tea Rest', icon: 'cup', color: '#2e8f86' },
  shop: { name: 'Market Stall', icon: 'coin', color: '#d99a26' },
  event: { name: 'Curious Door', icon: 'door', color: '#7a5aa0' },
  treasure: { name: 'Relic Cache', icon: 'chest', color: '#b8860b' },
  boss: { name: 'The Unrisen Soufflé', icon: 'crown', color: '#7c2422' },
};

// Branching map: 15 floors, 3-5 rooms per floor, edges to the next floor.
// Floor 1 is always combat, floor 7 a relic cache, floor 14 a tea rest,
// floor 15 the boss. Coordinates are normalized; renderers scale them.
export function generateMap(rng) {
  const floors = [];
  let uid = 1;
  for (let floor = 1; floor <= MAX_FLOOR; floor++) {
    let count;
    if (floor === 1 || floor === 15) count = 1;
    else if (floor === 7 || floor === 14) count = 2;
    else count = rng.int(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type;
      if (floor === 1) type = 'combat';
      else if (floor === 15) type = 'boss';
      else if (floor === 7) type = 'treasure';
      else if (floor === 14) type = 'rest';
      else {
        type = rng.weighted([
          { type: 'combat', weight: 52 },
          { type: 'elite', weight: floor >= 4 ? 13 : 0 },
          { type: 'event', weight: 16 },
          { type: 'rest', weight: 10 },
          { type: 'shop', weight: 9 },
        ]).type;
      }
      nodes.push({
        id: uid++,
        floor,
        col: i,
        cols: count,
        // Slight jitter so the road looks hand-drawn, not gridded.
        x: count === 1 ? 0.5 : 0.12 + (0.76 * i) / (count - 1) + (rng.next() - 0.5) * 0.05,
        y: (floor - 1) / (MAX_FLOOR - 1),
        type,
        edges: [],
        visited: false,
      });
    }
    floors.push(nodes);
  }
  // Connect each node to 1-2 nodes on the next floor, then guarantee
  // every next-floor node has at least one incoming edge.
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f];
    const next = floors[f + 1];
    for (const node of here) {
      const sorted = next.slice().sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.edges.push(sorted[0].id);
      if (sorted[1] && rng.chance(0.45)) node.edges.push(sorted[1].id);
    }
    for (const target of next) {
      if (!here.some((n) => n.edges.includes(target.id))) {
        const nearest = here.slice().sort((a, b) => Math.abs(a.x - target.x) - Math.abs(b.x - target.x))[0];
        nearest.edges.push(target.id);
      }
    }
    for (const node of here) node.edges = [...new Set(node.edges)];
  }
  const byId = new Map();
  for (const nodes of floors) for (const n of nodes) byId.set(n.id, n);
  return { floors, byId };
}

export function newRun(seed) {
  return {
    seed,
    hp: 72,
    maxHp: 72,
    gold: 60,
    deck: starterDeck(),
    relics: [],
    floor: 0,
    nodeId: null,
    path: [],
    badges: new Set(),
    stats: { combatsWon: 0, elitesWon: 0, cardsPlayed: 0, damageDealt: 0, goldEarned: 0 },
    score: 0,
  };
}

export function hasRelic(run, id) {
  return run.relics.includes(id);
}

export function gainRelic(run, id) {
  if (run.relics.includes(id)) return false;
  run.relics.push(id);
  if (id === 'vanilla-pod') {
    run.maxHp += 12;
    run.hp = Math.min(run.maxHp, run.hp + 12);
  }
  return true;
}

export function rollRelic(rng, run) {
  const pool = RELICS.filter((r) => !run.relics.includes(r.id));
  return pool.length ? rng.pick(pool).id : null;
}

export function goldReward(rng, run, kind) {
  let base = kind === 'elite' ? rng.int(35, 55) : kind === 'boss' ? 120 : rng.int(14, 26);
  if (hasRelic(run, 'golden-spoon')) base = Math.round(base * 1.3);
  return base;
}

// Market stall stock: 4 cards, 2 relics, a heal, a card removal.
export function rollShop(rng, run) {
  const cards = rollRewardCards(rng, 1).concat(rollRewardCards(rng, 0)[0]);
  const discount = hasRelic(run, 'crumb-compass') ? 0.75 : 1;
  const items = cards.map((inst) => ({
    kind: 'card', inst, price: Math.round(shopCardPrice(inst, rng) * discount), sold: false,
  }));
  const relicPool = RELICS.filter((r) => !run.relics.includes(r.id));
  for (let i = 0; i < 2 && relicPool.length; i++) {
    const relic = relicPool.splice(Math.floor(rng.next() * relicPool.length), 1)[0];
    items.push({ kind: 'relic', relicId: relic.id, price: Math.round(rng.int(130, 180) * discount), sold: false });
  }
  items.push({ kind: 'heal', price: Math.round(40 * discount), sold: false });
  items.push({ kind: 'remove', price: Math.round(60 * discount), sold: false });
  return items;
}

export const EVENTS = [
  {
    id: 'tasting-spoon', title: 'The Tasting Spoon',
    text: 'A silver spoon floats above a bubbling pot, offering a taste of something golden and unknown.',
    choices: [
      { label: 'Taste it', detail: 'Heal 10 HP, but gain a Soggy Sponge card', fx: { heal: 10, addCard: 'soggy-sponge' } },
      { label: 'Bottle it', detail: 'Gain 45 gold', fx: { gold: 45 } },
      { label: 'Walk away', detail: 'Nothing happens', fx: {} },
    ],
  },
  {
    id: 'recipe-ghost', title: 'Ghost of the Head Baker',
    text: 'A flour-dusted ghost recites a recipe backwards. Listening closely might teach you something.',
    choices: [
      { label: 'Listen', detail: 'Upgrade a random card', fx: { upgradeRandom: true } },
      { label: 'Ask for secrets', detail: 'Gain a random relic, lose 6 HP', fx: { relic: true, hp: -6 } },
      { label: 'Bow and leave', detail: 'Heal 5 HP', fx: { heal: 5 } },
    ],
  },
  {
    id: 'sugar-statue', title: 'Statue of the Sugar Saint',
    text: 'A saint carved from spun sugar holds out a bowl. Pilgrims leave coins; the bold take them.',
    choices: [
      { label: 'Leave an offering', detail: 'Pay 30 gold, heal 14 HP', fx: { gold: -30, heal: 14 } },
      { label: 'Rob the bowl', detail: 'Gain 70 gold, take 8 damage', fx: { gold: 70, hp: -8 } },
      { label: 'Pray', detail: 'Gain a random uncommon card', fx: { cardRarity: 'uncommon' } },
    ],
  },
  {
    id: 'mystery-oven', title: 'The Mystery Oven',
    text: 'An oven with no fire inside, yet something delicious is baking. The dial points to "surprise".',
    choices: [
      { label: 'Open it', detail: 'Gain a random rare card, take 5 damage', fx: { cardRarity: 'rare', hp: -5 } },
      { label: 'Turn the dial', detail: 'Upgrade 2 random cards', fx: { upgradeRandom: 2 } },
      { label: 'Leave it baking', detail: 'Gain 25 gold', fx: { gold: 25 } },
    ],
  },
  {
    id: 'crumb-trail', title: 'A Trail of Crumbs',
    text: 'Crumbs lead behind the spice sacks, where something small and wealthy has been hoarding.',
    choices: [
      { label: 'Follow the trail', detail: 'Gain 55 gold', fx: { gold: 55 } },
      { label: 'Set a trap', detail: 'Gain a relic, lose 8 HP', fx: { relic: true, hp: -8 } },
      { label: 'Sweep it up', detail: 'Remove a card from your deck', fx: { removeCard: true } },
    ],
  },
  {
    id: 'tea-ceremony', title: 'Tea with the Pantry Mouse',
    text: 'A mouse in a waistcoat pours two cups. "One for vigor," it squeaks, "one for wisdom."',
    choices: [
      { label: 'Drink for vigor', detail: 'Heal 16 HP', fx: { heal: 16 } },
      { label: 'Drink for wisdom', detail: 'Upgrade a random card, gain 20 gold', fx: { upgradeRandom: true, gold: 20 } },
    ],
  },
];

export function checkBadges(run, context) {
  const earned = [];
  const grant = (id) => {
    if (!run.badges.has(id)) { run.badges.add(id); earned.push(id); }
  };
  if (run.stats.combatsWon >= 1) grant('first-blood');
  if (context && context.noDamageWin) grant('untouchable');
  if (run.stats.elitesWon >= 1) grant('elite-slayer');
  if (run.gold >= 150) grant('hoarder');
  if (run.relics.length >= 5) grant('full-pantry');
  if (run.floor >= 10) grant('climber');
  return earned;
}

export function runScore(run, won) {
  return run.floor * 100 + run.stats.combatsWon * 40 + run.stats.elitesWon * 150
    + run.relics.length * 60 + run.gold + (won ? 1000 : 0) + Math.max(0, run.hp) * 2;
}

export { makeCard };
