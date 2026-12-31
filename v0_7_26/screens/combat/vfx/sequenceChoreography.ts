import type { VfxCast } from '../../../types/vfx';
import type { ActionDrawContext } from './actionDrawContext';
import type { ActionChoreography } from './choreographyMotion';
import type { FamilyPaint } from './actionChoreographyRenderer';
import { drawChoreographyMaterial, drawChoreographyRibbon } from './choreographyArt';
import { drawLightningBolt } from './lightningBolt';
import { projectileSeed } from './projectileMotion';
import { signatureFlight } from './signatureMotion';
import { drawAuthoredSignature } from './authoredSignatureChoreography';
import { drawEncounterChoreography } from './encounterChoreography';
import { drawFragmentCannon } from './fragmentCannon';
import { drawBladeGate } from './bladeGate';
import { drawCelestialBeam } from './celestialBeam';

const clamp = (value: number) => Math.max(0, Math.min(1, value));

/** Reusable staged actions consume authored geometry and actual captured contacts. */
export function drawSequenceChoreography(
  ctx: ActionDrawContext,
  c: ActionChoreography,
  cast: VfxCast,
  age: number,
  family: FamilyPaint,
  accent = false,
): boolean {
  const sequence = c.sequence;
  if (!sequence) return false;
  if (sequence.kind === 'celestial-beam') {
    drawCelestialBeam(ctx, c, cast, age);
    if (!c.punch) {
      const after = age - c.charge - c.travel;
      if (after >= 0 && after < 0.35)
        family(
          2 + (after / 0.35) * 3,
          cast.tx,
          cast.ty,
          c.impactSize ?? c.size,
          c.impactSize ?? c.size,
          0,
          clamp((0.35 - after) / 0.15),
        );
    }
    return true;
  }
  if (sequence.kind === 'sprite-sequence') {
    const elapsed = age - c.charge - c.travel;
    if (elapsed < 0) return true;
    const progress = clamp(elapsed / Math.max(0.01, c.hold));
    const self = cast.recipient === 'self';
    drawChoreographyMaterial(
      ctx,
      c.impact,
      progress * (c.impact.frames - 1),
      self ? cast.x : cast.tx,
      self ? cast.y : cast.ty,
      c.size,
      undefined,
      0,
      clamp((c.duration - age) / 0.2),
      false,
      false,
    );
    return true;
  }
  if (sequence.kind === 'fragment-cannon') {
    drawFragmentCannon(ctx, c, cast, age, accent);
    return true;
  }
  if (sequence.kind === 'blade-gate') {
    drawBladeGate(ctx, c, cast, age, accent);
    return true;
  }
  if (drawEncounterChoreography(ctx, c, cast, age)) return true;
  if (drawAuthoredSignature(ctx, c, cast, age, accent)) return true;
  const contact = c.charge + c.travel;
  const elapsed = age - contact;
  const direction = Math.atan2(cast.ty - cast.y, cast.tx - cast.x);
  const p = clamp((age - c.charge) / Math.max(0.01, c.travel));
  const drive = signatureFlight(p, c.punch);
  const size = Math.min(130, c.size);
  const material = sequence.sprite ?? c.material;
  const finish = (tail = 0.32) => clamp((c.duration - age) / tail);
  const at = {
    x: cast.x + (cast.tx - cast.x) * drive,
    y: cast.y + (cast.ty - cast.y) * drive,
  };
  const contactPaint = () => {
    if (elapsed >= 0 && elapsed < 0.28)
      family(
        2 + elapsed * 10,
        cast.tx,
        cast.ty,
        c.impactSize ?? size * 0.5,
        c.impactSize ?? size * 0.5,
        direction,
        clamp((0.28 - elapsed) / 0.12),
      );
  };
  if (sequence.kind === 'lance' && material) {
    if (age < c.charge) {
      const gathering = clamp(age / c.charge);
      for (let i = 0; i < 4; i++) {
        const angle = i * Math.PI * 0.5 + age * 3;
        const radius = 27 * (1 - gathering);
        drawChoreographyMaterial(
          ctx,
          material,
          0,
          cast.x + Math.cos(angle) * radius,
          cast.y + Math.sin(angle) * radius,
          13,
          undefined,
          angle + Math.PI,
          Math.sin(gathering * Math.PI),
        );
      }
    } else if (elapsed < (c.punch ? 0 : 0.1)) {
      const acceleration = c.punch ? drive : p * p;
      const tip = {
        x: cast.x + (cast.tx - cast.x) * acceleration,
        y: cast.y + (cast.ty - cast.y) * acceleration,
      };
      drawChoreographyMaterial(
        ctx,
        material,
        0,
        tip.x,
        tip.y,
        size * (1 + drive * 0.8),
        size * 0.25,
        direction,
        Math.min(1, (age - c.charge) * 18) * clamp((0.1 - elapsed) * 12),
      );
      if (c.trail)
        drawChoreographyRibbon(
          ctx,
          c.trail,
          [{ x: cast.x, y: cast.y }, tip],
          2.5,
          age * 8,
          0.65 * (1 - p),
        );
    }
    contactPaint();
    return true;
  }
  if (sequence.kind === 'rift') {
    if (age >= c.charge && age < contact && c.material)
      drawChoreographyMaterial(
        ctx,
        c.material,
        0,
        at.x,
        at.y,
        24 + p * 55,
        9 + p * 8,
        direction,
        clamp((age - c.charge) * 12),
      );
    if (sequence.sprite && age > contact - 0.025) {
      const opening = c.punch
        ? clamp((age - contact + 0.025) / 0.035) * clamp((0.55 - elapsed) / 0.2)
        : clamp((age - contact + 0.12) / 0.2) * finish();
      drawChoreographyMaterial(
        ctx,
        sequence.sprite,
        0,
        cast.tx,
        cast.ty,
        size * (c.punch ? 0.65 : 0.5) * opening,
        size * (c.punch ? 2.4 : 1.65),
        -0.35,
        opening,
        false,
        false,
      );
    }
    return true;
  }
  if (sequence.kind === 'claw' || sequence.kind === 'compression') {
    const stroke = c.punch && sequence.kind === 'claw' ? c.material : material;
    if (stroke && age >= c.charge && (!c.punch || elapsed < 0)) {
      const compression = sequence.kind === 'compression';
      drawChoreographyMaterial(
        ctx,
        stroke,
        0,
        at.x,
        at.y - (compression ? 28 * (1 - p) : Math.sin(p * Math.PI) * 15),
        size * (0.35 + drive * 0.95),
        c.punch
          ? size * (compression ? 0.25 : 0.12)
          : compression
            ? size * (0.65 - p * 0.2)
            : size * 0.7,
        compression ? direction + (1 - p) * 0.5 : direction,
        clamp((age - c.charge) * 10) * finish(),
        false,
        false,
      );
      if (sequence.secondary)
        drawChoreographyRibbon(
          ctx,
          sequence.secondary,
          [
            { x: cast.x, y: cast.y },
            { x: at.x, y: at.y },
          ],
          3,
          age * 8,
          finish() * 0.55,
        );
    }
    if (sequence.kind === 'compression') contactPaint();
    return true;
  }
  if (sequence.kind === 'eclipse' && c.material && sequence.secondary) {
    if (age < c.charge) return true;
    const reach = drive;
    const alpha =
      clamp((age - c.charge) * 24) * (c.punch ? clamp((0.15 - elapsed) / 0.15) : finish());
    for (const [index, sprite] of [c.material, sequence.secondary].entries()) {
      const sign = index ? -1 : 1;
      const points = Array.from({ length: 29 }, (_, i) => {
        const t = (i / 28) * reach;
        const offset =
          Math.sin(t * Math.PI) *
          sign *
          (c.formation ? Math.cos(t * Math.PI * 4 - age * 3) * 19 : 24);
        return {
          x: cast.x + (cast.tx - cast.x) * t - Math.sin(direction) * offset,
          y: cast.y + (cast.ty - cast.y) * t + Math.cos(direction) * offset,
        };
      });
      drawChoreographyRibbon(ctx, sprite, points, Math.min(11, c.width), age * 8, alpha);
      if (elapsed >= 0 && (!c.punch || index === 1)) {
        const radius = Math.max(5, size * 0.25 * finish());
        const ring = Array.from({ length: 25 }, (_, i) => {
          const angle = (i / 24) * Math.PI * 2 + index * Math.PI;
          return {
            x: cast.tx + Math.cos(angle) * radius,
            y: cast.ty + Math.sin(angle) * radius * 0.65,
          };
        });
        drawChoreographyRibbon(ctx, sprite, ring, 3.5, age * 8, alpha * 0.7);
      }
    }
    return true;
  }
  if (sequence.kind === 'star' && c.material) {
    if (age < c.charge) return true;
    if (c.punch && elapsed >= 0) return true;
    const alpha = clamp((age - c.charge) * 12) * finish();
    drawChoreographyMaterial(
      ctx,
      c.material,
      age * 8,
      at.x,
      at.y,
      size * 0.9,
      size * 0.6,
      direction,
      alpha,
    );
    const layers = (sequence.layers ?? []).filter(
      (layer) => (cast.resources?.[layer.resource] ?? 0) > 0,
    );
    for (const layer of layers) {
      const strength = Math.min(1, Math.log2(1 + (cast.resources?.[layer.resource] ?? 0)) / 7);
      const radius = 11 + strength * 8 + Math.max(0, elapsed) * 35;
      const points = Array.from({ length: 6 }, (_, i) => {
        const angle = ((i * 2) / 5) * Math.PI * 2 - Math.PI / 2;
        return {
          x: at.x + Math.cos(angle) * radius,
          y: at.y + Math.sin(angle) * radius,
        };
      });
      drawChoreographyRibbon(
        ctx,
        layer.sprite,
        points,
        2,
        age * 8,
        alpha * (0.45 + strength * 0.3),
      );
    }
    contactPaint();
    return true;
  }
  if (sequence.kind === 'helix' && c.material) {
    if (age < c.charge) return true;
    if (c.punch && elapsed >= 0) return true;
    const alpha = clamp((age - c.charge) * 10) * finish();
    const turns = Math.min(5, Math.max(3, c.count));
    if (c.material.kind === 'beam') {
      for (let strand = 0; strand < (accent ? 2 : 3); strand++) {
        const points = Array.from({ length: 29 }, (_, i) => {
          const t = (i / 28) * drive;
          const offset =
            Math.sin(t * Math.PI * 4 + strand * 2 + age * 3) * Math.sin(t * Math.PI) * 18;
          return {
            x: cast.x + (cast.tx - cast.x) * t - Math.sin(direction) * offset,
            y: cast.y + (cast.ty - cast.y) * t + Math.cos(direction) * offset,
          };
        });
        drawChoreographyRibbon(ctx, c.material, points, Math.min(5, c.width), age * 8, alpha);
      }
    } else {
      for (let i = 0; i < turns; i++) {
        const angle = (c.punch ? drive * 2.8 : age * 7) + (i / turns) * Math.PI * 2;
        const radius = 14 + drive * 7;
        drawChoreographyMaterial(
          ctx,
          c.material,
          age * 8,
          at.x + Math.cos(angle) * radius,
          at.y + Math.sin(angle) * radius * 0.65,
          Math.min(64, size * 0.62),
          undefined,
          direction + angle * 0.3,
          alpha,
        );
      }
    }
    for (const layer of sequence.layers ?? []) {
      if ((cast.resources?.[layer.resource] ?? 0) <= 0) continue;
      const angle = age * 4 + projectileSeed(c.seed, layer.resource.length) * Math.PI * 2;
      drawChoreographyMaterial(
        ctx,
        layer.sprite,
        age * 8,
        at.x + Math.cos(angle) * 13,
        at.y + Math.sin(angle) * 22,
        28 * (1 + drive * 0.65),
        undefined,
        direction,
        alpha * 0.8,
      );
    }
    contactPaint();
    return true;
  }
  if (sequence.kind === 'lens' && material) {
    const gather = clamp(age / Math.max(0.01, c.charge));
    if (age < contact) {
      for (let i = 0; i < 4; i++) {
        const angle = (i / 4) * Math.PI * 2;
        drawChoreographyMaterial(
          ctx,
          material,
          age * 8,
          cast.x + Math.cos(angle) * 16 * gather,
          cast.y + Math.sin(angle) * 16 * gather,
          16,
          undefined,
          angle + Math.PI / 2,
          gather * (1 - p),
        );
      }
      if (age >= c.charge)
        drawChoreographyMaterial(ctx, material, age * 8, at.x, at.y, 28, undefined, direction, 1);
    }
    contactPaint();
    return true;
  }
  if (sequence.kind === 'implosion') {
    if (cast.recipient === 'self') {
      const progress = clamp(age / Math.max(0.01, c.duration));
      const envelope = Math.sin(progress * Math.PI);
      family(
        progress * 5,
        cast.x,
        cast.y,
        size * envelope,
        size * envelope,
        progress * 0.4,
        envelope,
      );
    } else if (material) {
      const gathered = clamp(age / Math.max(0.01, c.charge));
      const local = age < c.charge ? { x: cast.x, y: cast.y } : at;
      if (age < contact)
        drawChoreographyMaterial(
          ctx,
          material,
          age * 8,
          local.x,
          local.y,
          Math.min(64, size * (0.2 + gathered * 0.45)),
          undefined,
          direction,
          gathered,
        );
      contactPaint();
    }
    return true;
  }
  if (sequence.kind === 'meteor' && material) {
    const fall = c.punch ? drive : p * p;
    if (age >= c.charge && age < contact)
      drawChoreographyMaterial(
        ctx,
        material,
        0,
        cast.x + (cast.tx - cast.x) * (c.punch ? drive : p),
        cast.y + (cast.ty - cast.y) * fall,
        Math.min(85, size),
        undefined,
        Math.atan2((cast.ty - cast.y) * Math.max(0.1, p) * 2, cast.tx - cast.x),
        clamp((age - c.charge) * 15),
        false,
        false,
      );
    contactPaint();
    return true;
  }
  if (cast.recipient === 'self') return false;
  if (sequence.kind !== 'tribulation') return false;
  const contacts = c.contacts?.length ? c.contacts : [c.charge + c.travel];
  const stormFinish = (contacts.at(-1) ?? 0) + 0.36;
  const fade = clamp(age / 0.24) * clamp((stormFinish - age) / 0.28);
  const cloud = { x: cast.tx, y: cast.ty - 155 };
  if (sequence.sprite)
    drawChoreographyMaterial(
      ctx,
      sequence.sprite,
      0,
      cloud.x,
      cloud.y,
      Math.min(165, c.size * 1.45) * (0.9 + clamp(age / 0.36) * 0.1),
      undefined,
      Math.sin(age * 2) * 0.018,
      fade,
      false,
      false,
    );
  if (age < contacts[0]) {
    const progress = clamp(age / Math.max(0.01, contacts[0]));
    drawLightningBolt(
      ctx,
      [
        { x: cast.x, y: cast.y },
        { x: cast.x + (cloud.x - cast.x) * 0.25, y: cast.y - 60 },
        { x: cloud.x, y: cloud.y },
      ],
      1.1,
      Math.sin(progress * Math.PI) * 0.38,
      '#a79aff',
      2,
    );
  }
  for (const [index, time] of contacts.entries()) {
    const elapsed = age - time;
    if (elapsed < 0 || elapsed > 0.18) continue;
    const intensity = 0.7 + ((index + 1) / contacts.length) * 0.6;
    const alpha = clamp((0.18 - elapsed) / 0.09);
    const ground = { x: cast.tx, y: cast.ty + (cast.targetSize ?? 45) };
    const seed = c.seed ^ cast.id ^ Math.imul(index + 1, 2654435761);
    const points = Array.from({ length: 12 }, (_, segment) => {
      const t = segment / 11;
      return {
        x:
          cloud.x +
          (segment === 0 || segment === 11 ? 0 : (projectileSeed(seed, segment) - 0.5) * 23),
        y: cloud.y + (ground.y - cloud.y) * t,
      };
    });
    drawLightningBolt(ctx, points, Math.min(8, c.width) * intensity, alpha, '#b9a2ff', 3);
    for (let fork = 0; fork < 3; fork++) {
      const at = points[3 + fork * 2];
      const direction = fork % 2 ? -1 : 1;
      drawLightningBolt(
        ctx,
        [
          at,
          { x: at.x + direction * 20, y: at.y + 10 },
          { x: at.x + direction * 30, y: at.y + 28 },
        ],
        1.1,
        alpha * 0.6,
        '#b9a2ff',
        1,
      );
    }
    family(2 + elapsed * 16, ground.x, ground.y - 5, 24 * intensity, 17 * intensity, 0, alpha);
  }
  return true;
}
