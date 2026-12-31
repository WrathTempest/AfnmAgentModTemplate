import type { VfxCast } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import { drawChoreographyMaterial } from './choreographyArt';

export function fragmentCannonShot(
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
  index: number,
) {
  const flight = Math.min(0.18, c.travel);
  const launch = c.charge + (index / Math.max(1, c.count - 1)) * (c.travel - flight);
  const elapsed = age - launch;
  const angle = Math.atan2(cast.ty - cast.y, cast.tx - cast.x);
  const muzzle = cast.cannonMuzzles?.forward ?? Math.min(22, (cast.sourceSize ?? 40) * 0.36);
  const side = cast.cannonMuzzles
    ? cast.cannonMuzzles.side + (index % 2 === 0 ? -1 : 1) * cast.cannonMuzzles.spacing
    : 0;
  const start = {
    x: cast.x + Math.cos(angle) * muzzle - Math.sin(angle) * side,
    y: cast.y + Math.sin(angle) * muzzle + Math.cos(angle) * side,
  };
  const spread = Math.sin(index * 2.39996 + c.seed) * c.width;
  const end = { x: cast.tx - Math.sin(angle) * spread, y: cast.ty + Math.cos(angle) * spread };
  const progress = Math.max(0, Math.min(1, elapsed / flight));
  return {
    launch,
    elapsed,
    flight,
    angle: Math.atan2(end.y - start.y, end.x - start.x),
    start,
    end,
    x: start.x + (end.x - start.x) * progress,
    y: start.y + (end.y - start.y) * progress,
  };
}

/** A sustained burst from one muzzle. Every fragment has its own flight and contact flash. */
export function drawFragmentCannon(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
  sparse: boolean,
): void {
  if (!c.material || age < c.charge || age > c.duration) return;
  for (let i = 0; i < c.count; i++) {
    const shot = fragmentCannonShot(c, cast, age, i);
    if (shot.elapsed < 0) continue;
    if (shot.elapsed < 0.05 && c.sequence?.sprite) {
      drawChoreographyMaterial(
        ctx,
        c.sequence.sprite,
        1,
        shot.start.x,
        shot.start.y,
        32,
        23,
        shot.angle,
        (1 - shot.elapsed / 0.05) * 0.9,
      );
    }
    if (shot.elapsed < shot.flight) {
      // Sparse settings retain the firing cadence, reducing only the trailing fragments.
      const copies = sparse ? 1 : 3;
      for (let trail = copies - 1; trail >= 0; trail--) {
        const previous = fragmentCannonShot(c, cast, age - trail * 0.012, i);
        if (previous.elapsed < 0) continue;
        drawChoreographyMaterial(
          ctx,
          c.material,
          0,
          previous.x,
          previous.y,
          // The twin cannon fires small darts, not battlefield-sized blades.
          (c.size * (cast.cannonMuzzles ? 0.25 : 1) * (0.8 + (i % 3) * 0.1) * 54) / 133,
          undefined,
          shot.angle,
          trail ? 0.22 / trail : 1,
        );
      }
    }
    const contactAge = shot.elapsed - shot.flight;
    if (contactAge >= 0 && contactAge < 0.16) {
      drawChoreographyMaterial(
        ctx,
        c.impact,
        (contactAge / 0.16) * (c.impact.frames - 1),
        shot.end.x,
        shot.end.y,
        c.impactSize ?? 25,
        undefined,
        shot.angle,
        1 - contactAge / 0.16,
      );
    }
  }
}
