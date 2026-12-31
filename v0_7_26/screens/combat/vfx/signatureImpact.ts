import type { VfxCast } from '../../../types/vfx';
import type { ActionChoreography } from './choreographyMotion';
import type { ActionDrawContext } from './actionDrawContext';
import { drawChoreographyMaterial } from './choreographyArt';
import { signatureContactFrame } from './signatureMotion';

/** Draw changing artwork at a fixed registration. The frames supply expansion and breakup. */
export function drawSignatureImpact(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
): void {
  if (!c.punch || cast.contact === false) return;
  const contacts = c.contacts?.length ? c.contacts : [c.charge + c.travel];
  for (const contact of contacts) {
    const elapsed = age - contact;
    const duration = c.punch.impactDuration ?? 0.42;
    const exposure = (elapsed * 0.42) / duration;
    const frame = signatureContactFrame(exposure);
    if (frame === undefined) continue;
    // Supercell has already formed its curled front during flight.
    const pose = c.sequence?.kind === 'cyclone' ? Math.max(1, frame) : frame;
    const self = cast.recipient === 'self';
    const width = Math.min(c.punch.impactLimit ?? 85, c.impactSize ?? c.size);
    const alpha = exposure < 0.33 ? 1 : Math.max(0, (0.42 - exposure) / 0.09);
    ctx.save();
    ctx.translate(self ? cast.x : cast.tx, self ? cast.y : cast.ty);
    if (!self && cast.tx < cast.x) ctx.scale(-1, 1);
    drawChoreographyMaterial(
      ctx,
      c.impact,
      (pose / 5) * (c.impact.frames - 1),
      0,
      0,
      width,
      undefined,
      0,
      alpha,
      false,
      false,
    );
    ctx.restore();
  }
}
