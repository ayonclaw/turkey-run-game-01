// The scrolling world: three stages from farmyard to kitchen, parallax layers, ground detail and
// the spawn tables that pick what comes at you next.

export const STAGES = [
  { key: 'yard', name: 'THE FARMYARD', blurb: 'Barn light, hay and pitchforks', from: 0 },
  { key: 'lane', name: 'THE ORCHARD LANE', blurb: 'Dusk, and the farmer\u2019s brothers', from: 420 },
  { key: 'kitchen', name: 'THE KITCHEN', blurb: 'The oven is already hot', from: 800 },
];

export function stageIndexAt(metres) {
  let index = 0;
  for (let i = 0; i < STAGES.length; i++) if (metres >= STAGES[i].from) index = i;
  return index;
}

export function stageAt(metres) {
  return STAGES[stageIndexAt(metres)];
}

const SPAWN_TABLE = [
  [['fence', 3], ['hay', 3], ['pitchfork', 2], ['knife', 3], ['oven', 1]],
  [['fence', 2], ['hay', 2], ['pitchfork', 3], ['knife', 3], ['oven', 2], ['blade', 2], ['hand', 1]],
  [['oven', 3], ['knife', 3], ['blade', 3], ['pitchfork', 2], ['hand', 2], ['hay', 1]],
];

function mulberry32(seed) {
  let a = seed >>> 0;
  return function random() {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hash01(n) {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

export function createLevel(seed) {
  return {
    seed: seed >>> 0,
    rng: mulberry32(seed >>> 0),
    nextSpawnX: 1150,
    lastType: '',
    repeat: 0,
    stepPhase: 0,
  };
}

// Distance to the next danger grows with speed, so the gap in time stays playable.
export function nextGap(level, metres) {
  return 290 + level.rng() * 230 + metres * 0.22;
}

export function pickHazardType(level, metres) {
  const table = SPAWN_TABLE[stageIndexAt(metres)];
  let total = 0;
  for (const [, w] of table) total += w;
  let roll = level.rng() * total;
  let picked = table[0][0];
  for (const [type, w] of table) {
    roll -= w;
    if (roll <= 0) { picked = type; break; }
  }
  if (picked === level.lastType) {
    level.repeat += 1;
    if (level.repeat >= 2) {
      const other = table[Math.floor(level.rng() * table.length)][0];
      if (other !== picked) { picked = other; level.repeat = 0; }
    }
  } else {
    level.repeat = 0;
  }
  level.lastType = picked;
  return picked;
}

// --- backdrop ----------------------------------------------------------------------------------

const BACKDROPS = {
  yard: {
    sky: ['#2f2140', '#7a3d4c', '#e2905a'],
    glow: '#ffc978',
    hillFar: '#3f2c4d',
    hillNear: '#523249',
    tree: '#2c1d33',
    barn: '#7d332c',
    barnDark: '#5e2420',
    fence: '#8a6a45',
    ground: '#463a2d',
    groundTop: '#695a3c',
    grassA: '#6d7745',
    grassB: '#4c5a37',
  },
  lane: {
    sky: ['#241a3a', '#5c3350', '#c46a48'],
    glow: '#ffd08a',
    hillFar: '#382a4a',
    hillNear: '#47304a',
    tree: '#251a2f',
    barn: '#6d2f2a',
    barnDark: '#511f1d',
    fence: '#7a5c3d',
    ground: '#3f342a',
    groundTop: '#5f5138',
    grassA: '#5c6740',
    grassB: '#414f33',
  },
  kitchen: {
    sky: ['#22131a', '#3a2020', '#572a24'],
    glow: '#ff9b4a',
    hillFar: '#2a1a20',
    hillNear: '#38211f',
    tree: '#1d1216',
    barn: '#4f2a24',
    barnDark: '#381b18',
    fence: '#6b4432',
    ground: '#3a2a24',
    groundTop: '#5a3f33',
    grassA: '#4a3a2a',
    grassB: '#33281f',
  },
};

function skyline(ctx, camera, palette, baseY, amp, parallax, color, salt) {
  const offset = camera * parallax;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(0, 720);
  for (let x = -40; x <= 1320; x += 32) {
    const wx = x + offset;
    const y = baseY
      - Math.sin(wx * 0.0032 + salt) * amp
      - Math.sin(wx * 0.011 + salt * 2.1) * amp * 0.35;
    ctx.lineTo(x, y);
  }
  ctx.lineTo(1320, 720);
  ctx.closePath();
  ctx.fill();
}

function drawSun(ctx, camera, palette, t) {
  const x = 1010 - ((camera * 0.012) % 140);
  const y = 402;
  const glow = ctx.createRadialGradient(x, y, 10, x, y, 210);
  glow.addColorStop(0, 'rgba(255, 205, 130, 0.55)');
  glow.addColorStop(1, 'rgba(255, 170, 90, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(x - 220, y - 220, 440, 440);
  ctx.fillStyle = palette.glow;
  ctx.beginPath();
  ctx.arc(x, y, 46 + Math.sin(t * 0.7) * 1.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 236, 190, 0.75)';
  ctx.beginPath();
  ctx.arc(x - 8, y - 6, 30, 0, Math.PI * 2);
  ctx.fill();
}

function drawCloud(ctx, x, y, scale, alpha) {
  ctx.fillStyle = `rgba(255, 206, 170, ${alpha})`;
  ctx.beginPath();
  ctx.ellipse(x, y, 90 * scale, 10 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x + 46 * scale, y - 7 * scale, 54 * scale, 7 * scale, 0, 0, Math.PI * 2);
  ctx.ellipse(x - 52 * scale, y + 5 * scale, 40 * scale, 6 * scale, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawBarn(ctx, x, baseY, palette, scale) {
  const w = 210 * scale;
  const h = 128 * scale;
  ctx.save();
  ctx.translate(x, baseY);
  // silo
  ctx.fillStyle = palette.barnDark;
  ctx.fillRect(w * 0.72, -h * 1.45, 46 * scale, h * 1.45);
  ctx.beginPath();
  ctx.ellipse(w * 0.72 + 23 * scale, -h * 1.45, 23 * scale, 16 * scale, 0, Math.PI, 0);
  ctx.fill();
  // barn body
  ctx.fillStyle = palette.barn;
  ctx.fillRect(0, -h, w, h);
  ctx.fillStyle = palette.barnDark;
  ctx.beginPath();
  ctx.moveTo(-14 * scale, -h);
  ctx.lineTo(w * 0.5, -h - 74 * scale);
  ctx.lineTo(w + 14 * scale, -h);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.fillRect(w * 0.36, -h * 0.72, w * 0.28, h * 0.72);
  ctx.fillStyle = 'rgba(255,196,110,0.5)';
  ctx.fillRect(w * 0.1, -h * 0.62, 22 * scale, 18 * scale);
  ctx.fillRect(w * 0.78, -h * 0.62, 22 * scale, 18 * scale);
  ctx.strokeStyle = 'rgba(0,0,0,0.2)';
  ctx.lineWidth = 2;
  for (let i = 1; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo((w / 4) * i, -h);
    ctx.lineTo((w / 4) * i, 0);
    ctx.stroke();
  }
  ctx.restore();
}

function drawTree(ctx, x, baseY, palette, scale, salt) {
  ctx.fillStyle = palette.tree;
  ctx.fillRect(x - 5 * scale, baseY - 90 * scale, 10 * scale, 90 * scale);
  const canopy = 48 * scale;
  ctx.beginPath();
  ctx.arc(x - canopy * 0.6, baseY - 108 * scale, canopy * 0.72, 0, Math.PI * 2);
  ctx.arc(x + canopy * 0.55, baseY - 100 * scale, canopy * 0.66, 0, Math.PI * 2);
  ctx.arc(x, baseY - 138 * scale - salt * 12, canopy * 0.8, 0, Math.PI * 2);
  ctx.fill();
}

function drawFenceLine(ctx, camera, palette, baseY) {
  const spacing = 168;
  const offset = camera * 0.55;
  const start = Math.floor((offset - 168) / spacing);
  ctx.save();
  ctx.strokeStyle = palette.fence;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-20, baseY - 42);
  ctx.lineTo(1300, baseY - 42);
  ctx.moveTo(-20, baseY - 76);
  ctx.lineTo(1300, baseY - 76);
  ctx.stroke();
  for (let i = start; i < start + 11; i++) {
    const x = i * spacing - offset;
    ctx.fillStyle = palette.fence;
    ctx.fillRect(x, baseY - 96, 9, 96);
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ctx.fillRect(x + 6, baseY - 96, 3, 96);
  }
  ctx.restore();
}

function drawGround(ctx, camera, palette, t) {
  const gradient = ctx.createLinearGradient(0, 590, 0, 720);
  gradient.addColorStop(0, palette.groundTop);
  gradient.addColorStop(0.35, palette.ground);
  gradient.addColorStop(1, '#241b18');
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 590, 1280, 130);

  // lantern-warm strip on the grass edge
  ctx.fillStyle = 'rgba(255, 190, 120, 0.16)';
  ctx.fillRect(0, 590, 1280, 4);

  // grass tufts and stones, deterministic per cell
  for (let i = 0; i < 26; i++) {
    const cell = Math.floor(camera / 74) + i;
    const x = cell * 74 - camera;
    const h = hash01(cell * 3.1);
    ctx.strokeStyle = h > 0.5 ? palette.grassA : palette.grassB;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let b = 0; b < 3; b++) {
      const bx = x + b * 5;
      const height = 8 + h * 12 + b * 2 + Math.sin(t * 1.4 + cell + b) * 1.6;
      ctx.moveTo(bx, 596);
      ctx.quadraticCurveTo(bx + (b - 1) * 3, 596 - height * 0.6, bx + (b - 1) * 5, 596 - height);
    }
    ctx.stroke();
    if (h > 0.82) {
      ctx.fillStyle = 'rgba(0,0,0,0.18)';
      ctx.beginPath();
      ctx.ellipse(x + 30, 640 + h * 40, 14 + h * 12, 4, 0, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // wheel ruts following the scroll
  ctx.strokeStyle = 'rgba(0,0,0,0.14)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  const rut = 700 + Math.sin(camera * 0.0012) * 60;
  ctx.moveTo(-20, rut);
  ctx.bezierCurveTo(380, rut - 24, 900, rut + 30, 1300, rut - 6);
  ctx.stroke();
}

function drawKitchenBack(ctx, camera, palette, t, metres) {
  const gradient = ctx.createLinearGradient(0, 0, 0, 590);
  gradient.addColorStop(0, palette.sky[0]);
  gradient.addColorStop(0.6, palette.sky[1]);
  gradient.addColorStop(1, palette.sky[2]);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 1280, 590);

  // wall boards at a slow parallax
  const offset = camera * 0.18;
  ctx.strokeStyle = 'rgba(0,0,0,0.22)';
  ctx.lineWidth = 3;
  for (let i = 0; i < 22; i++) {
    const x = i * 92 - (offset % 92);
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 470);
    ctx.stroke();
  }

  // pot rack: a rod with hooks, so every hanging pot has visible support
  ctx.fillStyle = 'rgba(30, 18, 16, 0.9)';
  ctx.fillRect(0, 62, 1280, 7);
  ctx.fillStyle = 'rgba(120, 78, 52, 0.6)';
  for (let i = 0; i < 4; i++) ctx.fillRect(120 + i * 340, 54, 12, 22);

  // hanging pots and pans
  for (let i = 0; i < 9; i++) {
    const cell = Math.floor((offset + i * 210) / 210);
    const x = cell * 210 - offset + 40;
    const sway = Math.sin(t * 1.1 + cell) * 2;
    ctx.strokeStyle = 'rgba(20, 10, 10, 0.55)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, 68);
    ctx.lineTo(x + sway, 118);
    ctx.stroke();
    ctx.fillStyle = i % 3 === 0 ? '#8e5b3f' : '#5d4535';
    ctx.beginPath();
    ctx.ellipse(x + sway, 136, 26, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,180,110,0.22)';
    ctx.beginPath();
    ctx.ellipse(x + sway - 6, 130, 9, 5, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  // two shelves of crockery, the lower one filling the long wall band
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.fillRect(-10, 250, 1300, 12);
  ctx.fillRect(-10, 338, 1300, 12);
  for (let i = 0; i < 14; i++) {
    const cell = Math.floor((offset * 1.4 + i * 150) / 150);
    const x = cell * 150 - offset * 1.4;
    ctx.fillStyle = i % 2 ? '#b6875c' : '#8e6a4a';
    ctx.fillRect(x, 214, 30, 36);
    ctx.fillStyle = 'rgba(255,220,170,0.25)';
    ctx.fillRect(x + 4, 218, 8, 28);
    ctx.fillStyle = i % 3 ? '#9c744f' : '#6f4d36';
    ctx.fillRect(x + 54, 312, 26, 26);
    ctx.fillStyle = 'rgba(255, 200, 150, 0.18)';
    ctx.fillRect(x + 58, 316, 6, 18);
  }

  // stove modules with a glowing door
  const stoveOffset = camera * 0.62;
  const start = Math.floor((stoveOffset - 400) / 760);
  for (let i = start; i < start + 3; i++) {
    const x = i * 760 - stoveOffset;
    ctx.fillStyle = '#2c1b19';
    ctx.fillRect(x, 380, 300, 210);
    ctx.fillStyle = '#3d2620';
    ctx.fillRect(x + 12, 392, 276, 26);
    ctx.fillStyle = 'rgba(255, 138, 54, 0.85)';
    ctx.fillRect(x + 86, 452, 128, 62);
    const glow = ctx.createRadialGradient(x + 150, 483, 8, x + 150, 483, 150);
    glow.addColorStop(0, 'rgba(255, 150, 60, 0.5)');
    glow.addColorStop(1, 'rgba(255, 120, 40, 0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 60, 330, 420, 300);
    ctx.fillStyle = '#1a0e0d';
    for (let b = 0; b < 4; b++) ctx.fillRect(x + 100, 462 + b * 13, 100, 4);
  }

  // tiled floor
  const floor = ctx.createLinearGradient(0, 590, 0, 720);
  floor.addColorStop(0, '#7a5140');
  floor.addColorStop(1, '#3a241d');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 590, 1280, 130);
  const tile = 64;
  const tileOffset = camera % (tile * 2);
  for (let row = 0; row < 2; row++) {
    for (let i = -1; i < 22; i++) {
      const x = i * tile - tileOffset + (row % 2) * tile * 0.5;
      ctx.fillStyle = (i + row) % 2 === 0 ? 'rgba(255, 214, 170, 0.13)' : 'rgba(0,0,0,0.14)';
      ctx.fillRect(x, 596 + row * 62, tile, 60);
    }
  }
  ctx.fillStyle = 'rgba(255, 170, 100, 0.18)';
  ctx.fillRect(0, 590, 1280, 3);
  void metres;
}

export function drawLevel(ctx, level, camera, metres, t) {
  const index = stageIndexAt(metres);
  const stage = STAGES[index];
  const palette = BACKDROPS[stage.key];

  if (stage.key === 'kitchen') {
    drawKitchenBack(ctx, camera, palette, t, metres);
    return;
  }

  const sky = ctx.createLinearGradient(0, 0, 0, 600);
  sky.addColorStop(0, palette.sky[0]);
  sky.addColorStop(0.55, palette.sky[1]);
  sky.addColorStop(1, palette.sky[2]);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, 1280, 600);

  drawSun(ctx, camera, palette, t);
  drawCloud(ctx, 240 - ((camera * 0.03) % 1500), 150, 1.15, 0.25);
  drawCloud(ctx, 880 - ((camera * 0.045) % 1700), 96, 0.8, 0.18);
  drawCloud(ctx, 520 - ((camera * 0.02) % 2000), 236, 1.4, 0.12);

  skyline(ctx, camera, palette, 468, 34, 0.06, palette.hillFar, 1.2);
  skyline(ctx, camera, palette, 508, 22, 0.14, palette.hillNear, 3.4);

  // distant barns and trees
  const barnOffset = camera * 0.22;
  const barnStart = Math.floor((barnOffset - 260) / 920);
  for (let i = barnStart; i < barnStart + 3; i++) {
    const x = i * 920 - barnOffset + (i % 2) * 180;
    drawBarn(ctx, x, 522, palette, 0.9);
  }
  const treeOffset = camera * 0.36;
  const treeStart = Math.floor((treeOffset - 120) / 190);
  for (let i = treeStart; i < treeStart + 9; i++) {
    const x = i * 190 - treeOffset;
    const scale = 0.7 + hash01(i * 2.7) * 0.5;
    drawTree(ctx, x, 552, palette, scale, hash01(i * 5.3));
  }

  drawFenceLine(ctx, camera, palette, 590);
  drawGround(ctx, camera, palette, t);
}

// Blades of grass in front of the action, scrolling faster than the ground for depth.
export function drawForeground(ctx, camera, t) {
  const offset = camera * 1.4;
  ctx.save();
  ctx.strokeStyle = 'rgba(14, 9, 11, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 36; i++) {
    const cell = Math.floor(offset / 44) + i;
    const x = cell * 44 - offset;
    const h = 12 + hash01(cell * 7.7) * 26;
    for (let b = 0; b < 3; b++) {
      const sway = Math.sin(t * 1.3 + cell + b) * 3;
      const bx = x + b * 7;
      ctx.moveTo(bx, 726);
      ctx.quadraticCurveTo(bx + sway, 722 - h * 0.55, bx + sway * 2, 724 - h);
    }
  }
  ctx.stroke();
  ctx.restore();
}
