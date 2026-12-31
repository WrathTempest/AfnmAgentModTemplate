import type { ActionDrawContext } from './actionDrawContext';
import { drawChoreographyMaterial } from './choreographyArt';
import { SignatureScene, bounded, easeOut } from './signatureScene';

/** The sheet opens during the approach, closes around the target, then dissipates. */
export function drawEngulf(ctx: ActionDrawContext, s: SignatureScene): void {
  const opening = s.age < s.c.charge;
  const travelling = !opening && s.after < 0;
  const collapse = bounded(s.after / Math.max(0.01, s.c.hold));
  const phase = opening ? s.charge * 2 : travelling ? 2 + s.flight * 2 : 4 + collapse * 3;
  const scale = opening ? 0.45 : 0.45 + easeOut(s.flight) * 0.55;
  const width = s.c.size * scale;
  const progress = opening ? 0 : easeOut(s.flight);
  const point = s.at(progress);
  // Place the open mouth over the victim, then bring the closing knot onto them.
  const offset = width * 0.22 * progress * (1 - collapse);
  const alpha = bounded(s.age / 0.12) * bounded((s.c.duration - s.age) / 0.25);
  drawChoreographyMaterial(
    ctx,
    s.c.impact,
    phase,
    point.x - s.forward.x * offset,
    point.y - s.forward.y * offset,
    width,
    undefined,
    s.angle,
    alpha,
    false,
    false,
  );
}
