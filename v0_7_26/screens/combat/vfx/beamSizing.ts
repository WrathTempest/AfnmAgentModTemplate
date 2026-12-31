import type { ActionDrawContext } from './actionDrawContext';
import type { VfxSprite } from '../../../types/vfx';

const beamHeightLimits = new WeakMap<ActionDrawContext, number>();

/** Limit the entire painted beam, including its halo, in the cast's local coordinates. */
export function withBeamHeightLimit(
  ctx: ActionDrawContext,
  height: number,
  paint: () => void,
): void {
  const previous = beamHeightLimits.get(ctx);
  beamHeightLimits.set(ctx, Math.max(0, Math.min(90, height)));
  try {
    paint();
  } finally {
    if (previous === undefined) beamHeightLimits.delete(ctx);
    else beamHeightLimits.set(ctx, previous);
  }
}

export function beamHeight(ctx: ActionDrawContext, sprite: VfxSprite, height: number): number {
  return sprite.kind === 'beam' ? Math.min(height, beamHeightLimits.get(ctx) ?? 90) : height;
}
