// main.js — Crumbcrown's state machine and action dispatcher.
// Owns the game object G, routes clicks/keys to rules modules,
// advances timers (enemy turns, floaters), and boots the browser.

import { Rng, dailySeed, randomSeed } from './random.js';
import { makeCard, rollRewardCards } from './cards.js';
import { rollEncounter, tierName } from './foes.js';
import {
  newRun, generateMap, rollShop, rollRelic, gainRelic, goldReward,
  hasRelic, checkBadges, EVENTS, relicDef,
} from './run.js';
import {
  startCombat, playCard, endTurn, stepEnemyTurn, logLine, addFloater, healPlayer,
} from './combat.js';
import { drawCombatScreen, drawTooltip, COLORS, text, BODY_FONT } from './render.js';
import { rr } from './art.js';
import {
  drawTitle, drawMapScreen, drawReward, drawShop, drawRest, drawEvent,
  drawTreasure, drawEnding, drawHelp, drawPicker,
} from './screens.js';
import { sfx, setMuted, startMusic } from './audio.js';
import { attachInput } from './input.js';

export function createGame(seed) {
  return {
    screen: 'title',
    seed: seed || randomSeed(),
    rng: new Rng(seed || 'crumbcrown'),
    run: null,
    map: null,
    reachable: [],
    combat: null,
    log: ['Welcome to the Gilded Pantry.'],
    floaters: [],
    hitboxes: [],
    hover: null,
    mouse: { x: 640, y: 400 },
    tooltip: null,
    objective: 'Climb 15 tiers and defeat The Unrisen Soufflé.',
    reward: null,
    shop: null,
    event: null,
    restUsed: false,
    treasureRelic: null,
    picker: null,
    help: false,
    muted: false,
    heroFlash: 0,
    heroShake: 0,
    enemyClock: 0,
    rewardClock: -1,
    toast: null,
    toastClock: 0,
  };
}

export function startRun(G, seed) {
  G.seed = seed;
  G.rng = new Rng(seed);
  G.run = newRun(seed);
  G.map = generateMap(G.rng.fork('map'));
  G.reachable = G.map.floors[0].map((n) => n.id);
  G.combat = null;
  G.log = [`Run started · seed ${seed}`, 'Dame Madeleine tightens her apron.'];
  G.floaters = [];
  G.screen = 'map';
  G.objective = 'Choose a room on tier 1. Every road ends at The Unrisen Soufflé.';
  logLine(G, 'The Grand Gâteau looms above the pantry.');
}

function grantBadges(G, context) {
  const earned = checkBadges(G.run, context);
  for (const id of earned) {
    logLine(G, `Badge earned: ${id.replace(/-/g, ' ')}!`);
    G.toast = 'Badge earned!';
    G.toastClock = 2.2;
    sfx('relic');
  }
}

function enterNode(G, nodeId) {
  const node = G.map.byId.get(nodeId);
  if (!node || !G.reachable.includes(nodeId)) return;
  const run = G.run;
  node.visited = true;
  run.nodeId = node.id;
  run.floor = node.floor;
  run.path.push(node.id);
  G.reachable = node.edges.slice();
  grantBadges(G);
  sfx('click');
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    const foeIds = rollEncounter(G.rng, node.floor, node.type);
    startCombat(G, foeIds, node.type);
    G.screen = 'combat';
    G.objective = node.type === 'boss'
      ? 'Defeat The Unrisen Soufflé and claim the Crumbcrown!'
      : node.type === 'elite'
        ? 'Beat the elite to claim its relic. Watch its intent plate!'
        : `Clear tier ${node.floor} (${tierName(node.floor)}). Block before big intents land.`;
  } else if (node.type === 'shop') {
    G.shop = rollShop(G.rng, run);
    G.screen = 'shop';
    G.objective = 'Spend gold on cards and relics, or save for later tiers.';
    logLine(G, 'You reach a market stall.');
  } else if (node.type === 'rest') {
    G.restUsed = false;
    G.screen = 'rest';
    G.objective = 'Rest: heal, or upgrade a card. One choice, then climb.';
    logLine(G, 'A quiet tea rest.');
  } else if (node.type === 'event') {
    G.event = G.rng.pick(EVENTS);
    G.screen = 'event';
    G.objective = 'A curious door. Choose carefully — every choice sticks.';
    logLine(G, G.event.title);
  } else if (node.type === 'treasure') {
    G.treasureRelic = rollRelic(G.rng, run);
    G.screen = 'treasure';
    G.objective = 'A relic cache! Take it and climb on.';
    logLine(G, 'You found a relic cache.');
  }
}

function toMap(G, objective) {
  G.screen = 'map';
  G.combat = null;
  G.objective = objective || `Tier ${G.run.floor} cleared. Choose the next room — the Soufflé waits on tier 15.`;
}

function buildReward(G) {
  const run = G.run;
  const kind = G.combat.kind;
  const gold = goldReward(G.rng, run, kind);
  run.gold += gold;
  run.stats.goldEarned += gold;
  run.stats.combatsWon++;
  if (kind === 'elite') run.stats.elitesWon++;
  let healed = 0;
  if (hasRelic(run, 'jam-jar')) {
    const before = run.hp;
    healPlayer(G, 3, true);
    healed = run.hp - before;
  }
  const relicId = kind === 'elite' ? rollRelic(G.rng, run) : null;
  if (relicId) gainRelic(run, relicId);
  grantBadges(G, { noDamageWin: G.combat.damageTaken === 0 });
  sfx('victory');
  if (kind === 'boss') {
    G.screen = 'victory';
    G.combat = null;
    return;
  }
  G.reward = {
    cards: rollRewardCards(G.rng, kind === 'elite' ? 2 : run.floor > 8 ? 1 : 0),
    gold,
    healed,
    relicId,
    subtitle: kind === 'elite'
      ? 'Elite defeated! Its relic is yours — now choose a card.'
      : 'The pantry monsters scatter. Choose a card for your deck.',
  };
  G.screen = 'reward';
  G.objective = 'Pick 1 of 3 cards to add to your deck, or skip to stay lean.';
  logLine(G, `Reward: +${gold} gold${relicId ? `, relic ${relicDef(relicId).name}` : ''}.`);
}

function applyEventChoice(G, index) {
  const choice = G.event.choices[index];
  if (!choice) return;
  const fx = choice.fx;
  const run = G.run;
  logLine(G, `${G.event.title}: ${choice.label}.`);
  if (fx.gold) {
    run.gold = Math.max(0, run.gold + fx.gold);
    if (fx.gold > 0) { run.stats.goldEarned += fx.gold; sfx('coin'); }
  }
  if (fx.heal) { healPlayer(G, fx.heal, true); sfx('heal'); }
  if (fx.hp) run.hp = Math.max(1, run.hp + fx.hp);
  if (fx.addCard) run.deck.push(makeCard(fx.addCard));
  if (fx.cardRarity) {
    const pool = rollRewardCards(G.rng, fx.cardRarity === 'rare' ? 6 : 3);
    run.deck.push(pool[0]);
    logLine(G, 'A new card joins your deck.');
  }
  if (fx.upgradeRandom) {
    const n = fx.upgradeRandom === true ? 1 : fx.upgradeRandom;
    const candidates = run.deck.filter((c) => !c.up);
    for (let i = 0; i < n && candidates.length; i++) {
      const card = candidates.splice(Math.floor(G.rng.next() * candidates.length), 1)[0];
      card.up = true;
      logLine(G, 'A card was upgraded.');
    }
  }
  if (fx.relic) {
    const id = rollRelic(G.rng, run);
    if (id) { gainRelic(run, id); logLine(G, `Relic gained: ${relicDef(id).name}.`); sfx('relic'); }
  }
  grantBadges(G);
  if (fx.removeCard) {
    G.picker = { mode: 'remove', returnTo: 'map' };
    return;
  }
  toMap(G);
}

export function dispatch(G, action, data) {
  if (G.help && action !== 'close-help' && action !== 'escape' && action !== 'help') return;
  if (G.picker && !['picker-card', 'picker-cancel', 'escape'].includes(action)) return;
  switch (action) {
    case 'new-run':
      startRun(G, randomSeed());
      sfx('click');
      break;
    case 'daily-run':
      startRun(G, dailySeed());
      sfx('click');
      break;
    case 'help':
      G.help = !G.help;
      sfx('click');
      break;
    case 'close-help':
      G.help = false;
      break;
    case 'escape':
      if (G.help) G.help = false;
      else if (G.picker) G.picker = null;
      else if (G.combat) G.combat.selected = -1;
      break;
    case 'mute':
      G.muted = !G.muted;
      setMuted(G.muted);
      break;
    case 'node':
      enterNode(G, data);
      break;
    case 'card':
    case 'key-card': {
      const c = G.combat;
      if (!c || G.screen !== 'combat' || c.phase !== 'player') return;
      const result = playCard(G, data, null);
      if (result === 'need-target') {
        c.selected = data;
        sfx('select');
      } else if (result === 'played') {
        sfx('card');
      }
      break;
    }
    case 'foe': {
      const c = G.combat;
      if (!c || c.phase !== 'player' || c.selected < 0) return;
      if (playCard(G, c.selected, data) === 'played') sfx('attack');
      break;
    }
    case 'click-empty':
      if (G.combat) G.combat.selected = -1;
      break;
    case 'end-turn': {
      const c = G.combat;
      if (!c || G.screen !== 'combat' || c.phase !== 'player') return;
      endTurn(G);
      G.enemyClock = 0;
      sfx('turn');
      break;
    }
    case 'view-deck':
      G.picker = { mode: 'view', returnTo: G.screen };
      sfx('click');
      break;
    case 'picker-card': {
      const picker = G.picker;
      const card = G.run.deck[data];
      if (!card) return;
      if (picker.mode === 'upgrade' && !card.up) {
        card.up = true;
        logLine(G, 'Card upgraded at the tea rest.');
        sfx('relic');
        G.picker = null;
        if (picker.returnTo === 'rest') G.restUsed = true;
      } else if (picker.mode === 'remove') {
        G.run.deck.splice(data, 1);
        logLine(G, 'A card was removed from your deck.');
        sfx('click');
        G.picker = null;
        if (picker.returnTo === 'map') toMap(G);
      }
      break;
    }
    case 'picker-cancel':
      G.picker = null;
      break;
    case 'reward-card': {
      const inst = G.reward.cards[data];
      if (inst) {
        G.run.deck.push(inst);
        logLine(G, 'Card added to your deck.');
        sfx('card');
      }
      G.reward = null;
      toMap(G);
      break;
    }
    case 'reward-skip':
      logLine(G, 'You skip the card reward.');
      G.reward = null;
      toMap(G);
      break;
    case 'shop': {
      const item = G.shop[data];
      if (!item || item.sold || G.run.gold < item.price) return;
      if (item.kind === 'remove') {
        G.picker = { mode: 'remove', returnTo: 'shop' };
        item.sold = true;
        G.run.gold -= item.price;
        return;
      }
      G.run.gold -= item.price;
      item.sold = true;
      if (item.kind === 'card') { G.run.deck.push(item.inst); sfx('card'); }
      if (item.kind === 'relic') {
        gainRelic(G.run, item.relicId);
        logLine(G, `Relic bought: ${relicDef(item.relicId).name}.`);
        sfx('relic');
      }
      if (item.kind === 'heal') { healPlayer(G, 18, true); sfx('heal'); }
      grantBadges(G);
      break;
    }
    case 'leave-room':
      toMap(G);
      sfx('click');
      break;
    case 'rest-heal': {
      if (G.restUsed) return;
      healPlayer(G, Math.floor(G.run.maxHp * 0.3), true);
      G.restUsed = true;
      logLine(G, 'Warm tea restores you.');
      sfx('heal');
      break;
    }
    case 'rest-upgrade':
      if (G.restUsed) return;
      G.picker = { mode: 'upgrade', returnTo: 'rest' };
      break;
    case 'event-choice':
      applyEventChoice(G, data);
      break;
    case 'take-treasure': {
      if (G.treasureRelic) {
        gainRelic(G.run, G.treasureRelic);
        logLine(G, `Relic gained: ${relicDef(G.treasureRelic).name}.`);
        sfx('relic');
      }
      G.treasureRelic = null;
      grantBadges(G);
      toMap(G);
      break;
    }
    case 'space':
      if (G.screen === 'title') dispatch(G, 'new-run', null);
      break;
    default:
      break;
  }
}

// Advance timers: enemy turns resolve stepwise, floaters rise and fade,
// victory pauses briefly before the reward screen.
export function update(G, dt) {
  for (const f of G.floaters) {
    f.y += f.vy * dt;
    f.life -= dt * 0.75;
  }
  G.floaters = G.floaters.filter((f) => f.life > 0);
  G.heroFlash = Math.max(0, (G.heroFlash || 0) - dt * 2.4);
  G.heroShake = Math.max(0, (G.heroShake || 0) - dt * 2.4);
  if (G.combat) {
    for (const foe of G.combat.foes) {
      foe.flash = Math.max(0, foe.flash - dt * 2.4);
      foe.shake = Math.max(0, foe.shake - dt * 2.4);
    }
  }
  if (G.toastClock > 0) {
    G.toastClock -= dt;
    if (G.toastClock <= 0) G.toast = null;
  }
  if (G.screen === 'combat' && G.combat) {
    if (G.combat.phase === 'enemy') {
      G.enemyClock += dt;
      if (G.enemyClock >= 0.72) {
        G.enemyClock = 0;
        stepEnemyTurn(G);
        sfx('hit');
      }
    } else if (G.combat.phase === 'won') {
      if (G.rewardClock < 0) G.rewardClock = 0;
      G.rewardClock += dt;
      if (G.rewardClock >= 1.0) {
        G.rewardClock = -1;
        buildReward(G);
      }
    } else if (G.combat.phase === 'lost') {
      if (G.rewardClock < 0) G.rewardClock = 0;
      G.rewardClock += dt;
      if (G.rewardClock >= 1.2) {
        G.rewardClock = -1;
        G.screen = 'gameover';
        G.combat = null;
        sfx('defeat');
      }
    }
  }
}

export function renderFrame(ctx, G, t) {
  G.hitboxes = [];
  ctx.fillStyle = COLORS.cream;
  ctx.fillRect(0, 0, 1280, 800);
  switch (G.screen) {
    case 'title': drawTitle(ctx, G, t); break;
    case 'map': drawMapScreen(ctx, G, t); break;
    case 'combat': drawCombatScreen(ctx, G, t); break;
    case 'reward': drawReward(ctx, G, t); break;
    case 'shop': drawShop(ctx, G, t); break;
    case 'rest': drawRest(ctx, G, t); break;
    case 'event': drawEvent(ctx, G, t); break;
    case 'treasure': drawTreasure(ctx, G, t); break;
    case 'victory': drawEnding(ctx, G, t, true); break;
    case 'gameover': drawEnding(ctx, G, t, false); break;
    default: drawTitle(ctx, G, t);
  }
  if (G.toast) {
    rr(ctx, 540, 66, 200, 40, 20, 'rgba(74,44,26,0.92)', 2.5);
    text(ctx, `★ ${G.toast}`, 640, 87, `bold 15px ${BODY_FONT}`, '#ffd94d', 'center');
  }
  if (G.picker) drawPicker(ctx, G);
  if (G.help) drawHelp(ctx, G);
  drawTooltip(ctx, G);
}

// Browser boot (skipped under Node, where shots.js drives rendering).
if (typeof document !== 'undefined') {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const G = createGame(params.get('seed') || undefined);
  if (params.get('seed')) startRun(G, params.get('seed'));
  const shot = params.get('shot');
  if (shot) {
    import('./shots.js').then((mod) => {
      const staged = mod.stageShot(shot);
      Object.assign(G, staged);
    });
  }
  attachInput(canvas, G, (action, data) => {
    startMusic();
    dispatch(G, action, data);
  });
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    update(G, dt);
    renderFrame(ctx, G, now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}

export { addFloater };
