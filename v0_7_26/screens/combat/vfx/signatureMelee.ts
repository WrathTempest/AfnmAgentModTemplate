import type { ActionDrawContext } from './actionDrawContext';
import { SignatureScene, bounded, easeOut, ellipse, signatureStroke } from './signatureScene';

export function drawClawStrike(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  const reach = Math.min(74, s.c.size * 0.7);
  if (s.age < s.c.charge) {
    const coil = ellipse(s.source, 24 * (1 - s.charge) + 8, 12, s.charge * 2, Math.PI * 1.25);
    signatureStroke(ctx, coil, s.colour, 1.5, Math.sin(s.charge * Math.PI) * 0.65);
    return;
  }
  if (s.after < 0) {
    const head = s.flight ** 2;
    const tail = Math.max(0, head - 0.18);
    for (let lane = -1; lane <= 1; lane++) {
      const points = Array.from({ length: 9 }, (_, index) => {
        const t = tail + ((head - tail) * index) / 8;
        return s.at(t, lane * (5 + 8 * Math.sin(t * Math.PI)));
      });
      signatureStroke(ctx, points, s.colour, 1.7, 0.7 * s.flight);
    }
  }
  for (let claw = 0; claw < 3; claw++) {
    const local = s.after + 0.075 - claw * 0.018;
    if (local < 0 || local > 0.24) continue;
    const cut = easeOut(local / 0.105);
    const fade = bounded((0.24 - local) / 0.11);
    const points = Array.from({ length: 18 }, (_, index) => {
      const t = (cut * index) / 17;
      return s.local(
        s.target,
        (t - 0.5) * reach * 1.1 + (claw - 1) * 9,
        (0.5 - t) * reach + Math.sin(t * Math.PI) * 12 + (claw - 1) * 8,
      );
    });
    if (material) s.ribbon(ctx, material, points, 5, fade * 0.75);
    signatureStroke(ctx, points, s.colour, 2.2, fade);
  }
}

export function drawRealityRift(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (s.age < s.c.charge) {
    for (const sign of [-1, 1]) {
      const radius = 25 * (1 - s.charge) + 5;
      const points = [s.local(s.source, -8, sign * radius), s.local(s.source, 8, sign * 3)];
      signatureStroke(ctx, points, s.colour, 1.5, Math.sin(s.charge * Math.PI));
    }
    return;
  }
  if (s.after < 0) {
    const head = s.flight ** 2;
    const points = [s.at(Math.max(0, head - 0.24)), s.at(head)];
    signatureStroke(ctx, points, s.colour, 3, s.flight);
  }
  if (s.after < -0.055 || s.after > 0.45) return;
  const opening = easeOut((s.after + 0.055) / 0.07);
  const fade = bounded((0.45 - s.after) / 0.17);
  const half = 53 * opening;
  const seam = s.c.sequence?.sprite;
  if (seam) s.paint(ctx, seam, s.target, 17 + 14 * opening, half * 2.3, -0.28, fade);
  for (const sign of [-1, 1]) {
    const split = 2 + 9 * easeOut(Math.max(0, s.after) / 0.18);
    const points = Array.from({ length: 15 }, (_, index) => {
      const t = index / 14;
      return {
        x: s.target.x + (t - 0.5) * 25 + sign * Math.sin(t * Math.PI) * split,
        y: s.target.y + (t - 0.5) * half * 2,
      };
    });
    signatureStroke(ctx, points, s.colour, 1.5, fade);
    if (material && s.after >= 0)
      for (let shard = 0; shard < 3; shard++) {
        const t = easeOut(s.after / 0.28);
        const point = {
          x: s.target.x + sign * (8 + t * (20 + shard * 8)),
          y: s.target.y + (shard - 1) * 24 + t * t * 12,
        };
        s.paint(ctx, material, point, 15 - t * 6, 4, sign * 0.6, fade * 0.7);
      }
  }
}

export function drawCompressionStrike(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  if (s.age < s.c.charge) {
    for (let index = 0; index < 3; index++) {
      const y = s.source.y + 15 + index * 7;
      signatureStroke(
        ctx,
        [
          { x: s.source.x - 24 * s.charge, y },
          { x: s.source.x + 24 * s.charge, y },
        ],
        s.colour,
        1.2,
        Math.sin(s.charge * Math.PI) * 0.6,
      );
    }
    return;
  }
  if (s.after < 0 && material) {
    const point = s.at(s.flight ** 2);
    point.y -= 28 * (1 - s.flight) ** 2;
    s.paint(ctx, material, point, 42, 20, s.angle + (1 - s.flight) * 0.7, 1);
  }
  if (s.after < 0 || s.after > 0.32) return;
  const ground = { x: s.target.x, y: s.target.y + (s.cast.targetSize ?? 40) };
  const wave = easeOut(s.after / 0.24);
  const fade = bounded((0.32 - s.after) / 0.14);
  for (const sign of [-1, 1]) {
    const points = Array.from({ length: 12 }, (_, index) => ({
      x: ground.x + sign * wave * (8 + index * 4),
      y: ground.y - Math.sin((index / 11) * Math.PI) * 6 * (1 - wave),
    }));
    signatureStroke(ctx, points, s.colour, 2.3 * (1 - wave) + 0.5, fade, false);
  }
  if (material)
    for (let chip = 0; chip < 6; chip++) {
      const sign = chip % 2 ? 1 : -1;
      const point = {
        x: ground.x + sign * (10 + chip * 6) * wave,
        y: ground.y - Math.sin(wave * Math.PI) * (18 + chip * 4),
      };
      s.paint(ctx, material, point, 8, 5, chip + wave * 3, fade * 0.7);
    }
}

export function drawStarStrike(ctx: ActionDrawContext, s: SignatureScene): void {
  const material = s.c.material;
  const layers = (s.c.sequence?.layers ?? []).filter(
    (layer) => (s.cast.resources?.[layer.resource] ?? 0) > 0,
  );
  const center = s.after < 0 ? s.at(s.flight ** 2) : s.target;
  if (s.age < s.c.charge) {
    for (const [index, layer] of layers.entries()) {
      const angle = index * Math.PI + s.charge * 0.8;
      const radius = 24 * (1 - s.charge) + 7;
      const point = {
        x: s.source.x + Math.cos(angle) * radius,
        y: s.source.y + Math.sin(angle) * radius,
      };
      s.ribbon(ctx, layer.sprite, [point, s.source], 2, Math.sin(s.charge * Math.PI));
    }
    return;
  }
  if (s.after < 0 && material) {
    s.paint(ctx, material, center, 42, 18, s.angle, 1);
    signatureStroke(ctx, [s.at(Math.max(0, s.flight ** 2 - 0.22)), center], s.colour, 2, s.flight);
  }
  if (s.after < 0 || s.after > 0.27) return;
  const spread = easeOut(s.after / 0.23);
  const fade = bounded((0.27 - s.after) / 0.14);
  for (let ray = 0; ray < 5; ray++) {
    const angle = (ray / 5) * Math.PI * 2 - Math.PI / 2;
    const from = { x: center.x + Math.cos(angle) * 8, y: center.y + Math.sin(angle) * 8 };
    const to = {
      x: center.x + Math.cos(angle) * (12 + spread * 38),
      y: center.y + Math.sin(angle) * (12 + spread * 38),
    };
    const layer = layers[ray % Math.max(1, layers.length)];
    if (layer) s.ribbon(ctx, layer.sprite, [from, to], 2.5, fade);
    else signatureStroke(ctx, [from, to], s.colour, 1.6, fade);
  }
}
