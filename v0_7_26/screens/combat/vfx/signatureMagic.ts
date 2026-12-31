import type { ActionDrawContext } from './actionDrawContext';
import { SignatureScene, bounded, easeOut, ellipse, signatureStroke } from './signatureScene';
import { drawLightningBolt } from './lightningBolt';
import { drawChoreographyMaterial } from './choreographyArt';

export function drawBloodLance(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (!material) return;
  if (s.age < s.c.charge) {
    for (let stream = 0; stream < 4; stream++) {
      const angle = (stream * Math.PI) / 2 + 0.3;
      const radius = 32 * (1 - s.charge ** 2) + 3;
      const point = {
        x: s.source.x + Math.cos(angle) * radius,
        y: s.source.y + Math.sin(angle) * radius,
      };
      s.paint(ctx, material, point, 12, 5, angle + Math.PI, Math.sin(s.charge * Math.PI));
      signatureStroke(ctx, [point, s.source], s.colour, 0.9, s.charge * 0.5, false);
    }
    return;
  }
  if (s.after < 0) {
    const head = s.flight ** 2;
    const tip = s.at(head);
    const points = Array.from({ length: 16 }, (_, index) => {
      const t = Math.max(0, head - 0.27) + (Math.min(head, 0.27) * index) / 15;
      return s.at(t, Math.sin(t * Math.PI * 4) * 4 * (1 - t));
    });
    if (s.c.trail) s.ribbon(ctx, s.c.trail, points, 3.5, 0.8);
    signatureStroke(ctx, points, s.colour, 2.8, bounded(s.flight * 5));
    s.paint(ctx, material, tip, 34, 11, s.angle, 1);
  } else if (s.after < 0.24) {
    const pierce = easeOut(s.after / 0.18);
    const fade = bounded((0.24 - s.after) / 0.12);
    for (let stream = -1; stream <= 1; stream++) {
      const points = [s.target, s.local(s.target, 18 + pierce * 35, stream * (3 + pierce * 15))];
      signatureStroke(ctx, points, s.colour, stream ? 1 : 2.4, fade);
    }
  }
}

export function drawEclipseConvergence(ctx: ActionDrawContext, s: SignatureScene): void {
  const light = s.c.material,
    dark = s.c.sequence?.secondary;
  if (!light || !dark) return;
  const sustain = Math.max(0.2, s.c.hold);
  const fade = bounded((sustain + 0.16 - s.after) / 0.16);
  if (fade <= 0) return;
  for (const [index, sprite] of [light, dark].entries()) {
    const sign = index ? -1 : 1;
    if (s.age < s.c.charge) {
      const points = ellipse(
        s.source,
        22 * (1 - s.charge) + 9,
        16,
        index * Math.PI,
        Math.PI * s.charge,
      );
      s.ribbon(ctx, sprite, points, 3, Math.sin(s.charge * Math.PI));
      continue;
    }
    const reach = s.after < 0 ? s.flight ** 1.7 : 1;
    const points = Array.from({ length: 33 }, (_, segment) => {
      const t = (reach * segment) / 32;
      const twist = s.c.formation ? Math.cos(t * Math.PI * 2 - s.age * 6) : 1;
      return s.at(t, Math.sin(t * Math.PI) * sign * (15 + 10 * twist));
    });
    s.ribbon(ctx, sprite, points, Math.min(8, s.c.width * 0.55), fade);
    if (s.after >= 0) {
      const orbit = ellipse(s.target, 15, 22, index * Math.PI + s.after * 8, Math.PI * 1.2);
      s.ribbon(ctx, sprite, orbit, 2, fade * 0.85);
    }
  }
}

export function drawTornadoKick(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (!material || s.after > 0.25) return;
  const traveling = s.age >= s.c.charge;
  const head = traveling ? Math.min(1.12, s.flight ** 1.7 + Math.max(0, s.after) * 0.5) : 0;
  const center = s.at(head);
  const spin = traveling ? s.flight * Math.PI * 2.5 : s.charge * Math.PI * 1.2;
  const fade = s.after < 0 ? Math.sin((s.charge * Math.PI) / 2) : bounded((0.25 - s.after) / 0.18);
  for (let blade = 0; blade < 3; blade++) {
    const angle = spin + (blade * Math.PI * 2) / 3;
    const radius = traveling ? 20 : 28 - s.charge * 12;
    const point = {
      x: center.x + Math.cos(angle) * radius,
      y: center.y + Math.sin(angle) * radius * 0.6,
    };
    s.paint(ctx, material, point, 31, 16, angle + Math.PI / 2, fade);
    signatureStroke(
      ctx,
      ellipse(center, radius, radius * 0.6, angle - 0.9, 0.9),
      s.colour,
      1.1,
      fade * 0.7,
    );
  }
}

export function drawSupercell(ctx: ActionDrawContext, s: SignatureScene, sparse: boolean): void {
  const material = s.c.material;
  if (!material || s.after > 0.2) return;
  const charging = s.age < s.c.charge;
  const head = charging ? 0 : s.flight ** 1.6;
  const center = s.at(head, Math.sin(head * Math.PI) * -14);
  const radius = charging ? 27 - s.charge * 10 : 23;
  const fade = s.after < 0 ? bounded(s.age / 0.1) : bounded((0.2 - s.after) / 0.16);
  // The pressure front curls into the second painted pose while travelling.
  // Contact continues from that pose, without restarting the sheet's onset.
  if (!charging && s.after < 0)
    drawChoreographyMaterial(
      ctx,
      s.c.impact,
      easeOut(s.flight),
      center.x,
      center.y,
      46 + easeOut(s.flight) * 32,
      undefined,
      s.angle,
      bounded((s.age - s.c.charge) / 0.055),
      false,
      false,
    );
  for (let strand = 0; strand < (sparse ? 2 : 3); strand++) {
    const phase = s.age * 11 + (strand * Math.PI * 2) / 3;
    const curl = ellipse(center, radius, radius * 0.65, phase, Math.PI * 0.9);
    s.ribbon(ctx, material, curl, charging ? 6 : 4, fade * (charging ? 0.85 : 0.45));
    if (charging) {
      const point = curl[curl.length - 1];
      s.paint(ctx, material, point, 25, undefined, phase + Math.PI * 1.4, fade);
    }
  }
  for (const [index, layer] of (s.c.sequence?.layers ?? []).entries()) {
    if ((s.cast.resources?.[layer.resource] ?? 0) <= 0) continue;
    if (layer.sprite.kind === 'projectile' || layer.sprite.kind === 'burst') {
      for (let shard = 0; shard < 3; shard++) {
        const angle = s.age * (5 + shard) + index * 2 + (shard * Math.PI * 2) / 3;
        s.paint(
          ctx,
          layer.sprite,
          s.local(center, Math.cos(angle) * 26, Math.sin(angle) * radius),
          12,
          undefined,
          angle,
          fade,
        );
      }
    } else s.paint(ctx, layer.sprite, center, 31, undefined, s.angle, fade * 0.8);
    if (layer.resource === 'Thunder' && s.age >= s.c.charge) {
      const jitter = Math.sin(Math.floor(s.age * 28) * 7) * 11;
      drawLightningBolt(
        ctx,
        [
          s.local(center, -22, -14),
          s.local(center, -3, jitter),
          s.local(center, 12, -jitter),
          s.local(center, 31, 8),
        ],
        1.2,
        fade,
        '#9cceff',
        2,
      );
    }
  }
}

export function drawUnravelling(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (!material || s.after > 0.3) return;
  const reach = s.age < s.c.charge ? s.charge * 0.5 : 0.5 + s.flight * 0.5;
  const taut = s.age < s.c.charge ? 1 : 1 - s.flight;
  const snap = easeOut(Math.max(0, s.after) / 0.22);
  const fade = s.after < 0 ? bounded(s.age / 0.1) : bounded((0.3 - s.after) / 0.17);
  for (let thread = 0; thread < 5; thread++) {
    const lane = (thread - 2) * 9;
    const points = Array.from({ length: 25 }, (_, index) => {
      const t = (reach * index) / 24;
      return s.at(
        t,
        Math.sin(t * Math.PI) * lane +
          Math.sin(t * Math.PI * 3 + thread) * 8 * taut +
          Math.sin(t * Math.PI) * Math.sign(lane || 1) * snap * 35,
      );
    });
    if (s.after < 0) s.ribbon(ctx, material, points, 1.4, fade);
    else {
      s.ribbon(ctx, material, points.slice(0, 15), 1.1, fade);
      const end = s.local(s.target, snap * (14 + thread * 2), lane + snap * lane);
      signatureStroke(ctx, [s.local(s.target, 0, lane * 0.3), end], s.colour, 1.1, fade);
    }
  }
}

export function drawRefraction(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (!material) return;
  const focus = s.local(s.source, 30, 0);
  if (s.age < s.c.charge) {
    for (let facet = 0; facet < 3; facet++) {
      const angle = (facet * Math.PI * 2) / 3 - Math.PI / 2;
      const radius = 22 - s.charge * 10;
      const point = {
        x: focus.x + Math.cos(angle) * radius,
        y: focus.y + Math.sin(angle) * radius,
      };
      s.paint(ctx, material, point, 14, undefined, angle + Math.PI / 2, s.charge);
      signatureStroke(
        ctx,
        [s.local(s.source, 0, (facet - 1) * 15), point],
        ['#a9eeff', '#ffd5e7', '#ffe9af'][facet],
        0.8,
        s.charge * 0.7,
      );
    }
    return;
  }
  const fade = s.after < 0 ? 1 : bounded((0.24 - s.after) / 0.16);
  if (fade <= 0) return;
  const progress = s.flight ** 1.5;
  const tip = {
    x: focus.x + (s.target.x - focus.x) * progress,
    y: focus.y + (s.target.y - focus.y) * progress,
  };
  signatureStroke(ctx, [focus, tip], '#d4f8ff', 2.2, fade);
  if (s.after < 0) s.paint(ctx, material, tip, 23, undefined, s.angle, 1);
  else
    for (let ray = -1; ray <= 1; ray++) {
      const spread = easeOut(s.after / 0.19);
      const end = s.local(s.target, 18 + spread * 30, ray * spread * 30);
      signatureStroke(
        ctx,
        [s.target, end],
        ['#a9eeff', '#fff1bb', '#f3bde1'][ray + 1],
        ray ? 1 : 1.8,
        fade,
      );
    }
}

export function drawImplosion(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  const center = s.cast.recipient === 'self' ? s.source : s.at(s.flight ** 1.8);
  if (s.after < 0) {
    const gather = s.age < s.c.charge ? s.charge : s.flight;
    const radius = 34 * (1 - gather) + 5;
    for (let fold = 0; fold < 4; fold++) {
      const angle = (fold * Math.PI) / 2 + gather * 1.1;
      const from = {
        x: center.x + Math.cos(angle) * radius,
        y: center.y + Math.sin(angle) * radius,
      };
      const to = {
        x: center.x + Math.cos(angle + 0.6) * 4,
        y: center.y + Math.sin(angle + 0.6) * 4,
      };
      signatureStroke(ctx, [from, to], s.colour, 1.7, bounded(s.age * 8));
      if (material) s.paint(ctx, material, from, 11, 5, angle, gather * 0.8);
    }
  } else if (s.after < 0.26) {
    const release = easeOut(s.after / 0.2);
    const fade = bounded((0.26 - s.after) / 0.14);
    for (let ray = 0; ray < 6; ray++) {
      const angle = (ray * Math.PI) / 3 + 0.2;
      signatureStroke(
        ctx,
        [
          {
            x: center.x + Math.cos(angle) * (4 + release * 8),
            y: center.y + Math.sin(angle) * (4 + release * 8),
          },
          {
            x: center.x + Math.cos(angle) * (12 + release * 34),
            y: center.y + Math.sin(angle) * (12 + release * 34),
          },
        ],
        s.colour,
        1.5,
        fade,
      );
    }
  }
}

export function drawMeteorDescent(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.sequence?.sprite ?? s.c.material;
  if (!material) return;
  const size = s.c.size;
  if (s.age < s.c.charge) return;
  if (s.after < 0) {
    const at = (progress: number) => s.at(progress);
    const head = s.flight ** (s.c.punch?.launchPower ?? 3.2);
    const point = at(head);
    const tail = at(Math.max(0, head - 0.16));
    const direction = Math.atan2(point.y - tail.y, point.x - tail.x);
    const fade = 1;
    const path = Array.from({ length: 14 }, (_, index) =>
      at(Math.max(0, head - 0.16) + (Math.min(head, 0.16) * index) / 13),
    );
    if (s.c.trail) s.ribbon(ctx, s.c.trail, path, 5 + s.flight * 5, fade * 0.85);
    signatureStroke(ctx, path, '#fff2c9', 1.5 + s.flight * 1.5, fade);
    for (let ember = 0; ember < 5; ember++) {
      const previous = at(Math.max(0, head - 0.02 - ember * 0.0175));
      const spread = Math.sin(s.flight * 8 + ember * 2) * (2.5 + ember);
      previous.x += s.normal.x * spread;
      previous.y += s.normal.y * spread;
      s.paint(ctx, material, previous, 4 + (ember % 3) * 1.5, undefined, direction, fade * 0.7);
    }
    s.paint(ctx, material, point, size, undefined, direction, fade);
    return;
  }
  if (s.age >= s.contact + s.c.hold) return;
  const impact = s.c.impactSize ?? 110;
  const progress = bounded(s.after / s.c.hold);
  const fade = bounded((s.c.hold - s.after) / 0.28);
  const ground = { x: s.target.x, y: s.target.y + (s.cast.targetSize ?? 40) };
  const halo = s.c.sequence?.secondary;
  if (halo && s.after < 0.36)
    s.paint(
      ctx,
      halo,
      s.target,
      impact * 0.75,
      undefined,
      s.after * 0.6,
      (1 - s.after / 0.36) * 0.8,
    );
  for (let ring = 0; ring < 3; ring++) {
    const wave = bounded((s.after - ring * 0.06) / 0.65);
    if (wave <= 0 || wave >= 1) continue;
    const radius = impact * (0.08 + easeOut(wave) * (0.6 + ring * 0.12));
    signatureStroke(
      ctx,
      ellipse(ground, radius, radius * 0.22, 0, Math.PI * 2),
      ring === 1 ? '#a8ddff' : s.colour,
      1.5 * (1 - wave) + 0.3,
      fade * (1 - wave),
      false,
    );
  }
  for (let shard = 0; shard < 10; shard++) {
    const angle = (shard * Math.PI * 2) / 10 + s.c.seed * 0.1;
    const distance = easeOut(progress) * impact * (0.25 + (shard % 3) * 0.12);
    const point = {
      x: ground.x + Math.cos(angle) * distance,
      y:
        ground.y +
        Math.sin(angle) * distance * 0.24 -
        Math.sin(progress * Math.PI) * impact * (0.2 + (shard % 4) * 0.07),
    };
    s.paint(
      ctx,
      material,
      point,
      4.5 + (shard % 3) * 2,
      undefined,
      angle + progress * 3,
      fade * (1 - progress),
    );
  }
}

export function drawNightfall(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (!material || s.after > 0.25) return;
  const fade = s.after < 0 ? bounded(s.age * 8) : bounded((0.25 - s.after) / 0.16);
  if (s.age < s.c.charge) {
    const arc = ellipse(s.source, 21 - s.charge * 13, 24 - s.charge * 15, -1.8, Math.PI);
    s.ribbon(ctx, material, arc, 3, Math.sin(s.charge * Math.PI));
    return;
  }
  // Moon techniques retain their coherent black-ray language. The signature
  // opens that ray into a vertical shadow cut only after it reaches the victim.
  const reach = s.after < 0 ? s.flight ** 1.7 : 1;
  s.ribbon(ctx, material, [s.source, s.at(reach)], 4, fade);
  if (s.after < -0.025) return;
  const opening = easeOut((s.after + 0.025) / 0.07);
  const cut = [
    { x: s.target.x - 7, y: s.target.y - 32 * opening },
    { x: s.target.x + 7, y: s.target.y + 32 * opening },
  ];
  s.ribbon(ctx, material, cut, 7, fade);
  signatureStroke(ctx, cut, s.colour, 0.8, fade * 0.8);
}
