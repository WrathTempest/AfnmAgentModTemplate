import type { ActionDrawContext } from './actionDrawContext';

/** Keep temporary filter surfaces local while preserving glow in device pixels. */
export function clipEffectBounds(
  ctx: ActionDrawContext,
  x: number,
  y: number,
  width: number,
  height: number,
  glowPadding: number,
): void {
  if (!ctx.rect || !ctx.clip || !ctx.getTransform) return;
  const transform = ctx.getTransform();
  const determinant = Math.abs(transform.a * transform.d - transform.b * transform.c);
  if (!determinant) return;
  const padding = glowPadding + 2;
  const padX = (padding * (Math.abs(transform.d) + Math.abs(transform.c))) / determinant;
  const padY = (padding * (Math.abs(transform.b) + Math.abs(transform.a))) / determinant;
  ctx.beginPath();
  ctx.rect(x - padX, y - padY, width + padX * 2, height + padY * 2);
  ctx.clip();
}
