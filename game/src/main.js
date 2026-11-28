// Boot and the game loop: scene set-up, the run, collisions, particles, the shot poses and the
// switch between title, play and the two end screens.

import { createInput } from './input.js';
import { createAudio } from './audio.js';
import {
  createRunner, updateRunner, hurtRunner, runnerBox, metresOf,
  GROUND_Y, PLAYER_X, WIN_METRES,
} from './runner.js';
import { createFarmer, updateFarmer, joltFarmer } from './farmer.js';
import { createHazard, updateHazards, hazardBox } from './hazards.js';
import { createLevel, drawLevel, drawForeground, pickHazardType, nextGap, stageAt, stageIndexAt } from './level.js';
import { drawTurkey, drawFarmer, drawHazard, drawParticles, drawShadow, drawShout } from './draw.js';
import { drawHud } from './hud.js';
import { drawTitle, drawEnd } from './screens.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createAudio();

const STEP = 1 / 60;
const BEST_KEY = 'one-bird-left-best-v1';

function loadBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(value) {
  try {
    localStorage.setItem(BEST_KEY, String(Math.floor(value)));
  } catch {
    /* storage may be blocked; the run still plays */
  }
}

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);

const state = {
  mode: 'title',
  t: 0,
  endT: 0,
  runner: createRunner(),
  farmer: createFarmer(),
  level: createLevel(1),
  hazards: [],
  particles: [],
  score: 0,
  best: loadBest(),
  camera: 0,
  shake: 0,
  banner: null,
  stageIndex: 0,
  frozen: false,
  actorsOnTop: false,
  poseTurkeyX: PLAYER_X,
  poseTurkeyY: 0,
  sounds: true,
};

// --- particles ---------------------------------------------------------------------------------

function addParticle(kind, x, y, vx, vy, life, color, size) {
  state.particles.push({
    kind, x, y, vx, vy,
    life, maxLife: life,
    color,
    size: size || 3,
    rot: Math.random() * Math.PI * 2,
    vr: (Math.random() - 0.5) * 8,
  });
}

function dust(x, y, count, power) {
  for (let i = 0; i < count; i++) {
    addParticle(
      'dust',
      x + (Math.random() - 0.5) * 16,
      y - Math.random() * 8,
      (Math.random() - 0.5) * power - 40,
      -Math.random() * power * 0.5,
      0.35 + Math.random() * 0.4,
      'rgba(214, 178, 120, 1)',
      3 + Math.random() * 4
    );
  }
}

function feathers(x, y, count) {
  const colors = ['#8a4b2b', '#b8713f', '#ecd6ae', '#c9803f'];
  for (let i = 0; i < count; i++) {
    addParticle(
      'feather',
      x + (Math.random() - 0.5) * 30,
      y - 30 - Math.random() * 30,
      (Math.random() - 0.5) * 220,
      -80 - Math.random() * 220,
      0.9 + Math.random() * 0.7,
      colors[i % colors.length],
      3
    );
  }
}

function sparks(x, y, count) {
  for (let i = 0; i < count; i++) {
    addParticle(
      'spark',
      x,
      y,
      (Math.random() - 0.5) * 170,
      -40 - Math.random() * 130,
      0.35 + Math.random() * 0.35,
      i % 2 ? '#ffd88a' : '#fff3d0',
      2 + Math.random() * 2
    );
  }
}

function stepParticles(dt) {
  for (const p of state.particles) {
    p.life -= dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vx *= 1 - 1.6 * dt;
    if (p.kind === 'feather') {
      p.vy = Math.min(p.vy + 320 * dt, 120);
      p.vx += Math.sin(state.t * 5 + p.rot) * 40 * dt;
    } else if (p.kind === 'dust') {
      p.vy += 60 * dt;
      p.vx *= 1 - 2.2 * dt;
    } else {
      p.vy += 420 * dt;
    }
    p.rot += p.vr * dt;
  }
  state.particles = state.particles.filter((p) => p.life > 0);
}

// --- scene set-up ------------------------------------------------------------------------------

function resetRun(seed) {
  state.runner = createRunner();
  state.farmer = createFarmer();
  state.level = createLevel(seed);
  state.hazards = [];
  state.particles = [];
  state.score = 0;
  state.shake = 0;
  state.banner = null;
  state.stageIndex = 0;
  state.frozen = false;
  state.actorsOnTop = false;
  state.poseTurkeyX = PLAYER_X;
  state.poseTurkeyY = 0;
  state.level.nextSpawnX = state.runner.distancePx + 1150;
  state.camera = state.runner.distancePx - PLAYER_X;
}

function startRun() {
  resetRun(seedParam || ((Math.random() * 1e9) | 0));
  state.mode = 'run';
  state.banner = { text: 'STAGE 1 \u00b7 THE FARMYARD', sub: 'Run for the treeline', t: 2.4 };
  audio.unlock();
}

function endRun(mode) {
  if (state.mode !== 'run') return;
  state.mode = mode;
  state.endT = 0;
  state.best = Math.max(state.best, Math.floor(state.score));
  saveBest(state.best);
  if (mode === 'escaped') audio.win();
  else audio.lose();
  if (mode === 'escaped') {
    for (let i = 0; i < 26; i++) {
      addParticle('feather', 420 + Math.random() * 440, 500, (Math.random() - 0.5) * 200, -140 - Math.random() * 240, 1.4 + Math.random(), ['#8a4b2b', '#b8713f', '#ecd6ae'][i % 3], 3);
    }
  }
}

// --- the run -----------------------------------------------------------------------------------

function collide(a, b) {
  return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y;
}

let lastStepMark = 0;

function stepRun(dt) {
  const r = state.runner;
  const cmd = state.frozen ? { jump: false, dash: false, flap: false } : input.poll();
  const ev = updateRunner(r, dt, cmd);

  if (ev.jumped) { dust(PLAYER_X - 6, GROUND_Y, 7, 150); audio.step(); }
  if (ev.flapped) { audio.flap(); dust(PLAYER_X - 12, GROUND_Y - r.y, 6, 190); }
  if (ev.dashed) { audio.dash(); state.farmer.gap += 26; dust(PLAYER_X - 20, GROUND_Y, 10, 230); }
  if (ev.landed) { dust(PLAYER_X, GROUND_Y, 10, 210); audio.step(); }

  // footfalls while running
  if (r.grounded) {
    const mark = Math.floor(r.phase / Math.PI);
    if (mark !== lastStepMark) {
      lastStepMark = mark;
      audio.step();
      if (r.speed > 420) dust(PLAYER_X - 20, GROUND_Y, 2, 70);
    }
  }

  const metres = metresOf(r);
  const cam = r.distancePx - PLAYER_X;
  state.camera = cam;

  // spawn ahead
  while (state.level.nextSpawnX < cam + 1500) {
    const type = pickHazardType(state.level, metres);
    state.hazards.push(createHazard(type, state.level.nextSpawnX));
    state.level.nextSpawnX += nextGap(state.level, metres);
  }

  updateHazards(state.hazards, dt, { playerWorldX: r.distancePx });
  for (const h of state.hazards) {
    if (h.justLunged) audio.whoosh();
  }

  const box = runnerBox(r);
  for (const h of state.hazards) {
    const screenX = h.x - cam;
    if (h.hit) continue;
    if (h.type === 'knife' || h.type === 'blade') {
      const passX = PLAYER_X - 30;
      if (!h.whooshed && screenX + h.w < passX + 90 && screenX + h.w > passX) {
        h.whooshed = true;
        audio.whoosh();
      }
    }
    if (r.invuln <= 0 && collide(box, hazardBox(h, screenX))) {
      h.hit = true;
      feathers(PLAYER_X + 6, GROUND_Y - r.y, 14);
      audio.hit();
      joltFarmer(state.farmer, 62);
      state.shake = 14;
      const dead = hurtRunner(r);
      if (dead) { endRun('caught'); return; }
    }
    if (!h.passed && screenX + h.w + h.dx < PLAYER_X - 26) {
      h.passed = true;
      if (!h.hit && state.mode === 'run') {
        state.score += 30;
        sparks(PLAYER_X - 16, GROUND_Y - r.y - 40, 4);
      }
    }
  }

  state.hazards = state.hazards.filter((h) => h.x + h.w > cam - 320);

  const progress = Math.min(1, metres / WIN_METRES);
  const caught = updateFarmer(state.farmer, dt, {
    progress,
    stumble: r.stumble,
    dashPulse: false,
  });
  if (state.farmer.justShouted) audio.shout();
  if (caught) { endRun('caught'); return; }

  state.score += dt * r.speed * 0.09;
  stepParticles(dt);
  state.shake = Math.max(0, state.shake - dt * 30);

  const index = stageIndexAt(metres);
  if (index !== state.stageIndex) {
    state.stageIndex = index;
    const stage = stageAt(metres);
    state.banner = { text: `STAGE ${index + 1} \u00b7 ${stage.name}`, sub: stage.blurb, t: 2.6 };
  }
  if (metres >= WIN_METRES) endRun('escaped');
}

// --- shot poses --------------------------------------------------------------------------------

function poseShot(name) {
  state.frozen = true;
  const seed = 4242;
  resetRun(seed);
  state.frozen = true;
  const r = state.runner;

  if (name === 'title') {
    state.mode = 'title';
    state.level = createLevel(11);
    r.distancePx = 560;
    r.phase = 0.8;
    state.camera = 200;
    state.poseTurkeyX = 930;
    state.hazards = [createHazard('oven', 200 + 726)];
    state.farmer.gap = 520;
    state.banner = null;
    state.score = 0;
    return;
  }

  if (name === 'run') {
    state.mode = 'run';
    r.distancePx = 336 * 18;
    r.speed = 470;
    r.phase = 2.2;
    r.lives = 3;
    state.score = 3310;
    state.best = 5480;
    state.farmer.gap = 212;
    const base = r.distancePx;
    const knife = createHazard('knife', base + 322);
    const oven = createHazard('oven', base + 604);
    oven.lunged = true;
    oven.open = 1;
    oven.dx = -30;
    oven.rise = 9;
    const fence = createHazard('fence', base + 902);
    state.hazards = [knife, oven, fence];
    for (let i = 0; i < 10; i++) dust(PLAYER_X - 24 - i * 6, GROUND_Y - 2, 1, 40);
    state.particles.forEach((p) => { p.life = p.maxLife; });
    state.banner = null;
    state.camera = r.distancePx - PLAYER_X;
    return;
  }

  if (name === 'danger') {
    state.mode = 'run';
    r.distancePx = 694 * 18;
    r.speed = 556;
    r.phase = 5.9;
    r.y = 96;
    r.vy = 210;
    r.grounded = false;
    r.glide = 0.3;
    r.flapAnim = 0.32;
    r.lives = 2;
    r.invuln = 0;
    r.stumble = 0;
    state.score = 6940;
    state.best = 7480;
    state.farmer.gap = 128;
    state.farmer.shoutT = 0.9;
    state.farmer.lungeT = 0.5;
    state.farmer.angry = 0.8;
    state.shake = 7;
    const base = r.distancePx;
    const blade = createHazard('blade', base + 38);
    blade.spin = 2.1;
    const oven = createHazard('oven', base + 268);
    oven.lunged = true;
    oven.open = 1;
    oven.dx = -30;
    oven.rise = 9;
    const hand = createHazard('hand', base + 540);
    state.hazards = [blade, oven, hand];
    // feathers torn loose, still in the air
    for (let i = 0; i < 12; i++) {
      const p = { kind: 'feather', x: 360 + Math.random() * 90, y: 430 + Math.random() * 100,
        vx: (Math.random() - 0.5) * 50, vy: 6, rot: Math.random() * 6, vr: 1,
        life: 0.8 + Math.random() * 0.4, maxLife: 1.2, color: ['#8a4b2b', '#b8713f', '#ecd6ae'][i % 3], size: 3 };
      state.particles.push(p);
    }
    state.banner = null;
    state.camera = r.distancePx - PLAYER_X;
    return;
  }

  if (name === 'end') {
    state.mode = 'escaped';
    r.distancePx = WIN_METRES * 18;
    r.y = 92;
    r.vy = 40;
    r.grounded = false;
    r.phase = 3;
    r.lives = 2;
    state.score = 12480;
    state.best = 12480;
    state.farmer.gap = 620;
    state.actorsOnTop = true;
    state.poseTurkeyX = 150;
    state.hazards = [];
    for (let i = 0; i < 16; i++) {
      addParticle('feather', 150 + Math.random() * 120, 360 + Math.random() * 160,
        -40 - Math.random() * 40, -20 - Math.random() * 40, 1.4 + Math.random(), ['#8a4b2b', '#b8713f', '#ecd6ae'][i % 3], 3);
    }
    state.banner = null;
    state.camera = r.distancePx - PLAYER_X;
    return;
  }

  state.frozen = false;
  state.mode = 'title';
}

// --- render ------------------------------------------------------------------------------------

function drawBanner() {
  const b = state.banner;
  if (!b || b.t <= 0) return;
  const alpha = Math.min(1, b.t * 1.4) * Math.min(1, (2.6 - b.t) * 3);
  ctx.globalAlpha = Math.max(0, alpha);
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(20, 12, 18, 0.55)';
  ctx.font = 'bold 30px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.fillStyle = '#f6e9d2';
  ctx.fillText(b.text, 640, 190);
  ctx.fillStyle = 'rgba(244, 200, 106, 0.85)';
  ctx.font = 'bold 15px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.fillText(b.sub.toUpperCase(), 640, 216);
  ctx.globalAlpha = 1;
}

function render() {
  const r = state.runner;
  const metres = metresOf(r);
  const cam = state.camera;

  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, 1280, 720);

  ctx.save();
  if (state.shake > 0.1) {
    ctx.translate((Math.random() - 0.5) * state.shake, (Math.random() - 0.5) * state.shake);
  }

  drawLevel(ctx, state.level, cam, metres, state.t);

  for (const h of state.hazards) {
    const screenX = h.x - cam;
    if (screenX > 1360 || screenX + h.w < -80) continue;
    drawShadow(ctx, screenX + h.w / 2 + h.dx, 590, h.w * 0.42, 0);
    drawHazard(ctx, h, screenX, state.t);
  }

  const turkeyX = state.mode === 'title' ? state.poseTurkeyX : state.mode === 'escaped' || state.mode === 'caught' ? state.poseTurkeyX : PLAYER_X;
  const turkeyY = state.mode === 'run' ? r.y : state.poseTurkeyY;

  if (state.mode !== 'title') {
    const farmerX = PLAYER_X - state.farmer.gap;
    if (state.farmer.gap < 470) {
      drawShadow(ctx, farmerX + 4, GROUND_Y, 34, 0);
      drawFarmer(ctx, farmerX, GROUND_Y, state.t, {
        phase: state.farmer.phase,
        shouting: state.farmer.shoutT > 0,
        alpha: Math.min(1, (470 - state.farmer.gap) / 60),
      });
      if (state.farmer.shoutT > 0) {
        const bubbleX = Math.min(farmerX + 10, PLAYER_X - 172);
        drawShout(ctx, bubbleX, GROUND_Y - 252, state.t);
      }
    }
  }

  if (!state.actorsOnTop) {
    drawShadow(ctx, turkeyX, GROUND_Y, 30, turkeyY);
    drawTurkey(ctx, r, turkeyX, GROUND_Y - turkeyY, { scale: state.mode === 'title' ? 1.05 : 1 });
    if (state.mode === 'title') {
      drawShadow(ctx, 1150, GROUND_Y, 34, 0);
      drawFarmer(ctx, 1150, GROUND_Y, state.t * 0.4, { phase: 1.4 });
    }
  }

  drawParticles(ctx, state.particles);
  if (stageAt(metres).key !== 'kitchen') drawForeground(ctx, cam, state.t);

  if (state.mode === 'run') {
    drawHud(ctx, {
      runner: r,
      farmer: state.farmer,
      score: state.score,
      best: state.best,
      metres,
      stageName: stageAt(metres).name,
      time: state.t,
    });
    drawBanner();
    // damage flash
    if (r.hitFlash > 0) {
      ctx.fillStyle = `rgba(220, 70, 48, ${r.hitFlash * 0.5})`;
      ctx.fillRect(0, 0, 1280, 720);
    }
  }

  if (state.mode === 'title') drawTitle(ctx, state, state.t);
  if (state.mode === 'caught' || state.mode === 'escaped') {
    drawEnd(ctx, { ...state, metres: metresOf(r), lives: r.lives }, state.t);
  }

  if (state.actorsOnTop) {
    drawShadow(ctx, 150, GROUND_Y, 30, 92);
    drawTurkey(ctx, state.runner, 150, GROUND_Y - 92, { scale: 1.1 });
    drawShadow(ctx, 1150, GROUND_Y, 34, 0);
    drawFarmer(ctx, 1150, GROUND_Y, state.t * 0.8, { phase: 2.2, shouting: true });
    drawShout(ctx, 1150, GROUND_Y - 215, state.t);
    drawParticles(ctx, state.particles);
  }

  ctx.restore();
}

// --- loop --------------------------------------------------------------------------------------

let acc = 0;
let last = performance.now();

function frame(now) {
  const raw = Math.min(0.1, (now - last) / 1000);
  last = now;
  state.t += raw;

  if (state.mode === 'title') {
    state.runner.phase += raw * 1.6;
    if (!state.frozen) {
      const cmd = input.poll();
      if (cmd.jump || cmd.flap) startRun();
    }
  } else if (state.mode === 'run') {
    if (!state.frozen) {
      acc += raw;
      let guard = 0;
      while (acc >= STEP && guard < 5) {
        stepRun(STEP);
        acc -= STEP;
        guard++;
        if (state.mode !== 'run') break;
      }
    }
    if (state.banner) state.banner.t -= raw;
  } else {
    state.endT += raw;
    if (!state.frozen && state.endT > 0.7) {
      const cmd = input.poll();
      if (cmd.jump || cmd.flap || cmd.dash) startRun();
    }
    stepParticles(raw * 0.4);
  }

  render();
  requestAnimationFrame(frame);
}

if (shot) {
  state.best = Math.max(state.best, 5480);
  poseShot(shot);
}

requestAnimationFrame(frame);

// A small handle for play-testing from the console: the live state, a fresh run and the two verdicts.
window.__oneBirdLeft = { state, startRun, endRun };

