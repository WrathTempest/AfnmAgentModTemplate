import type { VfxCast } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import { drawChoreographyMaterial } from './choreographyArt';
import { bounded } from './signatureScene';

/** Painted family silhouettes retain their own release, sustain and loop motion. */
export function drawCelestialBeam(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
): void {
  const material = c.material;
  const elapsed = age - c.charge;
  if (!material || elapsed < 0 || age >= c.charge + c.travel + c.hold) return;
  const style = c.sequence?.beamStyle ?? 'sun';
  const progress = bounded(elapsed / Math.max(0.01, c.travel));
  const reach =
    style === 'moon'
      ? 1 - (1 - progress) ** 4
      : style === 'eclipse'
        ? progress ** 2
        : style === 'harmonic'
          ? progress * progress * (3 - 2 * progress)
          : 1 - (1 - progress) ** 2;
  const after = Math.max(0, elapsed - c.travel);
  const envelope =
    style === 'sun'
      ? 1 + Math.sin(elapsed * 18) * 0.06
      : style === 'moon'
        ? 1 - bounded(after / c.hold) * 0.45
        : style === 'eclipse'
          ? 0.85 + Math.sin(elapsed * 9) ** 2 * 0.3
          : 1 + Math.sin(elapsed * 10) * 0.035;
  const fade = bounded((c.travel + c.hold - elapsed) / 0.12);
  const dx = cast.tx - cast.x,
    dy = cast.ty - cast.y;
  drawChoreographyMaterial(
    ctx,
    material,
    elapsed * (material.framesPerSecond ?? 5),
    cast.x + (dx * reach) / 2,
    cast.y + (dy * reach) / 2,
    Math.hypot(dx, dy) * reach,
    c.width * envelope,
    Math.atan2(dy, dx),
    fade * bounded(elapsed / 0.025),
  );
}
