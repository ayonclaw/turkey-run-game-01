// The turkey's own state and physics: run speed, jump, flap-glide, dash, feathers and stumble.

export const GROUND_Y = 590;
export const PLAYER_X = 340;
export const PX_PER_METRE = 18;
export const WIN_METRES = 1100;

const GRAVITY = 2500;
const JUMP_V = 900;

export function createRunner() {
  return {
    y: 0, vy: 0,
    grounded: true, coyote: 0,
    speed: 340, distancePx: 0,
    dashT: 0, dashCd: 0, flapCd: 0, glide: 0,
    lives: 3, invuln: 0, stumble: 0,
    phase: 0, tilt: 0, dashAnim: 0, flapAnim: 0, hitFlash: 0,
  };
}

export function metresOf(runner) {
  return runner.distancePx / PX_PER_METRE;
}

function speedTarget(r) {
  const progress = Math.min(1, metresOf(r) / WIN_METRES);
  let s = 340 + 270 * progress;
  if (r.stumble > 0) s *= 0.5;
  if (r.dashT > 0) s += 250;
  return s;
}

// cmd holds edge events {jump, dash, flap}; ev reports what the frame did so the caller can feed
// dust particles, sounds and the farmer's temper.
export function updateRunner(r, dt, cmd) {
  const ev = { jumped: false, flapped: false, dashed: false, landed: false };

  if (cmd.jump && (r.grounded || r.coyote > 0)) {
    r.vy = JUMP_V;
    r.grounded = false;
    r.coyote = 0;
    ev.jumped = true;
  }
  if (cmd.flap && r.flapCd <= 0) {
    r.vy = Math.max(r.vy, 440) + (r.grounded ? 60 : 0);
    r.grounded = false;
    r.glide = 0.45;
    r.flapCd = 1.6;
    r.flapAnim = 0.4;
    ev.flapped = true;
  }
  if (cmd.dash && r.dashCd <= 0) {
    r.dashT = 0.3;
    r.dashCd = 2.6;
    r.invuln = Math.max(r.invuln, 0.45);
    r.dashAnim = 0.3;
    ev.dashed = true;
  }

  const gravity = r.glide > 0 ? GRAVITY * 0.42 : GRAVITY;
  r.vy -= gravity * dt;
  r.y += r.vy * dt;

  if (r.y <= 0) {
    if (!r.grounded && r.vy < -360) ev.landed = true;
    r.y = 0;
    r.vy = 0;
    r.grounded = true;
    r.glide = 0;
    r.coyote = 0.08;
  } else {
    r.grounded = false;
    r.coyote = Math.max(0, r.coyote - dt);
  }

  r.speed += (speedTarget(r) - r.speed) * Math.min(1, dt * 6.5);
  r.distancePx += r.speed * dt;

  r.dashT = Math.max(0, r.dashT - dt);
  r.dashCd = Math.max(0, r.dashCd - dt);
  r.flapCd = Math.max(0, r.flapCd - dt);
  r.glide = Math.max(0, r.glide - dt);
  r.invuln = Math.max(0, r.invuln - dt);
  r.stumble = Math.max(0, r.stumble - dt);
  r.dashAnim = Math.max(0, r.dashAnim - dt);
  r.flapAnim = Math.max(0, r.flapAnim - dt);
  r.hitFlash = Math.max(0, r.hitFlash - dt);
  r.phase += dt * (r.grounded ? r.speed / 26 : 5.5);

  const tiltTarget = r.stumble > 0 ? -0.3 : r.dashT > 0 ? 0.2 : r.grounded ? 0 : -0.08;
  r.tilt += (tiltTarget - r.tilt) * Math.min(1, dt * 9);

  return ev;
}

// A hit costs a feather: brief invulnerability, a stumble that sheds speed, and the farmer gains ground.
export function hurtRunner(r) {
  r.lives -= 1;
  r.invuln = 1.5;
  r.stumble = 0.8;
  r.hitFlash = 0.3;
  r.speed *= 0.38;
  r.vy = Math.max(r.vy, 180);
  r.grounded = false;
  return r.lives <= 0;
}

export function runnerBox(r) {
  const bottom = GROUND_Y - r.y;
  return { x: PLAYER_X - 22, y: bottom - 62, w: 46, h: 62 };
}

export function resetRunner(r) {
  Object.assign(r, createRunner());
}
