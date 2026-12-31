import type { ActionDrawContext } from './actionDrawContext';
import type { VfxCast } from '../../../types/vfx';
import type { ActionChoreography, VfxPoint } from './choreographyMotion';
import type { FamilyPaint } from './actionChoreographyRenderer';
import { drawChoreographyMaterial, drawChoreographyRibbon } from './choreographyArt';
import {
  projectileMovement,
  projectileTrail,
  projectileSeed,
  projectileCount,
  projectileProgress,
  projectileEndpoint,
  projectilePoint,
  projectileSize,
  projectileImpactDuration,
} from './projectileMotion';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const angle = (a: VfxPoint, b: VfxPoint) => Math.atan2(b.y - a.y, b.x - a.x);

export function drawProjectileVolley(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  effect: VfxCast,
  age: number,
  strength: number,
  accent: boolean,
  family: FamilyPaint,
  tempo = 1,
) {
  if (!c.material) return;
  const art = c.material,
    movement = projectileMovement(art),
    trail = c.trail ?? projectileTrail(art);
  const flightScale = effect.projectileScale ?? 1;
  const target = { x: effect.tx, y: effect.ty };
  const direction = angle(effect, target);
  const muzzle = Math.min(
    Math.hypot(target.x - effect.x, target.y - effect.y) * 0.2,
    (effect.sourceSize ?? 82) * 0.35,
  );
  const source = {
    x: effect.x + Math.cos(direction) * muzzle,
    y: effect.y + Math.sin(direction) * muzzle,
  };
  const density = effect.projectileDensity ?? 1;
  const count = projectileCount(c, movement, accent, density),
    size = projectileSize(movement, strength);
  const elapsed = age - c.charge;
  const contact = elapsed - c.travel;
  // A local cast flash reads before the payload leaves. It is never stretched across the battlefield.
  if (elapsed >= -0.04 && elapsed < 0.14) {
    const p = clamp((elapsed + 0.04) / 0.18);
    family(
      p * 4.5,
      source.x,
      source.y,
      24 + strength * 14,
      30 + strength * 14,
      0,
      Math.sin(p * Math.PI) * 0.8,
    );
  }
  if (contact < 0) {
    const flightSource = { x: source.x / flightScale, y: source.y / flightScale };
    for (let i = 0; i < count; i++) {
      const p = projectileProgress(c, i, count, age);
      if (p < 0 || p >= 1) continue;
      const at = effect.targets?.[i % effect.targets.length] ?? target;
      const end = projectileEndpoint(c, { x: at.x / flightScale, y: at.y / flightScale }, i, count);
      const sample = (t: number) => {
        const point = projectilePoint(movement, c, flightSource, end, t, i, count);
        return { x: point.x * flightScale, y: point.y * flightScale };
      };
      const point = sample(p),
        before = sample(Math.max(0, p - 0.002)),
        ahead = sample(Math.min(1, p + 0.002));
      let heading = angle(before, ahead);
      const phase = (age - c.charge) * 16 + i * 1.3;
      if (trail) {
        const length = Math.hypot(end.x - flightSource.x, end.y - flightSource.y);
        const span = Math.min(c.delivery === 'rain' ? 0.07 : 0.15, 60 / Math.max(60, length));
        const points = Array.from({ length: 9 }, (_, n) =>
          sample(Math.max(0, p - span * (1 - n / 8))),
        );
        drawChoreographyRibbon(
          ctx,
          trail,
          points,
          (movement.trailWidth ?? 3.2) * flightScale,
          phase,
          0.52,
        );
      }
      ctx.save();
      ctx.translate(point.x, point.y);
      if (movement.spin || movement.tumble) {
        heading +=
          i * (movement.indexRotation ?? 0) +
          elapsed *
            ((movement.spin ?? 0) + projectileSeed(c.seed, i) * (movement.spinVariance ?? 0));
        ctx.rotate(heading);
        if (movement.tumble)
          ctx.scale(0.35 + Math.abs(Math.cos(elapsed * movement.tumble + i)) * 0.65, 1);
        heading = 0;
      }
      if (movement.swayRotation) heading = Math.sin(elapsed * 2 + i) * movement.swayRotation;
      drawChoreographyMaterial(
        ctx,
        art,
        phase,
        0,
        0,
        size * flightScale,
        undefined,
        heading,
        clamp(p * 16 + 0.3),
      );
      ctx.restore();
    }
  }
  // Contacts have their own brief cut, crystal breakup or falling petals, once per actual recipient.
  const impactDuration = projectileImpactDuration(tempo);
  if (contact < 0 || contact > impactDuration) return;
  const impactAge = (contact / impactDuration) * 0.36;
  const recipients = effect.targets?.length ? effect.targets : [target];
  for (const at of recipients) {
    if (movement.impact !== false)
      family(
        (impactAge / 0.36) * 5,
        at.x,
        at.y,
        (c.impactSize ?? c.size) * flightScale,
        (c.impactSize ?? c.size) * 1.2 * flightScale,
        0,
        clamp((0.36 - impactAge) / 0.15),
      );
    const fragments = Math.ceil((movement.fragmentCount ?? 4) * (accent ? 0.5 : 1) * density);
    for (let i = 0; i < fragments; i++) {
      const seed = projectileSeed(c.seed, i + 100);
      const direction = (i / fragments) * Math.PI * 2;
      const distance = (12 + seed * 20) * (1 - (1 - clamp(impactAge / 0.3)) ** 2) * flightScale;
      const x = at.x + Math.cos(direction) * distance;
      const y =
        at.y +
        Math.sin(direction) * distance * 0.6 +
        impactAge * impactAge * (movement.fragmentGravity ?? 80) * flightScale;
      drawChoreographyMaterial(
        ctx,
        movement.fragmentUseTrail ? (trail ?? art) : art,
        i + impactAge * 10,
        x,
        y,
        size * (movement.fragmentSize ?? 0.23) * flightScale,
        movement.fragmentHeight === undefined ? undefined : movement.fragmentHeight * flightScale,
        direction + impactAge * 3,
        clamp(1 - impactAge / 0.36) * 0.85,
      );
    }
  }
}
