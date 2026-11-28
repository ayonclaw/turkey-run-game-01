// All the flat vector art: the turkey, the farmer, every hazard and the dust, feather and spark
// particles. Shapes only; no images, no external fonts.

export const INK = '#1a1014';

const TURKEY = {
  body: '#8a4b2b',
  light: '#b8713f',
  dark: '#5f3220',
  tail: '#9c5a33',
  tailTip: '#ecd6ae',
  head: '#a95c37',
  wattle: '#c93b31',
  beak: '#e9a23c',
  leg: '#dd8a2b',
};

const FARMER = {
  skin: '#d59a6b',
  shirt: '#a5352f',
  plaid: '#c9605a',
  overalls: '#3d4e6e',
  strap: '#2b3854',
  boot: '#2a201a',
  hat: '#d9b262',
  band: '#7a3328',
  wood: '#8a5f3a',
  steel: '#b9c4c9',
};

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, rot) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rot || 0, 0, Math.PI * 2);
  ctx.fill();
}

function dustRing(ctx, x, y, r, alpha) {
  ctx.strokeStyle = `rgba(214, 178, 120, ${alpha})`;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.3, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawShadow(ctx, x, feetY, width, heightAbove) {
  const lift = Math.min(1, heightAbove / 220);
  const w = width * (1 - lift * 0.35);
  ctx.fillStyle = `rgba(20, 12, 14, ${0.34 * (1 - lift * 0.6)})`;
  ctx.beginPath();
  ctx.ellipse(x, feetY + 2, w, w * 0.22, 0, 0, Math.PI * 2);
  ctx.fill();
}

// --- the turkey ---------------------------------------------------------------------------------

export function drawTurkey(ctx, r, x, feetY, opts) {
  const o = opts || {};
  const scale = o.scale || 1;
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  const bob = r.grounded ? Math.sin(r.phase * 2) * 2.2 : 0;
  const airborne = !r.grounded;
  const dashLean = r.dashAnim > 0 ? 0.22 : 0;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, feetY + bob);
  ctx.scale(scale, scale);
  ctx.rotate(r.tilt * 0.55 + dashLean);
  if (o.flip) ctx.scale(-1, 1);

  // tail fan, six feathers opening behind the body
  const fan = airborne ? 1.15 : 0.85;
  for (let i = 0; i < 6; i++) {
    const angle = (-2.35 + i * 0.34) * fan - 0.18;
    ctx.save();
    ctx.translate(-17, -54);
    ctx.rotate(angle);
    ctx.fillStyle = i % 2 === 0 ? TURKEY.tail : TURKEY.dark;
    ellipse(ctx, 0, -22, 7.5, 24, 0);
    ctx.fillStyle = TURKEY.tailTip;
    ellipse(ctx, 0, -40, 5.5, 8, 0);
    ctx.restore();
  }

  // legs
  const stride = Math.sin(r.phase) * (airborne ? 0.5 : 1);
  const legPairs = [
    { x: 2, phase: stride, color: TURKEY.leg },
    { x: 15, phase: -stride, color: '#c47a26' },
  ];
  for (const leg of legPairs) {
    const hipY = -26;
    const footX = leg.x + leg.phase * 10;
    const footY = airborne ? -14 : 0;
    ctx.strokeStyle = leg.color;
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(leg.x, hipY);
    ctx.quadraticCurveTo(leg.x + leg.phase * 5, hipY * 0.5, footX, footY - 4);
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(footX, footY - 2);
    ctx.lineTo(footX + 7, footY - 2);
    ctx.moveTo(footX, footY - 2);
    ctx.lineTo(footX - 5, footY - 1);
    ctx.stroke();
  }

  // body
  const bodyY = -52 + (airborne ? -3 : 0);
  ctx.fillStyle = TURKEY.body;
  ellipse(ctx, 0, bodyY, 30, 25, -0.08);
  ctx.fillStyle = TURKEY.light;
  ellipse(ctx, 6, bodyY - 8, 21, 15, -0.1);
  ctx.fillStyle = 'rgba(255, 214, 160, 0.18)';
  ellipse(ctx, 12, bodyY - 15, 11, 6, -0.12);

  // wing: tucked while running, spread while flying
  const wingLift = airborne ? -0.9 - Math.min(1, (r.y || 0) / 220) * 0.5 : -0.1;
  ctx.save();
  ctx.translate(-2, bodyY - 6);
  ctx.rotate(wingLift);
  ctx.fillStyle = TURKEY.dark;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-26, -8, -34, 14);
  ctx.quadraticCurveTo(-16, 26, 4, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = TURKEY.tailTip;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.ellipse(-22 - i * 3, 10 + i * 2, 6, 3.2, -0.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // neck and head
  ctx.fillStyle = TURKEY.head;
  ctx.beginPath();
  ctx.moveTo(17, bodyY - 6);
  ctx.quadraticCurveTo(30, bodyY - 22, 33, bodyY - 34);
  ctx.quadraticCurveTo(41, bodyY - 30, 38, bodyY - 16);
  ctx.quadraticCurveTo(32, bodyY - 4, 20, bodyY + 2);
  ctx.closePath();
  ctx.fill();
  const headY = bodyY - 42;
  ctx.fillStyle = TURKEY.head;
  ctx.beginPath();
  ctx.arc(36, headY, 12, 0, Math.PI * 2);
  ctx.fill();

  // beak
  ctx.fillStyle = TURKEY.beak;
  ctx.beginPath();
  ctx.moveTo(46, headY - 4);
  ctx.lineTo(63, headY + 2);
  ctx.lineTo(46, headY + 7);
  ctx.closePath();
  ctx.fill();

  // snood and wattle
  ctx.fillStyle = TURKEY.wattle;
  ctx.beginPath();
  ctx.moveTo(46, headY + 2);
  ctx.quadraticCurveTo(53, headY + 9, 47, headY + 15);
  ctx.quadraticCurveTo(41, headY + 10, 43, headY + 3);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(39, headY + 10, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // eye
  ctx.fillStyle = '#fdf3e3';
  ctx.beginPath();
  ctx.arc(40, headY - 4, 3.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(41, headY - 4, 1.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = TURKEY.dark;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(36, headY - 11);
  ctx.lineTo(44, headY - 8);
  ctx.stroke();

  if (r.invuln > 0 && r.hitFlash > 0) {
    ctx.strokeStyle = 'rgba(255, 210, 140, 0.9)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(2, bodyY, 38, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  void dustRing;
}

// --- the farmer ---------------------------------------------------------------------------------

export function drawFarmer(ctx, x, feetY, t, opts) {
  const o = opts || {};
  const scale = o.scale || 1;
  const alpha = o.alpha === undefined ? 1 : o.alpha;
  const stride = Math.sin(t * 9 + (o.phase || 0));
  const bob = Math.abs(Math.cos(t * 9 + (o.phase || 0))) * 4;

  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, feetY - bob);
  ctx.scale(scale, scale);

  // legs
  ctx.strokeStyle = FARMER.overalls;
  ctx.lineWidth = 11;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-2, -54);
  ctx.lineTo(-2 + stride * 16, -22);
  ctx.lineTo(-2 + stride * 20, -2);
  ctx.moveTo(5, -54);
  ctx.lineTo(5 - stride * 16, -22);
  ctx.lineTo(5 - stride * 20, -2);
  ctx.stroke();
  ctx.fillStyle = FARMER.boot;
  ctx.beginPath();
  ctx.ellipse(-2 + stride * 20, -2, 13, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(5 - stride * 20, -2, 13, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // torso: shirt and overalls
  ctx.fillStyle = FARMER.shirt;
  roundRect(ctx, -20, -112, 42, 62, 9);
  ctx.fill();
  ctx.strokeStyle = FARMER.plaid;
  ctx.lineWidth = 3;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(-20, -104 + i * 18);
    ctx.lineTo(22, -104 + i * 18);
    ctx.moveTo(-12 + i * 12, -112);
    ctx.lineTo(-12 + i * 12, -50);
    ctx.stroke();
  }
  ctx.fillStyle = FARMER.overalls;
  roundRect(ctx, -16, -78, 35, 30, 6);
  ctx.fill();
  ctx.strokeStyle = FARMER.strap;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12, -108);
  ctx.lineTo(-10, -78);
  ctx.moveTo(16, -108);
  ctx.lineTo(16, -78);
  ctx.stroke();

  // arms: one arm swings, one hoists the pitchfork
  ctx.strokeStyle = FARMER.shirt;
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(-16, -102);
  ctx.lineTo(-26 - stride * 6, -78);
  ctx.stroke();
  ctx.strokeStyle = FARMER.skin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-26 - stride * 6, -78);
  ctx.lineTo(-30 - stride * 8, -64);
  ctx.stroke();

  // pitchfork in the farmer's grip
  ctx.save();
  ctx.translate(24, -96);
  ctx.rotate(-0.16 + stride * 0.05);
  ctx.strokeStyle = FARMER.wood;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(0, 34);
  ctx.lineTo(2, -74);
  ctx.stroke();
  ctx.strokeStyle = FARMER.steel;
  ctx.lineWidth = 3;
  for (let i = -1; i <= 1; i++) {
    ctx.beginPath();
    ctx.moveTo(2 + i * 7, -70);
    ctx.lineTo(2 + i * 9, -96);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-5, -70);
  ctx.lineTo(9, -70);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = FARMER.skin;
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(18, -96);
  ctx.lineTo(26, -82);
  ctx.stroke();

  // head
  ctx.fillStyle = FARMER.skin;
  ctx.beginPath();
  ctx.arc(4, -128, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b07a4f';
  ctx.beginPath();
  ctx.ellipse(-8, -128, 5, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // angry brows and eyes
  ctx.strokeStyle = INK;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-2, -136);
  ctx.lineTo(6, -132);
  ctx.moveTo(19, -136);
  ctx.lineTo(11, -132);
  ctx.stroke();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(3, -129, 1.8, 0, Math.PI * 2);
  ctx.arc(14, -129, 1.8, 0, Math.PI * 2);
  ctx.fill();
  // mouth, open when shouting
  ctx.fillStyle = '#4a1a18';
  if (o.shouting) {
    ctx.beginPath();
    ctx.ellipse(8, -118, 6, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f2e4cf';
    ctx.fillRect(3, -122, 10, 3);
  } else {
    ctx.fillRect(1, -119, 13, 2.5);
  }

  // straw hat
  ctx.fillStyle = FARMER.hat;
  ctx.beginPath();
  ctx.ellipse(4, -141, 27, 7, -0.05, 0, Math.PI * 2);
  ctx.fill();
  roundRect(ctx, -9, -160, 27, 20, 7);
  ctx.fill();
  ctx.fillStyle = FARMER.band;
  ctx.fillRect(-9, -148, 27, 5);
  ctx.restore();
}

export function drawShout(ctx, x, y, t) {
  const bounce = Math.sin(t * 10) * 2;
  ctx.save();
  ctx.translate(x, y + bounce);
  ctx.font = 'bold 19px "Trebuchet MS", "DejaVu Sans", sans-serif';
  const label = 'COME BACK HERE!';
  const width = Math.max(206, ctx.measureText(label).width + 34);
  ctx.fillStyle = 'rgba(252, 240, 216, 0.96)';
  ctx.strokeStyle = 'rgba(40, 20, 18, 0.5)';
  ctx.lineWidth = 2;
  roundRect(ctx, -width / 2, -36, width, 42, 12);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(18, 6);
  ctx.lineTo(28, 26);
  ctx.lineTo(2, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#7a241d';
  ctx.textAlign = 'center';
  ctx.fillText(label, 0, -8);
  ctx.restore();
}

// --- hazards ------------------------------------------------------------------------------------

function drawFence(ctx, h) {
  ctx.save();
  ctx.translate(-h.w / 2, 0);
  ctx.fillStyle = '#8a6739';
  ctx.fillRect(2, -h.h + 10, 10, h.h - 10);
  ctx.fillRect(h.w - 12, -h.h + 16, 10, h.h - 16);
  ctx.fillRect(h.w * 0.45, -h.h + 4, 9, h.h - 4);
  ctx.fillStyle = '#a9814f';
  ctx.fillRect(0, -h.h + 26, h.w, 14);
  ctx.fillRect(0, -h.h + 58, h.w, 14);
  ctx.fillStyle = 'rgba(0,0,0,0.22)';
  ctx.fillRect(0, -h.h + 38, h.w, 3);
  ctx.fillRect(0, -h.h + 70, h.w, 3);
  ctx.fillStyle = '#5f4728';
  for (const [nx, ny] of [[8, -h.h + 33], [h.w - 8, -h.h + 33], [8, -h.h + 65], [h.w * 0.48, -h.h + 65]]) {
    ctx.beginPath();
    ctx.arc(nx, ny, 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawHay(ctx, h, t) {
  ctx.save();
  ctx.translate(0, 0);
  ctx.fillStyle = '#c09038';
  ctx.beginPath();
  ctx.arc(0, -h.h * 0.52, h.w / 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8a848';
  ctx.beginPath();
  ctx.arc(-2, -h.h * 0.54, h.w / 2 - 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(120, 80, 30, 0.55)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.arc(-2, -h.h * 0.54, (h.w / 2 - 6) * (i / 4), 0.4, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = '#8a5f3a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-h.w / 2 + 8, -h.h * 0.52);
  ctx.lineTo(h.w / 2 - 8, -h.h * 0.52);
  ctx.moveTo(-h.w * 0.42, -h.h * 0.78);
  ctx.lineTo(h.w * 0.42, -h.h * 0.78);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255, 230, 160, 0.35)';
  ctx.beginPath();
  ctx.ellipse(-12, -h.h * 0.72, 14, 7, -0.4, 0, Math.PI * 2);
  ctx.fill();
  void t;
  ctx.restore();
}

function drawPitchfork(ctx, h) {
  ctx.save();
  ctx.translate(-h.w / 2, 0);
  ctx.rotate(-0.2);
  ctx.strokeStyle = '#8a5f3a';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(h.w * 0.72, 0);
  ctx.lineTo(h.w * 0.28, -h.h + 22);
  ctx.stroke();
  ctx.strokeStyle = '#b9c4c9';
  ctx.lineWidth = 4;
  for (let i = 0; i < 3; i++) {
    ctx.beginPath();
    ctx.moveTo(h.w * 0.28 + (i - 1) * 9, -h.h + 26);
    ctx.lineTo(h.w * 0.28 + (i - 1) * 12, -h.h + 2 - (i === 1 ? 8 : 0));
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(h.w * 0.16, -h.h + 26);
  ctx.lineTo(h.w * 0.4, -h.h + 26);
  ctx.stroke();
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath();
  ctx.ellipse(h.w * 0.6, 2, 22, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawOven(ctx, h, t) {
  const hw = h.w;
  const hh = h.h;
  const open = h.open;
  ctx.save();
  ctx.translate(0, 0);

  // pan body
  ctx.fillStyle = '#33302f';
  ctx.beginPath();
  ctx.moveTo(-hw / 2 + 4, -hh + 28);
  ctx.lineTo(hw / 2 - 4, -hh + 28);
  ctx.lineTo(hw / 2 - 12, -4);
  ctx.quadraticCurveTo(0, 6, -hw / 2 + 12, -4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(-hw / 2 + 14, -hh + 34, 10, hh - 48);

  // rim
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.ellipse(0, -hh + 28, hw / 2 - 4, 9, 0, 0, Math.PI * 2);
  ctx.stroke();

  // glow inside when open
  if (open > 0.05) {
    const glow = ctx.createRadialGradient(0, -hh + 22, 4, 0, -hh + 22, 70);
    glow.addColorStop(0, `rgba(255, 170, 70, ${0.75 * open})`);
    glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(-hw, -hh - 40, hw * 2, 110);
    ctx.fillStyle = `rgba(120, 26, 14, ${0.85 * open})`;
    ctx.beginPath();
    ctx.ellipse(0, -hh + 30, hw / 2 - 12, 7, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // lid on a hinge at the back, thrown open when lunging
  ctx.save();
  ctx.translate(-hw / 2 + 8, -hh + 24);
  ctx.rotate(-1.9 * open);
  ctx.fillStyle = '#4a4643';
  ctx.beginPath();
  ctx.ellipse(hw / 2 - 8, 0, hw / 2 - 6, 26, 0, Math.PI, 0);
  ctx.fill();
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.ellipse(hw / 2 - 8, 0, hw / 2 - 6, 26, 0, Math.PI, 0);
  ctx.stroke();
  ctx.fillStyle = '#c99a4a';
  ctx.beginPath();
  ctx.arc(hw / 2 - 8, -26, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // handles
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-hw / 2 - 2, -hh + 48);
  ctx.quadraticCurveTo(-hw / 2 - 14, -hh + 52, -hw / 2 - 2, -hh + 60);
  ctx.moveTo(hw / 2 + 2, -hh + 48);
  ctx.quadraticCurveTo(hw / 2 + 14, -hh + 52, hw / 2 + 2, -hh + 60);
  ctx.stroke();

  // steam puffs
  for (let i = 0; i < 3; i++) {
    const p = ((t * 0.5 + i * 0.33) % 1);
    ctx.fillStyle = `rgba(255, 220, 190, ${0.28 * (1 - p) * (0.4 + open)})`;
    ctx.beginPath();
    ctx.arc(-18 + i * 18 + Math.sin(p * 6 + i) * 8, -hh - 8 - p * 44, 8 + p * 12, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawKnife(ctx, h, t, flying) {
  ctx.save();
  ctx.translate(0, flying ? -h.bottom - h.h / 2 : -h.h / 2 - 4);
  ctx.rotate(h.spin);
  const bladeLen = h.w * 0.62;
  // speed arcs
  ctx.strokeStyle = 'rgba(240, 246, 248, 0.28)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, h.w * 0.56, t * 4, t * 4 + 1.2);
  ctx.arc(0, 0, h.w * 0.48, t * 4 + 2, t * 4 + 3.1);
  ctx.stroke();
  // blade
  ctx.fillStyle = '#cfd8dc';
  ctx.beginPath();
  ctx.moveTo(-8, -13);
  ctx.lineTo(bladeLen, -7);
  ctx.quadraticCurveTo(bladeLen + 12, -2, bladeLen - 4, 7);
  ctx.lineTo(-8, 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#eef4f6';
  ctx.beginPath();
  ctx.moveTo(-8, -11);
  ctx.lineTo(bladeLen - 2, -5);
  ctx.lineTo(-8, -1);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(90, 105, 110, 0.5)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    ctx.arc(bladeLen * 0.35 + i * 7, 6, 2.2, 0, Math.PI * 2);
    ctx.fill();
  }
  // handle
  ctx.fillStyle = '#7a3b2a';
  roundRect(ctx, -30, -11, 26, 22, 8);
  ctx.fill();
  ctx.fillStyle = '#c99a4a';
  ctx.beginPath();
  ctx.arc(-20, 0, 2.6, 0, Math.PI * 2);
  ctx.arc(-8, 0, 2.6, 0, Math.PI * 2);
  ctx.fill();
  if (flying) {
    ctx.strokeStyle = 'rgba(255, 220, 170, 0.5)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-52, -4);
    ctx.lineTo(-84, -4);
    ctx.moveTo(-48, 8);
    ctx.lineTo(-92, 8);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHand(ctx, h, t) {
  ctx.save();
  const run = Math.sin(h.bob);
  ctx.translate(0, 0);
  // legs
  ctx.strokeStyle = '#3a4a64';
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -38);
  ctx.lineTo(-4 + run * 10, -16);
  ctx.lineTo(-4 + run * 14, -1);
  ctx.moveTo(8, -38);
  ctx.lineTo(8 - run * 10, -16);
  ctx.lineTo(8 - run * 14, -1);
  ctx.stroke();
  ctx.fillStyle = '#2a201a';
  ctx.beginPath();
  ctx.ellipse(-4 + run * 14, -1, 9, 4, 0, 0, Math.PI * 2);
  ctx.ellipse(8 - run * 14, -1, 9, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // body: shirt and apron
  ctx.fillStyle = '#6b7a3f';
  roundRect(ctx, -16, -80, 34, 46, 8);
  ctx.fill();
  ctx.fillStyle = '#d9c9a8';
  roundRect(ctx, -12, -52, 26, 30, 4);
  ctx.fill();
  // arms reaching
  ctx.strokeStyle = '#6b7a3f';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-12, -74);
  ctx.lineTo(-26, -62 + run * 4);
  ctx.moveTo(16, -74);
  ctx.lineTo(4, -56 - run * 4);
  ctx.stroke();
  ctx.fillStyle = '#d59a6b';
  ctx.beginPath();
  ctx.arc(-27, -61 + run * 4, 5, 0, Math.PI * 2);
  ctx.arc(3, -55 - run * 4, 5, 0, Math.PI * 2);
  ctx.fill();
  // head
  ctx.fillStyle = '#d59a6b';
  ctx.beginPath();
  ctx.arc(6, -92, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#b06a3c';
  ctx.beginPath();
  ctx.ellipse(15, -90, 4, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = INK;
  ctx.beginPath();
  ctx.arc(2, -95, 1.6, 0, Math.PI * 2);
  ctx.arc(10, -95, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#4a1a18';
  ctx.fillRect(3, -86, 8, 2.5);
  // cap
  ctx.fillStyle = '#3b6d8e';
  ctx.beginPath();
  ctx.ellipse(6, -101, 13, 6, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(-2, -102, 22, 4);
  // sack on the shoulder
  ctx.fillStyle = '#c9b48a';
  ctx.beginPath();
  ctx.ellipse(-14, -84, 12, 15, 0.3, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#8a6f47';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-22, -92);
  ctx.quadraticCurveTo(-14, -88, -6, -92);
  ctx.stroke();
  // motion lines
  ctx.strokeStyle = 'rgba(255, 220, 170, 0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.moveTo(28 + i * 6, -70 + i * 18);
    ctx.lineTo(46 + i * 8, -70 + i * 18);
    ctx.stroke();
  }
  void t;
  ctx.restore();
}

export function drawHazard(ctx, h, screenX, t) {
  ctx.save();
  ctx.translate(screenX + h.w / 2 + h.dx, 590 - h.rise);
  if (h.type === 'fence') drawFence(ctx, h);
  else if (h.type === 'hay') drawHay(ctx, h, t);
  else if (h.type === 'pitchfork') drawPitchfork(ctx, h);
  else if (h.type === 'oven') drawOven(ctx, h, t);
  else if (h.type === 'knife') drawKnife(ctx, h, t, false);
  else if (h.type === 'blade') drawKnife(ctx, { ...h, spin: h.spin }, t, true);
  else if (h.type === 'hand') drawHand(ctx, h, t);
  ctx.restore();
}

// --- particles ----------------------------------------------------------------------------------

export function drawParticles(ctx, list) {
  for (const p of list) {
    const life = Math.max(0, p.life / p.maxLife);
    if (p.kind === 'feather') {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.globalAlpha = Math.min(1, life * 1.6);
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.ellipse(0, 0, 11, 3.4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(80, 40, 20, 0.5)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-9, 0);
      ctx.lineTo(9, 0);
      ctx.stroke();
      ctx.restore();
    } else if (p.kind === 'spark') {
      ctx.globalAlpha = life;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * life, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else {
      ctx.globalAlpha = life * 0.6;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size * (1.8 - life * 0.8), 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
  }
}
