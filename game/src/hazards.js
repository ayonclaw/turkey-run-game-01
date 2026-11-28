// The dangers ahead: the lunging oven pan, the spinning carving knife, low and flying blades,
// pitchforks, fences, hay bales and farmhands who run at you.

export const HAZARD_SHAPES = {
  fence:     { w: 100, h: 90,  bottom: 0 },
  hay:       { w: 92,  h: 74,  bottom: 0 },
  pitchfork: { w: 58,  h: 108, bottom: 0 },
  oven:      { w: 112, h: 96,  bottom: 0 },
  knife:     { w: 78,  h: 62,  bottom: 0 },
  blade:     { w: 84,  h: 54,  bottom: 46 },
  hand:      { w: 48,  h: 84,  bottom: 0 },
};

export function createHazard(type, worldX) {
  const shape = HAZARD_SHAPES[type] || HAZARD_SHAPES.fence;
  return {
    type,
    x: worldX,
    dx: 0,
    rise: 0,
    w: shape.w,
    h: shape.h,
    bottom: shape.bottom,
    open: 0,
    lunged: false,
    lungeT: 0,
    justLunged: false,
    spin: Math.random() * Math.PI * 2,
    bob: Math.random() * Math.PI * 2,
    runSpeed: type === 'hand' ? 70 + Math.random() * 50 : 0,
    whooshed: false,
    scored: false,
    passed: false,
  };
}

// Ovens rear up when the turkey is within reach; hands run toward it; everything else is carried by
// the scrolling ground. Screen x is computed by the caller.
export function updateHazards(list, dt, info) {
  for (const h of list) {
    h.justLunged = false;
    if (h.type === 'oven') {
      const distance = h.x + h.w - info.playerWorldX;
      if (!h.lunged && distance < 250 && distance > -60) {
        h.lunged = true;
        h.lungeT = 0.55;
        h.justLunged = true;
      }
      if (h.lungeT > 0) {
        h.lungeT = Math.max(0, h.lungeT - dt);
        const p = 1 - h.lungeT / 0.55;
        const ease = Math.sin(Math.min(1, p * 1.15) * Math.PI * 0.5);
        h.open = ease;
        h.dx = -34 * ease;
        h.rise = 9 * ease;
      } else if (h.lunged) {
        h.open = Math.max(0, h.open - dt * 1.4);
      }
    }
    if (h.type === 'knife' || h.type === 'blade') h.spin += dt * (7 + (h.type === 'blade' ? 3 : 0));
    if (h.type === 'hand') {
      h.x -= h.runSpeed * dt;
      h.bob += dt * 12;
    }
  }
}

export function hazardBox(h, screenX) {
  const insetX = h.type === 'knife' || h.type === 'blade' ? 14 : 8;
  const insetY = h.type === 'pitchfork' ? 14 : 6;
  const boxX = screenX + h.dx + insetX;
  const bottom = HAZARD_SHAPES[h.type].bottom + h.rise;
  return {
    x: boxX,
    y: 590 - bottom - h.h + insetY,
    w: h.w - insetX * 2,
    h: h.h - insetY,
  };
}
