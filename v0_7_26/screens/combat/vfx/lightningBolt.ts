import type { ActionDrawContext } from './actionDrawContext';

/** Draw the bolt itself, with a coloured corona and a brilliant white core. */
export function drawLightningBolt(
  ctx: ActionDrawContext,
  points: readonly { x: number; y: number }[],
  width: number,
  alpha: number,
  colour: string,
  glow: number,
): void {
  if (points.length < 2 || alpha <= 0) return;
  ctx.save();
  const opacity = ctx.globalAlpha * alpha;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  for (const [index, point] of points.entries()) {
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  }
  ctx.shadowColor = colour;
  ctx.shadowBlur = glow;
  ctx.strokeStyle = colour;
  ctx.lineWidth = width * 2;
  ctx.globalAlpha = opacity * 0.14;
  ctx.stroke();
  ctx.lineWidth = width * 0.8;
  ctx.globalAlpha = opacity * 0.7;
  ctx.stroke();
  ctx.shadowBlur = glow * 0.35;
  ctx.strokeStyle = '#f4fdff';
  ctx.lineWidth = Math.max(0.8, width * 0.25);
  ctx.globalAlpha = opacity;
  ctx.stroke();
  ctx.restore();
}
