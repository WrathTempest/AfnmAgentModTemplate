import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import type { VfxCast } from '../../../types/vfx';
import { drawChoreographyMaterial, drawChoreographyRibbon } from './choreographyArt';
import { SignatureScene, bounded, easeOut } from './signatureScene';

/** Authored gestures use the existing sprite batch. No screen filters, global pauses or gameplay hits. */
export function drawEncounterChoreography(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
): boolean {
  const kind = c.sequence?.kind;
  if (
    !kind ||
    !['sonic', 'hammer', 'pinpoint', 'coalesce', 'deathmark', 'windwall', 'lotus', 'whip'].includes(
      kind,
    )
  )
    return false;
  const s = new SignatureScene(c, cast, age);
  const fade = bounded((c.duration - age) / 0.2);
  const material = c.sequence?.sprite ?? c.material;
  if (!material) return true;
  const paint = (
    phase: number,
    x: number,
    y: number,
    w: number,
    h: number | undefined,
    angle: number,
    alpha: number,
  ) => drawChoreographyMaterial(ctx, material, phase, x, y, w, h, angle, alpha, false, false);
  if (age < c.charge) {
    const charge = s.charge;
    const local = kind === 'hammer' ? 26 : 12;
    paint(
      0,
      cast.x,
      cast.y - local * (kind === 'hammer' ? charge : 0),
      c.size * (0.16 + charge * 0.28),
      undefined,
      kind === 'hammer' ? -1.1 + charge * 0.3 : s.angle,
      Math.sin(charge * Math.PI) * 0.75,
    );
    return true;
  }
  if (kind === 'whip') {
    if (s.after < 0.12) {
      const reach = easeOut(s.flight);
      const points = Array.from({ length: 18 }, (_, index) => {
        const t = (index / 17) * reach;
        return s.at(
          t,
          Math.sin(t * Math.PI * 2 - s.flight * 3) * 17 * (1 - t) * Math.sin(s.flight * Math.PI),
        );
      });
      drawChoreographyRibbon(ctx, material, points, 3.5, age * 8, fade);
    }
    return true;
  }
  if (kind === 'hammer') {
    if (s.after < 0.06) {
      const drive = s.flight ** 3;
      const point = s.at(drive);
      const lift = -Math.sin(s.flight * Math.PI) * 62;
      paint(0, point.x, point.y + lift, c.size, undefined, -1.15 + drive * 1.55, fade);
    }
    return true;
  }
  if (kind === 'lotus') {
    if (s.after < 0) {
      const point = s.at(s.flight ** 2.8);
      if (c.material)
        drawChoreographyMaterial(
          ctx,
          c.material,
          0,
          point.x,
          point.y - 45 * (1 - s.flight),
          22,
          35,
          s.angle,
          1,
          false,
          false,
        );
    } else if (s.after < 0.3) {
      paint(
        s.after * 12,
        cast.tx,
        cast.ty + (cast.targetSize ?? 35),
        c.size * 1.1,
        c.size * 0.8,
        0,
        fade,
      );
    }
    return true;
  }
  if (kind === 'coalesce') {
    if (s.after < 0) {
      const point = s.at(s.flight ** 3);
      paint(1, point.x, point.y, c.size * (0.25 + 0.45 * s.flight), c.size * 0.4, s.angle, fade);
    }
    return true;
  }
  if (kind === 'deathmark') {
    if (c.material && s.after < 0) {
      drawChoreographyRibbon(ctx, c.material, [s.source, s.at(s.flight ** 2.5)], 3, age * 5, fade);
    }
    if (s.after > -0.025 && s.after < 0.28) {
      paint(
        bounded((s.after + 0.025) / 0.3) * (material.frames - 1),
        cast.tx,
        cast.ty,
        c.size * (1 - 0.25 * easeOut((s.after + 0.025) / 0.3)),
        undefined,
        0,
        fade,
      );
    }
    return true;
  }
  if (kind === 'pinpoint') {
    if (s.after < 0) {
      const point = s.at(easeOut(s.flight));
      paint(0, point.x, point.y, 16, 5, s.angle, 0.8);
    } else if (s.after < 0.1) {
      paint(
        1,
        cast.tx,
        cast.ty,
        c.size * (1 - bounded(s.after / 0.1) * 0.8),
        undefined,
        s.angle,
        1,
      );
    }
    return true;
  }
  if (s.after < 0.12) {
    const drive = s.flight ** 2.3;
    const point = s.at(drive);
    const fronts = kind === 'windwall' ? 3 : 1;
    for (let i = 0; i < fronts; i++) {
      paint(
        bounded(s.flight) * Math.min(2, material.frames - 1),
        point.x - s.forward.x * i * 10,
        point.y - s.forward.y * i * 10,
        c.size * (kind === 'windwall' ? 0.42 : 1),
        c.size * (kind === 'windwall' ? 1.6 : 1),
        s.angle + (kind === 'windwall' ? Math.PI / 2 : 0),
        fade * (1 - i * 0.18),
      );
    }
  }
  return true;
}
