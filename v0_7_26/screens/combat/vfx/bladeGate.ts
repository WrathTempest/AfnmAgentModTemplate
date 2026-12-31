import type { VfxCast } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import { drawChoreographyMaterial } from './choreographyArt';

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const dissolveDuration = 0.35;

export function bladeGatePose(c: ActionChoreography, cast: VfxCast, age: number, index: number) {
  const direction = cast.tx >= cast.x ? 1 : -1;
  const sweep = index / Math.max(1, c.count - 1);
  const flight = Math.min(0.28, c.travel);
  const launch = c.charge + sweep * (c.travel - flight);
  const landedAge = age - launch - flight;
  const radius = Math.min(85, c.size * 0.55);
  const gate = { x: cast.x - direction * 18, y: cast.y - radius * 0.9 };
  // Deterministic positions keep the spray stable across frames and quality settings.
  const lane = Math.sin(index * 2.39996 + c.seed);
  const start = {
    x: gate.x + Math.cos(index * 2.39996) * radius * 0.24,
    y: gate.y + lane * radius * 0.58,
  };
  const end = {
    x: cast.tx + direction * (sweep - 0.5) * Math.min(180, c.width),
    y: cast.ty + (cast.targetSize ?? 35) * 0.8 + lane * 8,
  };
  const progress = clamp((age - launch) / Math.max(0.01, flight)) ** 1.6;
  const alpha = age < launch ? 0 : clamp(1 - (landedAge - c.hold) / dissolveDuration);
  return {
    gate,
    radius,
    x: start.x + (end.x - start.x) * progress,
    y: start.y + (end.y - start.y) * progress * progress,
    angle: Math.atan2(2 * (end.y - start.y) * progress, end.x - start.x),
    travelled: Math.hypot((end.x - start.x) * progress, (end.y - start.y) * progress * progress),
    alpha,
    landedAge,
    length: 55 + (index % 4) * 5,
  };
}

/** A tracking volley leaves each blade at its own impact point until it dissolves. */
export function drawBladeGate(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
  sparse: boolean,
): void {
  const portal = c.sequence?.sprite;
  if (!portal || !c.material || age < 0 || age > c.duration) return;
  const first = bladeGatePose(c, cast, age, 0);
  const opening = clamp(age / Math.max(0.01, c.charge));
  const closing = clamp((c.charge + c.travel + 0.15 - age) / 0.3);
  const aperture = Math.sin(opening * Math.PI * 0.5) * closing;
  drawChoreographyMaterial(
    ctx,
    portal,
    0,
    first.gate.x,
    first.gate.y,
    first.radius * 1.25 * aperture,
    first.radius * 2 * aperture,
    0,
    aperture,
    false,
    false,
  );
  const density = Math.max(0.1, Math.min(1, (cast.projectileDensity ?? 1) * (sparse ? 0.6 : 1)));
  const visibleCount = Math.max(2, Math.ceil(c.count * density));
  for (let sample = 0; sample < visibleCount; sample++) {
    const index = Math.round((sample / (visibleCount - 1)) * (c.count - 1));
    const blade = bladeGatePose(c, cast, age, index);
    if (blade.alpha <= 0) continue;
    const dx = Math.cos(blade.angle),
      dy = Math.sin(blade.angle);
    // Align the blade tip with the impact point, so it cannot slide after landing.
    const x = blade.x - dx * blade.length * 0.44;
    const y = blade.y - dy * blade.length * 0.44;
    if (blade.landedAge < 0) {
      ctx.save();
      ctx.globalAlpha *= blade.alpha * 0.6;
      ctx.strokeStyle = '#dce9f2';
      ctx.lineWidth = 2;
      ctx.beginPath();
      const trailLength = Math.min(blade.travelled, blade.length * 1.4);
      ctx.moveTo(blade.x - dx * trailLength, blade.y - dy * trailLength);
      ctx.lineTo(blade.x, blade.y);
      ctx.stroke();
      ctx.restore();
    }
    drawChoreographyMaterial(
      ctx,
      c.material,
      0,
      x,
      y,
      blade.length,
      undefined,
      blade.angle,
      blade.alpha,
      false,
      false,
    );
    if (blade.landedAge >= 0 && blade.landedAge < 0.18) {
      drawChoreographyMaterial(
        ctx,
        c.impact,
        blade.landedAge * 24,
        blade.x,
        blade.y,
        c.impactSize ?? 24,
        undefined,
        0,
        1 - blade.landedAge / 0.18,
        false,
        false,
      );
    }
    if (blade.landedAge > c.hold && blade.alpha > 0) {
      ctx.save();
      ctx.strokeStyle = '#edf6ff';
      ctx.lineWidth = 1.5;
      ctx.globalAlpha *= blade.alpha;
      ctx.beginPath();
      for (let mote = 0; mote < 4; mote++) {
        const lift = (blade.landedAge - c.hold) * (25 + mote * 15);
        const px = blade.x - dx * blade.length * (mote / 4) + Math.sin(index + mote) * lift;
        const py = blade.y - dy * blade.length * (mote / 4) - lift;
        ctx.moveTo(px, py);
        ctx.lineTo(px, py - 3);
      }
      ctx.stroke();
      ctx.restore();
    }
  }
}
