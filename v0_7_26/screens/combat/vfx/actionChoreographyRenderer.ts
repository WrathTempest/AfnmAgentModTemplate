import type { ActionDrawContext } from './actionDrawContext';
import { drawProjectileVolley } from './projectileEffects';
import { choreographyDuration } from './projectileMotion';
import type { VfxCast } from '../../../types/vfx';
import { assertVfxAction } from '../../../data/vfx/validateVfxAction';
import { drawChoreographyMaterial, drawChoreographyRibbon } from './choreographyArt';
import { drawLightningBolt } from './lightningBolt';
import { drawLunarCrescent } from './lunarCrescent';
import { drawSequenceChoreography } from './sequenceChoreography';
import { signatureFlight } from './signatureMotion';
import {
  arcPoint,
  isSelfVfxCast,
  timedGroundEruptions,
  type ActionChoreography,
  type VfxPoint,
} from './choreographyMotion';

export type FamilyPaint = (
  phase: number,
  x: number,
  y: number,
  width: number,
  height: number,
  angle?: number,
  alpha?: number,
) => void;
const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => {
  const p = clamp(value);
  return p * p * (3 - 2 * p);
};
const random = (seed: number, index: number) => {
  let h = Math.imul(seed ^ Math.imul(index + 1, 374761393), 668265263);
  h = (h ^ (h >>> 13)) >>> 0;
  return h / 4294967296;
};
const tangent = (a: VfxPoint, b: VfxPoint) => Math.atan2(b.y - a.y, b.x - a.x);

export function drawActionChoreography(
  ctx: ActionDrawContext,
  choreography: ActionChoreography,
  effect: VfxCast,
  age: number,
  strength: number,
  accent: boolean,
  family: FamilyPaint,
  textureTime = age,
) {
  const c = choreography,
    source = { x: effect.x, y: effect.y },
    target = { x: effect.tx, y: effect.ty };
  const recipient = (index: number) => effect.targets?.[index % effect.targets.length] ?? target;
  const direction = tangent(source, target),
    distance = Math.hypot(target.x - source.x, target.y - source.y);
  const elapsed = age - c.charge;
  const art = c.material;
  const flightScale = effect.projectileScale ?? 1;
  const count = accent ? Math.max(3, Math.ceil(c.count * 0.6)) : c.count;
  const density = effect.projectileDensity ?? 1;
  const particleCount = Math.max(1, Math.ceil(count * density));
  const phase =
    (art?.clock === 'real' ? textureTime : age) * (art?.framesPerSecond ?? 11) + (c.seed % 7);
  const tempo = age > 0 ? textureTime / age : 1;
  if (age < 0 || age * tempo > choreographyDuration(c, tempo)) return;
  if (drawSequenceChoreography(ctx, c, effect, age, family, accent)) return;
  // A local impact is placed on the victim, without a caster-to-target connection.
  if (c.delivery === 'impact') {
    const contact = elapsed - c.travel;
    if (contact < 0 || contact >= c.hold) return;
    const p = contact / c.hold;
    family(p * 5, target.x, target.y, c.size, c.size * 1.2, 0, 1);
    return;
  }
  // Only a self effect can omit the connection. An overlapping opponent is still another recipient.
  if (isSelfVfxCast(effect)) {
    const p = clamp(elapsed / 0.32);
    if (elapsed < 0) return;
    family(
      2 + p * 3,
      source.x,
      source.y,
      c.size,
      c.size * 1.2,
      direction,
      Math.min(1, (1 - p) * 5),
    );
    return;
  }
  if (c.delivery === 'contact' || c.delivery === 'support') assertVfxAction(c, 'other');
  if (elapsed < 0) {
    const gather = 0.55 + smooth(age / Math.max(0.01, c.charge)) * 0.45;
    if (art) {
      const kind = art.kind;
      const ground = kind === 'ground';
      const long = kind === 'beam' || kind === 'spray';
      drawChoreographyMaterial(
        ctx,
        art,
        phase,
        source.x + (long ? Math.cos(direction) * 12 : 0),
        source.y + (ground ? (effect.sourceSize ?? 82) : 0),
        28 + strength * 10,
        ground ? 32 : long ? 8 + strength * 5 : undefined,
        ground ? 0 : direction,
        gather,
        ground,
      );
    } else
      family(1 + age / Math.max(0.01, c.charge), source.x, source.y, 28, 34, direction, gather);
    return;
  }
  switch (c.delivery) {
    case 'crescent': {
      const progress = clamp(elapsed / Math.max(0.12, c.travel));
      if (elapsed < c.travel)
        drawLunarCrescent(
          ctx,
          source.x + (target.x - source.x) * progress,
          source.y + (target.y - source.y) * progress - Math.sin(progress * Math.PI) * c.size * 0.3,
          c.size * flightScale,
          direction + Math.sin(progress * Math.PI) * 0.3,
          clamp(progress * 12),
        );
      const contact = elapsed - c.travel;
      if (contact >= 0 && contact < 0.3)
        family(
          2 + contact * 10,
          target.x,
          target.y,
          c.impactSize ?? c.size,
          c.impactSize ?? c.size,
          direction,
          1 - smooth(contact / 0.3),
        );
      break;
    }
    case 'lightning': {
      const config = c.lightning;
      const contact = elapsed - c.travel;
      if (!art || !config || contact < 0 || contact >= config.duration) return;
      const p = contact / config.duration;
      const alpha = clamp(p * 20) * (1 - smooth((p - 0.35) / 0.65));
      let from = source;
      const targets = effect.targets?.length ? effect.targets : [target];
      ctx.save();
      ctx.shadowColor = config.glowColour ?? 'transparent';
      ctx.shadowBlur = config.glowBlur ?? 0;
      for (const [targetIndex, at] of targets.entries()) {
        const dx = at.x - from.x,
          dy = at.y - from.y,
          length = Math.hypot(dx, dy) || 1;
        const segments = Math.max(2, Math.ceil(length / (config.segmentLength * flightScale)));
        const points = Array.from({ length: segments + 1 }, (_, i) => {
          const t = i / segments;
          const offset =
            i === 0 || i === segments
              ? 0
              : (random(c.seed + targetIndex, i) - 0.5) * config.jitter * flightScale;
          return {
            x: from.x + dx * t - (dy / length) * offset,
            y: from.y + dy * t + (dx / length) * offset,
          };
        });
        drawChoreographyRibbon(ctx, art, points, c.width * flightScale, phase, alpha);
        for (let i = 0; i < config.branches; i++) {
          const index = Math.floor((segments * (i + 1)) / (config.branches + 1));
          const origin = points[index];
          if (!origin) continue;
          const angle = Math.atan2(dy, dx) + (i % 2 ? 0.85 : -0.65);
          drawChoreographyRibbon(
            ctx,
            art,
            [
              origin,
              {
                x: origin.x + Math.cos(angle) * config.branchLength * flightScale,
                y: origin.y + Math.sin(angle) * config.branchLength * flightScale,
              },
            ],
            c.width * 0.35 * flightScale,
            phase,
            alpha * 0.7,
          );
        }
        family(2 + p * 3, at.x, at.y, c.size, c.size * 1.2, 0, alpha);
        from = at;
      }
      ctx.restore();
      break;
    }
    case 'lightning-bolt': {
      const config = c.lightning;
      const contact = age - (c.charge + c.travel);
      if (!config || contact < 0 || contact >= config.duration) return;
      const p = contact / config.duration;
      const boltSeed = c.seed ^ effect.id ^ Math.imul(Math.floor(contact * 32), 2654435761);
      const alpha = (0.85 + random(boltSeed, 0) * 0.15) * (1 - smooth((p - 0.4) / 0.6));
      let from = source;
      const targets = effect.targets?.length ? effect.targets : [target];
      ctx.save();
      ctx.shadowColor = config.glowColour ?? 'transparent';
      ctx.shadowBlur = config.glowBlur ?? 0;
      for (const [targetIndex, at] of targets.entries()) {
        const dx = at.x - from.x,
          dy = at.y - from.y,
          length = Math.hypot(dx, dy) || 1;
        const segments = Math.max(2, Math.ceil(length / (config.segmentLength * flightScale)));
        const points = Array.from({ length: segments + 1 }, (_, i) => {
          const t = i / segments;
          const offset =
            i === 0 || i === segments
              ? 0
              : (random(boltSeed + targetIndex, i) - 0.5) * config.jitter * flightScale;
          return {
            x: from.x + dx * t - (dy / length) * offset,
            y: from.y + dy * t + (dx / length) * offset,
          };
        });
        drawLightningBolt(
          ctx,
          points,
          c.width * flightScale,
          alpha,
          config.glowColour ?? '#78caff',
          config.glowBlur ?? 10,
        );
        for (let i = 0; i < config.branches; i++) {
          const index = Math.floor((segments * (i + 1)) / (config.branches + 1));
          const origin = points[index];
          if (!origin) continue;
          const angle = Math.atan2(dy, dx) + (i % 2 ? 0.85 : -0.65);
          const branchLength = config.branchLength * flightScale;
          const end = {
            x: origin.x + Math.cos(angle) * branchLength,
            y: origin.y + Math.sin(angle) * branchLength,
          };
          drawLightningBolt(
            ctx,
            [
              origin,
              {
                x: origin.x + (end.x - origin.x) * 0.4 - Math.sin(angle) * branchLength * 0.25,
                y: origin.y + (end.y - origin.y) * 0.4 + Math.cos(angle) * branchLength * 0.25,
              },
              end,
            ],
            c.width * 0.4 * flightScale,
            alpha * 0.7,
            config.glowColour ?? '#78caff',
            (config.glowBlur ?? 10) * 0.7,
          );
        }
        family(2 + p * 3, at.x, at.y, c.size, c.size * 1.2, 0, alpha);
        from = at;
      }
      ctx.restore();
      break;
    }
    case 'beam': {
      if (!art) return;
      const grow = c.punch
          ? signatureFlight(elapsed / Math.max(0.01, c.travel), c.punch)
          : smooth(elapsed / Math.max(0.01, c.travel)),
        fade = c.punch
          ? 1 - smooth((elapsed - c.travel - 0.08) / 0.15)
          : 1 - smooth((elapsed - c.hold) / 0.3);
      const reach = Math.max(1, distance * grow),
        width = c.width;
      drawChoreographyMaterial(
        ctx,
        art,
        phase,
        source.x + (Math.cos(direction) * reach) / 2,
        source.y + (Math.sin(direction) * reach) / 2,
        reach,
        width * flightScale,
        direction,
        fade,
      );
      // A small contact burn stays attached to the surface throughout the beam.
      if (grow > 0.98 && fade > 0)
        family(
          2.7 + Math.sin(age * 13) * 0.2,
          target.x,
          target.y,
          width * 1.8,
          width * 2.1,
          0,
          fade * 0.5,
        );
      const contact = elapsed - c.travel;
      if (c.impactSize && contact >= 0 && contact < 0.35)
        family(
          2 + (contact / 0.35) * 3,
          target.x,
          target.y,
          c.impactSize,
          c.impactSize * 1.2,
          direction,
          clamp((0.35 - contact) / 0.15),
        );
      break;
    }
    case 'ground-chain':
    case 'field': {
      if (!art) return;
      const field = c.delivery === 'field';
      const steps = Math.max(3, count);
      const recipients = effect.targets?.length ? effect.targets : [target];
      for (const at of recipients) {
        const events = timedGroundEruptions(
          { x: source.x, y: source.y + (effect.sourceSize ?? 82) },
          { x: at.x, y: at.y + (effect.targetSize ?? 82) },
          steps,
          c.charge,
          c.travel,
        );
        for (const [i, event] of events.entries()) {
          const p = (age - event.start) / 0.85;
          if (p < 0 || p > 1) continue;
          const height = c.size * flightScale * (field ? 0.55 : 1) * (0.73 + (i / steps) * 0.35);
          const alpha = clamp(p * 14) * clamp((1 - p) * 5);
          drawChoreographyMaterial(
            ctx,
            art,
            p * 5,
            event.x,
            event.y,
            height * 0.55,
            height,
            0,
            alpha,
            true,
            false,
          );
        }
        const contact = elapsed - c.travel;
        if (field) {
          if (contact < 0) continue;
          const fade = smooth(contact / 0.35) * (1 - smooth((contact - c.hold) / 0.6));
          const phase =
            contact < c.hold
              ? Math.min(2.4, contact * 8)
              : 2.4 + clamp((contact - c.hold) / 0.6) * 2.6;
          for (let i = 0; i < count; i++)
            drawChoreographyMaterial(
              ctx,
              art,
              phase,
              at.x + (i - (count - 1) / 2) * c.size * 0.3,
              at.y + (effect.targetSize ?? 82),
              c.size * 0.55,
              c.size,
              0,
              fade * 0.65,
              true,
              false,
            );
        } else if (contact >= 0 && contact < 0.24)
          family(
            2 + (contact / 0.24) * 3,
            at.x,
            at.y,
            c.impactSize ?? c.size,
            (c.impactSize ?? c.size) * 1.25,
            0,
            clamp((0.24 - contact) / 0.1),
          );
      }
      break;
    }
    case 'spray': {
      if (!art) return;
      const fade = c.punch
        ? clamp(elapsed / 0.045) *
          (1 - smooth((elapsed - c.travel - Math.min(0.55, c.hold)) / 0.18))
        : smooth(elapsed / 0.14) * (1 - smooth((elapsed - c.hold) / 0.3));
      if (art.kind === 'spray' || art.kind === 'beam') {
        const reach =
          distance *
          (c.punch
            ? signatureFlight(elapsed / Math.max(0.01, c.travel), c.punch)
            : smooth(elapsed / Math.max(0.01, c.travel)));
        drawChoreographyMaterial(
          ctx,
          art,
          phase,
          source.x + (Math.cos(direction) * reach) / 2,
          source.y + (Math.sin(direction) * reach) / 2,
          reach,
          c.width * flightScale,
          direction,
          fade,
        );
        if (art.movement?.impact !== false && elapsed >= c.travel && fade > 0)
          family(
            2.3 + Math.sin(age * 11) * 0.2,
            target.x,
            target.y,
            28 + strength * 20,
            38 + strength * 20,
            direction,
            fade * 0.65,
          );
      } else {
        for (let i = 0; i < particleCount; i++) {
          const birth = (i * c.hold) / particleCount,
            p = (elapsed - birth) / Math.max(0.01, c.travel);
          if (p < 0 || p > 1) continue;
          const spread = (random(c.seed, i) - 0.5) * 48 * flightScale;
          const at = recipient(i);
          const end = {
            x: at.x - Math.sin(direction) * spread,
            y: at.y + Math.cos(direction) * spread,
          };
          const drive = signatureFlight(p, c.punch);
          const x = source.x + (end.x - source.x) * drive,
            y = source.y + (end.y - source.y) * drive;
          drawChoreographyMaterial(
            ctx,
            art,
            phase + i,
            x,
            y,
            (14 + random(c.seed, i + 31) * 12) * flightScale,
            undefined,
            tangent(source, end),
            clamp(p * 12),
          );
        }
        const local = (elapsed - c.travel) % 0.12;
        if (art.movement?.impact !== false && elapsed >= c.travel && elapsed < c.hold + c.travel)
          family(
            2 + (local / 0.12) * 3,
            target.x,
            target.y,
            26 + strength * 12,
            34 + strength * 12,
            direction,
            0.6,
          );
      }
      break;
    }
    case 'arc-volley':
    case 'rain':
    case 'orbit-dive':
    case 'converge': {
      drawProjectileVolley(
        ctx,
        c,
        effect,
        age,
        strength,
        accent,
        family,
        age > 0 ? textureTime / age : 1,
      );
      break;
    }
    case 'drain': {
      const t = clamp(elapsed / (c.hold + 0.35));
      const alpha = smooth(elapsed / 0.2) * (1 - smooth((t - 0.8) / 0.2));
      if (c.trail) {
        const reach = smooth(elapsed / Math.max(0.01, c.travel));
        const end = {
          x: source.x + (target.x - source.x) * reach,
          y: source.y + (target.y - source.y) * reach,
        };
        const points = Array.from({ length: 21 }, (_, i) =>
          arcPoint(source, end, i / 20, 18 * reach),
        );
        drawChoreographyRibbon(
          ctx,
          c.trail,
          points,
          c.width * 0.65 * flightScale,
          phase,
          alpha * 0.8,
        );
      }
      if (art && elapsed < c.travel)
        drawProjectileVolley(
          ctx,
          { ...c, delivery: 'arc-volley', count: 1 },
          effect,
          age,
          strength,
          accent,
          () => {},
        );
      if (art)
        for (
          let i = 0;
          i < Math.max(1, Math.ceil(Math.max(4, Math.ceil(count * 0.7)) * density));
          i++
        ) {
          const p = (elapsed - c.travel - i * 0.09) / 0.8;
          if (p < 0 || p > 1) continue;
          const height = (18 + (i % 3) * 7) * flightScale;
          const point = arcPoint(target, source, p, height),
            next = arcPoint(target, source, Math.min(1, p + 0.01), height);
          drawChoreographyMaterial(
            ctx,
            art,
            phase + i,
            point.x,
            point.y,
            (18 + strength * 10) * flightScale,
            undefined,
            tangent(point, next),
            clamp(p * 10) * clamp((1 - p) * 10),
          );
        }
      const contact = elapsed - c.travel;
      if (contact >= 0 && contact < 0.3)
        family(
          2 + (contact / 0.3) * 3,
          target.x,
          target.y,
          c.impactSize ?? c.size,
          (c.impactSize ?? c.size) * 1.25,
          direction,
          clamp((0.3 - contact) / 0.1),
        );
      break;
    }
    case 'sweep': {
      if (!art) return;
      const p = clamp(elapsed / Math.max(0.12, c.travel)),
        motion = p * p;
      const x = source.x + (target.x - source.x) * motion,
        y = source.y + (target.y - source.y) * motion;
      const swing = direction - 0.65 + p * 1.15;
      if (elapsed < c.travel)
        drawChoreographyMaterial(
          ctx,
          art,
          p * 5,
          x,
          y,
          c.size * flightScale,
          undefined,
          swing,
          clamp(p * 15),
          false,
          false,
        );
      const contact = elapsed - c.travel;
      if (contact >= 0 && contact < 0.3)
        family(
          2 + (contact / 0.3) * 3,
          target.x,
          target.y,
          c.impactSize ?? c.size,
          (c.impactSize ?? c.size) * 1.2,
          direction,
          clamp((0.3 - contact) / 0.1),
        );
      break;
    }
    case 'binding': {
      if (!art) return;
      const contact = elapsed - c.travel;
      const grow = smooth(contact / 0.6),
        fade = 1 - smooth((contact - c.hold) / 0.4);
      const reach = smooth(elapsed / Math.max(0.01, c.travel));
      drawChoreographyRibbon(
        ctx,
        art,
        [
          source,
          {
            x: source.x + (target.x - source.x) * reach,
            y: source.y + (target.y - source.y) * reach,
          },
        ],
        c.width * 0.3 * flightScale,
        phase,
        fade * 0.6,
      );
      if (contact < 0) break;
      const points = Array.from({ length: 41 }, (_, i) => {
        const u = (i / 40) * grow,
          theta = u * Math.PI * 4.2 + age * 0.35;
        return {
          x: target.x + Math.sin(theta) * c.size * 0.35,
          y: target.y + c.size * (0.5 - u * 1.2),
        };
      });
      drawChoreographyRibbon(ctx, art, points, c.width * 0.55, phase, fade);
      break;
    }
  }
}
