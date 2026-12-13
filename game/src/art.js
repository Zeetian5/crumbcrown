// art.js — all of Crumbcrown's drawing: Dame Madeleine, the pantry
// monsters (one parametric painter per body shape), and the icon set
// used on cards, relics, intents and map nodes. Canvas paths only.

export const INK = '#4a2c1a';

function outline(ctx, width) {
  ctx.strokeStyle = INK;
  ctx.lineWidth = width || 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
}

export function ellipse(ctx, x, y, rx, ry, fill, strokeWidth) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (strokeWidth !== 0) { outline(ctx, strokeWidth); ctx.stroke(); }
}

export function circle(ctx, x, y, r, fill, strokeWidth) {
  ellipse(ctx, x, y, r, r, fill, strokeWidth);
}

export function rr(ctx, x, y, w, h, r, fill, strokeWidth) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (strokeWidth !== 0) { outline(ctx, strokeWidth); ctx.stroke(); }
}

function eyes(ctx, x, y, gap, r, angry) {
  for (const s of [-1, 1]) {
    circle(ctx, x + s * gap, y, r, '#ffffff', 2.5);
    circle(ctx, x + s * gap + (angry ? -s * r * 0.25 : 0), y + r * 0.1, r * 0.45, INK, 0);
    if (angry) {
      ctx.beginPath();
      ctx.moveTo(x + s * gap - r * 1.1, y - r * 1.5);
      ctx.lineTo(x + s * gap + s * r * 0.4, y - r * 0.7);
      outline(ctx, 3.5);
      ctx.stroke();
    }
  }
}

function mouth(ctx, x, y, w, teeth) {
  ctx.beginPath();
  ctx.moveTo(x - w, y);
  ctx.quadraticCurveTo(x, y + w * 0.9, x + w, y);
  ctx.quadraticCurveTo(x, y + w * 0.35, x - w, y);
  ctx.fillStyle = '#5d2a2a';
  ctx.fill();
  outline(ctx, 2.5);
  ctx.stroke();
  if (teeth) {
    ctx.fillStyle = '#ffffff';
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(x + i * w * 0.55 - 4, y + 2);
      ctx.lineTo(x + i * w * 0.55 + 4, y + 2);
      ctx.lineTo(x + i * w * 0.55, y + 11);
      ctx.closePath();
      ctx.fill();
    }
  }
}

function shadow(ctx, x, y, rx) {
  ctx.save();
  ctx.globalAlpha = 0.18;
  ellipse(ctx, x, y, rx, rx * 0.22, '#4a2c1a', 0);
  ctx.restore();
}

// Dame Madeleine: cupcake-helm knight with a whisk lance and tart shield.
export function drawHero(ctx, x, y, s, t, flash) {
  const bob = Math.sin(t * 2.2) * 3 * s;
  shadow(ctx, x, y + 6 * s, 52 * s);
  ctx.save();
  ctx.translate(x, y + bob);
  ctx.scale(s, s);
  if (flash > 0) ctx.globalAlpha = 1 - flash * 0.35;
  // Cape
  ctx.beginPath();
  ctx.moveTo(-18, -118);
  ctx.quadraticCurveTo(-58, -60, -44, -4);
  ctx.quadraticCurveTo(-20, -16, -8, -30);
  ctx.closePath();
  ctx.fillStyle = '#b03a5b';
  ctx.fill();
  outline(ctx, 3);
  ctx.stroke();
  // Boots and legs
  rr(ctx, -24, -34, 16, 30, 6, '#6b4a2f');
  rr(ctx, 8, -34, 16, 30, 6, '#6b4a2f');
  ellipse(ctx, -18, -2, 14, 6, '#4a2c1a');
  ellipse(ctx, 20, -2, 14, 6, '#4a2c1a');
  // Dress / tunic (strawberry)
  ctx.beginPath();
  ctx.moveTo(-26, -118);
  ctx.lineTo(26, -118);
  ctx.lineTo(38, -28);
  ctx.quadraticCurveTo(0, -16, -38, -28);
  ctx.closePath();
  ctx.fillStyle = '#e2708a';
  ctx.fill();
  outline(ctx, 3);
  ctx.stroke();
  // Apron
  ctx.beginPath();
  ctx.moveTo(-16, -104);
  ctx.lineTo(16, -104);
  ctx.lineTo(22, -36);
  ctx.quadraticCurveTo(0, -28, -22, -36);
  ctx.closePath();
  ctx.fillStyle = '#fff6e8';
  ctx.fill();
  outline(ctx, 2.5);
  ctx.stroke();
  circle(ctx, 0, -78, 7, '#d94f70', 2.5);
  // Belt
  rr(ctx, -27, -104, 54, 9, 4, '#8a5a33');
  circle(ctx, 0, -99, 6, '#e8b93e', 2.5);
  // Tart shield (left arm)
  ctx.save();
  ctx.translate(-40, -84);
  circle(ctx, 0, 0, 27, '#d99a4e');
  circle(ctx, 0, 0, 20, '#f2c14e', 2.5);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2 - Math.PI / 2;
    circle(ctx, Math.cos(a) * 11, Math.sin(a) * 11, 5.5, i % 2 ? '#d94f70' : '#6aa84f', 2);
  }
  circle(ctx, 0, 0, 6, '#fff6e8', 2.5);
  ctx.restore();
  // Whisk lance (right arm, angled up)
  ctx.save();
  ctx.translate(34, -92);
  ctx.rotate(0.5 + Math.sin(t * 2.2) * 0.04);
  rr(ctx, -3, -6, 7, 52, 3, '#8a5a33');
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(0, -4);
    ctx.quadraticCurveTo(i * 11, -34, i * 3.5, -58);
    ctx.strokeStyle = '#9fb4c0';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  circle(ctx, 0, -60, 5, '#e8b93e', 2);
  ctx.restore();
  // Head
  circle(ctx, 0, -136, 24, '#ffd9b3');
  // Hair buns
  circle(ctx, -24, -150, 10, '#7c4a21');
  circle(ctx, 24, -150, 10, '#7c4a21');
  // Cupcake helm: wrapper + frosting swirl + cherry (sits above the eyes)
  ctx.beginPath();
  ctx.moveTo(-25, -156);
  ctx.lineTo(25, -156);
  ctx.lineTo(19, -138);
  ctx.lineTo(-19, -138);
  ctx.closePath();
  ctx.fillStyle = '#2e8f86';
  ctx.fill();
  outline(ctx, 3);
  ctx.stroke();
  for (let i = -2; i <= 2; i++) {
    ctx.beginPath();
    ctx.moveTo(i * 9, -155);
    ctx.lineTo(i * 7, -140);
    ctx.strokeStyle = 'rgba(74,44,26,0.35)';
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ellipse(ctx, 0, -160, 24, 11, '#fff0f5');
  ellipse(ctx, 0, -169, 16, 9, '#ffd6e4');
  ellipse(ctx, 0, -176, 9, 7, '#fff0f5');
  circle(ctx, 0, -185, 7, '#d94f70');
  ctx.beginPath();
  ctx.moveTo(0, -191);
  ctx.quadraticCurveTo(6, -199, 12, -197);
  ctx.strokeStyle = '#4d7c3a';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  // Face: determined smile
  eyes(ctx, 0, -134, 9, 4.6, false);
  ctx.beginPath();
  ctx.arc(0, -124, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  outline(ctx, 2.5);
  ctx.stroke();
  circle(ctx, -15, -126, 4.5, 'rgba(232,120,150,0.55)', 0);
  circle(ctx, 15, -126, 4.5, 'rgba(232,120,150,0.55)', 0);
  ctx.restore();
}

// Pantry monsters. `def` carries shape/body/accent/detail; scale s is
// roughly 1 for a normal foe, 1.5 for elites, 1.9 for the boss.
export function drawFoe(ctx, def, x, y, s, t, flash, shake) {
  const bob = Math.sin(t * 2.6 + x * 0.05) * 3 * s;
  const wob = Math.sin(t * 5 + x) * (shake > 0 ? shake * 6 : 0);
  shadow(ctx, x, y + 6 * s, 48 * s);
  ctx.save();
  ctx.translate(x + wob, y + bob);
  ctx.scale(s, s);
  if (flash > 0) ctx.globalAlpha = 1 - flash * 0.4;
  const B = def.body;
  const A = def.accent;
  switch (def.shape) {
    case 'blob': {
      ctx.beginPath();
      ctx.moveTo(-44, 0);
      ctx.quadraticCurveTo(-48, -62, -20, -84);
      ctx.quadraticCurveTo(0, -100, 22, -82);
      ctx.quadraticCurveTo(48, -60, 44, 0);
      ctx.quadraticCurveTo(22, -8, 0, 0);
      ctx.quadraticCurveTo(-22, -8, -44, 0);
      ctx.fillStyle = B; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      ellipse(ctx, -14, -72, 12, 7, 'rgba(255,255,255,0.5)', 0);
      for (const [sx, sy] of [[-26, -40], [18, -52], [28, -26], [-8, -20]]) {
        ellipse(ctx, sx, sy, 3, 4.5, A, 0);
      }
      eyes(ctx, 0, -58, 13, 6.5, true);
      mouth(ctx, 0, -38, 13, true);
      break;
    }
    case 'imp': {
      ellipse(ctx, 0, -48, 27, 52, B);
      for (const [sx, sy] of [[-14, -70], [12, -52], [-10, -30], [14, -84]]) {
        circle(ctx, sx, sy, 4, A, 0);
      }
      // Spear
      ctx.save(); ctx.translate(34, -60); ctx.rotate(0.25);
      rr(ctx, -2.5, -46, 5, 92, 2, '#8a5a33');
      ctx.beginPath(); ctx.moveTo(0, -66); ctx.lineTo(8, -44); ctx.lineTo(-8, -44); ctx.closePath();
      ctx.fillStyle = '#c9d4dc'; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
      ctx.restore();
      // Leaf hair
      ellipse(ctx, -8, -102, 12, 6, '#4d7c3a');
      ellipse(ctx, 8, -104, 12, 6, '#5d8f47');
      eyes(ctx, 0, -72, 11, 6, true);
      mouth(ctx, 0, -54, 11, true);
      ellipse(ctx, -16, -2, 12, 5, A);
      ellipse(ctx, 16, -2, 12, 5, A);
      break;
    }
    case 'mite': {
      for (const sgn of [-1, 1]) {
        for (let i = 0; i < 3; i++) {
          ctx.beginPath();
          ctx.moveTo(sgn * 26, -26 - i * 12);
          ctx.lineTo(sgn * (48 + i * 4), -8 - i * 10);
          outline(ctx, 4); ctx.stroke();
        }
      }
      circle(ctx, 0, -42, 36, B);
      for (const [sx, sy, r] of [[-18, -58, 9], [14, -66, 7], [22, -34, 8], [-24, -30, 6]]) {
        circle(ctx, sx, sy, r, 'rgba(71,96,63,0.65)', 0);
      }
      eyes(ctx, 0, -48, 12, 6, true);
      mouth(ctx, 0, -30, 12, true);
      break;
    }
    case 'crab': {
      for (const sgn of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(sgn * 34, -18);
        ctx.lineTo(sgn * 56, -2);
        outline(ctx, 5); ctx.stroke();
        // Claws
        circle(ctx, sgn * 52, -52, 17, B);
        ctx.beginPath();
        ctx.moveTo(sgn * 52, -52);
        ctx.lineTo(sgn * 68, -64);
        ctx.lineTo(sgn * 60, -44);
        ctx.closePath();
        ctx.fillStyle = A; ctx.fill(); outline(ctx, 3); ctx.stroke();
      }
      ellipse(ctx, 0, -44, 46, 36, B);
      ctx.beginPath();
      ctx.moveTo(-46, -44);
      ctx.quadraticCurveTo(0, -92, 46, -44);
      ctx.quadraticCurveTo(0, -64, -46, -44);
      ctx.fillStyle = '#e8b93e'; ctx.fill(); outline(ctx, 3); ctx.stroke();
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 16, -80 + Math.abs(i) * 6);
        ctx.quadraticCurveTo(i * 18, -58, i * 15, -46);
        ctx.strokeStyle = 'rgba(74,44,26,0.4)'; ctx.lineWidth = 2.5; ctx.stroke();
      }
      eyes(ctx, 0, -52, 13, 6, true);
      mouth(ctx, 0, -34, 12, true);
      break;
    }
    case 'bat': {
      for (const sgn of [-1, 1]) {
        const flap = Math.sin(t * 9) * 10;
        ctx.beginPath();
        ctx.moveTo(sgn * 18, -64);
        ctx.quadraticCurveTo(sgn * 58, -96 - flap, sgn * 66, -58 - flap);
        ctx.quadraticCurveTo(sgn * 48, -66, sgn * 44, -44);
        ctx.quadraticCurveTo(sgn * 30, -54, sgn * 18, -44);
        ctx.closePath();
        ctx.fillStyle = A; ctx.fill(); outline(ctx, 3); ctx.stroke();
      }
      ellipse(ctx, 0, -52, 26, 36, B);
      ctx.beginPath();
      ctx.moveTo(0, -88);
      ctx.quadraticCurveTo(4, -102, 14, -104);
      ctx.strokeStyle = '#4d7c3a'; ctx.lineWidth = 5; ctx.stroke();
      eyes(ctx, 0, -64, 10, 5.5, true);
      mouth(ctx, 0, -46, 10, true);
      break;
    }
    case 'ogre': {
      ellipse(ctx, 0, -58, 48, 62, B);
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.ellipse(0, -58, 48 - i * 12, 62 - i * 12, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(122,90,160,0.55)'; ctx.lineWidth = 3; ctx.stroke();
      }
      // Sprout
      ctx.beginPath(); ctx.moveTo(0, -118); ctx.quadraticCurveTo(-4, -140, -18, -144);
      ctx.strokeStyle = '#4d7c3a'; ctx.lineWidth = 5; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(0, -118); ctx.quadraticCurveTo(6, -142, 20, -146);
      ctx.stroke();
      // Arms
      ellipse(ctx, -52, -52, 13, 26, B);
      ellipse(ctx, 52, -52, 13, 26, B);
      eyes(ctx, 0, -78, 15, 7, true);
      mouth(ctx, 0, -52, 16, true);
      ellipse(ctx, -20, -2, 15, 6, A);
      ellipse(ctx, 20, -2, 15, 6, A);
      break;
    }
    case 'knight': {
      const wobble = Math.sin(t * 6) * 0.03;
      ctx.rotate(wobble);
      rr(ctx, -34, -104, 68, 100, 26, B);
      ellipse(ctx, -12, -88, 13, 8, 'rgba(255,255,255,0.45)', 0);
      // Plume + visor
      ctx.beginPath();
      ctx.moveTo(0, -104);
      ctx.quadraticCurveTo(26, -128, 40, -112);
      ctx.quadraticCurveTo(18, -106, 6, -96);
      ctx.closePath();
      ctx.fillStyle = '#d94f70'; ctx.fill(); outline(ctx, 3); ctx.stroke();
      rr(ctx, -26, -84, 52, 12, 6, '#54402a');
      circle(ctx, -11, -78, 4, '#ffd94d', 0);
      circle(ctx, 11, -78, 4, '#ffd94d', 0);
      // Lance
      ctx.save(); ctx.translate(44, -64); ctx.rotate(0.35);
      rr(ctx, -3, -58, 6, 104, 3, '#8a5a33');
      ctx.beginPath(); ctx.moveTo(0, -82); ctx.lineTo(9, -56); ctx.lineTo(-9, -56); ctx.closePath();
      ctx.fillStyle = '#c9d4dc'; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
      ctx.restore();
      // Shield
      ctx.save(); ctx.translate(-42, -52);
      ctx.beginPath();
      ctx.moveTo(-18, -24); ctx.lineTo(18, -24); ctx.lineTo(18, 8);
      ctx.quadraticCurveTo(0, 28, -18, 8); ctx.closePath();
      ctx.fillStyle = '#e8b93e'; ctx.fill(); outline(ctx, 3); ctx.stroke();
      circle(ctx, 0, -4, 7, '#d94f70', 2.5);
      ctx.restore();
      mouth(ctx, 0, -52, 11, true);
      break;
    }
    case 'golem': {
      rr(ctx, -40, -52, 80, 50, 10, B);
      rr(ctx, -30, -104, 60, 56, 12, B);
      for (const [sx, sy, r] of [[-16, -84, 8], [14, -70, 6], [-24, -30, 9], [20, -24, 7], [2, -40, 5]]) {
        circle(ctx, sx, sy, r, 'rgba(166,124,28,0.6)', 0);
      }
      rr(ctx, -58, -84, 20, 62, 9, B);
      rr(ctx, 38, -84, 20, 62, 9, B);
      eyes(ctx, 0, -82, 13, 6, true);
      rr(ctx, -14, -62, 28, 8, 4, '#5d2a2a');
      break;
    }
    case 'witch': {
      // Cauldron body
      ctx.beginPath();
      ctx.moveTo(-42, -64);
      ctx.quadraticCurveTo(-46, -8, 0, -4);
      ctx.quadraticCurveTo(46, -8, 42, -64);
      ctx.closePath();
      ctx.fillStyle = '#3d3350'; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      ellipse(ctx, 0, -64, 42, 11, '#7ab648');
      for (const [sx, r] of [[-22, 6], [4, 8], [24, 5]]) {
        circle(ctx, sx, -68 - Math.sin(t * 4 + sx) * 2, r, '#a8d97a', 2);
      }
      // Head + hat
      circle(ctx, 0, -92, 21, '#b8d97a');
      ctx.beginPath();
      ctx.moveTo(-30, -104); ctx.lineTo(30, -104); ctx.lineTo(6, -152); ctx.lineTo(-4, -152);
      ctx.closePath();
      ctx.fillStyle = '#54402a'; ctx.fill(); outline(ctx, 3); ctx.stroke();
      ellipse(ctx, 0, -104, 34, 7, '#54402a');
      eyes(ctx, 0, -94, 9, 5, true);
      mouth(ctx, 0, -80, 10, true);
      // Ladle
      ctx.save(); ctx.translate(46, -70); ctx.rotate(-0.4);
      rr(ctx, -2.5, -44, 5, 70, 2, '#8a5a33');
      circle(ctx, 0, -50, 10, '#9fb4c0');
      ctx.restore();
      break;
    }
    case 'lancer': {
      ellipse(ctx, 0, -54, 28, 56, B);
      for (let i = 0; i < 4; i++) {
        ctx.beginPath();
        ctx.moveTo(-26, -92 + i * 24);
        ctx.quadraticCurveTo(0, -78 + i * 24, 26, -92 + i * 24);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 4; ctx.stroke();
      }
      // Anise-star helm
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ellipse(ctx, Math.cos(a) * 15, -116 + Math.sin(a) * 9, 9, 5, '#8a5a33');
      }
      circle(ctx, 0, -116, 7, '#c9853e');
      ctx.save(); ctx.translate(40, -66); ctx.rotate(0.3);
      rr(ctx, -3, -64, 6, 118, 3, '#2a2138');
      ctx.beginPath(); ctx.moveTo(0, -90); ctx.lineTo(9, -62); ctx.lineTo(-9, -62); ctx.closePath();
      ctx.fillStyle = '#d94f70'; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
      ctx.restore();
      eyes(ctx, 0, -76, 11, 6, true);
      mouth(ctx, 0, -56, 11, true);
      break;
    }
    case 'mimic': {
      ellipse(ctx, 0, -78, 44, 26, B);
      rr(ctx, -44, -62, 88, 18, 8, '#fff0f5');
      ellipse(ctx, 0, -34, 44, 26, B);
      for (const sx of [-26, -8, 12, 28]) circle(ctx, sx, -84, 3.5, A, 0);
      eyes(ctx, 0, -82, 14, 6.5, true);
      // The filling is teeth.
      ctx.fillStyle = '#ffffff';
      for (let i = 0; i < 6; i++) {
        const tx = -36 + i * 14;
        ctx.beginPath();
        ctx.moveTo(tx, -62); ctx.lineTo(tx + 10, -62); ctx.lineTo(tx + 5, -48);
        ctx.closePath(); ctx.fill(); outline(ctx, 2); ctx.stroke();
      }
      ellipse(ctx, -18, -4, 13, 5, A);
      ellipse(ctx, 18, -4, 13, 5, A);
      break;
    }
    case 'troll': {
      ellipse(ctx, 0, -56, 50, 60, B);
      for (const [sx, sy] of [[-28, -84], [20, -96], [34, -60], [-36, -44]]) {
        circle(ctx, sx, sy, 6, 'rgba(255,255,255,0.35)', 0);
      }
      ellipse(ctx, -56, -50, 14, 30, B);
      ellipse(ctx, 56, -50, 14, 30, B);
      // Cocoa club
      ctx.save(); ctx.translate(62, -84); ctx.rotate(0.5);
      rr(ctx, -6, -52, 13, 66, 6, '#7c4a21');
      ellipse(ctx, 0, -58, 15, 20, '#8a5a33');
      ctx.restore();
      eyes(ctx, 0, -80, 15, 7, true);
      mouth(ctx, 0, -54, 17, true);
      ellipse(ctx, -22, -2, 16, 6, A);
      ellipse(ctx, 22, -2, 16, 6, A);
      break;
    }
    case 'meringue': {
      // Stacked peaks gown
      for (let i = 0; i < 4; i++) {
        const w = 52 - i * 9;
        const yy = -14 - i * 26;
        ctx.beginPath();
        ctx.moveTo(-w, yy);
        ctx.quadraticCurveTo(-w * 0.4, yy - 30, 0, yy - 34);
        ctx.quadraticCurveTo(w * 0.4, yy - 30, w, yy);
        ctx.quadraticCurveTo(0, yy + 10, -w, yy);
        ctx.fillStyle = i % 2 ? '#f7e8d8' : B;
        ctx.fill(); outline(ctx, 3); ctx.stroke();
      }
      circle(ctx, 0, -128, 20, '#ffd9b3');
      ellipse(ctx, 0, -146, 17, 10, '#fff0f5');
      ellipse(ctx, 0, -154, 10, 8, '#ffd6e4');
      circle(ctx, 0, -164, 6, '#d94f70');
      eyes(ctx, 0, -130, 9, 5, true);
      mouth(ctx, 0, -116, 9, true);
      // Whisk scepter
      ctx.save(); ctx.translate(46, -96); ctx.rotate(0.45);
      rr(ctx, -3, -4, 6, 56, 3, '#8a5a33');
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath(); ctx.moveTo(0, -4);
        ctx.quadraticCurveTo(i * 10, -30, i * 3, -52);
        ctx.strokeStyle = '#9fb4c0'; ctx.lineWidth = 3.5; ctx.stroke();
      }
      ctx.restore();
      break;
    }
    case 'brine': {
      // Barrel body
      ctx.beginPath();
      ctx.moveTo(-40, -108);
      ctx.quadraticCurveTo(-54, -54, -40, -2);
      ctx.lineTo(40, -2);
      ctx.quadraticCurveTo(54, -54, 40, -108);
      ctx.closePath();
      ctx.fillStyle = '#8a5a33'; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      for (const yy of [-92, -54, -16]) {
        ctx.beginPath();
        ctx.moveTo(-48, yy); ctx.quadraticCurveTo(0, yy + 8, 48, yy);
        ctx.strokeStyle = '#54402a'; ctx.lineWidth = 6; ctx.stroke();
      }
      ellipse(ctx, 0, -108, 40, 10, B);
      // Pickle head + crown
      ellipse(ctx, 0, -128, 17, 24, B);
      for (const [sx, sy] of [[-8, -138], [7, -120]]) circle(ctx, sx, sy, 3.5, A, 0);
      ctx.beginPath();
      ctx.moveTo(-14, -146); ctx.lineTo(-14, -162); ctx.lineTo(-5, -150);
      ctx.lineTo(0, -166); ctx.lineTo(6, -150); ctx.lineTo(14, -162); ctx.lineTo(14, -146);
      ctx.closePath();
      ctx.fillStyle = '#e8b93e'; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
      eyes(ctx, 0, -132, 8, 5, true);
      mouth(ctx, 0, -116, 9, true);
      break;
    }
    case 'crust': {
      // Loaf body with scoring
      ctx.beginPath();
      ctx.moveTo(-48, -4);
      ctx.lineTo(-48, -62);
      ctx.quadraticCurveTo(-48, -112, 0, -112);
      ctx.quadraticCurveTo(48, -112, 48, -62);
      ctx.lineTo(48, -4);
      ctx.closePath();
      ctx.fillStyle = B; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 24 - 10, -104);
        ctx.quadraticCurveTo(i * 24, -92, i * 24 + 12, -100);
        ctx.strokeStyle = '#f2d5a0'; ctx.lineWidth = 5; ctx.stroke();
      }
      // Captain hat
      rr(ctx, -26, -128, 52, 14, 6, '#2e4a6b');
      rr(ctx, -18, -142, 36, 16, 6, '#2e4a6b');
      circle(ctx, 0, -121, 5, '#e8b93e', 2);
      // Serrated knife
      ctx.save(); ctx.translate(56, -66); ctx.rotate(0.4);
      rr(ctx, -3, 0, 6, 30, 3, '#54402a');
      ctx.beginPath();
      ctx.moveTo(-5, 0); ctx.lineTo(-5, -52); ctx.lineTo(4, -64); ctx.lineTo(6, 0);
      ctx.closePath();
      ctx.fillStyle = '#c9d4dc'; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
      ctx.restore();
      eyes(ctx, 0, -72, 14, 6.5, true);
      mouth(ctx, 0, -48, 14, true);
      break;
    }
    case 'souffle': {
      // Ramekin
      ctx.beginPath();
      ctx.moveTo(-56, -58);
      ctx.lineTo(-46, -2);
      ctx.lineTo(46, -2);
      ctx.lineTo(56, -58);
      ctx.closePath();
      ctx.fillStyle = '#b8c9d4'; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      for (let i = -3; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 15, -56); ctx.lineTo(i * 13, -6);
        ctx.strokeStyle = 'rgba(74,44,26,0.3)'; ctx.lineWidth = 3; ctx.stroke();
      }
      ellipse(ctx, 0, -58, 56, 12, '#8fa9ba');
      // The soufflé itself: cracked, slumped, furious.
      ctx.beginPath();
      ctx.moveTo(-50, -60);
      ctx.quadraticCurveTo(-54, -118, -24, -134);
      ctx.quadraticCurveTo(-6, -152, 14, -140);
      ctx.quadraticCurveTo(48, -128, 50, -60);
      ctx.closePath();
      ctx.fillStyle = B; ctx.fill(); outline(ctx, 3.5); ctx.stroke();
      ellipse(ctx, -16, -126, 16, 8, 'rgba(255,255,255,0.45)', 0);
      // Cracks
      ctx.strokeStyle = 'rgba(122,79,30,0.7)';
      ctx.lineWidth = 2.5;
      for (const [cx, cy] of [[-30, -104], [26, -112], [8, -84]]) {
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + 7, cy + 12);
        ctx.lineTo(cx + 1, cy + 22);
        ctx.stroke();
      }
      // Crown of burnt sugar
      ctx.beginPath();
      ctx.moveTo(-18, -142); ctx.lineTo(-18, -162); ctx.lineTo(-7, -148);
      ctx.lineTo(0, -168); ctx.lineTo(8, -148); ctx.lineTo(18, -162); ctx.lineTo(18, -142);
      ctx.closePath();
      ctx.fillStyle = '#7c4a21'; ctx.fill(); outline(ctx, 2.5); ctx.stroke();
      eyes(ctx, 0, -104, 16, 7.5, true);
      mouth(ctx, 0, -78, 18, true);
      // Arms of dripping batter
      ellipse(ctx, -60, -78, 12, 30, B);
      ellipse(ctx, 60, -78, 12, 30, B);
      break;
    }
    default: {
      circle(ctx, 0, -52, 44, B);
      eyes(ctx, 0, -62, 13, 6.5, true);
      mouth(ctx, 0, -40, 13, true);
    }
  }
  ctx.restore();
}

// Small pictograms for cards, relics, intents, nodes and badges.
// Drawn centered at (x, y) inside a box of `size`, in `color`.
export function drawIcon(ctx, icon, x, y, size, color) {
  const u = size / 24;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(u, u);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const P = (pts, fill) => {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    if (fill !== false) ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 1.6;
    ctx.stroke();
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.2;
  };
  switch (icon) {
    case 'sword':
      // Blade: a long diamond running bottom-left to top-right.
      P([[-5, 3], [6, -9], [11, -11], [9, -4], [-1, 7]]);
      // Crossguard and grip.
      ctx.beginPath(); ctx.moveTo(-8, -1); ctx.lineTo(1, 9); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, 6); ctx.lineTo(-8, 11); ctx.stroke();
      circle(ctx, -9, 12, 2.2, color, 0);
      break;
    case 'shield':
      P([[0, -11], [9, -8], [9, 2], [0, 11], [-9, 2], [-9, -8]]);
      ctx.fillStyle = 'rgba(255,255,255,0.55)';
      ctx.beginPath(); ctx.arc(0, -1, 3.4, 0, Math.PI * 2); ctx.fill();
      break;
    case 'whisk':
      for (let i = -2; i <= 2; i++) {
        ctx.beginPath();
        ctx.moveTo(0, 2);
        ctx.quadraticCurveTo(i * 5, -6, i * 1.6, -11);
        ctx.stroke();
      }
      ctx.beginPath(); ctx.moveTo(0, 2); ctx.lineTo(0, 11); ctx.stroke();
      break;
    case 'pin':
      rr(ctx, -11, -4, 22, 8, 4, color);
      ctx.beginPath(); ctx.moveTo(-11, 0); ctx.lineTo(-13, 0); ctx.moveTo(11, 0); ctx.lineTo(13, 0); ctx.stroke();
      break;
    case 'jam':
      rr(ctx, -7, -6, 14, 16, 3, color);
      rr(ctx, -8, -11, 16, 5, 2, '#8a5a33');
      circle(ctx, 0, 2, 3.4, 'rgba(255,255,255,0.6)', 0);
      break;
    case 'butter':
      P([[-10, 6], [4, 6], [10, -2], [-4, -2]]);
      P([[-4, -2], [10, -2], [10, -8], [-4, -8]]);
      break;
    case 'spice':
      for (let i = -1; i <= 1; i++) {
        ctx.beginPath();
        ctx.moveTo(i * 6, 10);
        ctx.quadraticCurveTo(i * 8, 0, i * 4, -10);
        ctx.stroke();
      }
      break;
    case 'wall':
      rr(ctx, -11, -8, 22, 16, 3, color);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-11, -2.5); ctx.lineTo(11, -2.5);
      ctx.moveTo(-11, 3); ctx.lineTo(11, 3);
      ctx.moveTo(-4, -8); ctx.lineTo(-4, -2.5);
      ctx.moveTo(4, -2.5); ctx.lineTo(4, 3);
      ctx.moveTo(-4, 3); ctx.lineTo(-4, 8);
      ctx.stroke();
      break;
    case 'berry':
      circle(ctx, -5, 3, 6, color, 1.6);
      circle(ctx, 6, 5, 5.5, color, 1.6);
      circle(ctx, 1, -5, 6, color, 1.6);
      ellipse(ctx, 1, -11, 5, 2.6, '#4d7c3a', 0);
      break;
    case 'sponge':
      rr(ctx, -10, -7, 20, 14, 5, color);
      for (const [sx, sy] of [[-5, -2], [4, 1], [-1, 4], [6, -4]]) {
        circle(ctx, sx, sy, 1.8, 'rgba(74,44,26,0.4)', 0);
      }
      break;
    case 'honey':
      P([[0, -11], [8, 2], [5, 10], [-5, 10], [-8, 2]]);
      circle(ctx, 0, 3, 3, 'rgba(255,255,255,0.55)', 0);
      break;
    case 'flour':
      circle(ctx, -5, 4, 6.5, color, 1.6);
      circle(ctx, 5, 4, 6.5, color, 1.6);
      circle(ctx, 0, -3, 7.5, color, 1.6);
      break;
    case 'milk':
      P([[-6, 11], [-6, -4], [-2, -10], [6, -10], [6, 11]]);
      ctx.fillStyle = 'rgba(255,255,255,0.6)';
      ctx.fillRect(-6, -2, 12, 4);
      break;
    case 'crumb':
      circle(ctx, -4, 2, 5, color, 1.6);
      circle(ctx, 5, -3, 4, color, 1.6);
      circle(ctx, 6, 6, 3.4, color, 1.6);
      break;
    case 'spoon':
      ellipse(ctx, 0, -6, 5.5, 7, color, 1.6);
      ctx.beginPath(); ctx.moveTo(0, 1); ctx.lineTo(0, 11); ctx.stroke();
      break;
    case 'crack':
      P([[2, -11], [-5, 0], [1, 0], [-3, 11], [7, -2], [1, -2]]);
      break;
    case 'dome':
      ctx.beginPath();
      ctx.arc(0, 6, 11, Math.PI, 0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-12, 9); ctx.lineTo(12, 9);
      ctx.strokeStyle = color; ctx.lineWidth = 2.6; ctx.stroke();
      circle(ctx, 0, -8, 3, '#d94f70', 1.4);
      break;
    case 'mold':
      circle(ctx, -4, 2, 7, color, 1.6);
      circle(ctx, 6, -4, 5.5, color, 1.6);
      circle(ctx, 5, 7, 4.5, color, 1.6);
      break;
    case 'bolt':
      P([[3, -12], [-6, 2], [0, 2], [-3, 12], [7, -3], [1, -3]]);
      break;
    case 'plate':
      ellipse(ctx, 0, 2, 12, 5, color, 1.6);
      ellipse(ctx, 0, 1, 7.5, 3, 'rgba(255,255,255,0.6)', 0);
      ctx.beginPath(); ctx.moveTo(-8, -6); ctx.quadraticCurveTo(-6, -11, -8, -13);
      ctx.moveTo(2, -6); ctx.quadraticCurveTo(4, -11, 2, -13); ctx.stroke();
      break;
    case 'shards':
      P([[0, -12], [4, 2], [0, 12], [-4, 2]]);
      P([[-9, -6], [-4, 4], [-8, 10], [-11, 2]]);
      P([[9, -6], [11, 2], [8, 10], [4, 4]]);
      break;
    case 'blade':
      P([[0, -12], [3, -4], [3, 6], [-3, 6], [-3, -4]]);
      ctx.beginPath(); ctx.moveTo(-6, 8); ctx.lineTo(6, 8); ctx.stroke();
      break;
    case 'piping':
      P([[-8, -10], [8, -10], [2, 6], [-2, 6]]);
      circle(ctx, 0, 9, 3, color, 1.4);
      break;
    case 'dough':
      ellipse(ctx, 0, 4, 11, 7.5, color, 1.6);
      ellipse(ctx, -3, 0, 6, 3.4, 'rgba(255,255,255,0.5)', 0);
      break;
    case 'cannon':
      rr(ctx, -12, -4, 17, 8, 3, color);
      circle(ctx, -6, 7, 4.5, '#54402a', 1.6);
      circle(ctx, 9, -8, 4.5, '#d94f70', 1.6);
      break;
    case 'cake':
      rr(ctx, -11, 2, 22, 9, 2, color);
      rr(ctx, -8, -6, 16, 8, 2, color);
      circle(ctx, 0, -10, 3.4, '#d94f70', 1.4);
      break;
    case 'mirror':
      ellipse(ctx, 0, -2, 8, 10, color, 1.6);
      ellipse(ctx, -2.5, -5, 3.4, 5, 'rgba(255,255,255,0.65)', 0);
      ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, 12); ctx.stroke();
      break;
    case 'cup':
      P([[-8, -6], [8, -6], [6, 8], [-6, 8]]);
      ctx.beginPath(); ctx.arc(9.5, 0, 4, -1.2, 1.2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-4, -10); ctx.quadraticCurveTo(-2, -13, -4, -15);
      ctx.moveTo(3, -10); ctx.quadraticCurveTo(5, -13, 3, -15); ctx.stroke();
      break;
    case 'crown':
      P([[-11, 8], [-11, -6], [-4, 1], [0, -10], [4, 1], [11, -6], [11, 8]]);
      break;
    case 'coin':
      circle(ctx, 0, 0, 10, color, 1.8);
      circle(ctx, 0, 0, 6.5, 'rgba(255,255,255,0.45)', 0);
      ctx.fillStyle = INK;
      ctx.font = 'bold 11px Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('G', 0, 0.5);
      break;
    case 'heart':
      ctx.beginPath();
      ctx.moveTo(0, 10);
      ctx.bezierCurveTo(-13, 0, -9, -11, -3.5, -11);
      ctx.bezierCurveTo(-1, -11, 0, -8, 0, -6);
      ctx.bezierCurveTo(0, -8, 1, -11, 3.5, -11);
      ctx.bezierCurveTo(9, -11, 13, 0, 0, 10);
      ctx.fill();
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      break;
    case 'arrow-up':
      P([[0, -12], [8, -2], [3.5, -2], [3.5, 11], [-3.5, 11], [-3.5, -2], [-8, -2]]);
      break;
    case 'hex':
      P([[0, -11], [10, -5], [10, 6], [0, 12], [-10, 6], [-10, -5]]);
      circle(ctx, 0, 0, 3.4, 'rgba(255,255,255,0.7)', 0);
      break;
    case 'plus':
      P([[-3, -11], [3, -11], [3, -3], [11, -3], [11, 3], [3, 3], [3, 11], [-3, 11], [-3, 3], [-11, 3], [-11, -3], [-3, -3]]);
      break;
    case 'door':
      rr(ctx, -8, -12, 16, 24, 7, color);
      circle(ctx, 4.5, 0, 2, '#fff6e8', 1.2);
      break;
    case 'chest':
      rr(ctx, -11, -4, 22, 13, 2, color);
      ctx.beginPath(); ctx.arc(0, -4, 11, Math.PI, 0); ctx.closePath();
      ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      rr(ctx, -3, -6, 6, 8, 1.5, '#e8b93e');
      break;
    case 'book':
      P([[0, -9], [10, -11], [10, 10], [0, 8], [-10, 10], [-10, -11]]);
      ctx.beginPath(); ctx.moveTo(0, -9); ctx.lineTo(0, 8);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      break;
    case 'mitt':
      ctx.beginPath();
      ctx.moveTo(-6, 11); ctx.lineTo(-6, -2);
      ctx.quadraticCurveTo(-6, -11, 1, -11);
      ctx.quadraticCurveTo(8, -11, 8, -3);
      ctx.lineTo(8, 2);
      ctx.quadraticCurveTo(13, -1, 13, 4);
      ctx.quadraticCurveTo(13, 9, 8, 9);
      ctx.lineTo(8, 11);
      ctx.closePath();
      ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      break;
    case 'compass':
      circle(ctx, 0, 0, 11, '#fff6e8', 1.8);
      P([[0, -9], [3, 0], [0, 9], [-3, 0]]);
      break;
    case 'pepper':
      rr(ctx, -5, -12, 10, 5, 2, '#54402a');
      P([[-6, -7], [6, -7], [8, 10], [-8, 10]]);
      break;
    case 'pod':
      ctx.beginPath();
      ctx.moveTo(-3, -12);
      ctx.quadraticCurveTo(8, 0, 3, 12);
      ctx.quadraticCurveTo(-6, 2, -3, -12);
      ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 1.6; ctx.stroke();
      break;
    case 'scale':
      ctx.beginPath();
      ctx.moveTo(0, -11); ctx.lineTo(0, 8);
      ctx.moveTo(-10, -7); ctx.lineTo(10, -7);
      ctx.stroke();
      P([[-15, 1], [-5, 1], [-10, -7]]);
      P([[5, 1], [15, 1], [10, -7]]);
      ctx.beginPath(); ctx.moveTo(-6, 11); ctx.lineTo(6, 11); ctx.stroke();
      break;
    case 'cube':
      P([[0, -11], [10, -5], [10, 6], [0, 12], [-10, 6], [-10, -5]]);
      ctx.beginPath();
      ctx.moveTo(-10, -5); ctx.lineTo(0, 1); ctx.lineTo(10, -5);
      ctx.moveTo(0, 1); ctx.lineTo(0, 12);
      ctx.strokeStyle = INK; ctx.lineWidth = 1.4; ctx.stroke();
      break;
    default:
      circle(ctx, 0, 0, 8, color, 1.6);
  }
  ctx.restore();
}
