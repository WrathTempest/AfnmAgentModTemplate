import type { ArenaPoint } from './motion';
import { bodyShadowAspect } from './shadows';

const fullTurn = 2 * Math.PI;
const secondsPerTurn = 28;
const transitionSeconds = 0.25;
const glyphRadius = 38.5;

interface Emblem {
  image: string;
  opacity: number;
  angle: number;
}

export class ProfaneSeal {
  private emblems = new Map<string, Emblem>();
  rotation = 0;

  get active(): boolean {
    return this.emblems.size > 0;
  }

  update(active: ReadonlyMap<string, string>, delta: number, reducedMotion: boolean): void {
    const dt = Math.max(0, delta);
    const change = reducedMotion ? 1 : dt / transitionSeconds;
    let added: Set<string> | undefined;
    let removed = false;
    for (const [name, image] of active) {
      const emblem = this.emblems.get(name);
      if (emblem) emblem.image = image;
      else {
        this.emblems.set(name, { image, opacity: 0, angle: 0 });
        (added ??= new Set()).add(name);
      }
    }
    for (const [name, emblem] of this.emblems) {
      if (active.has(name)) emblem.opacity = Math.min(1, emblem.opacity + change);
      else {
        emblem.opacity = Math.max(0, emblem.opacity - change);
        if (emblem.opacity === 0) {
          this.emblems.delete(name);
          removed = true;
        }
      }
    }
    if (!this.active) {
      this.rotation = 0;
      return;
    }
    if (!reducedMotion)
      this.rotation = (this.rotation + (dt * fullTurn) / secondsPerTurn) % fullTurn;
    if (!added && !removed) return;

    const spacing = fullTurn / this.emblems.size;
    let x = 0;
    let y = 0;
    let index = 0;
    for (const [name, emblem] of this.emblems) {
      if (!added?.has(name)) {
        const offset = emblem.angle + index * spacing;
        x += Math.cos(offset);
        y += Math.sin(offset);
      }
      index++;
    }
    // Rotate the new layout as a unit to keep the surviving emblems near their old positions.
    const anchor = Math.hypot(x, y) > 1e-6 ? Math.atan2(y, x) : Math.PI / 2;
    index = 0;
    for (const emblem of this.emblems.values()) emblem.angle = anchor - index++ * spacing;
  }

  samples(): readonly Readonly<Emblem>[] {
    return [...this.emblems.values()];
  }
}

const engravingCache = new WeakMap<HTMLImageElement, CanvasImageSource>();

function engravedImage(image: HTMLImageElement): CanvasImageSource {
  const existing = engravingCache.get(image);
  if (existing) return existing;
  const texture = document.createElement('canvas');
  const resolution = 96;
  texture.width = texture.height = resolution;
  const ctx = texture.getContext('2d', { willReadFrequently: true });
  if (!ctx) return image;
  const scale = resolution / Math.max(image.width, image.height);
  const width = image.width * scale;
  const height = image.height * scale;
  ctx.drawImage(image, (resolution - width) / 2, (resolution - height) / 2, width, height);
  const pixels = ctx.getImageData(0, 0, resolution, resolution);
  for (let i = 0; i < pixels.data.length; i += 4) {
    const red = pixels.data[i] / 255;
    const green = pixels.data[i + 1] / 255;
    const blue = pixels.data[i + 2] / 255;
    const value = Math.max(
      0.64 * red + 0.25 * green + 0.11 * blue,
      0.62 * Math.max(red, green, blue),
    );
    const contrast = Math.min(1, value * 1.22) ** 0.83;
    pixels.data[i] = 36 + 219 * contrast;
    pixels.data[i + 1] = 8 + 198 * contrast ** 1.29;
    pixels.data[i + 2] = 18 + 132 * contrast ** 1.22 + Math.max(0, blue - red) * 26;
    pixels.data[i + 3] *= 0.59 + 0.41 * contrast;
  }
  ctx.putImageData(pixels, 0, 0);
  engravingCache.set(image, texture);
  return texture;
}

function engrave(ctx: CanvasRenderingContext2D, width: number, edge: string, inset: string): void {
  ctx.lineWidth = width;
  ctx.strokeStyle = edge;
  ctx.stroke();
  ctx.lineWidth = width * 0.42;
  ctx.strokeStyle = inset;
  ctx.stroke();
}

export function drawProfaneSeal(
  ctx: CanvasRenderingContext2D,
  point: ArenaPoint,
  size: number,
  seal: ProfaneSeal,
  loadImage: (url: string) => HTMLImageElement | undefined,
): void {
  const emblems = seal.samples();
  const opacity = Math.max(0, ...emblems.map((emblem) => emblem.opacity));
  if (opacity <= 0 || size <= 0) return;
  const scale = (1.75 * size) / 195;
  ctx.save();
  ctx.translate(point.x, point.y);
  ctx.scale(scale, scale * bodyShadowAspect);
  ctx.rotate(seal.rotation);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';
  const alpha = ctx.globalAlpha;
  ctx.globalAlpha = alpha * opacity;
  const stain = ctx.createRadialGradient(0, 0, 4, 0, 0, 68);
  stain.addColorStop(0, '#62152559');
  stain.addColorStop(0.7, '#5e19274f');
  stain.addColorStop(1, '#61182500');
  ctx.fillStyle = stain;
  ctx.fillRect(-68, -68, 136, 136);
  ctx.beginPath();
  ctx.arc(0, 0, 58, 0, fullTurn);
  engrave(ctx, 2.8, '#4a1423de', '#e38b73cb');
  ctx.beginPath();
  ctx.arc(0, 0, 54, 0, fullTurn);
  engrave(ctx, 1.8, '#531a27d9', '#aa544cc4');
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(8, 0);
  ctx.lineTo(0, 8);
  ctx.lineTo(-8, 0);
  ctx.closePath();
  engrave(ctx, 2.1, '#541829', '#efa385b7');

  const density = emblems.reduce((sum, emblem) => sum + emblem.opacity, 0);
  const spacing = Math.sin(Math.PI / Math.max(2, emblems.length)) * glyphRadius * 2;
  for (const emblem of emblems) {
    if (emblem.opacity <= 0) continue;
    const x = Math.cos(emblem.angle) * glyphRadius;
    const y = Math.sin(emblem.angle) * glyphRadius;
    ctx.globalAlpha = alpha * emblem.opacity;
    ctx.beginPath();
    ctx.moveTo(x * 0.87, y * 0.87);
    ctx.quadraticCurveTo(x * 0.48 - y * 0.21, y * 0.48 + x * 0.21, x * 0.19, y * 0.19);
    engrave(ctx, 1.6, '#511728', '#cf675cbd');
    const image = loadImage(emblem.image);
    if (!image) continue;
    const width =
      Math.min(spacing, Math.max(22, 35 - (density - 1) * 1.55)) * (0.84 + emblem.opacity * 0.16);
    ctx.shadowColor = '#d74a4c';
    ctx.shadowBlur = 3.5 * emblem.opacity;
    ctx.drawImage(engravedImage(image), x - width / 2, y - width / 2, width, width);
    ctx.shadowBlur = 0;
  }
  ctx.restore();
}
