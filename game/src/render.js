// render.js — drawing the game: top bar, bakery arena, combat scene,
// the stacked side panel (map, objective, relics, deck, badges, log),
// cards in hand, and shared widgets. Screens live in screens.js.

import { drawHero, drawFoe, drawIcon, rr, ellipse, circle, INK } from './art.js';
import { effectiveDef, describeCard, STATUS_INFO, RARITY_COLORS, TYPE_COLORS } from './cards.js';
import { foeDef, intentText, intentIcon, tierName } from './foes.js';
import { NODE_INFO, BADGES, relicDef, runScore } from './run.js';
import { canPlay } from './combat.js';

export const W = 1280;
export const H = 800;
export const ARENA = { x: 14, y: 62, w: 916, h: 474 };
export const PANEL = { x: 942, y: 62, w: 324, h: 724 };
export const HAND = { x: 14, y: 544, w: 916, h: 242 };
export const TITLE_FONT = 'Georgia, "Times New Roman", serif';
export const BODY_FONT = 'Verdana, Geneva, sans-serif';

export const COLORS = {
  cream: '#fff6e8',
  paper: '#fffdf6',
  choc: '#4a2c1a',
  soft: '#8a6d4f',
  pink: '#e2708a',
  berry: '#b03a5b',
  mint: '#2e8f86',
  gold: '#d99a26',
  red: '#c2433f',
  green: '#2e8f5b',
};

export function text(ctx, str, x, y, font, color, align) {
  ctx.font = font;
  ctx.fillStyle = color || COLORS.choc;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(str, x, y);
}

export function wrapText(ctx, str, maxWidth) {
  const words = String(str).split(/\s+/);
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? `${line} ${word}` : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = trial;
    }
  }
  if (line) lines.push(line);
  return lines;
}

export function hit(G, x, y, w, h, action, data) {
  G.hitboxes.push({ x, y, w, h, action, data });
}

export function isHover(G, action, data) {
  return G.hover && G.hover.action === action && G.hover.data === data;
}

export function button(ctx, G, x, y, w, h, label, action, data, opts) {
  const o = opts || {};
  const hovered = isHover(G, action, data);
  const fill = o.disabled ? '#cbb99f' : hovered ? (o.hoverFill || '#c9506f') : (o.fill || COLORS.berry);
  rr(ctx, x, y, w, h, 12, fill, 3);
  text(ctx, label, x + w / 2, y + h / 2 + 1, `bold ${o.fontSize || 17}px ${BODY_FONT}`,
    o.disabled ? '#7a6a55' : '#ffffff', 'center');
  if (!o.disabled) hit(G, x, y, w, h, action, data);
}

function panelCard(ctx, x, y, w, h, title, titleRight) {
  rr(ctx, x, y, w, h, 14, COLORS.paper, 2.5);
  if (title) {
    text(ctx, title, x + 14, y + 17, `bold 13px ${BODY_FONT}`, COLORS.berry);
    if (titleRight) {
      text(ctx, titleRight, x + w - 14, y + 17, `bold 13px ${BODY_FONT}`, COLORS.soft, 'right');
    }
    ctx.beginPath();
    ctx.moveTo(x + 12, y + 30);
    ctx.lineTo(x + w - 12, y + 30);
    ctx.strokeStyle = 'rgba(138,109,79,0.35)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }
}

// ---------------------------------------------------------------- top bar
export function drawTopBar(ctx, G) {
  const run = G.run;
  rr(ctx, 0, 0, W, 54, 0, COLORS.choc, 0);
  text(ctx, 'CRUMBCROWN', 18, 20, `bold 24px ${TITLE_FONT}`, '#ffd94d');
  text(ctx, 'Knights of the Gilded Pantry', 19, 41, `11px ${BODY_FONT}`, '#e8cfa8');
  if (run) {
    const cx = 640;
    text(ctx, run.floor > 0 ? `Tier ${run.floor} · ${tierName(run.floor)}` : 'The Grand Gâteau awaits',
      cx, 17, `bold 17px ${TITLE_FONT}`, COLORS.cream, 'center');
    // Tier progress dots
    for (let i = 1; i <= 15; i++) {
      const dx = cx - 14 * 7 + (i - 1) * 14;
      circle(ctx, dx, 39, i === run.floor ? 5 : 3.4,
        i < run.floor ? '#ffd94d' : i === run.floor ? '#e2708a' : 'rgba(255,246,232,0.35)', 0);
    }
    // HP
    drawIcon(ctx, 'heart', 952, 27, 26, COLORS.pink);
    text(ctx, `${run.hp}/${run.maxHp}`, 970, 28, `bold 19px ${BODY_FONT}`, COLORS.cream);
    const hpW = 110;
    rr(ctx, 1052, 19, hpW, 14, 7, 'rgba(255,246,232,0.25)', 0);
    rr(ctx, 1052, 19, Math.max(0, hpW * (run.hp / run.maxHp)), 14, 7,
      run.hp / run.maxHp > 0.35 ? '#7ab648' : COLORS.red, 0);
    drawIcon(ctx, 'coin', 1186, 27, 26, '#e8b93e');
    text(ctx, `${run.gold}`, 1204, 28, `bold 19px ${BODY_FONT}`, COLORS.cream);
  }
}

// ---------------------------------------------------------------- backdrop
export function drawBakery(ctx, x, y, w, h, t, dim) {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const grad = ctx.createLinearGradient(x, y, x, y + h);
  grad.addColorStop(0, '#fdeed3');
  grad.addColorStop(0.62, '#f9dfc0');
  grad.addColorStop(1, '#eec9a3');
  ctx.fillStyle = grad;
  ctx.fillRect(x, y, w, h);
  // Arched window with mint sky
  const wx = x + w * 0.5;
  ctx.beginPath();
  ctx.moveTo(wx - 120, y + 250);
  ctx.lineTo(wx - 120, y + 110);
  ctx.quadraticCurveTo(wx, y + 18, wx + 120, y + 110);
  ctx.lineTo(wx + 120, y + 250);
  ctx.closePath();
  ctx.fillStyle = '#bfe6dd';
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
  circle(ctx, wx + 62, y + 92, 26, '#ffd94d', 3);
  ellipse(ctx, wx - 52, y + 108, 40, 15, 'rgba(255,255,255,0.9)', 0);
  ellipse(ctx, wx + 30, y + 140, 48, 17, 'rgba(255,255,255,0.8)', 0);
  ctx.beginPath();
  ctx.moveTo(wx, y + 44); ctx.lineTo(wx, y + 250);
  ctx.moveTo(wx - 120, y + 168); ctx.lineTo(wx + 120, y + 168);
  ctx.strokeStyle = 'rgba(74,44,26,0.55)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Shelves with jars, both sides
  for (const side of [0, 1]) {
    const sx = side ? x + w - 196 : x + 26;
    for (let shelf = 0; shelf < 2; shelf++) {
      const sy = y + 96 + shelf * 92;
      rr(ctx, sx, sy + 44, 170, 9, 4, '#8a5a33', 2.5);
      const jarColors = ['#d94f70', '#e8b93e', '#6aa84f', '#7a5aa0'];
      for (let j = 0; j < 4; j++) {
        const jx = sx + 14 + j * 42;
        rr(ctx, jx, sy + 8, 30, 37, 7, jarColors[(j + shelf + side) % 4], 2.5);
        rr(ctx, jx + 3, sy, 24, 9, 3, '#54402a', 2);
        ellipse(ctx, jx + 9, sy + 18, 4, 7, 'rgba(255,255,255,0.5)', 0);
      }
    }
  }
  // Bunting
  const buntColors = ['#e2708a', '#e8b93e', '#2e8f86', '#7a5aa0', '#d94f70'];
  ctx.beginPath();
  ctx.moveTo(x + 8, y + 26);
  ctx.quadraticCurveTo(x + w / 2, y + 74, x + w - 8, y + 26);
  ctx.strokeStyle = 'rgba(74,44,26,0.6)';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  for (let i = 0; i < 13; i++) {
    const p = i / 12;
    const bx = x + 8 + p * (w - 16);
    const by = y + 26 + Math.sin(p * Math.PI) * 34;
    ctx.beginPath();
    ctx.moveTo(bx - 13, by);
    ctx.lineTo(bx + 13, by);
    ctx.lineTo(bx, by + 24);
    ctx.closePath();
    ctx.fillStyle = buntColors[i % buntColors.length];
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  // Checkered floor
  const floorY = y + h - 128;
  const sq = 64;
  for (let row = 0; row < 3; row++) {
    for (let col = 0; col < Math.ceil(w / sq) + 1; col++) {
      ctx.fillStyle = (row + col) % 2 ? '#f3d9bd' : '#e9b8c4';
      ctx.fillRect(x + col * sq, floorY + row * 44, sq, 44);
    }
  }
  ctx.beginPath();
  ctx.moveTo(x, floorY);
  ctx.lineTo(x + w, floorY);
  ctx.strokeStyle = 'rgba(74,44,26,0.5)';
  ctx.lineWidth = 3;
  ctx.stroke();
  // Rug
  ellipse(ctx, x + w / 2, y + h - 52, w * 0.36, 40, 'rgba(176,58,91,0.35)', 0);
  ellipse(ctx, x + w / 2, y + h - 52, w * 0.36, 40, null, 2.5);
  if (dim) {
    ctx.fillStyle = 'rgba(74,44,26,0.28)';
    ctx.fillRect(x, y, w, h);
  }
  ctx.restore();
  rr(ctx, x, y, w, h, 16, null, 3);
}

// ---------------------------------------------------------------- cards
export function drawCard(ctx, inst, x, y, w, h, opts) {
  const o = opts || {};
  const def = effectiveDef(inst);
  const frame = TYPE_COLORS[def.type];
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  if (o.rotate) ctx.rotate(o.rotate);
  ctx.translate(-w / 2, -h / 2);
  if (o.glow) {
    ctx.shadowColor = 'rgba(217,154,38,0.9)';
    ctx.shadowBlur = 22;
  }
  rr(ctx, 0, 0, w, h, 13, frame, 3);
  ctx.shadowBlur = 0;
  rr(ctx, 5, 5, w - 10, h - 10, 10, COLORS.paper, 0);
  // Name plate
  rr(ctx, 5, 5, w - 10, 30, 10, frame, 0);
  const nameSize = def.name.length > 13 ? 11 : def.name.length > 11 ? 12 : 13.5;
  text(ctx, def.name, 36, 21, `bold ${nameSize}px ${TITLE_FONT}`, '#ffffff', 'left');
  // Cost orb (a sugar cube)
  circle(ctx, 17, 20, 14.5, '#fff6e8', 3);
  text(ctx, `${def.cost}`, 17, 21, `bold 17px ${BODY_FONT}`, COLORS.berry, 'center');
  // Art window
  const artY = 40;
  const artH = h * 0.36;
  const grad = ctx.createLinearGradient(0, artY, 0, artY + artH);
  grad.addColorStop(0, '#ffe9d6');
  grad.addColorStop(1, '#ffd6e4');
  rr(ctx, 11, artY, w - 22, artH, 9, null, 0);
  ctx.save();
  ctx.beginPath();
  ctx.rect(11, artY, w - 22, artH);
  ctx.clip();
  ctx.fillStyle = grad;
  ctx.fillRect(11, artY, w - 22, artH);
  // Polka dots
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  for (let r = 0; r < 3; r++) {
    for (let cix = 0; cix < 5; cix++) {
      ctx.beginPath();
      ctx.arc(24 + cix * (w - 40) / 4 + (r % 2) * 9, artY + 14 + r * (artH - 24) / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  drawIcon(ctx, def.icon, w / 2, artY + artH / 2, artH * 0.92, frame);
  ctx.restore();
  rr(ctx, 11, artY, w - 22, artH, 9, null, 2.5);
  // Type + rarity line
  const typeLabel = `${def.type.toUpperCase()} · ${def.rarity.toUpperCase()}`;
  text(ctx, typeLabel, 14, artY + artH + 13, `bold 9.5px ${BODY_FONT}`, RARITY_COLORS[def.rarity], 'left');
  // Rules text (left-aligned so the fan overlap never hides words)
  ctx.font = `12.5px ${BODY_FONT}`;
  const lines = wrapText(ctx, describeCard(inst), w - 44);
  lines.slice(0, 5).forEach((line, i) => {
    text(ctx, line, 14, artY + artH + 32 + i * 16, `12.5px ${BODY_FONT}`, COLORS.choc, 'left');
  });
  if (h >= 240) {
    const flavor = { attack: '“Serve it hot.”', skill: '“A knight’s patience.”', power: '“The pantry hums.”' }[def.type];
    text(ctx, flavor, w / 2, h - 34, `italic 12px ${TITLE_FONT}`, COLORS.soft, 'center');
  }
  // Rarity gem
  circle(ctx, w / 2, h - 13, 6, RARITY_COLORS[def.rarity], 2);
  if (o.dim) {
    rr(ctx, 0, 0, w, h, 13, 'rgba(74,44,26,0.38)', 0);
  }
  ctx.restore();
}

export function drawCardBack(ctx, x, y, w, h, count, label) {
  rr(ctx, x, y, w, h, 10, COLORS.berry, 3);
  rr(ctx, x + 5, y + 5, w - 10, h - 10, 8, null, 2);
  drawIcon(ctx, 'cake', x + w / 2, y + h / 2 - 6, w * 0.62, '#ffd94d');
  if (label) {
    text(ctx, label, x + w / 2, y + h + 13, `bold 12px ${BODY_FONT}`, COLORS.choc, 'center');
  }
  if (count !== undefined) {
    circle(ctx, x + w - 2, y + 2, 13, COLORS.choc, 2.5);
    text(ctx, `${count}`, x + w - 2, y + 3, `bold 13px ${BODY_FONT}`, '#ffd94d', 'center');
  }
}

// ---------------------------------------------------------------- panel
function drawMiniMap(ctx, G, x, y, w, h) {
  const run = G.run;
  const map = G.map;
  if (!map) return;
  const padX = 16;
  const top = y + 40;
  const bottom = y + h - 12;
  const pos = (node) => ({
    x: x + padX + node.x * (w - padX * 2),
    y: bottom - node.y * (bottom - top),
  });
  ctx.strokeStyle = 'rgba(138,109,79,0.5)';
  ctx.lineWidth = 1.8;
  for (const nodes of map.floors) {
    for (const node of nodes) {
      const a = pos(node);
      for (const edgeId of node.edges) {
        const b = pos(map.byId.get(edgeId));
        const onPath = run.path.includes(node.id) && run.path.includes(edgeId);
        ctx.strokeStyle = onPath ? COLORS.gold : 'rgba(138,109,79,0.45)';
        ctx.lineWidth = onPath ? 3.2 : 1.8;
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
      const isHere = run.nodeId === node.id;
      const reachable = G.screen === 'map' && G.reachable && G.reachable.includes(node.id);
      const r = node.type === 'boss' ? 11 : 8;
      circle(ctx, p.x, p.y, r, node.visited ? '#cbb99f' : info.color, isHere || reachable ? 3 : 2);
      if (isHere) circle(ctx, p.x, p.y, r + 4.5, null, 2.5);
      drawIcon(ctx, info.icon, p.x, p.y, r * 1.5, '#ffffff');
    }
  }
}

function drawPanel(ctx, G, t) {
  const run = G.run;
  const x = PANEL.x;
  const w = PANEL.w;
  let y = PANEL.y;
  // Run map
  panelCard(ctx, x, y, w, 224, 'RUN MAP — THE GRAND GÂTEAU',
    run.floor ? `Tier ${run.floor}/15` : '15 tiers');
  drawMiniMap(ctx, G, x, y, w, 224);
  y += 232;
  // Objective
  panelCard(ctx, x, y, w, 76, 'OBJECTIVE');
  ctx.font = `13.5px ${BODY_FONT}`;
  wrapText(ctx, G.objective || 'Climb the Gâteau.', w - 28).slice(0, 2).forEach((line, i) => {
    text(ctx, line, x + 14, y + 46 + i * 18, `13.5px ${BODY_FONT}`, COLORS.choc);
  });
  y += 84;
  // Relics
  panelCard(ctx, x, y, w, 92, 'RELICS', `${run.relics.length} owned`);
  if (!run.relics.length) {
    text(ctx, 'None yet — elites and caches hold them.', x + 14, y + 52, `12.5px ${BODY_FONT}`, COLORS.soft);
  }
  run.relics.slice(0, 12).forEach((id, i) => {
    const def = relicDef(id);
    const rx = x + 30 + (i % 6) * 48;
    const ry = y + 52 + Math.floor(i / 6) * 0;
    circle(ctx, rx, ry, 19, '#fdeed3', 2.5);
    drawIcon(ctx, def.icon, rx, ry, 30, COLORS.berry);
    if (isHover(G, 'relic', id)) {
      G.tooltip = `${def.name} — ${def.text}`;
    }
    hit(G, rx - 19, ry - 19, 38, 38, 'relic', id);
  });
  if (run.relics.length) {
    const last = relicDef(run.relics[run.relics.length - 1]);
    text(ctx, last.name, x + 14, y + 80, `italic 12px ${BODY_FONT}`, COLORS.soft);
  }
  y += 100;
  // Deck counts
  panelCard(ctx, x, y, w, 66, 'YOUR DECK', `${run.deck.length} cards`);
  const c = G.combat;
  const counts = c && G.screen === 'combat'
    ? [['Draw', c.drawPile.length], ['Hand', c.hand.length], ['Discard', c.discard.length], ['Exhaust', c.exhaust.length]]
    : [['Deck', run.deck.length], ['Relics', run.relics.length], ['Score', runScore(run, false)], ['Badges', `${run.badges.size}/6`]];
  counts.forEach(([label, value], i) => {
    const cx = x + 14 + i * 76;
    rr(ctx, cx, y + 38, 68, 22, 8, '#fdeed3', 2);
    text(ctx, `${label} ${value}`,
      cx + 34, y + 50, `bold 11.5px ${BODY_FONT}`, COLORS.choc, 'center');
  });
  y += 74;
  // Badges
  panelCard(ctx, x, y, w, 96, 'BADGES', `${run.badges.size}/${BADGES.length}`);
  BADGES.forEach((badge, i) => {
    const bx = x + 14 + (i % 3) * 102;
    const by = y + 38 + Math.floor(i / 3) * 28;
    const earned = run.badges.has(badge.id);
    rr(ctx, bx, by, 96, 24, 12, earned ? '#f7d774' : '#efe3d0', 2);
    drawIcon(ctx, badge.icon, bx + 14, by + 12, 17, earned ? COLORS.berry : '#b3a284');
    text(ctx, badge.name.split(' ')[0], bx + 26, by + 13,
      `bold 10.5px ${BODY_FONT}`, earned ? COLORS.choc : '#b3a284');
    if (isHover(G, 'badge', badge.id)) G.tooltip = `${badge.name} — ${badge.text}${earned ? ' ✓' : ''}`;
    hit(G, bx, by, 96, 24, 'badge', badge.id);
  });
  y += 104;
  // Log
  const logH = PANEL.y + PANEL.h - y;
  panelCard(ctx, x, y, w, logH, 'PANTRY LOG');
  const lines = G.log.slice(-Math.floor((logH - 42) / 17));
  lines.forEach((line, i) => {
    ctx.font = `12px ${BODY_FONT}`;
    const clipped = ctx.measureText(line).width > w - 28
      ? `${line.slice(0, 38)}…` : line;
    text(ctx, clipped, x + 14, y + 46 + i * 17, `12px ${BODY_FONT}`,
      i === lines.length - 1 ? COLORS.choc : COLORS.soft);
  });
}

// ---------------------------------------------------------------- combat
function statusChips(ctx, statuses, cx, y) {
  const entries = Object.entries(statuses).filter(([, n]) => n > 0);
  if (!entries.length) return;
  const chipW = 74;
  const totalW = entries.length * (chipW + 6) - 6;
  let x = cx - totalW / 2;
  for (const [status, n] of entries) {
    const info = STATUS_INFO[status];
    rr(ctx, x, y, chipW, 21, 10, info.color, 2);
    text(ctx, `${info.short} ${n}`, x + chipW / 2, y + 11, `bold 10.5px ${BODY_FONT}`, '#ffffff', 'center');
    x += chipW + 6;
  }
}

function hpBar(ctx, cx, y, w, hp, maxHp, block) {
  rr(ctx, cx - w / 2, y, w, 17, 8, 'rgba(74,44,26,0.75)', 2);
  const frac = Math.max(0, hp / maxHp);
  if (frac > 0) {
    rr(ctx, cx - w / 2 + 2, y + 2, (w - 4) * frac, 13, 6,
      frac > 0.35 ? '#7ab648' : COLORS.red, 0);
  }
  text(ctx, `${hp}/${maxHp}`, cx, y + 9, `bold 12px ${BODY_FONT}`, '#ffffff', 'center');
  if (block > 0) {
    circle(ctx, cx - w / 2 - 4, y + 8, 13, COLORS.mint, 2.5);
    text(ctx, `${block}`, cx - w / 2 - 4, y + 9, `bold 12px ${BODY_FONT}`, '#ffffff', 'center');
  }
}

function drawCombat(ctx, G, t) {
  const c = G.combat;
  const run = G.run;
  drawBakery(ctx, ARENA.x, ARENA.y, ARENA.w, ARENA.h, t, false);
  // Banner pill
  const banner = c.phase === 'won' ? 'Victory! The tier is yours.'
    : c.selected >= 0 ? 'Choose a target for your card'
      : c.phase === 'enemy' ? 'Enemy turn — intents resolve…'
        : c.banner;
  ctx.font = `bold 16px ${TITLE_FONT}`;
  const bw = Math.min(ARENA.w - 60, ctx.measureText(banner).width + 52);
  rr(ctx, ARENA.x + (ARENA.w - bw) / 2, ARENA.y + 14, bw, 36, 18, 'rgba(74,44,26,0.88)', 2.5);
  text(ctx, banner, ARENA.x + ARENA.w / 2, ARENA.y + 33, `bold 16px ${TITLE_FONT}`, '#ffd94d', 'center');

  const groundY = ARENA.y + ARENA.h - 96;
  // Hero
  const heroX = ARENA.x + 250;
  drawHero(ctx, heroX, groundY, 1.18, t, G.heroFlash || 0);
  text(ctx, 'Dame Madeleine', heroX, groundY + 26, `bold 15px ${TITLE_FONT}`, COLORS.choc, 'center');
  hpBar(ctx, heroX, groundY + 38, 150, run.hp, run.maxHp, c.block);
  statusChips(ctx, c.statuses, heroX, groundY + 60);

  // Foes
  const positions = c.foes.length === 1 ? [660]
    : c.foes.length === 2 ? [580, 790]
      : [520, 670, 820];
  c.foes.forEach((foe, i) => {
    const def = foeDef(foe.defId);
    const fx = ARENA.x + positions[i];
    const scale = foe.boss ? 1.55 : foe.elite ? 1.3 : 1.08;
    foe.screenX = fx;
    foe.screenY = groundY - 110 * scale;
    const targeting = c.selected >= 0 && c.phase === 'player';
    if (targeting) {
      ctx.save();
      ctx.strokeStyle = COLORS.gold;
      ctx.lineWidth = 4;
      ctx.setLineDash([10, 7]);
      ctx.beginPath();
      ctx.ellipse(fx, groundY - 78 * scale, 74 * scale, 96 * scale, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }
    drawFoe(ctx, def, fx, groundY, scale, t, foe.flash, foe.shake);
    // Intent plate
    if (c.phase !== 'won' && foe.intent) {
      const label = `${foe.intent.label} · ${intentText(foe)}`;
      ctx.font = `bold 13px ${BODY_FONT}`;
      const iw = ctx.measureText(label).width + 46;
      const iy = groundY - 196 * scale;
      const danger = foe.intent.intent === 'attack';
      rr(ctx, fx - iw / 2, iy, iw, 30, 15, danger ? '#7c2422' : 'rgba(74,44,26,0.9)', 2.5);
      drawIcon(ctx, intentIcon(foe.intent.intent), fx - iw / 2 + 18, iy + 15, 21,
        danger ? '#ffd94d' : '#bfe6dd');
      text(ctx, label, fx + 12, iy + 16, `bold 13px ${BODY_FONT}`, '#ffffff', 'center');
    }
    text(ctx, foe.name, fx, groundY + 26, `bold 15px ${TITLE_FONT}`,
      foe.elite || foe.boss ? COLORS.berry : COLORS.choc, 'center');
    hpBar(ctx, fx, groundY + 38, 150, foe.hp, foe.maxHp, foe.block);
    statusChips(ctx, foe.statuses, fx, groundY + 60);
    hit(G, fx - 78, groundY - 190 * scale, 156, 210 * scale, 'foe', foe.uid);
  });

  // Turn counter
  rr(ctx, ARENA.x + 16, ARENA.y + 14, 104, 36, 18, 'rgba(74,44,26,0.88)', 2.5);
  text(ctx, `TURN ${c.turn}`, ARENA.x + 68, ARENA.y + 33,
    `bold 14px ${BODY_FONT}`, '#ffd94d', 'center');
}

function drawHand(ctx, G, t) {
  const c = G.combat;
  rr(ctx, HAND.x, HAND.y, HAND.w, HAND.h, 16, '#f7e3c8', 3);
  // Sugar orb
  const orbX = HAND.x + 74;
  const orbY = HAND.y + 64;
  circle(ctx, orbX, orbY, 44, COLORS.paper, 3.5);
  drawIcon(ctx, 'cube', orbX, orbY - 12, 38, COLORS.pink);
  text(ctx, `${c.sugar}/${c.maxSugar}`, orbX, orbY + 21, `bold 19px ${BODY_FONT}`, COLORS.berry, 'center');
  text(ctx, 'SUGAR', orbX, orbY + 58, `bold 12px ${BODY_FONT}`, COLORS.choc, 'center');
  // Draw pile
  drawCardBack(ctx, HAND.x + 42, HAND.y + 140, 62, 82, c.drawPile.length, 'Draw');
  // Discard pile
  drawCardBack(ctx, HAND.x + HAND.w - 104, HAND.y + 140, 62, 82, c.discard.length, 'Discard');
  // End turn + utility buttons
  button(ctx, G, HAND.x + HAND.w - 142, HAND.y + 34, 128, 56,
    c.phase === 'enemy' ? '…' : 'End Turn ⏵', 'end-turn', null,
    { disabled: c.phase !== 'player', fontSize: 17 });
  button(ctx, G, HAND.x + HAND.w - 142, HAND.y + 100, 60, 34, 'Deck', 'view-deck', null,
    { fill: COLORS.mint, hoverFill: '#3aa79b', fontSize: 13 });
  button(ctx, G, HAND.x + HAND.w - 74, HAND.y + 100, 60, 34, G.muted ? 'Muted' : 'Sound', 'mute', null,
    { fill: COLORS.mint, hoverFill: '#3aa79b', fontSize: 13 });

  // Fanned hand
  const n = c.hand.length;
  if (!n) {
    text(ctx, c.phase === 'player' ? 'No cards in hand — End Turn when ready.' : '',
      HAND.x + HAND.w / 2, HAND.y + 120, `italic 15px ${BODY_FONT}`, COLORS.soft, 'center');
    return;
  }
  const cardW = 152;
  const cardH = 200;
  const spacing = Math.min(122, 548 / Math.max(1, n - 1));
  const totalW = spacing * (n - 1) + cardW;
  const startX = HAND.x + (HAND.w - totalW) / 2;
  const baseY = HAND.y + 14;
  c.hand.forEach((inst, i) => {
    const mid = (n - 1) / 2;
    const offset = i - mid;
    const hovered = isHover(G, 'card', i);
    const selected = c.selected === i;
    const lift = selected ? 30 : hovered ? 18 : 0;
    const x = startX + i * spacing;
    const y = baseY + Math.abs(offset) * 7 - lift;
    const playable = canPlay(G, i);
    drawCard(ctx, inst, x, y, cardW, cardH, {
      rotate: offset * 0.045,
      glow: selected || (hovered && playable),
      dim: !playable && c.phase === 'player',
    });
    // Keyboard hint
    circle(ctx, x + cardW - 12, y + 12, 11, 'rgba(74,44,26,0.85)', 0);
    text(ctx, `${i + 1}`, x + cardW - 12, y + 13, `bold 11px ${BODY_FONT}`, '#ffd94d', 'center');
    hit(G, x, y, cardW, cardH, 'card', i);
  });
}

export function drawFloaters(ctx, G) {
  for (const f of G.floaters) {
    ctx.save();
    ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
    ctx.font = `bold ${f.big ? 30 : 21}px ${TITLE_FONT}`;
    ctx.textAlign = 'center';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(255,246,232,0.9)';
    ctx.strokeText(f.text, f.x, f.y);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
    ctx.restore();
  }
}

export function drawTooltip(ctx, G) {
  if (!G.tooltip) return;
  ctx.font = `13px ${BODY_FONT}`;
  const w = Math.min(420, ctx.measureText(G.tooltip).width + 28);
  const x = Math.min(W - w - 12, Math.max(12, G.mouse.x - w / 2));
  const y = Math.max(62, G.mouse.y - 52);
  rr(ctx, x, y, w, 34, 10, 'rgba(74,44,26,0.94)', 2);
  text(ctx, G.tooltip, x + w / 2, y + 18, `13px ${BODY_FONT}`, COLORS.cream, 'center');
  G.tooltip = null;
}

export function drawCombatScreen(ctx, G, t) {
  drawTopBar(ctx, G);
  drawCombat(ctx, G, t);
  drawHand(ctx, G, t);
  drawPanel(ctx, G, t);
  drawFloaters(ctx, G);
}

export { drawPanel, panelCard };
