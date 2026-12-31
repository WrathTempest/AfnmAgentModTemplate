import type { ActionDrawContext } from './actionDrawContext';
import { bounded, easeOut, ellipse, SignatureScene, signatureStroke } from './signatureScene';
import { signatureFlight } from './signatureMotion';

/** One owned projectile accelerates from its overhead anchor into a ground impact. */
export function drawKineticStrike(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.sequence?.sprite ?? s.c.material;
  if (!material || s.age < s.c.charge) return;
  if (s.after < 0) {
    const at = (progress: number) => s.at(signatureFlight(progress, s.c.punch));
    const point = at(s.flight);
    const tail = at(Math.max(0, s.flight - 0.16));
    signatureStroke(ctx, [tail, point], s.colour, 4 + s.flight * 4, bounded(s.flight * 6));
    const aspect = material.content ? material.content.width / material.content.height : 1;
    const size = s.cast.ownedProjectileSize ?? s.c.size;
    s.paint(ctx, material, point, size * aspect, size, s.angle, 1);
    return;
  }
  if (s.age >= s.contact + s.c.hold) return;
  if (s.c.impactPattern === 'piercing') return;
  const size = s.c.impactSize ?? 210;
  const progress = bounded(s.after / s.c.hold);
  const fade = bounded((s.c.hold - s.after) / 0.24);
  const ground = { x: s.target.x, y: s.target.y + (s.cast.targetSize ?? 40) };
  for (let ring = 0; ring < 2; ring++) {
    const wave = bounded((s.after - ring * 0.07) / 0.48);
    if (wave <= 0 || wave >= 1) continue;
    const radius = size * (0.08 + easeOut(wave) * 0.72);
    signatureStroke(
      ctx,
      ellipse(ground, radius, radius * 0.23, 0, Math.PI * 2),
      ring === 0 ? s.colour : '#a8ddff',
      3 * (1 - wave) + 0.5,
      (1 - wave) * fade,
      false,
    );
  }
  // A short vertical flash marks the penetration before the stellar shockwaves expand.
  if (s.after < 0.12)
    signatureStroke(
      ctx,
      [ground, { x: ground.x, y: ground.y - size * 0.9 }],
      '#fff4d5',
      12 * (1 - s.after / 0.12),
      fade,
    );
  for (let spark = 0; spark < 8; spark++) {
    const angle = (spark * Math.PI) / 4;
    const radius = size * (0.12 + easeOut(progress) * 0.55);
    const point = {
      x: s.target.x + Math.cos(angle) * radius,
      y: s.target.y + Math.sin(angle) * radius * 0.65 - progress * size * 0.12,
    };
    const reach = (4 + (spark % 3) * 2) * (1 - progress);
    const colour = spark % 2 ? '#a8ddff' : '#fff0bf';
    for (const [dx, dy] of [
      [reach, 0],
      [0, reach * 1.6],
    ])
      signatureStroke(
        ctx,
        [
          { x: point.x - dx, y: point.y - dy },
          { x: point.x + dx, y: point.y + dy },
        ],
        colour,
        1.2,
        fade * (1 - progress),
      );
  }
}
