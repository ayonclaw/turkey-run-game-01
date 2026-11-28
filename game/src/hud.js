// The in-run HUD: score, metres to the treeline, three feathers, dash and flap cooldowns, the
// stage name and the farmer's warning when he is breathing down your neck.

import { WIN_METRES } from './runner.js';

const GOLD = '#f4c86a';
const CREAM = '#f6e9d2';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(24, 15, 20, 0.55)';
  ctx.strokeStyle = 'rgba(244, 200, 106, 0.28)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect ? ctx.roundRect(x, y, w, h, 14) : ctx.rect(x, y, w, h);
  ctx.fill();
  ctx.stroke();
}

function feather(ctx, x, y, scale, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.rotate(-0.5);
  ctx.fillStyle = filled ? '#c9803f' : 'rgba(246, 233, 210, 0.12)';
  ctx.beginPath();
  ctx.ellipse(0, 0, 16, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = filled ? '#f2d9ab' : 'rgba(246, 233, 210, 0.22)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-22, 10);
  ctx.quadraticCurveTo(-4, 2, 14, -1);
  ctx.stroke();
  ctx.fillStyle = filled ? '#8a4b2b' : 'rgba(246, 233, 210, 0.1)';
  ctx.beginPath();
  ctx.ellipse(-2, 0, 10, 3.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function cooldownPill(ctx, x, y, label, key, ready, progress, color) {
  const w = 168;
  const h = 46;
  panel(ctx, x, y, w, h);
  const cx = x + 26;
  const cy = y + h / 2;
  ctx.strokeStyle = 'rgba(246, 233, 210, 0.16)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = ready ? color : 'rgba(246, 233, 210, 0.4)';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(cx, cy, 14, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (ready ? 1 : progress));
  ctx.stroke();

  ctx.fillStyle = ready ? CREAM : 'rgba(246, 233, 210, 0.45)';
  ctx.font = 'bold 15px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(label, x + 50, y + 21);
  ctx.fillStyle = ready ? GOLD : 'rgba(244, 200, 106, 0.45)';
  ctx.font = 'bold 11px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.fillText(key, x + 50, y + 36);
}

export function drawHud(ctx, state) {
  const { runner, farmer, score, best, metres, stageName, time } = state;

  ctx.textBaseline = 'alphabetic';

  // score panel
  panel(ctx, 28, 24, 268, 92);
  ctx.fillStyle = 'rgba(246, 233, 210, 0.62)';
  ctx.font = 'bold 13px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('SCORE', 48, 50);
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 38px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.fillText(String(Math.floor(score)).padStart(4, '0'), 46, 88);
  ctx.fillStyle = 'rgba(244, 200, 106, 0.7)';
  ctx.font = 'bold 13px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`BEST ${Math.floor(Math.max(best, score))}`, 278, 44);

  // distance to the treeline
  const barX = 28;
  const barY = 128;
  const barW = 268;
  panel(ctx, barX, barY, barW, 64);
  ctx.textAlign = 'left';
  ctx.fillStyle = CREAM;
  ctx.font = 'bold 24px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.fillText(`${Math.floor(metres)} m`, barX + 18, barY + 32);
  ctx.fillStyle = 'rgba(246, 233, 210, 0.55)';
  ctx.font = 'bold 12px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`OF ${WIN_METRES} M`, barX + barW - 16, barY + 30);
  const trackX = barX + 18;
  const trackW = barW - 36;
  const trackY = barY + 48;
  ctx.fillStyle = 'rgba(246, 233, 210, 0.14)';
  ctx.fillRect(trackX, trackY, trackW, 5);
  const progress = Math.min(1, metres / WIN_METRES);
  ctx.fillStyle = GOLD;
  ctx.fillRect(trackX, trackY, trackW * progress, 5);
  ctx.fillStyle = '#ff9f43';
  ctx.beginPath();
  ctx.moveTo(trackX + trackW * progress, trackY - 4);
  ctx.lineTo(trackX + trackW * progress + 8, trackY + 2.5);
  ctx.lineTo(trackX + trackW * progress, trackY + 9);
  ctx.closePath();
  ctx.fill();

  // feathers left
  panel(ctx, 984, 24, 268, 92);
  ctx.fillStyle = 'rgba(246, 233, 210, 0.62)';
  ctx.font = 'bold 13px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('FEATHERS', 1004, 50);
  for (let i = 0; i < 3; i++) feather(ctx, 1020 + i * 54, 78, 1.15, i < runner.lives);
  ctx.textAlign = 'right';
  ctx.fillStyle = 'rgba(244, 200, 106, 0.7)';
  ctx.font = 'bold 13px "Trebuchet MS", "DejaVu Sans", sans-serif';
  ctx.fillText(stageName, 1232, 106);

  // cooldowns
  cooldownPill(ctx, 28, 648, 'DASH', 'SHIFT', runner.dashCd <= 0, 1 - runner.dashCd / 2.6, '#86c7e8');
  cooldownPill(ctx, 28, 590, 'FLAP', 'MOUSE / K', runner.flapCd <= 0, 1 - runner.flapCd / 1.6, '#ffb765');

  // farmer warning
  const closeness = Math.max(0, Math.min(1, 1 - (farmer.gap - 40) / 210));
  if (closeness > 0.15) {
    const pulse = 0.55 + Math.sin(time * 9) * 0.35;
    ctx.globalAlpha = Math.max(0.25, pulse);
    ctx.fillStyle = 'rgba(180, 40, 32, 0.28)';
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(470, 24, 340, 54, 12) : ctx.rect(470, 24, 340, 54);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = `rgba(255, 120, 90, ${0.4 + closeness * 0.5})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect ? ctx.roundRect(470, 24, 340, 54, 12) : ctx.rect(470, 24, 340, 54);
    ctx.stroke();
    ctx.fillStyle = '#ffd9c4';
    ctx.font = 'bold 17px "Trebuchet MS", "DejaVu Sans", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(closeness > 0.66 ? 'HE IS RIGHT BEHIND YOU!' : 'THE FARMER IS GAINING', 640, 48);
    ctx.fillStyle = 'rgba(255, 190, 150, 0.8)';
    ctx.font = 'bold 12px "Trebuchet MS", "DejaVu Sans", sans-serif';
    ctx.fillText('DASH TO BREAK AWAY  \u00b7  SHIFT', 640, 68);
  }
}
