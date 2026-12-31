import type { ActionDrawContext } from './actionDrawContext';
import { clipEffectBounds } from './clipEffectBounds';

/** A tapered silver blade with two fading arcs behind it. */
export function drawLunarCrescent(
  ctx: ActionDrawContext,
  x: number,
  y: number,
  size: number,
  angle: number,
  alpha: number,
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);
  // Include both trails, round stroke caps and the largest glow.
  const extent = Math.abs(size);
  const halfStroke = Math.max(0.5, extent * 0.07) / 2;
  clipEffectBounds(
    ctx,
    -extent * 0.35 - halfStroke,
    -extent * 0.55 - halfStroke,
    extent * 0.7 + halfStroke * 2,
    extent * 1.1 + halfStroke * 2,
    33,
  );
  ctx.globalCompositeOperation = 'lighter';
  ctx.lineCap = 'round';
  ctx.shadowColor = '#91bdff';
  for (let trail = 2; trail >= 0; trail--) {
    ctx.globalAlpha = alpha * (trail ? 0.2 / trail : 1);
    ctx.shadowBlur = trail ? 6 : 11;
    for (let segment = 0; segment < 28; segment++) {
      const start = segment / 28;
      const end = (segment + 1) / 28;
      const a = (start - 0.5) * Math.PI * 1.05;
      const b = (end - 0.5) * Math.PI * 1.05;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * size * 0.35 - trail * size * 0.16, Math.sin(a) * size * 0.55);
      ctx.lineTo(Math.cos(b) * size * 0.35 - trail * size * 0.16, Math.sin(b) * size * 0.55);
      ctx.strokeStyle = trail ? '#a9cfff' : '#f4fbff';
      ctx.lineWidth = Math.max(0.5, Math.sin(((start + end) * Math.PI) / 2) * size * 0.07);
      ctx.stroke();
    }
  }
  ctx.restore();
}
