import type { BattleEncounter } from '../types/battle';
import type { BattleVisualEvent } from '../types/battleSimulation';
import { projectBattlePosition } from './arenaGeometry';
import { BattleGroundEffects, groundNoise } from './groundEffects';
import type { BattleGroundKind } from './groundEffects';
import { decodeGroundMatte } from './groundMatte';
import { delay } from '../util/delay';
import crater from '../assets/ui/battle/ground/crater.png';
import blood from '../assets/ui/battle/ground/blood.png';
import { battleArtwork } from '../data/vfx/battleArtwork';
import gouge from '../assets/ui/battle/ground/gouge.png';
import scorch from '../assets/ui/battle/ground/scorch.png';
import craterVariants from '../assets/ui/battle/ground/crater-variants.png';
import bloodVariants from '../assets/ui/battle/ground/blood-variants.png';
import rootsEmbedded from '../assets/ui/battle/ground/roots-embedded.png';
import windVariants from '../assets/ui/battle/ground/wind-variants.png';
import lightningVariants from '../assets/ui/battle/ground/lightning-variants.png';
import gougeVariants from '../assets/ui/battle/ground/gouge-variants.png';
import scorchVariants from '../assets/ui/battle/ground/scorch-variants.png';
import scriptVariants from '../assets/ui/battle/ground/script-variants.png';
import glassVariants from '../assets/ui/battle/ground/glass-variants.png';
import threadsVariants from '../assets/ui/battle/ground/threads-variants.png';

interface GroundArtwork {
  atlas: string;
  split: number;
  impact?: string;
  keyed?: boolean;
  relief?: boolean;
}
interface GroundTexture {
  image: HTMLImageElement | HTMLCanvasElement;
  width: number;
  height: number;
  angle: number;
}

// The sheets have deliberately different proportions. Their gutters are authored individually.
const artwork: Record<BattleGroundKind, GroundArtwork> = {
  crater: { atlas: craterVariants, split: 0.53, impact: crater },
  blood: { atlas: bloodVariants, split: 0.52, impact: blood },
  roots: { atlas: rootsEmbedded, split: 0.52, keyed: true, relief: true },
  wind: { atlas: windVariants, split: 0.54 },
  lightning: { atlas: lightningVariants, split: 0.56, impact: battleArtwork.lightning },
  gouge: { atlas: gougeVariants, split: 0.535, impact: gouge },
  scorch: { atlas: scorchVariants, split: 0.59, impact: scorch },
  lunar: { atlas: craterVariants, split: 0.53, impact: crater },
  script: { atlas: scriptVariants, split: 0.64, keyed: true },
  glass: { atlas: glassVariants, split: 0.57, keyed: true },
  threads: { atlas: threadsVariants, split: 0.52, keyed: true },
  dust: { atlas: windVariants, split: 0.54 },
};

/** Extract a texture's natural footprint and main direction once, preserving long thin trails. */
function groundTexture(
  image: HTMLImageElement,
  variant: number,
  definition: GroundArtwork,
): GroundTexture | undefined {
  const split = Math.round(image.naturalWidth * definition.split);
  const middle = Math.round(image.naturalHeight / 2);
  const sx = variant % 2 ? split : 0;
  const sy = variant >= 2 ? middle : 0;
  const width = variant % 2 ? image.naturalWidth - split : split;
  const height = variant >= 2 ? image.naturalHeight - middle : middle;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return;
  ctx.drawImage(image, sx, sy, width, height, 0, 0, width, height);
  const pixels = ctx.getImageData(0, 0, width, height);
  if (definition.keyed) decodeGroundMatte(pixels.data);
  let left = width,
    top = height,
    right = 0,
    bottom = 0;
  let mass = 0,
    xSum = 0,
    ySum = 0,
    xxSum = 0,
    yySum = 0,
    xySum = 0;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const index = (y * width + x) * 4 + 3;
      // Feather the outer gutter, preventing a cropped dust wash from leaving a rectangular seam.
      const edge = Math.min(1, x / 12, y / 12, (width - 1 - x) / 12, (height - 1 - y) / 12);
      pixels.data[index] *= edge;
      const alpha = pixels.data[index] / 255;
      if (alpha > 0.08) {
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      const weight = alpha * alpha;
      mass += weight;
      xSum += x * weight;
      ySum += y * weight;
      xxSum += x * x * weight;
      yySum += y * y * weight;
      xySum += x * y * weight;
    }
  }
  if (!mass || right <= left || bottom <= top) return;
  ctx.putImageData(pixels, 0, 0);
  const trimmed = document.createElement('canvas');
  trimmed.width = right - left + 1;
  trimmed.height = bottom - top + 1;
  const brush = trimmed.getContext('2d');
  if (!brush) return;
  brush.drawImage(
    canvas,
    left,
    top,
    trimmed.width,
    trimmed.height,
    0,
    0,
    trimmed.width,
    trimmed.height,
  );
  const xx = xxSum / mass - (xSum / mass) ** 2;
  const yy = yySum / mass - (ySum / mass) ** 2;
  const xy = xySum / mass - (xSum * ySum) / (mass * mass);
  return {
    image: trimmed,
    width: trimmed.width,
    height: trimmed.height,
    angle: variant === 2 ? 0 : Math.atan2(2 * xy, xx - yy) / 2,
  };
}

const groundTextures = new Map<string, readonly (GroundTexture | undefined)[]>();
const loadingTextures = new Set<string>();
const MAX_GROUND_TEXTURE_BYTES = 48 * 1024 * 1024;

/** Painted residue stays below actors and overlays. Artwork is shared between encounters. */
export class BattleGroundRenderer {
  private effects = new BattleGroundEffects();

  clear(): void {
    this.effects.clear();
  }

  prepare(): void {
    for (const definition of Object.values(artwork)) {
      this.texture(definition, 0);
      if (definition.impact) this.texture(definition, 4);
    }
  }

  private texture(definition: GroundArtwork, variant: number): GroundTexture | undefined {
    const impact = variant === 4 && definition.impact;
    const url = impact || definition.atlas;
    const index = impact ? 0 : variant === 4 ? 2 : variant;
    const previous = groundTextures.get(url);
    if (previous) {
      groundTextures.delete(url);
      groundTextures.set(url, previous);
      return previous[index];
    }
    if (loadingTextures.has(url)) return;
    loadingTextures.add(url);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      void image
        .decode()
        .then(async () => {
          const textures: (GroundTexture | undefined)[] = [];
          if (impact) {
            textures.push({
              image,
              width: image.naturalWidth,
              height: image.naturalHeight,
              angle: 0,
            });
          } else {
            for (const cell of [0, 1, 2, 3]) {
              // Let input and animation frames run between the expensive pixel-processing passes.
              await delay(0);
              textures.push(groundTexture(image, cell, definition));
            }
          }
          loadingTextures.delete(url);
          groundTextures.set(url, textures);
          let bytes = [...groundTextures.values()].reduce(
            (total, textures) =>
              total +
              textures.reduce(
                (size, texture) =>
                  size + (texture ? texture.image.width * texture.image.height * 4 : 0),
                0,
              ),
            0,
          );
          for (const [key, textures] of groundTextures) {
            if (bytes <= MAX_GROUND_TEXTURE_BYTES || key === url) break;
            bytes -= textures.reduce(
              (size, texture) =>
                size + (texture ? texture.image.width * texture.image.height * 4 : 0),
              0,
            );
            groundTextures.delete(key);
          }
        })
        .catch(() => loadingTextures.delete(url));
    };
    image.onerror = () => loadingTextures.delete(url);
    image.src = url;
    return;
  }

  draw(
    ctx: CanvasRenderingContext2D,
    events: readonly BattleVisualEvent[],
    encounter: BattleEncounter,
    time: number,
  ): void {
    this.effects.update(events, encounter, time);
    if (!this.effects.active.length) return;
    ctx.save();
    ctx.beginPath();
    for (const [index, position] of [
      { x: 0, y: 0 },
      { x: encounter.width, y: 0 },
      { x: encounter.width, y: encounter.depth },
      { x: 0, y: encounter.depth },
    ].entries()) {
      const point = projectBattlePosition(position, encounter);
      if (!index) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    }
    ctx.closePath();
    ctx.clip();
    for (const mark of this.effects.active) {
      const definition = artwork[mark.kind];
      const texture = this.texture(definition, mark.variant);
      if (!texture) continue;
      const magical = ['script', 'glass', 'threads'].includes(mark.kind);
      const opacity = magical ? 0.55 : 0.95;
      const size = mark.radius * 2.8;
      const fit = size / Math.max(texture.width, texture.height);
      const width = texture.width * fit;
      const height = texture.height * fit;
      ctx.save();
      ctx.translate(mark.position.x, mark.position.y);
      if (!definition.relief) {
        ctx.scale(1, 0.48);
        ctx.rotate(mark.angle - texture.angle);
        ctx.scale(1, groundNoise(mark.seed, 5) < 0.5 ? -1 : 1);
      }
      const diffuse = mark.variant === 2 && (mark.kind === 'blood' || mark.kind === 'wind');
      ctx.globalAlpha *= opacity * (diffuse ? 0.65 : 1);
      if (mark.kind === 'lunar') {
        // Colour filters do not extend the image. Bound their temporary surface
        // to this mark instead of filtering the entire clipped battlefield.
        ctx.beginPath();
        ctx.rect(-width / 2, -height * 0.5, width, height);
        ctx.clip();
        ctx.filter = 'saturate(0.5) hue-rotate(165deg) brightness(0.8)';
      }
      // Root fissures already include the arena perspective, occlusion and upper-left lighting.
      ctx.drawImage(
        texture.image,
        -width / 2,
        -height * (definition.relief ? 0.65 : 0.5),
        width,
        height,
      );
      ctx.restore();
    }
    ctx.restore();
  }
}
