// Title and end screens: the name, the premise, the controls, and the two verdicts with a restart.

const GOLD = '#f4c86a';
const CREAM = '#f6e9d2';
const RED = '#e2654b';

function text(ctx, str, x, y, size, color, weight, align) {
  ctx.fillStyle = color;
  ctx.font = `${weight || 'bold'} ${size}px "Trebuchet MS", "DejaVu Sans", sans-serif`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(str, x, y);
}

function controlChip(ctx, x, y, key, what) {
  ctx.fillStyle = 'rgba(24, 15, 22, 0.62)';
  ctx.strokeStyle = 'rgba(244, 200, 106, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(x, y, 268, 62, 12);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = 'rgba(244, 200, 106, 0.16)';
  ctx.beginPath();
  ctx.roundRect(x + 12, y + 12, 92, 38, 8);
  ctx.fill();
  text(ctx, key, x + 58, y + 38, 16, GOLD, 'bold', 'center');
  text(ctx, what, x + 116, y + 38, 17, CREAM, 'bold', 'left');
}

export function drawTitle(ctx, state, t) {
  const { best } = state;

  const shade = ctx.createLinearGradient(0, 0, 1280, 0);
  shade.addColorStop(0, 'rgba(16, 9, 16, 0.86)');
  shade.addColorStop(0.58, 'rgba(16, 9, 16, 0.5)');
  shade.addColorStop(1, 'rgba(16, 9, 16, 0.1)');
  ctx.fillStyle = shade;
  ctx.fillRect(0, 0, 1280, 720);
  const floor = ctx.createLinearGradient(0, 470, 0, 720);
  floor.addColorStop(0, 'rgba(16, 9, 16, 0)');
  floor.addColorStop(1, 'rgba(16, 9, 16, 0.8)');
  ctx.fillStyle = floor;
  ctx.fillRect(0, 470, 1280, 250);

  // title
  ctx.save();
  ctx.shadowColor = 'rgba(10, 4, 8, 0.85)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  text(ctx, 'ONE BIRD LEFT', 76, 212, 104, CREAM);
  ctx.restore();
  // a turkey-red smudge behind the last word, like a soup stain on the menu
  ctx.fillStyle = 'rgba(180, 46, 38, 0.55)';
  ctx.fillRect(76, 220, 620, 3);

  ctx.fillStyle = 'rgba(244, 200, 106, 0.8)';
  ctx.fillRect(80, 240, 470, 5);
  text(ctx, 'A THANKSGIVING ESCAPE IN THREE STAGES', 82, 274, 18, GOLD);

  text(ctx, 'The farmer has the oven lit and the knife sharp.', 78, 330, 25, CREAM, 'bold');
  text(ctx, 'Forty pounds of turkey, one way out: the treeline.', 78, 364, 25, CREAM, 'bold');
  text(ctx, 'Three stages: the farmyard, the orchard lane, the kitchen. Do not stop.', 78, 404, 17, 'rgba(246, 233, 210, 0.66)', 'normal');

  controlChip(ctx, 78, 440, 'SPACE', 'jump the fence');
  controlChip(ctx, 78, 514, 'SHIFT', 'dash through');
  controlChip(ctx, 78, 588, 'CLICK', 'flap and glide');
  controlChip(ctx, 366, 440, 'FEATHERS', 'three hits, dinner');
  controlChip(ctx, 366, 514, 'FARMER', 'he closes in');
  controlChip(ctx, 366, 588, 'TREELINE', '1,100 m to be free');

  const pulse = 0.62 + Math.sin(t * 3.4) * 0.24;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR CLICK TO RUN', 78, 676, 22, '#ffd88a');
  ctx.globalAlpha = 1;
  if (best > 0) {
    text(ctx, `BEST RUN ${Math.floor(best)}`, 1202, 676, 16, 'rgba(246, 233, 210, 0.7)', 'bold', 'right');
  }

  // little "1,100 m" stamp, right side
  ctx.save();
  ctx.translate(1110, 176);
  ctx.rotate(0.06);
  ctx.strokeStyle = 'rgba(244, 200, 106, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 74, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, 64, 0, Math.PI * 2);
  ctx.stroke();
  text(ctx, 'RUN', 0, -12, 20, CREAM, 'bold', 'center');
  text(ctx, '1,100 m', 0, 18, 22, GOLD, 'bold', 'center');
  ctx.restore();
}

function stat(ctx, label, value, x, y, wide) {
  text(ctx, label, x, y, 14, 'rgba(246, 233, 210, 0.78)', 'bold', 'center');
  text(ctx, value, x, y + 40, wide ? 44 : 34, CREAM, 'bold', 'center');
}

export function drawEnd(ctx, state, t) {
  const { mode, score, best, metres, lives } = state;
  const escaped = mode === 'escaped';

  ctx.fillStyle = 'rgba(12, 7, 12, 0.64)';
  ctx.fillRect(0, 0, 1280, 720);

  const glowColor = escaped ? 'rgba(255, 200, 110, 0.28)' : 'rgba(190, 52, 40, 0.26)';
  const glow = ctx.createRadialGradient(640, 300, 40, 640, 300, 560);
  glow.addColorStop(0, glowColor);
  glow.addColorStop(1, 'rgba(12, 7, 12, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 1280, 720);

  ctx.fillStyle = 'rgba(22, 13, 18, 0.88)';
  ctx.strokeStyle = escaped ? 'rgba(244, 200, 106, 0.5)' : 'rgba(226, 101, 75, 0.55)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(250, 96, 780, 528, 22);
  ctx.fill();
  ctx.stroke();

  // inner hairline, like the frame of a menu card
  ctx.strokeStyle = escaped ? 'rgba(244, 200, 106, 0.2)' : 'rgba(226, 101, 75, 0.2)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(266, 112, 748, 496, 16);
  ctx.stroke();

  if (escaped) {
    // sunrise rays behind the verdict
    ctx.save();
    ctx.translate(640, 208);
    for (let i = 0; i < 12; i++) {
      ctx.rotate(Math.PI / 6);
      ctx.fillStyle = 'rgba(255, 205, 120, 0.1)';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(-90, -420);
      ctx.lineTo(90, -420);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  text(ctx, escaped ? 'ESCAPED' : 'CAUGHT', 640, 226, 84, escaped ? GOLD : '#ff8f74', 'bold', 'center');
  text(
    ctx,
    escaped ? 'free bird \u2014 the treeline is yours' : 'dinner is served',
    640,
    266,
    26,
    CREAM,
    'bold',
    'center'
  );
  text(
    ctx,
    escaped
      ? 'The farmer is still shouting. You are already a rumour in the orchard.'
      : `${Math.floor(metres)} metres was not enough. The oven was patient.`,
    640,
    300,
    16,
    'rgba(246, 233, 210, 0.66)',
    'normal',
    'center'
  );

  stat(ctx, 'SCORE', String(Math.floor(score)), 460, 372, true);
  stat(ctx, 'DISTANCE', `${Math.floor(metres)} m`, 640, 372, false);
  stat(ctx, 'FEATHERS', `${Math.max(0, lives)} / 3`, 820, 372, false);
  stat(ctx, 'BEST', String(Math.floor(Math.max(best, score))), 640, 462, false);

  const pulse = 0.6 + Math.sin(t * 3.6) * 0.4;
  ctx.globalAlpha = pulse;
  text(ctx, 'PRESS SPACE OR CLICK TO RUN AGAIN', 640, 566, 22, '#ffd88a', 'bold', 'center');
  ctx.globalAlpha = 1;
  text(ctx, 'SPACE jump  \u00b7  SHIFT dash  \u00b7  CLICK flap', 640, 598, 14, 'rgba(246, 233, 210, 0.5)', 'normal', 'center');
}
