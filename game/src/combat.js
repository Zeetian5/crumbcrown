// combat.js — the turn engine: Sugar, hands, Block, statuses, intents.
// Pure state transitions plus a log and floater list for the renderer;
// main.js owns screens and timing, this module owns the rules.

import { effectiveDef } from './cards.js';
import { makeFoe, chooseIntent } from './foes.js';
import { hasRelic } from './run.js';

export function logLine(G, text) {
  G.log.push(text);
  if (G.log.length > 40) G.log.shift();
}

export function addFloater(G, x, y, text, color, big) {
  G.floaters.push({ x, y, text, color: color || '#7c2422', life: 1, big: !!big, vy: -46 });
}

export function startCombat(G, foeIds, kind) {
  const run = G.run;
  const scale = Math.max(0, run.floor - 6);
  const foes = foeIds.map((id) => makeFoe(id, G.rng, scale));
  G.combat = {
    kind,
    foes,
    drawPile: G.rng.shuffle(run.deck),
    hand: [],
    discard: [],
    exhaust: [],
    sugar: 3,
    maxSugar: 3,
    turn: 1,
    block: hasRelic(run, 'iron-tart-tin') ? 6 : 0,
    statuses: {},
    powers: {},
    selected: -1,
    phase: 'player', // player | enemy | won | lost
    enemyQueue: [],
    firstAttackUsed: false,
    damageTaken: 0,
    banner: kind === 'boss'
      ? 'The Unrisen Soufflé blocks the Gilded Tier!'
      : kind === 'elite'
        ? `${foes[0].name} guards this tier!`
        : `${foes.map((f) => f.name).join(' & ')} appear!`,
  };
  if (hasRelic(run, 'copper-whisk')) addStatus(G.combat, 'whisked', 1);
  if (hasRelic(run, 'pepper-mill')) addStatus(G.combat, 'shards', 2);
  if (hasRelic(run, 'spice-rack')) for (const f of foes) addStatus(f, 'caramel', 1);
  if (hasRelic(run, 'brass-scale')) { run.gold += 6; logLine(G, 'Brass Scale: +6 gold.'); }
  for (const foe of foes) chooseIntent(foe, G.rng);
  logLine(G, `Tier ${run.floor}: ${G.combat.banner}`);
  beginPlayerTurn(G, true);
}

export function addStatus(target, status, n) {
  target.statuses[status] = (target.statuses[status] || 0) + n;
  if (target.statuses[status] <= 0) delete target.statuses[status];
}

function beginPlayerTurn(G, first) {
  const c = G.combat;
  const run = G.run;
  c.phase = 'player';
  c.selected = -1;
  c.block = first ? c.block : 0;
  c.sugar = c.maxSugar + (c.powers.sugarPerTurn ? 1 : 0)
    + (first && hasRelic(run, 'sugar-cube') ? 1 : 0);
  if (hasRelic(run, 'honeycomb')) healPlayer(G, 1, true);
  const proofing = c.statuses.proofing || 0;
  if (proofing) healPlayer(G, proofing, true);
  // Mold ticks on foes at the start of the player's turn.
  for (const foe of c.foes) tickMold(G, foe);
  drawCards(G, 5 + (first && hasRelic(run, 'recipe-book') ? 1 : 0));
  logLine(G, `— Turn ${c.turn}: your move. Sugar ${c.sugar}.`);
  checkCombatEnd(G);
}

export function drawCards(G, n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (!c.drawPile.length) {
      if (!c.discard.length) return;
      c.drawPile = G.rng.shuffle(c.discard);
      c.discard = [];
      logLine(G, 'Discard shuffled back into the deck.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

export function healPlayer(G, n, quiet) {
  const run = G.run;
  const before = run.hp;
  run.hp = Math.min(run.maxHp, run.hp + n);
  if (!quiet && run.hp > before) {
    addFloater(G, 300, 300, `+${run.hp - before}`, '#2e8f5b');
    logLine(G, `You heal ${run.hp - before} HP.`);
  }
}

// Damage from an attacker (statuses of both sides applied) to a foe.
function hitFoe(G, foe, base, sourceLabel) {
  const c = G.combat;
  let dmg = base + (c.statuses.whisked || 0);
  if (c.statuses.soggy) dmg = Math.floor(dmg * 0.75);
  if (foe.statuses.caramel) dmg = Math.floor(dmg * 1.5);
  dmg = Math.max(0, dmg);
  const blocked = Math.min(foe.block, dmg);
  foe.block -= blocked;
  const dealt = dmg - blocked;
  foe.hp -= dealt;
  foe.flash = 1;
  foe.shake = 1;
  G.run.stats.damageDealt += dealt;
  addFloater(G, foe.screenX || 700, (foe.screenY || 300) - 90, dealt > 0 ? `-${dealt}` : 'Blocked', '#b03030', dealt >= 15);
  if (dealt > 0) logLine(G, `${sourceLabel} hits ${foe.name} for ${dealt}.`);
  else logLine(G, `${foe.name}'s Block absorbs ${sourceLabel}.`);
  if (foe.hp <= 0) killFoe(G, foe);
  return dealt;
}

// Raw damage to a foe (Mold, Sugar Shards): ignores Block and statuses.
function rawHitFoe(G, foe, dmg, label) {
  foe.hp -= dmg;
  foe.flash = 1;
  addFloater(G, foe.screenX || 700, (foe.screenY || 300) - 90, `-${dmg}`, '#4d7c3a');
  logLine(G, `${label} deals ${dmg} to ${foe.name}.`);
  if (foe.hp <= 0) killFoe(G, foe);
}

function killFoe(G, foe) {
  const c = G.combat;
  if (foe.dead) return;
  foe.dead = true;
  foe.hp = 0;
  logLine(G, `${foe.name} is defeated!`);
  addFloater(G, foe.screenX || 700, (foe.screenY || 300) - 120, 'DEFEATED', '#a03d63', true);
  c.foes = c.foes.filter((f) => f !== foe);
  checkCombatEnd(G);
}

function tickMold(G, foe) {
  const mold = foe.statuses.mold || 0;
  if (!mold || foe.dead) return;
  addStatus(foe, 'mold', -1);
  rawHitFoe(G, foe, mold, 'Mold');
}

// Damage to the player from a foe attack.
function hitPlayer(G, foe, base) {
  const c = G.combat;
  let dmg = base + (foe.statuses.whisked || 0);
  if (foe.statuses.soggy) dmg = Math.floor(dmg * 0.75);
  if (c.statuses.caramel) dmg = Math.floor(dmg * 1.5);
  if (hasRelic(G.run, 'oven-mitt')) dmg = Math.max(0, dmg - 1);
  const blocked = Math.min(c.block, dmg);
  c.block -= blocked;
  const dealt = dmg - blocked;
  G.run.hp -= dealt;
  c.damageTaken += dealt;
  G.heroFlash = 1;
  G.heroShake = 1;
  addFloater(G, 300, 280, dealt > 0 ? `-${dealt}` : 'Blocked', '#7c2422', dealt >= 12);
  logLine(G, dealt > 0
    ? `${foe.name} hits you for ${dealt}.`
    : `Your Block stops ${foe.name}.`);
  const shards = c.statuses.shards || 0;
  if (shards && !foe.dead) rawHitFoe(G, foe, shards, 'Sugar Shards');
  if (G.run.hp <= 0) {
    G.run.hp = 0;
    c.phase = 'lost';
    logLine(G, 'Dame Madeleine crumbles...');
  }
}

export function canPlay(G, handIndex) {
  const c = G.combat;
  if (!c || c.phase !== 'player') return false;
  const inst = c.hand[handIndex];
  if (!inst) return false;
  return effectiveDef(inst).cost <= c.sugar;
}

// Play a card. Returns 'need-target' if the caller must pick an enemy.
export function playCard(G, handIndex, targetUid) {
  const c = G.combat;
  const inst = c.hand[handIndex];
  if (!inst || !canPlay(G, handIndex)) return 'cannot';
  const def = effectiveDef(inst);
  if (def.target === 'enemy' && !targetUid) return 'need-target';
  const fx = def.fx;
  c.sugar -= def.cost;
  c.hand.splice(handIndex, 1);
  c.selected = -1;
  G.run.stats.cardsPlayed++;
  G.lastPlayed = { inst, t: 0 };
  logLine(G, `You play ${def.name}.`);

  const target = c.foes.find((f) => f.uid === targetUid);
  if (fx.dmg) {
    const targets = def.target === 'all' ? c.foes.slice() : target ? [target] : [];
    let bonus = 0;
    if (def.type === 'attack' && !c.firstAttackUsed && hasRelic(G.run, 'marble-rolling-pin')) bonus = 6;
    for (const foe of targets) {
      const hits = fx.hits || 1;
      for (let h = 0; h < hits && !foe.dead; h++) {
        hitFoe(G, foe, fx.dmg + (h === 0 ? bonus : 0), def.name);
      }
    }
    if (def.type === 'attack') c.firstAttackUsed = true;
  }
  if (fx.blockAsDmg && target) hitFoe(G, target, c.block, def.name);
  if (fx.dmgPerHand && target) hitFoe(G, target, fx.dmgPerHand * (c.hand.length + 1), def.name);
  if (fx.apply && target && !target.dead) {
    for (const [s, n] of Object.entries(fx.apply)) {
      addStatus(target, s, n);
      logLine(G, `${target.name} is ${s === 'caramel' ? 'Caramelized' : s} ${n}.`);
    }
  }
  if (fx.applyAll) {
    for (const foe of c.foes.slice()) {
      for (const [s, n] of Object.entries(fx.applyAll)) addStatus(foe, s, n);
    }
    logLine(G, `All enemies suffer ${Object.keys(fx.applyAll).join(' and ')}.`);
  }
  if (fx.block) {
    const gain = fx.block + (c.statuses.piped || 0);
    c.block += gain;
    addFloater(G, 300, 330, `+${gain} Block`, '#2e7f86');
  }
  if (fx.doubleBlock) {
    c.block *= 2;
    addFloater(G, 300, 330, `Block ${c.block}`, '#2e7f86', true);
  }
  if (fx.self) {
    for (const [s, n] of Object.entries(fx.self)) addStatus(c, s, n);
  }
  if (fx.power) c.powers[fx.power] = true;
  if (fx.sugar) c.sugar += fx.sugar;
  if (fx.heal) healPlayer(G, fx.heal);
  if (fx.gold) {
    G.run.gold += fx.gold;
    G.run.stats.goldEarned += fx.gold;
    addFloater(G, 300, 360, `+${fx.gold} gold`, '#b8860b');
  }
  if (fx.draw) drawCards(G, fx.draw);

  if (def.type === 'power' || fx.exhaust) c.exhaust.push(inst);
  else c.discard.push(inst);
  checkCombatEnd(G);
  return 'played';
}

export function endTurn(G) {
  const c = G.combat;
  if (!c || c.phase !== 'player') return;
  c.selected = -1;
  // Unplayed cards are discarded; Caramelized/Soggy on you fade by 1.
  c.discard.push(...c.hand);
  c.hand = [];
  if (c.statuses.caramel) addStatus(c, 'caramel', -1);
  if (c.statuses.soggy) addStatus(c, 'soggy', -1);
  c.phase = 'enemy';
  c.enemyQueue = c.foes.slice();
  logLine(G, '— Enemy turn.');
}

// Resolve one queued foe action; main.js calls this on a timer so the
// player can watch intents land one by one. Returns true when done.
export function stepEnemyTurn(G) {
  const c = G.combat;
  if (!c || c.phase !== 'enemy') return true;
  const foe = c.enemyQueue.shift();
  if (!foe || foe.dead || !c.foes.includes(foe)) {
    return finishEnemyTurnIfDone(G);
  }
  foe.block = 0;
  const move = foe.intent;
  if (move) {
    logLine(G, `${foe.name}: ${move.label}.`);
    if (move.intent === 'attack') {
      const hits = move.hits || 1;
      for (let h = 0; h < hits && G.run.hp > 0 && !foe.dead; h++) {
        hitPlayer(G, foe, move.dmg);
      }
      if (move.apply) for (const [s, n] of Object.entries(move.apply)) addStatus(c, s, n);
    } else if (move.intent === 'defend') {
      foe.block += move.block || 0;
      if (move.self) for (const [s, n] of Object.entries(move.self)) addStatus(foe, s, n);
    } else if (move.intent === 'buff') {
      if (move.self) for (const [s, n] of Object.entries(move.self)) addStatus(foe, s, n);
      if (move.block) foe.block += move.block;
    } else if (move.intent === 'debuff') {
      if (move.apply) for (const [s, n] of Object.entries(move.apply)) addStatus(c, s, n);
    } else if (move.intent === 'summon') {
      if (c.foes.length < 3) {
        const minion = makeFoe(move.summon, G.rng, 0);
        chooseIntent(minion, G.rng);
        c.foes.push(minion);
        logLine(G, `${minion.name} joins the fight!`);
      } else {
        foe.block += 10;
      }
    }
  }
  if (foe.statuses.caramel) addStatus(foe, 'caramel', -1);
  if (foe.statuses.soggy) addStatus(foe, 'soggy', -1);
  if (!foe.dead) chooseIntent(foe, G.rng);
  return finishEnemyTurnIfDone(G);
}

function finishEnemyTurnIfDone(G) {
  const c = G.combat;
  if (c.phase === 'lost' || c.phase === 'won') return true;
  if (c.enemyQueue.length) return false;
  c.turn++;
  beginPlayerTurn(G, false);
  return true;
}

export function checkCombatEnd(G) {
  const c = G.combat;
  if (!c || c.phase === 'won' || c.phase === 'lost') return;
  if (G.run.hp <= 0) {
    c.phase = 'lost';
    return;
  }
  if (c.foes.length === 0) {
    c.phase = 'won';
    logLine(G, 'Victory! The tier is yours.');
  }
}
