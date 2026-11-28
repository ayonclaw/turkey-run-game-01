// Keyboard and mouse input: edge events for jump, dash and the mouse-click flap.

const JUMP_KEYS = new Set(['Space', 'ArrowUp', 'KeyW']);
const DASH_KEYS = new Set(['ShiftLeft', 'ShiftRight', 'KeyX']);
const FLAP_KEYS = new Set(['KeyK', 'KeyF']);

export function createInput(canvas) {
  const down = new Set();
  const queue = { jump: false, dash: false, flap: false };

  const press = (code) => {
    if (JUMP_KEYS.has(code)) queue.jump = true;
    if (DASH_KEYS.has(code)) queue.dash = true;
    if (FLAP_KEYS.has(code)) queue.flap = true;
  };

  window.addEventListener('keydown', (e) => {
    if (JUMP_KEYS.has(e.code) || DASH_KEYS.has(e.code) || e.code === 'KeyP') e.preventDefault();
    if (e.repeat) return;
    down.add(e.code);
    press(e.code);
  });
  window.addEventListener('keyup', (e) => down.delete(e.code));
  window.addEventListener('blur', () => down.clear());

  canvas.addEventListener('mousedown', (e) => {
    e.preventDefault();
    if (e.button === 0) queue.flap = true;
  });
  canvas.addEventListener('contextmenu', (e) => e.preventDefault());

  return {
    // Takes the events since the last poll, so a press is never lost or counted twice.
    poll() {
      const out = { jump: queue.jump, dash: queue.dash, flap: queue.flap };
      queue.jump = queue.dash = queue.flap = false;
      return out;
    },
    anyPressed() {
      return down.size > 0 || queue.jump || queue.dash || queue.flap;
    },
  };
}
