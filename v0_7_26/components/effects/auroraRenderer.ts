import Prando from 'prando';
import type { VfxQuality } from '../contexts/vfx/vfxContext';
import { createBlurredGradientTexture, type EffectTexture } from './effectSprites';

export interface AuroraLayer {
  texture: EffectTexture;
  x: number;
  y: number;
  originX: number;
  originY: number;
  waveDuration: number;
  intensityDuration: number;
  delay: number;
  skews: number[];
  scales: number[];
  translations: number[];
  opacities: number[];
}

// CSS ease-in-out is cubic-bezier(.42, 0, .58, 1). Solve its time axis before
// sampling its value, preserving the existing easing between each keyframe.
function easeInOut(progress: number): number {
  let t = progress;
  for (let i = 0; i < 5; i++) {
    const x = 1.26 * t - 0.78 * t * t + 0.52 * t * t * t;
    t -= (x - progress) / (1.26 - 1.56 * t + 1.56 * t * t);
  }
  return t * t * (3 - 2 * t);
}

export function sampleAuroraTrack(
  elapsed: number,
  duration: number,
  delay: number,
  values: readonly number[],
): number {
  if (values.length === 1) return values[0];
  const cycle = ((elapsed + delay) % (duration * 2)) / duration;
  const progress = cycle <= 1 ? cycle : 2 - cycle;
  const position = progress * (values.length - 1);
  const index = Math.min(values.length - 2, Math.floor(position));
  const weight = easeInOut(position - index);
  return values[index] + (values[index + 1] - values[index]) * weight;
}

function createBackglow(width: number, height: number, rng: Prando): EffectTexture | null {
  const canvas = document.createElement('canvas');
  const scale = Math.min(1, 512 / Math.max(width, height));
  canvas.width = Math.ceil(width * scale);
  canvas.height = Math.ceil(height * scale);
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.translate(canvas.width / 2, 0);
  // Match the original farthest-corner ellipse centred at the top edge.
  context.scale((canvas.width / 2) * Math.SQRT2, canvas.height * Math.SQRT2);
  const gradient = context.createRadialGradient(0, 0, 0, 0, 0, 1);
  gradient.addColorStop(0, `hsla(${rng.next(160, 180)}, 70%, 30%, 0.2)`);
  gradient.addColorStop(0.5, `hsla(${rng.next(140, 160)}, 70%, 20%, 0.1)`);
  gradient.addColorStop(1, 'transparent');
  context.fillStyle = gradient;
  context.fillRect(-1, 0, 2, 1);
  return { canvas, width, height, padding: 0 };
}

export function createAuroraLayers(
  quality: VfxQuality,
  width: number,
  height: number,
  rng = new Prando(),
): AuroraLayer[] {
  if (quality === 'off') return [];
  const layers: AuroraLayer[] = [];
  const count = quality === 'high' ? 8 : quality === 'medium' ? 5 : 3;
  for (let i = 0; i < count; i++) {
    const primaryHue = rng.next(120, 200);
    const secondaryHue = primaryHue + rng.next(30, 60);
    const curtainHeight = rng.next(height * 0.4, height * 0.7);
    const y = rng.next(0, height * 0.1);
    const waveDuration = rng.next(15, 30);
    const intensityDuration = rng.next(5, 10);
    const texture = createBlurredGradientTexture(width, curtainHeight, 30, [
      { offset: 0, color: `hsla(${primaryHue}, 100%, 50%, 0)` },
      { offset: 0.2, color: `hsla(${primaryHue}, 100%, 70%, 0.3)` },
      { offset: 0.4, color: `hsla(${secondaryHue}, 100%, 60%, 0.2)` },
      { offset: 0.6, color: `hsla(${primaryHue - 40}, 80%, 50%, 0.1)` },
      { offset: 1, color: `hsla(${primaryHue}, 100%, 50%, 0)` },
    ]);
    const delay = rng.next(0, waveDuration);
    const opacities = [rng.next(0.15, 0.3), rng.next(0.45, 0.5), rng.next(0.2, 0.35)];
    if (texture) {
      layers.push({
        texture,
        x: -20 - texture.padding,
        y: y - texture.padding,
        originX: -20 + width / 2,
        originY: y,
        waveDuration,
        intensityDuration,
        delay,
        skews: [20, 15, 25, 10, 22],
        scales: [0.8, 1.2, 0.9, 1.1, 0.8],
        translations: [0],
        opacities,
      });
    }
    const rayCount = rng.next(3, 8);
    for (let j = 0; j < rayCount; j++) {
      const x = -20 + rng.next(0, width);
      const rayWidth = rng.next(5, 20);
      const opacity = rng.next(0.2, 0.5);
      const rayDelay = rng.next(0, intensityDuration);
      const ray = createBlurredGradientTexture(rayWidth, curtainHeight * 0.8, 8, [
        { offset: 0, color: `hsla(${primaryHue - 10}, 100%, 80%, ${opacity})` },
        { offset: 0.5, color: `hsla(${primaryHue}, 100%, 70%, ${opacity * 0.7})` },
        { offset: 1, color: `hsla(${primaryHue + 20}, 100%, 60%, 0)` },
      ]);
      const duration = rng.next(8, 15);
      const translations = [0, rng.next(-30, 30), rng.next(-20, 20)];
      if (ray) {
        layers.push({
          texture: ray,
          x: x - ray.padding,
          y: y - ray.padding,
          originX: x + rayWidth / 2,
          originY: y + curtainHeight * 0.4,
          waveDuration: duration,
          intensityDuration: duration,
          delay: rayDelay,
          skews: [0],
          scales: [0.8, 1.2, 0.9],
          translations,
          opacities: [opacity, opacity * 1.5, opacity * 0.8],
        });
      }
    }
  }
  const backglow = createBackglow(width, height * 0.5, rng);
  if (backglow) {
    layers.push({
      texture: backglow,
      x: 0,
      y: 0,
      originX: 0,
      originY: 0,
      waveDuration: 15,
      intensityDuration: 15,
      delay: 0,
      skews: [0],
      scales: [1],
      translations: [0],
      opacities: [0.4, 0.7, 0.5],
    });
  }
  return layers;
}

export function drawAuroraLayers(
  context: CanvasRenderingContext2D,
  layers: readonly AuroraLayer[],
  elapsed: number,
): void {
  for (const layer of layers) {
    const skew = sampleAuroraTrack(elapsed, layer.waveDuration, layer.delay, layer.skews);
    const scale = sampleAuroraTrack(elapsed, layer.waveDuration, layer.delay, layer.scales);
    const x = sampleAuroraTrack(elapsed, layer.waveDuration, layer.delay, layer.translations);
    context.save();
    context.globalAlpha = sampleAuroraTrack(
      elapsed,
      layer.intensityDuration,
      layer.delay,
      layer.opacities,
    );
    context.translate(layer.originX + x, layer.originY);
    // CSS skewX(...) scaleY(...) applies the scale before the skew.
    context.transform(1, 0, Math.tan((skew * Math.PI) / 180), 1, 0, 0);
    context.scale(1, scale);
    context.drawImage(
      layer.texture.canvas,
      layer.x - layer.originX,
      layer.y - layer.originY,
      layer.texture.width,
      layer.texture.height,
    );
    context.restore();
  }
}
