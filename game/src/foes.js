// foes.js — pantry monsters: definitions, intent patterns, encounters.
// Each foe telegraphs its next move; the intent plate on screen is
// exactly the move the engine will resolve at end of turn.

export const FOES = [
  {
    id: 'jam-slime', name: 'Jam Slime', shape: 'blob', hp: [24, 30], band: 0,
    body: '#d94f70', accent: '#8e2440', detail: 'seeds',
    moves: [
      { intent: 'attack', dmg: 6, weight: 5, label: 'Squish' },
      { intent: 'attack', dmg: 3, hits: 2, weight: 3, label: 'Double Squish' },
      { intent: 'buff', self: { whisked: 2 }, weight: 2, label: 'Thicken' },
    ],
  },
  {
    id: 'pickle-imp', name: 'Pickle Imp', shape: 'imp', hp: [20, 26], band: 0,
    body: '#6aa84f', accent: '#3d6b2a', detail: 'bumps',
    moves: [
      { intent: 'attack', dmg: 5, weight: 4, label: 'Brine Jab' },
      { intent: 'debuff', apply: { soggy: 1 }, weight: 3, label: 'Vinegar Splash' },
      { intent: 'attack', dmg: 8, weight: 2, label: 'Spear Lunge' },
    ],
  },
  {
    id: 'mold-mite', name: 'Mold Mite', shape: 'mite', hp: [16, 22], band: 0,
    body: '#7d9b76', accent: '#47603f', detail: 'spots',
    moves: [
      { intent: 'attack', dmg: 4, weight: 4, label: 'Nibble' },
      { intent: 'debuff', apply: { mold: 2 }, weight: 3, label: 'Spore Puff' },
      { intent: 'defend', block: 6, weight: 2, label: 'Crust Over' },
    ],
  },
  {
    id: 'croissant-crab', name: 'Croissant Crab', shape: 'crab', hp: [32, 40], band: 1,
    body: '#d99a4e', accent: '#9c6425', detail: 'layers',
    moves: [
      { intent: 'attack', dmg: 9, weight: 4, label: 'Pincer Snap' },
      { intent: 'defend', block: 10, weight: 3, label: 'Flaky Shell' },
      { intent: 'attack', dmg: 5, hits: 2, weight: 2, label: 'Twin Snip' },
    ],
  },
  {
    id: 'pepper-bat', name: 'Pepper Bat', shape: 'bat', hp: [22, 28], band: 1,
    body: '#c2433f', accent: '#7c2422', detail: 'stem',
    moves: [
      { intent: 'attack', dmg: 4, hits: 2, weight: 4, label: 'Flurry Bites' },
      { intent: 'debuff', apply: { caramel: 1 }, weight: 2, label: 'Chili Dust' },
      { intent: 'attack', dmg: 10, weight: 2, label: 'Dive Bomb' },
    ],
  },
  {
    id: 'onion-ogre', name: 'Onion Ogre', shape: 'ogre', hp: [46, 56], band: 1,
    body: '#c9a7d8', accent: '#7a5aa0', detail: 'rings',
    moves: [
      { intent: 'attack', dmg: 12, weight: 4, label: 'Layer Slam' },
      { intent: 'debuff', apply: { soggy: 2 }, weight: 2, label: 'Tear Gas' },
      { intent: 'buff', self: { whisked: 3 }, weight: 2, label: 'Peel Another Layer' },
    ],
  },
  {
    id: 'jelly-knight', name: 'Jelly Knight', shape: 'knight', hp: [38, 46], band: 1,
    body: '#e2703a', accent: '#9c4416', detail: 'wobble',
    moves: [
      { intent: 'attack', dmg: 10, weight: 4, label: 'Gelatin Lance' },
      { intent: 'defend', block: 12, self: { shards: 2 }, weight: 3, label: 'Set Firm' },
      { intent: 'attack', dmg: 7, apply: { caramel: 1 }, weight: 2, label: 'Sticky Charge' },
    ],
  },
  {
    id: 'cheese-golem', name: 'Cheese Golem', shape: 'golem', hp: [58, 70], band: 2,
    body: '#e8b93e', accent: '#a67c1c', detail: 'holes',
    moves: [
      { intent: 'attack', dmg: 14, weight: 4, label: 'Wedge Smash' },
      { intent: 'defend', block: 16, weight: 3, label: 'Rind Up' },
      { intent: 'attack', dmg: 8, hits: 2, weight: 2, label: 'Grater Grind' },
    ],
  },
  {
    id: 'broth-witch', name: 'Broth Witch', shape: 'witch', hp: [40, 48], band: 2,
    body: '#8a6d4f', accent: '#54402a', detail: 'steam',
    moves: [
      { intent: 'debuff', apply: { mold: 3 }, weight: 3, label: 'Simmer Hex' },
      { intent: 'attack', dmg: 11, weight: 3, label: 'Ladle Lash' },
      { intent: 'buff', self: { whisked: 2, proofing: 2 }, weight: 2, label: 'Taste & Adjust' },
    ],
  },
  {
    id: 'licorice-lancer', name: 'Licorice Lancer', shape: 'lancer', hp: [44, 52], band: 2,
    body: '#3d3350', accent: '#171221', detail: 'twist',
    moves: [
      { intent: 'attack', dmg: 6, hits: 3, weight: 3, label: 'Triple Twist' },
      { intent: 'attack', dmg: 16, weight: 2, label: 'Black Lance' },
      { intent: 'defend', block: 10, weight: 2, label: 'Coil Guard' },
    ],
  },
  {
    id: 'macaron-mimic', name: 'Macaron Mimic', shape: 'mimic', hp: [42, 50], band: 2,
    body: '#e58bb1', accent: '#a04a72', detail: 'filling',
    moves: [
      { intent: 'attack', dmg: 12, weight: 4, label: 'Snap Bite' },
      { intent: 'debuff', apply: { caramel: 2 }, weight: 2, label: 'Almond Glaze' },
      { intent: 'buff', self: { whisked: 2 }, block: 8, weight: 2, label: 'Repipe Itself' },
    ],
  },
  {
    id: 'truffle-troll', name: 'Truffle Troll', shape: 'troll', hp: [66, 80], band: 2,
    body: '#5d4632', accent: '#33241a', detail: 'cocoa',
    moves: [
      { intent: 'attack', dmg: 15, weight: 4, label: 'Cocoa Club' },
      { intent: 'attack', dmg: 9, apply: { soggy: 1 }, weight: 2, label: 'Bitter Slam' },
      { intent: 'buff', self: { whisked: 3 }, weight: 2, label: 'Dust Itself' },
    ],
  },
];

export const ELITES = [
  {
    id: 'madame-meringue', name: 'Madame Meringue', shape: 'meringue', hp: [96, 104], band: 3, elite: true,
    body: '#f2e3d5', accent: '#c98a5a', detail: 'peaks',
    moves: [
      { intent: 'attack', dmg: 13, weight: 4, label: 'Whisk Lash' },
      { intent: 'attack', dmg: 6, hits: 3, weight: 3, label: 'Peak Barrage' },
      { intent: 'buff', self: { whisked: 2 }, block: 12, weight: 2, label: 'Whip Higher' },
      { intent: 'debuff', apply: { soggy: 2 }, weight: 2, label: 'Sugar Crash' },
    ],
  },
  {
    id: 'baron-brine', name: 'Baron von Brine', shape: 'brine', hp: [108, 118], band: 3, elite: true,
    body: '#5f8f6a', accent: '#33523c', detail: 'barrel',
    moves: [
      { intent: 'attack', dmg: 16, weight: 4, label: 'Barrel Roll' },
      { intent: 'debuff', apply: { mold: 4 }, weight: 2, label: 'Pickle Brine' },
      { intent: 'defend', block: 18, weight: 2, label: 'Seal the Barrel' },
      { intent: 'attack', dmg: 9, hits: 2, weight: 2, label: 'Twin Pickles' },
    ],
  },
  {
    id: 'captain-crust', name: 'Captain Crust', shape: 'crust', hp: [100, 110], band: 3, elite: true,
    body: '#c9853e', accent: '#7c4f1e', detail: 'scoring',
    moves: [
      { intent: 'attack', dmg: 12, apply: { caramel: 1 }, weight: 3, label: 'Crust Cutter' },
      { intent: 'attack', dmg: 7, hits: 3, weight: 3, label: 'Serrated Edge' },
      { intent: 'buff', self: { shards: 4 }, block: 10, weight: 2, label: 'Golden Armor' },
    ],
  },
];

export const BOSS = {
  id: 'unrisen-souffle', name: 'The Unrisen Soufflé', shape: 'souffle', hp: [230, 230], band: 4, boss: true,
  body: '#e9c46a', accent: '#a67c1c', detail: 'ramekin',
  moves: [
    { intent: 'attack', dmg: 15, weight: 4, label: 'Ramekin Slam' },
    { intent: 'attack', dmg: 8, hits: 2, weight: 3, label: 'Bubble Burst' },
    { intent: 'debuff', apply: { soggy: 2, caramel: 1 }, weight: 2, label: 'Flat & Bitter' },
    { intent: 'summon', summon: 'mold-mite', weight: 2, label: 'It Weeps Mites' },
    { intent: 'buff', self: { whisked: 2 }, block: 14, weight: 2, label: 'Try to Rise' },
  ],
  phaseMoves: [
    { intent: 'attack', dmg: 22, weight: 3, label: 'COLLAPSE!' },
    { intent: 'attack', dmg: 9, hits: 3, weight: 3, label: 'Splatter' },
    { intent: 'summon', summon: 'jam-slime', weight: 2, label: 'It Weeps Jam' },
    { intent: 'buff', self: { whisked: 3 }, weight: 2, label: 'Final Rise' },
  ],
};

const ALL = new Map([...FOES, ...ELITES, BOSS].map((f) => [f.id, f]));
let nextFoeUid = 1;

export function foeDef(id) {
  return ALL.get(id);
}

export function makeFoe(id, rng, floorScale) {
  const def = ALL.get(id);
  const scale = floorScale || 0;
  const hp = rng.int(def.hp[0], def.hp[1]) + scale;
  return {
    uid: nextFoeUid++,
    defId: id,
    name: def.name,
    hp,
    maxHp: hp,
    block: 0,
    statuses: {},
    intent: null,
    lastMove: null,
    sameCount: 0,
    phase: 1,
    elite: !!def.elite,
    boss: !!def.boss,
    flash: 0,
    shake: 0,
  };
}

// Pick the foe's next move. Boss swaps to its phase moveset below 40% HP;
// no foe repeats the same move three turns running.
export function chooseIntent(foe, rng) {
  const def = ALL.get(foe.defId);
  let moves = def.moves;
  if (def.boss && foe.hp <= foe.maxHp * 0.4) {
    foe.phase = 2;
    moves = def.phaseMoves;
  }
  let move = rng.weighted(moves);
  let guard = 0;
  while (move.label === foe.lastMove && foe.sameCount >= 2 && guard++ < 12) {
    move = rng.weighted(moves);
  }
  if (move.label === foe.lastMove) foe.sameCount++;
  else { foe.lastMove = move.label; foe.sameCount = 1; }
  foe.intent = move;
  return move;
}

export function intentText(foe) {
  const m = foe.intent;
  if (!m) return '';
  const whisked = foe.statuses.whisked || 0;
  switch (m.intent) {
    case 'attack': {
      const per = Math.max(0, m.dmg + whisked);
      return m.hits && m.hits > 1 ? `Attack ${per}×${m.hits}` : `Attack ${per}`;
    }
    case 'defend': return `Guard +${m.block}`;
    case 'buff': return 'Powering up';
    case 'debuff': return 'Hex incoming';
    case 'summon': return 'Summoning';
    default: return m.label;
  }
}

export function intentIcon(intent) {
  return { attack: 'sword', defend: 'shield', buff: 'arrow-up', debuff: 'hex', summon: 'plus' }[intent] || 'sword';
}

// Encounter tables by tier band: floor 1-5 band 0, 6-10 band 1, 11-14 band 2.
export function rollEncounter(rng, floor, kind) {
  if (kind === 'boss') return ['unrisen-souffle'];
  if (kind === 'elite') {
    const elite = rng.pick(ELITES).id;
    return floor >= 9 && rng.chance(0.5) ? [elite, rng.pick(FOES.filter((f) => f.band === 1)).id] : [elite];
  }
  const band = floor <= 5 ? 0 : floor <= 10 ? 1 : 2;
  const pool = FOES.filter((f) => f.band <= band);
  const count = floor === 1 ? 1
    : floor <= 3 ? rng.weighted([{ n: 1, weight: 4 }, { n: 2, weight: 6 }]).n
      : rng.weighted([{ n: 1, weight: 3 }, { n: 2, weight: 5 }, { n: 3, weight: 2 }]).n;
  const ids = [];
  for (let i = 0; i < count; i++) {
    const foe = rng.pick(pool);
    // Avoid triple copies of the same monster.
    if (ids.filter((x) => x === foe.id).length >= 2) { i--; continue; }
    ids.push(foe.id);
  }
  return ids;
}

export const TIER_NAMES = [
  'Pantry Steps', 'Jam Cellar', 'Spice Gallery', 'Cheese Vaults', 'The Gilded Tier',
];

export function tierName(floor) {
  if (floor >= 15) return 'The Gilded Tier';
  return TIER_NAMES[Math.min(4, Math.floor((floor - 1) / 3))];
}
