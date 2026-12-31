import { combatDrawSource } from '../vfx/combatBitmap';
import type { ArenaActor } from './scene';
import type { ArenaFrame, ArenaDefenseBreak } from './playback';
import type { ArenaPoint } from './motion';
import { BARRIER_TINT, barrierTier, barrierTierFilter } from '../phaseBarStyle';
import {
  choreographySheet,
  drawChoreographyMaterial,
  ensureVfxSprite,
} from '../vfx/choreographyArt';
import { frostPrism } from '../../../data/vfx/materials/frost-prism';
import { goldenBodySprite } from '../../../data/vfx/sprites/golden-body';
import { vfxHash } from '../vfx/techniqueVfx';

interface Portrait {
  image: HTMLImageElement;
  bounds: { x: number; y: number; width: number; height: number };
}
export interface DefenseAnchor {
  point: ArenaPoint;
  width: number;
  height: number;
  portrait: Portrait;
}
interface Silhouette {
  mask: HTMLCanvasElement;
  halo: HTMLCanvasElement;
  shimmer: HTMLCanvasElement;
  width: number;
  height: number;
  edge: ArenaPoint[];
}
interface Fragment {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  spin: number;
}
interface Shatter extends DefenseAnchor {
  kind: ArenaDefenseBreak['kind'];
  strength: number;
  age: number;
  tier: number;
  particles: Fragment[];
}
const clamp = (value: number, low = 0, high = 1) => Math.max(low, Math.min(high, value));
const GOLD = '#FFD879';
const PADDING = 16;
const barrierRatio = (actor: ArenaActor) => {
  const maximum = actor.maxBarrier ?? 0,
    amount = actor.barrier ?? 0;
  return maximum > 0 && Number.isFinite(maximum) && Number.isFinite(amount)
    ? Math.max(0, amount / maximum)
    : 0;
};
const barrierStrength = (actor: ArenaActor) =>
  barrierRatio(actor) || Math.max(0, actor.barrier ?? 0) / Math.max(1, actor.maxHp ?? actor.hp);
const barrierReach = (strength: number) => 1 - Math.exp(-strength);
const barrierShape = (width: number, height: number, strength: number) => {
  const h = height * (1.18 + 0.18 * barrierReach(strength));
  return {
    width: Math.max(width * 1.6, height * 0.95),
    height: h,
    top: height * 0.02 - (336 / 384) * h,
  };
};
const tint = parseInt(BARRIER_TINT.slice(1), 16);

// The immutable base is shared across encounters. Only tier/strength variants
// belong to an individual arena, so entry never rebuilds the same 98,304 pixels.
let sharedShell: HTMLCanvasElement | undefined;
function baseBarrierShell(): HTMLCanvasElement {
  if (sharedShell) return sharedShell;
  const shell = document.createElement('canvas');
  shell.width = 256;
  shell.height = 384;
  const ctx = shell.getContext('2d');
  if (ctx) {
    const surface = ctx.createImageData(shell.width, shell.height);
    const horizontal = Float64Array.from({ length: shell.width }, (_, x) => ((x - 128) / 108) ** 2);
    for (let y = 0; y < shell.height; y++) {
      const vertical = ((y - 188) / 172) ** 2;
      const floor = y - 336;
      for (let x = 0; x < shell.width; x++) {
        const ellipse = (Math.sqrt(horizontal[x] + vertical) - 1) * 108;
        // Intersect the oval with the ground plane, rounding the two bottom corners.
        const blend = Math.max(0, 10 - Math.abs(ellipse - floor)) / 10;
        const distance = Math.max(ellipse, floor) + blend * blend * 2.5;
        const edge = Math.exp(-(distance * distance) / 1.2) * 0.9;
        const inner = distance < 0 ? Math.exp(distance / 14) * 0.24 : 0;
        const glow = Math.exp(-Math.abs(distance) / 4) * 0.09;
        const index = (y * shell.width + x) * 4;
        surface.data[index] = (tint >> 16) & 255;
        surface.data[index + 1] = (tint >> 8) & 255;
        surface.data[index + 2] = tint & 255;
        surface.data[index + 3] = Math.round(clamp(edge + inner + glow) * 255);
      }
    }
    ctx.putImageData(surface, 0, 0);
  }
  sharedShell = shell;
  shell.addEventListener('contextlost', () => {
    if (sharedShell === shell) sharedShell = undefined;
  });
  return shell;
}

/** Raster shield surface and native VFX fragments. All lifetimes are visual and nonblocking. */
export class ArenaDefenses {
  get active(): boolean {
    return this.shatters.length > 0;
  }
  private time = 0;
  private revision = 0;
  private shells = new Map<string, HTMLCanvasElement>();
  private masks = new WeakMap<HTMLImageElement, Map<string, Silhouette>>();
  private fragments = new Map<string, HTMLCanvasElement>();
  private shatters: Shatter[] = [];
  private suppressed = new Map<string, Partial<Record<ArenaDefenseBreak['kind'], number>>>();

  constructor() {
    void Promise.all([ensureVfxSprite(frostPrism), ensureVfxSprite(goldenBodySprite)]).catch(
      (error: unknown) => console.warn('Defense VFX could not load', error),
    );
  }

  dispose(): void {
    this.shatters = [];
    this.fragments.clear();
    this.shells.clear();
    this.suppressed.clear();
    this.masks = new WeakMap();
  }

  private barrierShell(strength: number, tier = 0): HTMLCanvasElement {
    // Cache the strength mask, rather than rebuilding a gradient for every fighter every frame.
    const level = Math.round(barrierReach(strength) * 64);
    const key = `${level}:${tier}`;
    const found = this.shells.get(key);
    if (found) return found;
    const shell = baseBarrierShell();
    const canvas = document.createElement('canvas');
    canvas.width = shell.width;
    canvas.height = shell.height;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      if (tier) ctx.filter = barrierTierFilter(tier);
      ctx.drawImage(shell, 0, 0);
      ctx.filter = 'none';
      const coverage = 0.08 + 1.12 * (level / 64);
      const top = 336 - 316 * coverage;
      const fade = ctx.createLinearGradient(0, top, 0, Math.min(336, top + 82));
      fade.addColorStop(0, '#0000');
      fade.addColorStop(0.45, '#00000038');
      fade.addColorStop(1, '#000');
      ctx.globalCompositeOperation = 'destination-in';
      ctx.fillStyle = fade;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    this.shells.set(key, canvas);
    if (this.shells.size > 96) {
      const oldest = this.shells.keys().next();
      if (!oldest.done) this.shells.delete(oldest.value);
    }
    return canvas;
  }

  private silhouette(art: Portrait): Silhouette {
    let variants = this.masks.get(art.image);
    if (!variants) {
      variants = new Map();
      this.masks.set(art.image, variants);
    }
    const { bounds } = art;
    const key = `${bounds.x}:${bounds.y}:${bounds.width}:${bounds.height}`;
    const found = variants.get(key);
    if (found) return found;
    const scale = 256 / Math.max(bounds.width, bounds.height);
    const width = Math.max(1, Math.ceil(bounds.width * scale));
    const height = Math.max(1, Math.ceil(bounds.height * scale));
    const mask = document.createElement('canvas'),
      halo = document.createElement('canvas'),
      shimmer = document.createElement('canvas');
    mask.width = halo.width = shimmer.width = width + PADDING * 2;
    mask.height = halo.height = shimmer.height = height + PADDING * 2;
    const ctx = mask.getContext('2d', { willReadFrequently: true }),
      glow = halo.getContext('2d');
    const edge: ArenaPoint[] = [];
    if (ctx) {
      ctx.drawImage(
        combatDrawSource(art.image),
        bounds.x,
        bounds.y,
        bounds.width,
        bounds.height,
        PADDING,
        PADDING,
        width,
        height,
      );
      ctx.globalCompositeOperation = 'source-in';
      ctx.fillStyle = '#fff';
      ctx.fillRect(0, 0, mask.width, mask.height);
      const pixels = ctx.getImageData(0, 0, mask.width, mask.height).data;
      for (let y = PADDING; y < PADDING + height; y += 8) {
        const row: number[] = [];
        for (let x = PADDING; x < PADDING + width; x++)
          if (pixels[(y * mask.width + x) * 4 + 3] > 96) row.push(x);
        if (row.length)
          for (const x of [row[0], row[row.length - 1]])
            edge.push({ x: (x - PADDING) / width - 0.5, y: (y - PADDING) / height - 1 });
      }
    }
    if (glow) {
      glow.shadowColor = GOLD;
      glow.shadowBlur = 10;
      glow.drawImage(mask, 0, 0);
      glow.globalCompositeOperation = 'destination-out';
      glow.drawImage(mask, 0, 0);
    }
    const result = { mask, halo, shimmer, width, height, edge };
    variants.set(key, result);
    return result;
  }

  update(
    frame: ArenaFrame,
    delta: number,
    locate: (actor: ArenaActor) => DefenseAnchor | undefined,
  ): void {
    const dt = clamp(delta, 0, 0.08);
    this.time += dt;
    this.revision = frame.revision ?? 0;
    for (const shatter of this.shatters) shatter.age += dt;
    this.shatters = this.shatters.filter((shatter) => shatter.age < 0.65);
    for (const [id, suppressed] of this.suppressed) {
      for (const kind of ['barrier', 'temphp'] satisfies ArenaDefenseBreak['kind'][])
        if ((suppressed[kind] ?? Infinity) <= this.revision) delete suppressed[kind];
      if (!Object.keys(suppressed).length) this.suppressed.delete(id);
    }
    for (const event of frame.impacts)
      for (const broken of event.brokenDefenses ?? []) {
        const anchor = locate(broken.actor);
        if (!anchor) continue;
        const suppressed = this.suppressed.get(broken.actor.id) ?? {};
        suppressed[broken.kind] = event.revision;
        this.suppressed.set(broken.actor.id, suppressed);
        const silhouette = broken.kind === 'temphp' ? this.silhouette(anchor.portrait) : undefined;
        const seed = vfxHash(`${event.id}:${broken.actor.id}:${broken.kind}`);
        const random = (index: number) => vfxHash(`${seed}:${index}`) / 4294967296;
        const strength = barrierStrength(broken.actor);
        const shell = barrierShape(anchor.width, anchor.height, strength);
        const particles = Array.from({ length: 22 }, (_, i): Fragment => {
          const angle = (i / 22) * Math.PI * 2;
          const edge = silhouette?.edge[Math.floor(random(i) * silhouette.edge.length)];
          return {
            x:
              broken.kind === 'barrier'
                ? Math.cos(angle) * shell.width * (108 / 256)
                : (edge?.x ?? 0) * anchor.width,
            y:
              broken.kind === 'barrier'
                ? shell.top + (Math.min(336, 188 + Math.sin(angle) * 172) / 384) * shell.height
                : (edge?.y ?? -0.5) * anchor.height,
            vx: Math.cos(angle) * (45 + random(i + 31) * 100),
            vy: Math.sin(angle) * (25 + random(i + 62) * 70) - 30,
            size: clamp(anchor.height * (0.035 + random(i + 93) * 0.045), 4, 14),
            angle,
            spin: (random(i + 124) - 0.5) * 9,
          };
        });
        this.shatters.push({
          ...anchor,
          point: { ...anchor.point },
          kind: broken.kind,
          strength,
          age: 0,
          tier: broken.kind === 'barrier' ? barrierTier(barrierRatio(broken.actor)) : 0,
          particles,
        });
      }
  }

  private amount(actor: ArenaActor, kind: ArenaDefenseBreak['kind']): number {
    if (this.revision < (this.suppressed.get(actor.id)?.[kind] ?? -1)) return 0;
    return Math.max(0, actor[kind] ?? 0);
  }

  barrier(
    ctx: CanvasRenderingContext2D,
    actor: ArenaActor,
    point: ArenaPoint,
    width: number,
    height: number,
  ): void {
    if (!this.amount(actor, 'barrier') || actor.waiting || !actor.alive) return;
    const ratio = barrierRatio(actor);
    const strength = barrierStrength(actor);
    ctx.save();
    // Tint once when preparing the shell. A live Canvas filter creates an
    // intermediate render pass for every shield, even at the untinted base tier.
    if (ctx.filter !== 'none') ctx.filter = 'none';
    ctx.globalAlpha *=
      (0.035 + 0.72 * (1 - Math.exp(-strength))) * (0.97 + Math.sin(this.time * 1.8) * 0.03);
    const shell = barrierShape(width, height, strength);
    ctx.drawImage(
      this.barrierShell(strength, barrierTier(ratio)),
      point.x - shell.width / 2,
      point.y + shell.top,
      shell.width,
      shell.height,
    );
    ctx.restore();
  }

  shimmer(
    ctx: CanvasRenderingContext2D,
    actor: ArenaActor,
    art: Portrait,
    width: number,
    height: number,
    x: number,
    y: number,
  ): void {
    const amount = this.amount(actor, 'temphp');
    if (!amount || actor.waiting || !actor.alive) return;
    const silhouette = this.silhouette(art);
    const sx = width / silhouette.width,
      sy = height / silhouette.height;
    const strength = 0.42 + 0.45 * (1 - Math.exp(-amount / Math.max(1, actor.maxHp ?? actor.hp)));
    ctx.save();
    if (ctx.filter !== 'none') ctx.filter = 'none';
    ctx.globalAlpha *= strength * (0.85 + Math.sin(this.time * 2.2) * 0.15);
    ctx.drawImage(
      silhouette.halo,
      x - PADDING * sx,
      y - PADDING * sy,
      silhouette.mask.width * sx,
      silhouette.mask.height * sy,
    );
    const { shimmer } = silhouette;
    const paint = shimmer.getContext('2d');
    if (paint) {
      // Keep each pose's backing surface allocated. Resetting canvas dimensions
      // here used to discard its bitmap twice per entity, every frame.
      paint.globalCompositeOperation = 'source-over';
      paint.clearRect(0, 0, shimmer.width, shimmer.height);
      drawChoreographyMaterial(
        paint,
        goldenBodySprite,
        this.time * 7,
        shimmer.width / 2,
        shimmer.height / 2,
        silhouette.width * 1.2,
        silhouette.height * 1.15,
      );
      // A broad light band crosses the body, rather than washing out the portrait.
      const sweep = ((this.time * 0.38) % 1.8) - 0.4;
      const start = (sweep - 0.2) * shimmer.width;
      const sheen = paint.createLinearGradient(start, 0, start + shimmer.width * 0.45, 0);
      sheen.addColorStop(0, '#FFD87900');
      sheen.addColorStop(0.5, '#FFE8A6a0');
      sheen.addColorStop(1, '#FFD87900');
      paint.fillStyle = sheen;
      paint.fillRect(0, 0, shimmer.width, shimmer.height);
      paint.globalCompositeOperation = 'destination-in';
      paint.drawImage(silhouette.mask, 0, 0);
      ctx.globalAlpha *= 0.46;
      ctx.drawImage(
        shimmer,
        x - PADDING * sx,
        y - PADDING * sy,
        shimmer.width * sx,
        shimmer.height * sy,
      );
    }
    ctx.restore();
  }

  private fragment(
    kind: ArenaDefenseBreak['kind'],
    phase: number,
    tier = 0,
  ): HTMLCanvasElement | undefined {
    const frame = Math.floor(phase) % 6,
      key = `${kind}:${frame}:${tier}`;
    const cached = this.fragments.get(key);
    if (cached) return cached;
    // Readiness comes from the prepared sheet. A GPU readback merely to test
    // whether drawImage wrote any alpha can stall the entire combat frame.
    if (!choreographySheet(frostPrism)) return;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    if (tier) {
      const base = this.fragment(kind, frame);
      if (!base) return;
      ctx.filter = barrierTierFilter(tier);
      ctx.drawImage(base, 0, 0);
    } else {
      drawChoreographyMaterial(ctx, frostPrism, frame, 32, 32, 54, 24);
      // Keep the native fragment's alpha and white highlights while tinting its painted facets.
      ctx.globalCompositeOperation = 'source-atop';
      ctx.globalAlpha = 0.7;
      ctx.fillStyle = kind === 'barrier' ? BARRIER_TINT : GOLD;
      ctx.fillRect(0, 0, 64, 64);
    }
    this.fragments.set(key, canvas);
    if (this.fragments.size > 96) {
      const oldest = this.fragments.keys().next();
      if (!oldest.done) this.fragments.delete(oldest.value);
    }
    return canvas;
  }

  drawBreaks(ctx: CanvasRenderingContext2D): void {
    for (const shatter of this.shatters) {
      const { age, point, width, height } = shatter;
      const progress = age / 0.65;
      ctx.save();
      // Tier colours are baked into the shell and fragment art, so each of the
      // 22 moving shards remains an ordinary draw rather than a live filter pass.
      if (ctx.filter !== 'none') ctx.filter = 'none';
      if (shatter.kind === 'barrier' && age < 0.12) {
        ctx.globalAlpha *= (1 - age / 0.12) * 0.95;
        const shell = barrierShape(width, height, shatter.strength);
        const expansion = 1 + age;
        ctx.drawImage(
          this.barrierShell(shatter.strength, shatter.tier),
          point.x - (shell.width / 2) * expansion,
          point.y + shell.top * expansion,
          shell.width * expansion,
          shell.height * expansion,
        );
      }
      ctx.globalAlpha = (1 - progress) ** 1.4;
      for (const [index, particle] of shatter.particles.entries()) {
        const art = this.fragment(shatter.kind, age * 14 + index, shatter.tier);
        if (!art) continue;
        const travel = (1 - Math.exp(-age * 5)) / 5;
        const x = point.x + particle.x + particle.vx * travel;
        const y = point.y + particle.y + particle.vy * travel + age * age * 110;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(particle.angle + age * particle.spin);
        const size = particle.size * (1 - progress * 0.4);
        ctx.drawImage(art, -size, -size, size * 2, size * 2);
        ctx.restore();
      }
      ctx.restore();
    }
  }
}
