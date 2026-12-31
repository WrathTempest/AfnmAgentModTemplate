import type { LightingFrame, LightSource, MineTheme } from './VisualTypes';
import type { NodeReveal } from './NodeReveal';
import type { EmissionField } from './EmissionField';
import type { StoneContext } from './StoneDepth';
import type { MineGpuTextureFrame } from './MineGpuTextures';
import { createFallbackShadowSampler, sampleFallbackReveal, smoothStep } from './FallbackShadow';
import { createFallbackTextures } from './FallbackTextures';

interface FallbackFrame extends LightingFrame {
  artwork?: MineGpuTextureFrame['artwork'];
  nodeReveal?: NodeReveal;
  debugRevealAll?: boolean;
  emissionField?: EmissionField;
  stone?: StoneContext;
  shadowsEnabled?: boolean;
  formations?: boolean;
}
/** A CPU material renderer for machines without WebGL. No scene geometry enters this field. */
export function createContinuousFallback(theme: MineTheme): {
  render(frame: FallbackFrame): HTMLCanvasElement;
  dispose(): void;
} {
  const artworkCanvas = document.createElement('canvas');
  const artworkPaint = artworkCanvas.getContext('2d', { willReadFrequently: true });
  let artworkRevision = -1;
  let artworkSource: HTMLCanvasElement | undefined;
  let artworkPixels: ImageData | undefined;
  const canvas = document.createElement('canvas');
  const paint = canvas.getContext('2d', { alpha: false });
  const sample = document.createElement('canvas');
  const pixels = sample.getContext('2d', { alpha: false });
  const grainCanvas = document.createElement('canvas');
  const grainPaint = grainCanvas.getContext('2d', { alpha: false });
  const grainBand = document.createElement('canvas'),
    bandPaint = grainBand.getContext('2d');
  if (!paint || !pixels || !grainPaint || !bandPaint)
    throw new Error('Canvas material rendering unavailable');
  let heights = new Float32Array(0),
    normals = new Float32Array(0),
    masses = new Float32Array(0);
  let stoneColors = new Float32Array(0);
  let image: ImageData | undefined;
  let phase = 0,
    lastTime: number | undefined,
    surfaceKey = '',
    renderKey = '';
  let maskRevision = -1,
    maskPixels: ImageData | undefined;
  let emissionRevision = -1,
    emissionPixels: ImageData | undefined;
  let stoneRevision = -1,
    depthPixels: ImageData | undefined,
    stoneKey = '';
  const textures = createFallbackTextures();
  const { heightAt, largeMass } = createFallbackShadowSampler(theme);
  let grainSource: HTMLCanvasElement | undefined,
    grainKey = '';
  let atlasSource: HTMLCanvasElement | undefined,
    atlasRevision = -1;
  let atlasTextures: HTMLCanvasElement[] = [];
  function depthFamily(row: number, count: number): number {
    const index = Math.max(0, Math.min(count - 1, row));
    return Math.max(0, Math.min(4, Math.round(((depthPixels?.data[index * 4] ?? 0) * 4) / 255)));
  }
  return {
    dispose() {
      for (const surface of [canvas, sample, grainCanvas, grainBand, artworkCanvas]) {
        surface.width = surface.height = 1;
      }
      heights = new Float32Array(0);
      normals = new Float32Array(0);
      masses = new Float32Array(0);
      stoneColors = new Float32Array(0);
      image = undefined;
      maskPixels = undefined;
      emissionPixels = undefined;
      depthPixels = undefined;
      atlasTextures = [];
      atlasSource = undefined;
      grainSource = undefined;
    },
    render(frame) {
      const mask = frame.nodeReveal;
      const emission = frame.emissionField;
      const stone = frame.stone,
        shadowsEnabled = frame.shadowsEnabled !== false,
        formationsEnabled = frame.formations !== false;
      if (stone && (stoneRevision !== stone.revision || !depthPixels)) {
        depthPixels = stone.depths
          .getContext('2d')
          ?.getImageData(0, 0, stone.depths.width, stone.depths.height);
        stoneRevision = stone.revision;
        stoneKey = '';
      }
      if (emission && emissionRevision !== emission.revision) {
        emissionPixels = emission.canvas
          .getContext('2d')
          ?.getImageData(0, 0, emission.canvas.width, emission.canvas.height);
        emissionRevision = emission.revision;
      }
      if (mask && maskRevision !== mask.revision) {
        maskPixels = mask.canvas
          .getContext('2d')
          ?.getImageData(0, 0, mask.canvas.width, mask.canvas.height);
        maskRevision = mask.revision;
      }
      if (lastTime !== undefined && frame.motion && shadowsEnabled)
        phase += Math.max(0, Math.min(0.15, (frame.time - lastTime) * 0.001));
      lastTime = frame.time;
      // Quantising only time limits expensive CPU material updates, without a spatial tile grid.
      const materialTime = Math.floor(phase * 10) / 10;
      const width = Math.max(1, Math.round(frame.width)),
        height = Math.max(1, Math.round(frame.height));
      const reduction = Math.max(1, width / 280, height / 190);
      const columns = Math.max(2, Math.ceil(width / reduction)),
        rows = Math.max(2, Math.ceil(height / reduction));
      const scale = Math.max(0.04, frame.scale),
        stepX = width / columns,
        stepY = height / rows;
      if (
        stone?.atlas &&
        (stone.atlas !== atlasSource || (stone.atlasRevision ?? 0) !== atlasRevision)
      ) {
        atlasSource = stone.atlas;
        atlasRevision = stone.atlasRevision ?? 0;
        atlasTextures = [];
        for (let family = 0; family < Math.min(5, stone.materialCount); family++) {
          const texture = textures.atlasTile(
            stone.atlas,
            (family % 4) * 1024,
            Math.floor(family / 4) * 1024,
          );
          if (texture) atlasTextures.push(texture);
        }
        grainKey = '';
        renderKey = '';
      }
      const useAtlas = Boolean(stone?.atlas && atlasTextures.length);
      const quietGrain = textures.grain(stone?.grain);
      const sharpGrain = useAtlas ? atlasTextures[0] : quietGrain;
      if (sharpGrain !== grainSource) {
        grainSource = sharpGrain;
        grainKey = '';
        renderKey = '';
      }
      const nextGrain = [
        width,
        height,
        frame.viewX,
        frame.viewY,
        scale,
        Boolean(sharpGrain),
        useAtlas ? atlasRevision : -1,
        stone?.revision ?? -1,
        formationsEnabled,
      ].join(':');
      if (sharpGrain && nextGrain !== grainKey) {
        if (grainCanvas.width !== width || grainCanvas.height !== height) {
          grainCanvas.width = width;
          grainCanvas.height = height;
        }
        const right = frame.viewX + width / scale,
          bottom = frame.viewY + height / scale;
        const drawMaterial = (target: CanvasRenderingContext2D, family: number): void => {
          const texture = useAtlas
            ? (atlasTextures[Math.min(atlasTextures.length - 1, family)] ?? sharpGrain)
            : sharpGrain;
          const period = useAtlas ? 1040 : 1280;
          const offsetX = useAtlas ? family * 137 : 0,
            offsetY = useAtlas ? family * 71 : 0;
          target.setTransform(scale, 0, 0, scale, -frame.viewX * scale, -frame.viewY * scale);
          target.imageSmoothingEnabled = true;
          for (
            let y = Math.floor((frame.viewY - offsetY) / period);
            y <= Math.floor((bottom - offsetY) / period);
            y++
          )
            for (
              let x = Math.floor((frame.viewX - offsetX) / period);
              x <= Math.floor((right - offsetX) / period);
              x++
            ) {
              target.drawImage(texture, x * period + offsetX, y * period + offsetY, period, period);
            }
        };
        const firstRow = Math.floor((frame.viewY - 110) / 675),
          count = stone?.count ?? 1;
        drawMaterial(grainPaint, useAtlas ? depthFamily(firstRow, count) : 0);
        if (useAtlas) {
          if (grainBand.width !== width || grainBand.height !== height) {
            grainBand.width = width;
            grainBand.height = height;
          }
          for (let row = firstRow + 1; row * 675 - 110 < bottom; row++) {
            const family = depthFamily(row, count);
            if (family === depthFamily(row - 1, count)) continue;
            bandPaint.setTransform(1, 0, 0, 1, 0, 0);
            bandPaint.clearRect(0, 0, width, height);
            drawMaterial(bandPaint, family);
            bandPaint.setTransform(1, 0, 0, 1, 0, 0);
            bandPaint.globalCompositeOperation = 'destination-in';
            const transition = bandPaint.createLinearGradient(
              0,
              (row * 675 - 110 - frame.viewY) * scale,
              0,
              (row * 675 + 110 - frame.viewY) * scale,
            );
            transition.addColorStop(0, '#ffffff00');
            transition.addColorStop(1, '#ffffffff');
            bandPaint.fillStyle = transition;
            bandPaint.fillRect(0, 0, width, height);
            bandPaint.globalCompositeOperation = 'source-over';
            grainPaint.setTransform(1, 0, 0, 1, 0, 0);
            grainPaint.drawImage(grainBand, 0, 0);
          }
        }
        grainKey = nextGrain;
      }
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        renderKey = '';
      }
      if (sample.width !== columns || sample.height !== rows) {
        sample.width = columns;
        sample.height = rows;
        image = pixels.createImageData(columns, rows);
        heights = new Float32Array((columns + 2) * (rows + 2));
        normals = new Float32Array(columns * rows * 3);
        masses = new Float32Array(columns * rows);
        stoneColors = new Float32Array(columns * rows * 3);
        surfaceKey = '';
        renderKey = '';
        stoneKey = '';
      }
      const nextStone = [
        width,
        height,
        columns,
        rows,
        frame.viewX,
        frame.viewY,
        scale,
        stone?.revision ?? -1,
        stone?.count ?? 1,
        formationsEnabled,
      ].join(':');
      if (nextStone !== stoneKey) {
        // The painted substrate has flat geometry and neutral pigment. Only
        // its existing depth weathering varies, so calculate it once per row.
        const count = stone?.count ?? 1;
        for (let row = 0; row < rows; row++) {
          const worldY = frame.viewY + ((row + 0.5) * stepY) / scale;
          const index = Math.max(0, Math.min(count - 1, Math.floor(worldY / 675)));
          const weather = (depthPixels?.data[index * 4 + 1] ?? 0) / 255;
          stoneColors.fill(110 - weather * 1.5, row * columns * 3, (row + 1) * columns * 3);
        }
        stoneKey = nextStone;
      }
      const nextSurface = [nextStone, shadowsEnabled, materialTime].join(':');
      if (nextSurface !== surfaceKey && shadowsEnabled) {
        const stride = columns + 2;
        for (let row = -1; row <= rows; row++)
          for (let column = -1; column <= columns; column++) {
            heights[(row + 1) * stride + column + 1] = heightAt(
              frame.viewX + ((column + 0.5) * stepX) / scale,
              frame.viewY + ((row + 0.5) * stepY) / scale,
              materialTime,
            );
          }
        for (let row = 0; row < rows; row++)
          for (let column = 0; column < columns; column++) {
            const at = (row + 1) * stride + column + 1;
            const nx =
              (-((heights[at + 1] ?? 0) - (heights[at - 1] ?? 0)) * 27.5 * scale) / (2 * stepX);
            const ny =
              (-((heights[at + stride] ?? 0) - (heights[at - stride] ?? 0)) * 27.5 * scale) /
              (2 * stepY);
            const length = Math.hypot(nx, ny, 1),
              index = (row * columns + column) * 3;
            normals[index] = nx / length;
            normals[index + 1] = ny / length;
            normals[index + 2] = 1 / length;
            masses[row * columns + column] = largeMass(
              frame.viewX + ((column + 0.5) * stepX) / scale,
              frame.viewY + ((row + 0.5) * stepY) / scale,
              materialTime,
            );
          }
        surfaceKey = nextSurface;
      }
      const sources: LightSource[] = frame.lights
        .slice(0, 12)
        .map((light) => ({ ...light, power: Math.max(0, light.power) * 3.1 }));
      if (frame.pointer.strength > 0.001)
        sources.push({
          x: frame.pointer.x,
          y: frame.pointer.y,
          radius: Math.max(220, Math.min(350, Math.min(width, height) * 0.47)),
          r: 0.88,
          g: 1,
          b: 0.92,
          power: Math.min(1, frame.pointer.strength) * 2.2,
        });
      const nextRender =
        nextStone +
        '|' +
        nextSurface +
        '|' +
        nextGrain +
        '|' +
        mask?.revision +
        '|' +
        mask?.mode +
        '|' +
        (mask?.mode === 'repel' ? phase : 0) +
        '|' +
        emission?.revision +
        '|' +
        frame.debugRevealAll +
        '|' +
        sources
          .map((source) =>
            [source.x, source.y, source.radius, source.power, source.r, source.g, source.b].join(
              ',',
            ),
          )
          .join(';');
      const artwork = frame.artwork;
      const artworkChanged =
        artwork?.canvas !== artworkSource || (artwork?.revision ?? -1) !== artworkRevision;
      if (nextRender === renderKey && !artworkChanged) return canvas;
      if (artworkChanged && artworkPaint) {
        artworkSource = artwork?.canvas;
        artworkRevision = artwork?.revision ?? -1;
        artworkPixels = undefined;
        if (artwork) {
          artworkCanvas.width = width;
          artworkCanvas.height = height;
          artworkPaint.drawImage(artwork.canvas, 0, 0, width, height);
          artworkPixels = artworkPaint.getImageData(0, 0, width, height);
        }
      }
      if (!image) image = pixels.createImageData(columns, rows);
      const bytes = image.data,
        stride = columns + 2;
      for (let row = 0; row < rows; row++)
        for (let column = 0; column < columns; column++) {
          const pixelIndex = row * columns + column,
            normalIndex = pixelIndex * 3;
          const surfaceHeight = heights[(row + 1) * stride + column + 1] ?? 0;
          const nx = 0,
            ny = 0,
            nz = 1;
          const screenX = (column + 0.5) * stepX,
            screenY = (row + 0.5) * stepY;
          const ridge = Math.pow(smoothStep(0.22, 0.82, surfaceHeight), 1.12);
          const reveal = 0.65 + smoothStep(0.13, 0.65, 0.5) * 0.35;
          const gate =
            mask && maskPixels
              ? sampleFallbackReveal(
                  frame.viewX + screenX / scale,
                  frame.viewY + screenY / scale,
                  phase,
                  mask,
                  maskPixels,
                )
              : 1;
          const mass = smoothStep(0.3, 0.64, masses[pixelIndex] ?? 0.5);
          let red = 0,
            green = 0,
            blue = 0;
          if (emission && emissionPixels) {
            const u = (frame.viewX + screenX / scale - emission.left) / emission.width,
              v = (frame.viewY + screenY / scale - emission.top) / emission.height;
            if (u >= 0 && u < 1 && v >= 0 && v < 1) {
              const ex = Math.floor(u * emissionPixels.width),
                ey = Math.floor(v * emissionPixels.height),
                i = (ey * emissionPixels.width + ex) * 4;
              const amount = (1.8 * (0.35 + 0.65 * nz) * 0.78) / 255;
              red += (emissionPixels.data[i] ?? 0) * amount;
              green += (emissionPixels.data[i + 1] ?? 0) * amount;
              blue += (emissionPixels.data[i + 2] ?? 0) * amount;
            }
          }
          for (const source of sources) {
            const radius = Math.max(1, source.radius),
              dx = source.x - screenX,
              dy = source.y - screenY;
            const distance = (dx * dx + dy * dy) / (radius * radius);
            if (distance > 4) continue;
            const elevation = Math.max(38, radius * 0.32),
              length = Math.hypot(dx, dy, elevation);
            const diffuse = Math.max(0, (nx * dx + ny * dy + nz * elevation) / length);
            const intensity =
              Math.exp(-distance * 2.35) *
              source.power *
              reveal *
              (0.3 + diffuse * 0.78) *
              (0.75 + nz * 0.25) *
              0.78;
            red += source.r * intensity;
            green += source.g * intensity;
            blue += source.b * intensity;
          }
          const offset = pixelIndex * 4;
          const pressure = shadowsEnabled
            ? (frame.debugRevealAll ? 1 : gate) * (0.3 + mass * 0.58) * (0.7 + ridge * 0.3)
            : 0;
          if (theme === 'yumai') {
            const cover = 1 - pressure * 0.72,
              ambient = (mask ? (mask.mode === 'near' ? 0.2 : 0.36) : 0.006) * (0.25 + mass * 0.75);
            const pearl =
              Math.pow(Math.max(0, 1 - (normals[normalIndex + 2] ?? 1)), 0.45) *
              Math.min(red * 0.2126 + green * 0.7152 + blue * 0.0722, 0.8) *
              0.1 *
              gate;
            const pressureR =
              (0.019 + ridge * 0.211) * (ambient + red * 0.78) * gate + pearl * 0.42;
            const pressureG =
              (0.034 + ridge * 0.266) * (ambient + green * 0.78) * gate + pearl * 0.59;
            const pressureB =
              (0.03 + ridge * 0.235) * (ambient + blue * 0.78) * gate + pearl * 0.49;
            bytes[offset] = Math.min(
              255,
              (stoneColors[normalIndex] ?? 21) * cover * (0.3 + red * 0.62) +
                pressureR * pressure * 0.43 * 255,
            );
            bytes[offset + 1] = Math.min(
              255,
              (stoneColors[normalIndex + 1] ?? 29) * cover * (0.3 + green * 0.62) +
                pressureG * pressure * 0.43 * 255,
            );
            bytes[offset + 2] = Math.min(
              255,
              (stoneColors[normalIndex + 2] ?? 26) * cover * (0.3 + blue * 0.62) +
                pressureB * pressure * 0.43 * 255,
            );
          } else {
            const cover = 1 - pressure * 0.72,
              catchLight = pressure * ridge;
            bytes[offset] = Math.min(
              255,
              (stoneColors[normalIndex] ?? 24) * cover * (0.39 + red * 1.15) + catchLight * 4,
            );
            bytes[offset + 1] = Math.min(
              255,
              (stoneColors[normalIndex + 1] ?? 28) * cover * (0.39 + green * 1.15) + catchLight * 2,
            );
            bytes[offset + 2] = Math.min(
              255,
              (stoneColors[normalIndex + 2] ?? 32) * cover * (0.39 + blue * 1.15) + catchLight * 7,
            );
          }
          bytes[offset + 3] = 255;
        }
      pixels.putImageData(image, 0, 0);
      paint.imageSmoothingEnabled = true;
      paint.imageSmoothingQuality = 'high';
      paint.drawImage(sample, 0, 0, width, height);
      if (sharpGrain) {
        paint.save();
        paint.globalCompositeOperation = 'multiply';
        paint.globalAlpha = 1;
        paint.drawImage(grainCanvas, 0, 0);
        paint.restore();
      }
      if (artworkPixels && artworkPaint) {
        const lit = artworkPaint.createImageData(width, height);
        lit.data.set(artworkPixels.data);
        const radius = Math.max(220, Math.min(350, Math.min(width, height) * 0.47));
        const tint = theme === 'yumai' ? [0.88, 1, 0.92] : [1, 0.8, 0.59];
        for (let y = 0; y < height; y++)
          for (let x = 0; x < width; x++) {
            const offset = (y * width + x) * 4;
            if (!lit.data[offset + 3]) continue;
            const dx = (frame.pointer.x - x) / radius,
              dy = (frame.pointer.y - y) / radius;
            const elevation = 91 / radius;
            const diffuse = elevation / Math.hypot(dx, dy, elevation);
            const intensity =
              Math.exp(-(dx * dx + dy * dy) * 2.35) *
              frame.pointer.strength *
              1.45 *
              (0.3 + diffuse * 0.78) *
              0.62;
            for (let channel = 0; channel < 3; channel++) {
              let emitted = 0;
              if (emission && emissionPixels) {
                const u = (frame.viewX + x / scale - emission.left) / emission.width;
                const v = (frame.viewY + y / scale - emission.top) / emission.height;
                if (u >= 0 && u < 1 && v >= 0 && v < 1) {
                  const i =
                    (Math.floor(v * emissionPixels.height) * emissionPixels.width +
                      Math.floor(u * emissionPixels.width)) *
                      4 +
                    channel;
                  emitted = (emissionPixels.data[i] / 255) * 1.65 * 0.62;
                }
              }
              lit.data[offset + channel] *= 1 + (intensity * tint[channel] + emitted) / 0.3;
            }
          }
        artworkPaint.putImageData(lit, 0, 0);
        paint.drawImage(artworkCanvas, 0, 0);
      }
      renderKey = nextRender;
      return canvas;
    },
  };
}
