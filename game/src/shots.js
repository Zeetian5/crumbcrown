// shots.js — deterministic screenshot staging.
// Each shot builds a real game through the same startRun / startCombat /
// playCard calls a player makes, then composes the exact moment worth
// showing: mid-combat with intents up, the branching map, a reward
// choice, and the boss's final phase. Used by ?shot= in the browser
// and by the Node renderer that writes screenshots/.

import { createGame, startRun, dispatch } from './main.js';
import { startCombat, playCard, logLine, addFloater, addStatus } from './combat.js';
import { makeCard } from './cards.js';
import { gainRelic } from './run.js';
import { foeDef } from './foes.js';

// Walk the real map along first edges until the target tier, marking
// rooms visited exactly as enterNode would, without triggering them.
function walkToTier(G, tier) {
  let node = G.map.floors[0][0];
  node.visited = true;
  G.run.path.push(node.id);
  G.run.nodeId = node.id;
  G.run.floor = node.floor;
  while (G.run.floor < tier) {
    const nextId = node.edges[0];
    node = G.map.byId.get(nextId);
    node.visited = true;
    G.run.path.push(node.id);
    G.run.nodeId = node.id;
    G.run.floor = node.floor;
  }
  G.reachable = node.edges.slice();
  return node;
}

function setHand(G, ids) {
  G.combat.hand = ids.map(([id, up]) => makeCard(id, up));
}

function stageCover() {
  const G = createGame('crumbcrown-cover');
  startRun(G, 'crumbcrown-cover');
  walkToTier(G, 6);
  const run = G.run;
  run.hp = 54;
  run.gold = 137;
  run.deck.push(makeCard('caramel-crack', true), makeCard('meringue-dome'),
    makeCard('berry-barrage'), makeCard('second-helping'), makeCard('brittle-shards'));
  for (const id of ['copper-whisk', 'jam-jar', 'spice-rack', 'golden-spoon']) gainRelic(run, id);
  run.badges.add('first-blood');
  run.badges.add('untouchable');
  run.stats.combatsWon = 5;
  startCombat(G, ['madame-meringue', 'jam-slime'], 'elite');
  G.screen = 'combat';
  G.objective = 'Beat the elite to claim its relic. Madame Meringue hits for 13 — Block first!';
  const c = G.combat;
  c.turn = 3;
  c.banner = 'Madame Meringue cracks her whisk!';
  // Play a real card first so log, Block and statuses are earned.
  setHand(G, [['brittle-shards'], ['caramel-crack', true], ['berry-barrage'], ['meringue-dome'], ['second-helping'], ['honey-drizzle']]);
  playCard(G, 0, null); // Brittle Shards: +5 Block, +3 Shards, Sugar 3->2
  c.block = 9;
  c.sugar = 3;
  const meringue = c.foes[0];
  const slime = c.foes[1];
  meringue.hp = 71;
  slime.hp = 18;
  addStatus(meringue, 'caramel', 1); // +1 more from the Spice Rack relic
  meringue.intent = foeDef('madame-meringue').moves[0]; // Whisk Lash, Attack 13
  slime.intent = foeDef('jam-slime').moves[1]; // Double Squish 3x2
  c.discard = [makeCard('whisk-slash'), makeCard('tart-shield'), makeCard('jam-toss')];
  G.log = [
    'Tier 6: Madame Meringue guards this tier!',
    '— Turn 3: your move. Sugar 3.',
    'You play Brittle Shards.',
    'Berry Barrage hits Madame Meringue for 14.',
    'Madame Meringue is Caramelized 2.',
  ];
  addFloater(G, 648, 252, '-14', '#b03030', true);
  addFloater(G, 300, 330, '+9 Block', '#2e7f86');
  return G;
}

function stageMap() {
  const G = createGame('crumbcrown-map');
  startRun(G, 'crumbcrown-map');
  walkToTier(G, 6);
  const run = G.run;
  run.hp = 58;
  run.gold = 121;
  run.deck.push(makeCard('jam-cannon'), makeCard('sugar-surge'), makeCard('moldy-surprise', true));
  for (const id of ['copper-whisk', 'recipe-book', 'iron-tart-tin']) gainRelic(run, id);
  run.badges.add('first-blood');
  run.stats.combatsWon = 5;
  G.screen = 'map';
  G.objective = 'Tier 6 cleared. The relic cache on tier 7 gleams — or brave the elite?';
  logLine(G, 'Victory on tier 6. +22 gold.');
  logLine(G, 'Choose the next room.');
  return G;
}

function stageReward() {
  const G = createGame('crumbcrown-reward');
  startRun(G, 'crumbcrown-reward');
  walkToTier(G, 9);
  const run = G.run;
  run.hp = 47;
  run.gold = 186;
  run.deck.push(makeCard('caramel-crack'), makeCard('whisk-frenzy'), makeCard('layer-cake'));
  for (const id of ['copper-whisk', 'jam-jar', 'golden-spoon', 'oven-mitt']) gainRelic(run, id);
  run.badges.add('first-blood');
  run.badges.add('elite-slayer');
  run.stats.combatsWon = 8;
  run.stats.elitesWon = 1;
  gainRelic(run, 'pepper-mill');
  G.reward = {
    cards: [makeCard('gateau-slam'), makeCard('royal-icing', true), makeCard('sugar-nova')],
    gold: 48,
    healed: 3,
    relicId: 'pepper-mill',
    subtitle: 'Baron von Brine is pickled! His relic is yours — now choose a card.',
  };
  G.screen = 'reward';
  G.objective = 'Pick 1 of 3 cards. Gâteau Slam ends fights; Royal Icing+ keeps you alive.';
  logLine(G, 'Baron von Brine is defeated!');
  logLine(G, 'Reward: +48 gold, relic Pepper Mill.');
  return G;
}

function stageBoss() {
  const G = createGame('crumbcrown-boss');
  startRun(G, 'crumbcrown-boss');
  walkToTier(G, 15);
  const run = G.run;
  run.hp = 38;
  run.maxHp = 84;
  run.gold = 214;
  run.deck.push(makeCard('gateau-slam'), makeCard('mirror-glaze'), makeCard('chefs-kiss'),
    makeCard('souffle-rise'), makeCard('golden-whisk'));
  for (const id of ['copper-whisk', 'jam-jar', 'spice-rack', 'golden-spoon', 'vanilla-pod', 'pepper-mill']) {
    gainRelic(run, id);
  }
  run.hp = 38;
  run.badges.add('first-blood');
  run.badges.add('elite-slayer');
  run.badges.add('climber');
  run.badges.add('hoarder');
  run.stats.combatsWon = 13;
  run.stats.elitesWon = 2;
  startCombat(G, ['unrisen-souffle', 'jam-slime'], 'boss');
  G.screen = 'combat';
  G.objective = 'The Soufflé is cracking! Survive COLLAPSE, then finish it.';
  const c = G.combat;
  c.turn = 6;
  c.banner = 'The Soufflé cracks — final rise!';
  setHand(G, [['gateau-slam'], ['mirror-glaze'], ['chefs-kiss'], ['frosting-wall'], ['whisk-frenzy']]);
  c.block = 14;
  c.sugar = 3;
  addStatus(c, 'whisked', 2);
  addStatus(c, 'piped', 1);
  addStatus(c, 'proofing', 2);
  const boss = c.foes[0];
  const slime = c.foes[1];
  boss.hp = 82;
  boss.phase = 2;
  addStatus(boss, 'caramel', 1);
  addStatus(boss, 'mold', 4);
  boss.intent = foeDef('unrisen-souffle').phaseMoves[0]; // COLLAPSE! Attack 22
  slime.hp = 21;
  slime.intent = foeDef('jam-slime').moves[0];
  c.discard = [makeCard('whisk-slash'), makeCard('tart-shield'), makeCard('sugar-surge'), makeCard('jam-cannon')];
  c.exhaust = [makeCard('golden-whisk')];
  G.log = [
    'Tier 15: The Unrisen Soufflé blocks the Gilded Tier!',
    'The Unrisen Soufflé: Final Rise.',
    '— Turn 6: your move. Sugar 3.',
    'You play Frosting Wall.',
    'Mold deals 5 to The Unrisen Soufflé.',
  ];
  addFloater(G, 594, 210, '-5', '#4d7c3a');
  addFloater(G, 300, 300, '+14 Block', '#2e7f86');
  return G;
}

export const SHOT_NAMES = ['cover', 'map', 'reward', 'boss'];

export function stageShot(name) {
  switch (name) {
    case 'cover': return stageCover();
    case 'map': return stageMap();
    case 'reward': return stageReward();
    case 'boss': return stageBoss();
    default: return stageCover();
  }
}

export { dispatch };
