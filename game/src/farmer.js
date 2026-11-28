// The farmer behind you: a gap that closes when you stumble, opens on a clean dash, and lunges
// harder as the run goes on. Reaching the turkey catches it.

export const FARMER_CATCH = 16;
export const FARMER_FAR = 470;

export function createFarmer() {
  return {
    gap: 330,
    lungeT: 0,
    lungeCd: 6.0,
    shoutT: 0,
    phase: 0,
    angry: 0,
    justShouted: false,
    caught: false,
  };
}

export function updateFarmer(f, dt, info) {
  f.justShouted = false;

  f.lungeCd -= dt;
  if (f.lungeCd <= 0 && f.lungeT <= 0) {
    f.lungeT = 0.95;
    f.lungeCd = Math.max(3.4, 7.2 - 3.2 * info.progress);
    f.justShouted = true;
    f.shoutT = 1.1;
  }

  if (f.lungeT > 0) {
    f.lungeT -= dt;
    f.gap -= 250 * dt;
  } else {
    f.gap += (26 + 22 * info.progress) * dt;
  }

  if (info.stumble > 0) f.gap -= 105 * dt;
  if (info.dashPulse) f.gap += 26;

  f.gap = Math.min(FARMER_FAR, f.gap);
  f.shoutT = Math.max(0, f.shoutT - dt);
  f.angry = Math.max(0, Math.min(1, 1 - f.gap / 230));
  f.phase += dt * (f.lungeT > 0 ? 15 : 9);

  if (f.gap <= FARMER_CATCH) {
    f.gap = FARMER_CATCH;
    f.caught = true;
  }
  return f.caught;
}

// Called when a feather is lost: the farmer whoops and closes in.
export function joltFarmer(f, amount) {
  f.gap -= amount;
  f.shoutT = Math.max(f.shoutT, 0.9);
  f.justShouted = true;
}
