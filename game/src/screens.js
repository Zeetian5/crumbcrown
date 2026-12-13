// screens.js — every non-combat screen: title, the full map, rewards,
// market stall, tea rest, curious doors, relic cache, endings, plus
// the help and card-picker overlays.

import { drawHero, drawFoe, drawIcon, rr, ellipse, circle } from './art.js';
import {
  ARENA, PANEL, COLORS, TITLE_FONT, BODY_FONT, text, wrapText, hit, isHover,
  button, drawTopBar, drawBakery, drawCard, drawPanel, panelCard, drawFloaters,
} from './render.js';
import { effectiveDef, STATUS_INFO } from './cards.js';
import { foeDef, tierName } from './foes.js';
import { NODE_INFO, relicDef, runScore } from './run.js';

function arenaPlate(ctx, title, subtitle) {
  rr(ctx, ARENA.x, ARENA.y, ARENA.w, 716, 16, '#f7e3c8', 3);
  text(ctx, title, ARENA.x + ARENA.w / 2, ARENA.y + 44, `bold 34px ${TITLE_FONT}`, COLORS.choc, 'center');
  if (subtitle) {
    text(ctx, subtitle, ARENA.x + ARENA.w / 2, ARENA.y + 80, `15px ${BODY_FONT}`, COLORS.soft, 'center');
  }
}

// ---------------------------------------------------------------- title
export function drawTitle(ctx, G, t) {
  drawBakery(ctx, 0, 0, 1280, 800, t, false);
  drawHero(ctx, 300, 640, 1.5, t, 0);
  drawFoe(ctx, foeDef('unrisen-souffle'), 980, 640, 1.7, t, 0, 0);
  drawFoe(ctx, foeDef('jam-slime'), 800, 660, 0.95, t, 0, 0);
  // Title plate
  rr(ctx, 290, 96, 700, 196, 24, 'rgba(255,253,246,0.94)', 3.5);
  text(ctx, 'CRUMBCROWN', 640, 158, `bold 72px ${TITLE_FONT}`, COLORS.berry, 'center');
  text(ctx, 'Knights of the Gilded Pantry', 640, 206, `italic 24px ${TITLE_FONT}`, COLORS.choc, 'center');
  text(ctx, 'A roguelike deckbuilder — climb 15 tiers of the Grand Gâteau,',
    640, 242, `15px ${BODY_FONT}`, COLORS.soft, 'center');
  text(ctx, 'build your deck, and face The Unrisen Soufflé.',
    640, 264, `15px ${BODY_FONT}`, COLORS.soft, 'center');
  button(ctx, G, 490, 330, 300, 58, '▶  New Run', 'new-run', null, { fontSize: 21 });
  button(ctx, G, 490, 402, 300, 48, 'Daily Seed Run', 'daily-run', null,
    { fill: COLORS.mint, hoverFill: '#3aa79b', fontSize: 17 });
  button(ctx, G, 490, 462, 300, 48, 'How to Play', 'help', null,
    { fill: '#8a6d4f', hoverFill: '#a0815c', fontSize: 17 });
  text(ctx, `Seed: ${G.seed}`, 640, 542, `13px ${BODY_FONT}`, COLORS.soft, 'center');
  text(ctx, 'Mouse or keys 1–9 to play cards · E ends turn · M mute · H help',
    640, 742, `13px ${BODY_FONT}`, 'rgba(74,44,26,0.75)', 'center');
  drawFloaters(ctx, G);
}

// ---------------------------------------------------------------- map
export function drawMapScreen(ctx, G, t) {
  drawTopBar(ctx, G);
  rr(ctx, ARENA.x, ARENA.y, ARENA.w, 716, 16, '#f7e3c8', 3);
  text(ctx, 'Choose your next room', ARENA.x + ARENA.w / 2, ARENA.y + 36,
    `bold 30px ${TITLE_FONT}`, COLORS.choc, 'center');
  text(ctx, 'Every road ends at The Unrisen Soufflé on tier 15. Elites guard relics; tea rests mend you.',
    ARENA.x + ARENA.w / 2, ARENA.y + 66, `14px ${BODY_FONT}`, COLORS.soft, 'center');
  const run = G.run;
  const map = G.map;
  const top = ARENA.y + 104;
  const bottom = ARENA.y + 640;
  const pos = (node) => ({
    x: ARENA.x + 180 + node.x * (ARENA.w - 360),
    y: bottom - node.y * (bottom - top),
  });
  // Tier band labels
  for (let band = 0; band < 5; band++) {
    const floor = band * 3 + 2;
    const y = bottom - ((floor - 1) / 14) * (bottom - top);
    text(ctx, tierName(floor), ARENA.x + 18, y, `italic 12.5px ${BODY_FONT}`, COLORS.soft);
  }
  for (const nodes of map.floors) {
    for (const node of nodes) {
      const a = pos(node);
      for (const edgeId of node.edges) {
        const b = pos(map.byId.get(edgeId));
        const onPath = run.path.includes(node.id) && run.path.includes(edgeId);
        const live = run.nodeId === node.id && G.reachable.includes(edgeId);
        ctx.strokeStyle = onPath ? COLORS.gold : live ? COLORS.berry : 'rgba(138,109,79,0.45)';
        ctx.lineWidth = onPath || live ? 4 : 2.2;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
    }
  }
  for (const nodes of map.floors) {
    for (const node of nodes) {
      const p = pos(node);
      const info = NODE_INFO[node.type];
      const reachable = G.reachable.includes(node.id);
      const isHere = run.nodeId === node.id;
      const r = node.type === 'boss' ? 22 : 16;
      if (reachable) {
        const pulse = 1 + Math.sin(t * 4) * 0.08;
        circle(ctx, p.x, p.y, (r + 7) * pulse, null, 3.5);
        ctx.strokeStyle = COLORS.gold;
      }
      circle(ctx, p.x, p.y, r, node.visited && !isHere ? '#cbb99f' : info.color, 3);
      drawIcon(ctx, info.icon, p.x, p.y, r * 1.45, '#ffffff');
      if (isHere) {
        drawIcon(ctx, 'crown', p.x, p.y - r - 14, 24, COLORS.gold);
      }
      if (reachable || isHover(G, 'node', node.id)) {
        const label = `${info.name} · Tier ${node.floor}`;
        ctx.font = `bold 12.5px ${BODY_FONT}`;
        const lw = ctx.measureText(label).width + 20;
        const onLeft = p.x > ARENA.x + ARENA.w / 2;
        const lx = onLeft ? p.x - r - 10 - lw : p.x + r + 10;
        rr(ctx, lx, p.y - 13, lw, 26, 13, 'rgba(74,44,26,0.92)', 2);
        text(ctx, label, lx + lw / 2, p.y + 1, `bold 12.5px ${BODY_FONT}`, '#ffd94d', 'center');
      }
      if (reachable) hit(G, p.x - r - 6, p.y - r - 6, (r + 6) * 2, (r + 6) * 2, 'node', node.id);
    }
  }
  // Legend
  const legend = [
    ['combat', 'Combat'], ['elite', 'Elite'], ['rest', 'Tea Rest'], ['shop', 'Market'],
    ['event', 'Curious'], ['treasure', 'Relic'], ['boss', 'Boss'],
  ];
  legend.forEach(([type, label], i) => {
    const lx = ARENA.x + 64 + i * 124;
    const ly = ARENA.y + 688;
    circle(ctx, lx, ly, 13, NODE_INFO[type].color, 2.5);
    drawIcon(ctx, NODE_INFO[type].icon, lx, ly, 19, '#ffffff');
    text(ctx, label, lx + 20, ly + 1, `12.5px ${BODY_FONT}`, COLORS.choc);
  });
  drawPanel(ctx, G, t);
}

// ---------------------------------------------------------------- reward
export function drawReward(ctx, G, t) {
  drawTopBar(ctx, G);
  const reward = G.reward;
  arenaPlate(ctx, 'Victory!', reward.subtitle || 'The pantry monsters scatter. Choose a card for your deck.');
  let y = ARENA.y + 116;
  const gains = [];
  if (reward.gold) gains.push(`+${reward.gold} gold`);
  if (reward.healed) gains.push(`healed ${reward.healed} HP`);
  if (reward.relicId) gains.push(`relic: ${relicDef(reward.relicId).name}`);
  if (gains.length) {
    ctx.font = `bold 16px ${BODY_FONT}`;
    const label = gains.join('   ·   ');
    const w = ctx.measureText(label).width + 48;
    rr(ctx, ARENA.x + (ARENA.w - w) / 2, y, w, 38, 19, 'rgba(74,44,26,0.9)', 2.5);
    text(ctx, label, ARENA.x + ARENA.w / 2, y + 20, `bold 16px ${BODY_FONT}`, '#ffd94d', 'center');
    y += 56;
  }
  if (reward.relicId) {
    const def = relicDef(reward.relicId);
    circle(ctx, ARENA.x + ARENA.w / 2, y + 30, 30, '#fdeed3', 3);
    drawIcon(ctx, def.icon, ARENA.x + ARENA.w / 2, y + 30, 44, COLORS.berry);
    text(ctx, def.text, ARENA.x + ARENA.w / 2, y + 76, `italic 14px ${BODY_FONT}`, COLORS.soft, 'center');
    y += 96;
  }
  const cardW = 196;
  const cardH = 274;
  const gap = 34;
  const totalW = cardW * 3 + gap * 2;
  const startX = ARENA.x + (ARENA.w - totalW) / 2;
  const cardY = Math.min(y + 8, ARENA.y + 716 - cardH - 84);
  reward.cards.forEach((inst, i) => {
    const hovered = isHover(G, 'reward-card', i);
    drawCard(ctx, inst, startX + i * (cardW + gap), cardY - (hovered ? 12 : 0), cardW, cardH,
      { glow: hovered });
    hit(G, startX + i * (cardW + gap), cardY - 12, cardW, cardH + 12, 'reward-card', i);
  });
  button(ctx, G, ARENA.x + ARENA.w / 2 - 110, ARENA.y + 716 - 66, 220, 48,
    'Skip card', 'reward-skip', null, { fill: '#8a6d4f', hoverFill: '#a0815c' });
  drawPanel(ctx, G, t);
  drawFloaters(ctx, G);
}

// ---------------------------------------------------------------- shop
export function drawShop(ctx, G, t) {
  drawTopBar(ctx, G);
  arenaPlate(ctx, 'Market Stall', `“Fresh cards, warm relics!” — you carry ${G.run.gold} gold.`);
  const items = G.shop;
  const cardItems = items.filter((i) => i.kind === 'card');
  const otherItems = items.filter((i) => i.kind !== 'card');
  cardItems.forEach((item, i) => {
    const x = ARENA.x + 66 + i * 208;
    const y = ARENA.y + 122;
    const afford = G.run.gold >= item.price && !item.sold;
    drawCard(ctx, item.inst, x, y, 176, 246, { dim: item.sold || !afford, glow: isHover(G, 'shop', items.indexOf(item)) && afford });
    if (item.sold) {
      text(ctx, 'SOLD', x + 88, y + 123, `bold 30px ${TITLE_FONT}`, COLORS.berry, 'center');
    } else {
      drawIcon(ctx, 'coin', x + 58, y + 272, 24, '#e8b93e');
      text(ctx, `${item.price}`, x + 76, y + 273, `bold 18px ${BODY_FONT}`,
        afford ? COLORS.choc : COLORS.red);
      if (afford) hit(G, x, y, 176, 246, 'shop', items.indexOf(item));
    }
  });
  otherItems.forEach((item, i) => {
    const x = ARENA.x + 66 + i * 208;
    const y = ARENA.y + 452;
    const afford = G.run.gold >= item.price && !item.sold;
    rr(ctx, x, y, 176, 150, 14, COLORS.paper, 2.5);
    let title = '';
    let body = '';
    let icon = 'coin';
    if (item.kind === 'relic') {
      const def = relicDef(item.relicId);
      title = def.name;
      body = def.text;
      icon = def.icon;
    } else if (item.kind === 'heal') {
      title = 'Warm Broth';
      body = 'Heal 18 HP now.';
      icon = 'cup';
    } else {
      title = 'Card Removal';
      body = 'Remove a card from your deck.';
      icon = 'shards';
    }
    circle(ctx, x + 88, y + 40, 26, '#fdeed3', 2.5);
    drawIcon(ctx, icon, x + 88, y + 40, 38, COLORS.berry);
    text(ctx, title, x + 88, y + 82, `bold 14.5px ${TITLE_FONT}`, COLORS.choc, 'center');
    ctx.font = `12px ${BODY_FONT}`;
    wrapText(ctx, body, 156).slice(0, 2).forEach((line, li) => {
      text(ctx, line, x + 88, y + 102 + li * 15, `12px ${BODY_FONT}`, COLORS.soft, 'center');
    });
    if (item.sold) {
      text(ctx, 'SOLD', x + 88, y + 132, `bold 16px ${BODY_FONT}`, COLORS.berry, 'center');
    } else {
      drawIcon(ctx, 'coin', x + 64, y + 132, 22, '#e8b93e');
      text(ctx, `${item.price}`, x + 80, y + 133, `bold 16px ${BODY_FONT}`,
        afford ? COLORS.choc : COLORS.red);
      if (afford) hit(G, x, y, 176, 150, 'shop', items.indexOf(item));
    }
  });
  button(ctx, G, ARENA.x + ARENA.w / 2 - 110, ARENA.y + 716 - 62, 220, 48,
    'Leave stall', 'leave-room', null, {});
  drawPanel(ctx, G, t);
}

// ---------------------------------------------------------------- rest / event / treasure
export function drawRest(ctx, G, t) {
  drawTopBar(ctx, G);
  arenaPlate(ctx, 'Tea Rest', 'Steam curls from a chipped pot. The pantry is quiet, for now.');
  drawHero(ctx, ARENA.x + 240, ARENA.y + 470, 1.35, t, 0);
  const healAmt = Math.floor(G.run.maxHp * 0.3);
  const options = [
    { action: 'rest-heal', icon: 'cup', title: 'Drink the Tea', body: `Heal ${healAmt} HP (30% of max).`, disabled: G.restUsed },
    { action: 'rest-upgrade', icon: 'book', title: 'Study the Recipe', body: 'Upgrade a card in your deck.', disabled: G.restUsed },
  ];
  options.forEach((opt, i) => {
    const x = ARENA.x + 430 + i * 252;
    const y = ARENA.y + 190;
    const hovered = isHover(G, opt.action, null) && !opt.disabled;
    rr(ctx, x, y, 228, 240, 16, COLORS.paper, hovered ? 4 : 2.5);
    circle(ctx, x + 114, y + 62, 36, '#fdeed3', 3);
    drawIcon(ctx, opt.icon, x + 114, y + 62, 54, COLORS.mint);
    text(ctx, opt.title, x + 114, y + 128, `bold 19px ${TITLE_FONT}`, COLORS.choc, 'center');
    ctx.font = `14px ${BODY_FONT}`;
    wrapText(ctx, opt.body, 196).forEach((line, li) => {
      text(ctx, line, x + 114, y + 160 + li * 19, `14px ${BODY_FONT}`, COLORS.soft, 'center');
    });
    if (opt.disabled) {
      text(ctx, 'Done', x + 114, y + 212, `bold 15px ${BODY_FONT}`, COLORS.berry, 'center');
    } else {
      hit(G, x, y, 228, 240, opt.action, null);
    }
  });
  button(ctx, G, ARENA.x + ARENA.w / 2 - 110, ARENA.y + 716 - 66, 220, 48,
    'Climb on', 'leave-room', null, {});
  drawPanel(ctx, G, t);
}

export function drawEvent(ctx, G, t) {
  drawTopBar(ctx, G);
  const ev = G.event;
  arenaPlate(ctx, ev.title, null);
  drawIcon(ctx, 'door', ARENA.x + ARENA.w / 2, ARENA.y + 150, 84, '#7a5aa0');
  ctx.font = `16px ${BODY_FONT}`;
  wrapText(ctx, ev.text, 640).forEach((line, i) => {
    text(ctx, line, ARENA.x + ARENA.w / 2, ARENA.y + 222 + i * 23, `16px ${BODY_FONT}`, COLORS.choc, 'center');
  });
  ev.choices.forEach((choice, i) => {
    const y = ARENA.y + 320 + i * 92;
    const hovered = isHover(G, 'event-choice', i);
    rr(ctx, ARENA.x + 158, y, 600, 78, 14, COLORS.paper, hovered ? 4 : 2.5);
    text(ctx, choice.label, ARENA.x + 186, y + 28, `bold 18px ${TITLE_FONT}`, COLORS.berry);
    text(ctx, choice.detail, ARENA.x + 186, y + 54, `13.5px ${BODY_FONT}`, COLORS.soft);
    hit(G, ARENA.x + 158, y, 600, 78, 'event-choice', i);
  });
  drawPanel(ctx, G, t);
}

export function drawTreasure(ctx, G, t) {
  drawTopBar(ctx, G);
  arenaPlate(ctx, 'Relic Cache', 'Something gleams between the jam jars…');
  const def = relicDef(G.treasureRelic);
  drawIcon(ctx, 'chest', ARENA.x + ARENA.w / 2, ARENA.y + 220, 130, '#b8860b');
  if (def) {
    circle(ctx, ARENA.x + ARENA.w / 2, ARENA.y + 360, 42, '#fdeed3', 3.5);
    drawIcon(ctx, def.icon, ARENA.x + ARENA.w / 2, ARENA.y + 360, 62, COLORS.berry);
    text(ctx, def.name, ARENA.x + ARENA.w / 2, ARENA.y + 434, `bold 26px ${TITLE_FONT}`, COLORS.choc, 'center');
    text(ctx, def.text, ARENA.x + ARENA.w / 2, ARENA.y + 468, `15px ${BODY_FONT}`, COLORS.soft, 'center');
  }
  button(ctx, G, ARENA.x + ARENA.w / 2 - 110, ARENA.y + 520, 220, 52,
    'Take the relic', 'take-treasure', null, { fontSize: 18 });
  drawPanel(ctx, G, t);
}

// ---------------------------------------------------------------- endings
export function drawEnding(ctx, G, t, won) {
  drawBakery(ctx, 0, 0, 1280, 800, t, !won);
  if (won) drawHero(ctx, 640, 560, 1.6, t, 0);
  else drawFoe(ctx, foeDef('unrisen-souffle'), 640, 580, 1.7, t, 0, 0);
  rr(ctx, 340, 84, 600, 300, 24, 'rgba(255,253,246,0.95)', 3.5);
  text(ctx, won ? 'THE CROWN IS YOURS' : 'CRUMBLED', 640, 148,
    `bold 44px ${TITLE_FONT}`, won ? COLORS.gold : COLORS.red, 'center');
  text(ctx, won
    ? 'The Soufflé finally rises — and bows. The Gilded Pantry is safe.'
    : `Dame Madeleine falls on tier ${G.run.floor}. The pantry keeps its secrets.`,
  640, 192, `15px ${BODY_FONT}`, COLORS.choc, 'center');
  const run = G.run;
  const stats = [
    ['Final score', runScore(run, won)],
    ['Tiers climbed', `${run.floor}/15`],
    ['Combats won', run.stats.combatsWon],
    ['Elites beaten', run.stats.elitesWon],
    ['Relics owned', run.relics.length],
    ['Cards in deck', run.deck.length],
    ['Badges earned', `${run.badges.size}/6`],
    ['Seed', run.seed],
  ];
  stats.forEach(([label, value], i) => {
    const x = 430 + (i % 2) * 230;
    const y = 236 + Math.floor(i / 2) * 34;
    text(ctx, label, x, y, `13.5px ${BODY_FONT}`, COLORS.soft);
    text(ctx, `${value}`, x + 180, y, `bold 15px ${BODY_FONT}`, COLORS.choc, 'right');
  });
  button(ctx, G, 490, 640, 300, 56, '▶  New Run', 'new-run', null, { fontSize: 20 });
}

// ---------------------------------------------------------------- overlays
export function drawHelp(ctx, G) {
  ctx.fillStyle = 'rgba(46,28,16,0.62)';
  ctx.fillRect(0, 0, 1280, 800);
  rr(ctx, 240, 70, 800, 660, 20, COLORS.paper, 3.5);
  text(ctx, 'How to Play', 640, 116, `bold 32px ${TITLE_FONT}`, COLORS.berry, 'center');
  const lines = [
    'Climb 15 tiers of the Grand Gâteau. Each tier is a room: combat, elite,',
    'tea rest, market stall, curious door, or relic cache. Tier 15 is the boss.',
    '',
    'In combat you draw 5 cards and get 3 Sugar each turn. Click a card to',
    'play it (attacks then ask for a target), or press 1–9. E or End Turn',
    'passes; every enemy then performs the intent shown above its head.',
    'Block absorbs damage and fades at the start of your next turn.',
    '',
    'Win cards after fights, buy relics, upgrade at rests, and build a deck',
    'that combos: Caramelize first, then hit hard; stack Whisked with',
    'multi-hit cards; let Mold and Sugar Shards do quiet work.',
  ];
  lines.forEach((line, i) => {
    text(ctx, line, 300, 162 + i * 22, `14.5px ${BODY_FONT}`, COLORS.choc);
  });
  text(ctx, 'Statuses', 300, 428, `bold 17px ${TITLE_FONT}`, COLORS.berry);
  Object.values(STATUS_INFO).forEach((info, i) => {
    const x = 300 + (i % 2) * 390;
    const y = 458 + Math.floor(i / 2) * 30;
    rr(ctx, x, y - 11, 86, 22, 11, info.color, 2);
    text(ctx, info.short, x + 43, y + 1, `bold 10.5px ${BODY_FONT}`, '#ffffff', 'center');
    text(ctx, info.text, x + 96, y + 1, `12px ${BODY_FONT}`, COLORS.choc);
  });
  button(ctx, G, 530, 660, 220, 48, 'Close', 'close-help', null, {});
}

export function drawPicker(ctx, G) {
  const picker = G.picker;
  ctx.fillStyle = 'rgba(46,28,16,0.62)';
  ctx.fillRect(0, 0, 1280, 800);
  rr(ctx, 90, 56, 1100, 688, 20, COLORS.paper, 3.5);
  const titles = {
    upgrade: 'Choose a card to upgrade',
    remove: 'Choose a card to remove',
    view: 'Your deck',
  };
  text(ctx, titles[picker.mode], 640, 100, `bold 28px ${TITLE_FONT}`, COLORS.berry, 'center');
  const deck = G.run.deck;
  const perRow = 7;
  const cardW = 138;
  const cardH = 192;
  deck.slice(0, 21).forEach((inst, i) => {
    const x = 130 + (i % perRow) * (cardW + 14);
    const y = 132 + Math.floor(i / perRow) * (cardH + 16);
    const eligible = picker.mode === 'view' || picker.mode === 'remove' || !inst.up;
    const hovered = isHover(G, 'picker-card', i);
    drawCard(ctx, inst, x, y - (hovered && eligible ? 8 : 0), cardW, cardH,
      { dim: !eligible, glow: hovered && eligible });
    if (picker.mode !== 'view' && eligible) {
      hit(G, x, y - 8, cardW, cardH + 8, 'picker-card', i);
    }
  });
  if (deck.length > 21) {
    text(ctx, `…and ${deck.length - 21} more`, 640, 132 + 3 * (cardH + 16) + 6,
      `13px ${BODY_FONT}`, COLORS.soft, 'center');
  }
  button(ctx, G, 530, 688 - 24, 220, 46, picker.mode === 'view' ? 'Close' : 'Cancel',
    'picker-cancel', null, { fill: '#8a6d4f', hoverFill: '#a0815c' });
}

export { panelCard };
